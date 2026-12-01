window.Pix = {
  /**
   * Normalizes text to uppercase ASCII alphanumeric characters and spaces
   * for EMV BR Code fields (merchant name, city, description).
   */
  cleanAscii(text, maxLen) {
    const cleaned = String(text ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
    return cleaned.slice(0, maxLen);
  },

  /**
   * Formats TXID according to BACEN spec (1-25 alphanumeric chars or '***').
   */
  cleanTxid(txid) {
    const cleaned = String(txid ?? '')
      .replace(/[^A-Za-z0-9]/g, '')
      .slice(0, 25);
    return cleaned || '***';
  },

  /**
   * Validates standard Brazilian PIX key formats:
   * CPF (11 digits), CNPJ (14 digits), email, E.164 phone (+55...), or EVP (UUID).
   */
  validateKey(key) {
    const value = String(key ?? '').trim();
    if (!value || value.length > 77) return false;
    const isCpf = /^\d{11}$/.test(value);
    const isCnpj = /^\d{14}$/.test(value);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const isPhone = /^\+[1-9]\d{9,14}$/.test(value);
    const isEvp = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
    return isCpf || isCnpj || isEmail || isPhone || isEvp;
  },

  tlv(id, value) {
    const bytes = new TextEncoder().encode(value);
    const len = String(bytes.length).padStart(2, '0');
    return `${id}${len}${value}`;
  },

  /**
   * Computes CRC-16/CCITT-FALSE (polynomial 0x1021, initial value 0xFFFF).
   */
  crc16(payload) {
    const bytes = new TextEncoder().encode(payload);
    let crc = 0xffff;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i] << 8;
      for (let bit = 0; bit < 8; bit++) {
        crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  },

  /**
   * Validates whether a BR Code string carries a valid CRC-16 checksum.
   */
  verifyCrc(brCode) {
    const str = String(brCode ?? '').trim();
    if (str.length < 12 || str.slice(-8, -4) !== '6304') return false;
    const expected = this.crc16(str.slice(0, -4));
    return str.slice(-4).toUpperCase() === expected;
  },

  /**
   * Generates a valid BACEN EMV BR Code ("PIX Copia e Cola") string.
   */
  generate({ pixKey, merchantName, merchantCity, amount, txid = '***', description = '' }) {
    const key = String(pixKey ?? '').trim();
    if (!key) throw new Error('Chave PIX não configurada.');

    const name = this.cleanAscii(merchantName, 25) || 'UNIVERSIDADE';
    const city = this.cleanAscii(merchantCity, 15) || 'BRASIL';
    const cleanId = this.cleanTxid(txid);
    const desc = this.cleanAscii(description, 40);

    let mai = this.tlv('00', 'br.gov.bcb.pix') + this.tlv('01', key);
    const maxDescLen = 99 - new TextEncoder().encode(mai).length - 4;
    if (desc && maxDescLen > 0) {
      mai += this.tlv('02', desc.slice(0, maxDescLen));
    }

    let payload =
      this.tlv('00', '01') +
      this.tlv('26', mai) +
      this.tlv('52', '0000') +
      this.tlv('53', '986');

    const numAmount = Number(amount);
    if (Number.isFinite(numAmount) && numAmount > 0) {
      payload += this.tlv('54', numAmount.toFixed(2));
    }

    const additional = this.tlv('05', cleanId);
    payload +=
      this.tlv('58', 'BR') +
      this.tlv('59', name) +
      this.tlv('60', city) +
      this.tlv('62', additional) +
      '6304';

    return payload + this.crc16(payload);
  },

  renderQr(containerEl, brCode) {
    if (!containerEl || !brCode) return;
    if (typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'M');
      qr.addData(brCode);
      qr.make();
      containerEl.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      const svg = containerEl.querySelector('svg');
      if (svg) {
        svg.setAttribute('aria-label', 'QR Code PIX');
        svg.classList.add('pix-qr-svg');
      }
    } else {
      containerEl.innerHTML =
        '<div class="small text-secondary p-3 text-center">Use o código PIX Copia e Cola ao lado.</div>';
    }
  },

  async copyCode(text, buttonEl) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = text;
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      tmp.remove();
    }

    if (buttonEl) {
      const original = buttonEl.innerHTML;
      buttonEl.innerHTML = '<i class="bi bi-check2 me-1"></i>Copiado!';
      buttonEl.disabled = true;
      setTimeout(() => {
        buttonEl.innerHTML = original;
        buttonEl.disabled = false;
      }, 2000);
    }
  }
};
