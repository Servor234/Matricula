window.StudentView = {
  async render(profile) {
    const root = document.querySelector('#dashboard');
    const [term, paymentsRes] = await Promise.all([
      UI.activeTerm(),
      sb
        .from('student_payments')
        .select('*, terms(name,start_date,end_date,closed_at), payment_transactions(id,amount,method,note,created_at)')
        .eq('student_id', profile.id)
        .order('created_at', { ascending: false })
    ]);

    if (paymentsRes.error) throw paymentsRes.error;
    const payments = paymentsRes.data || [];

    if (!term) {
      root.innerHTML = `
        <div class="page-header">
          <div>
            <h2 class="h3 fw-bold mb-1">Olá, ${UI.escape(profile.full_name || 'aluno')}!</h2>
            <p class="text-secondary mb-0">Acompanhe suas matrículas e situação financeira.</p>
          </div>
        </div>
        <div class="card panel p-4 empty-state mb-4">
          <i class="bi bi-calendar-x fs-2 text-primary d-block mb-2"></i>
          <h3 class="h5 fw-bold text-dark">Nenhum período de matrícula ativo</h3>
          <p class="mb-0">Quando a secretaria abrir um novo semestre, as disciplinas disponíveis aparecerão aqui.</p>
        </div>
        ${this.renderPaymentsSection(payments)}
      `;
      this.bindPaymentEvents(root, payments);
      return;
    }

    const [subjectsRes, enrollRes] = await Promise.all([
      sb
        .from('subjects')
        .select('*, courses(name), professors:profiles!subjects_professor_id_fkey(full_name)')
        .eq('term_id', term.id)
        .eq('status', 'open')
        .order('code'),
      sb
        .from('enrollments')
        .select('*, subjects(id,code,name,credits,professor_id,professors:profiles!subjects_professor_id_fkey(full_name))')
        .eq('term_id', term.id)
        .eq('student_id', profile.id)
        .neq('status', 'cancelled')
    ]);

    if (subjectsRes.error || enrollRes.error) {
      throw subjectsRes.error || enrollRes.error;
    }

    const subjects = subjectsRes.data;
    const enrollments = enrollRes.data;
    const primary = enrollments.filter((x) => x.option_type === 'primary');
    const alternative = enrollments.filter((x) => x.option_type === 'alternative');

    // Determine enrollment window status for inline banner
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const termStart = new Date(`${term.start_date}T00:00:00`);
    const termEnd   = new Date(`${term.end_date}T00:00:00`);
    const periodOpen = today >= termStart && today <= termEnd;
    const periodBanner = !periodOpen
      ? `<div class="alert alert-warning d-flex align-items-center gap-2 mb-4" role="alert">
           <i class="bi bi-exclamation-triangle-fill fs-5"></i>
           <span>
             ${today < termStart
               ? `O período de matrícula ainda não abriu. Início previsto: <strong>${UI.date(term.start_date)}</strong>.`
               : `O período de matrícula encerrou em <strong>${UI.date(term.end_date)}</strong>.`}
           </span>
         </div>`
      : '';

    root.innerHTML = `
      ${periodBanner}
      <div class="mb-4">
        <div class="page-header mb-3">
          <div>
            <h2 class="h3 fw-bold mb-1">Olá, ${UI.escape(profile.full_name || 'aluno')}!</h2>
            <p class="text-secondary mb-0">
              Selecione suas disciplinas para <span class="badge badge-soft rounded-pill ms-1">${UI.escape(term.name)}</span>
              <span class="text-secondary small ms-2"><i class="bi bi-calendar3 me-1"></i>${UI.date(term.start_date)} – ${UI.date(term.end_date)}</span>
            </p>
          </div>
        </div>

        <div class="row g-3">
          <div class="col-md-4">
            <div class="stat">
              <div>
                <div class="text-secondary small fw-medium">1ª opção</div>
                <div class="number">${primary.length}/4</div>
              </div>
              <div class="stat-icon"><i class="bi bi-bookmark-check"></i></div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="stat">
              <div>
                <div class="text-secondary small fw-medium">Alternativas</div>
                <div class="number">${alternative.length}/2</div>
              </div>
              <div class="stat-icon"><i class="bi bi-bookmark-plus"></i></div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="stat">
              <div>
                <div class="text-secondary small fw-medium">Vagas reservadas</div>
                <div class="number">${enrollments.length}/6</div>
              </div>
              <div class="stat-icon"><i class="bi bi-check2-circle"></i></div>
            </div>
          </div>
        </div>
      </div>

      <div class="card panel mb-4">
        <div class="card-header py-3 d-flex justify-content-between align-items-center">
          <h3 class="h5 fw-bold mb-0"><i class="bi bi-list-check me-2 text-primary"></i>Minhas escolhas</h3>
          <span class="badge badge-soft rounded-pill">${enrollments.length} selecionada(s)</span>
        </div>
        <div class="card-body">
          ${enrollments.length ? `
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Disciplina</th>
                    <th>Tipo</th>
                    <th>Professor</th>
                    <th class="text-end">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  ${enrollments.map((e) => `
                    <tr>
                      <td>
                        <span class="badge badge-soft me-2">${UI.escape(e.subjects.code)}</span>
                        <span class="fw-medium">${UI.escape(e.subjects.name)}</span>
                      </td>
                      <td>
                        <span class="badge rounded-pill ${e.option_type === 'primary' ? 'badge-soft' : 'text-bg-light border'}">
                          ${e.option_type === 'primary' ? '1ª opção' : 'Alternativa'}
                        </span>
                      </td>
                      <td class="text-secondary">${UI.escape(e.subjects.professors?.full_name || 'A definir')}</td>
                      <td class="text-end">
                        <button class="btn btn-outline-danger btn-sm" data-cancel="${e.id}">
                          <i class="bi bi-x-circle me-1"></i>Cancelar
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<p class="empty-state mb-0"><i class="bi bi-inbox me-2"></i>Você ainda não selecionou disciplinas.</p>'}
        </div>
      </div>

      <div class="card panel">
        <div class="card-header py-3 d-flex justify-content-between align-items-center">
          <h3 class="h5 fw-bold mb-0"><i class="bi bi-grid me-2 text-primary"></i>Disciplinas disponíveis</h3>
          <span class="text-secondary small">${subjects.length} aberta(s)</span>
        </div>
        <div class="card-body">
          <div class="row g-3">
            ${subjects.map((s) => {
              const enrolled = enrollments.some((e) => e.subject_id === s.id);
              const count = s.enrolled_count ?? 0;
              const full = count >= 60;

              return `
                <div class="col-lg-6">
                  <div class="subject-card d-flex flex-column justify-content-between">
                    <div>
                      <div class="d-flex justify-content-between align-items-center">
                        <span class="badge badge-soft">${UI.escape(s.code)}</span>
                        <span class="small text-secondary"><i class="bi bi-people me-1"></i>${count}/60 vagas</span>
                      </div>
                      <h4 class="h6 fw-bold mt-2 mb-1">${UI.escape(s.name)}</h4>
                      <p class="small text-secondary mb-3">
                        ${UI.escape(s.courses?.name || 'Curso')} • ${s.credits} créditos • ${UI.escape(s.professors?.full_name || 'Professor a definir')}
                      </p>
                    </div>
                    <div>
                      ${enrolled
                        ? '<span class="badge text-bg-success-subtle text-success rounded-pill px-3 py-2"><i class="bi bi-check-circle me-1"></i>Já selecionada</span>'
                        : full
                          ? '<span class="badge text-bg-danger-subtle text-danger rounded-pill px-3 py-2"><i class="bi bi-exclamation-circle me-1"></i>Turma lotada</span>'
                          : `
                            <div class="d-flex gap-2">
                              <button class="btn btn-primary btn-sm" data-enroll="${s.id}" data-type="primary" ${primary.length >= 4 ? 'disabled' : ''}>
                                <i class="bi bi-plus-circle me-1"></i>1ª opção
                              </button>
                              <button class="btn btn-outline-primary btn-sm" data-enroll="${s.id}" data-type="alternative" ${alternative.length >= 2 ? 'disabled' : ''}>
                                Alternativa
                              </button>
                            </div>
                          `}
                    </div>
                  </div>
                </div>
              `;
            }).join('') || '<div class="col-12 empty-state"><i class="bi bi-journal-x me-2"></i>Nenhuma disciplina aberta para matrícula.</div>'}
          </div>
        </div>
      </div>

      <div class="mt-4">
        ${this.renderPaymentsSection(payments)}
      </div>
    `;

    root.querySelectorAll('[data-enroll]').forEach((b) => {
      b.onclick = () => this.enroll(profile, term, b.dataset.enroll, b.dataset.type);
    });

    root.querySelectorAll('[data-cancel]').forEach((b) => {
      b.onclick = () => this.cancel(b.dataset.cancel);
    });

    this.bindPaymentEvents(root, payments);
  },

  renderPaymentsSection(payments) {
    const totalAmount = payments.reduce((acc, p) => acc + Number(p.amount_total || 0), 0);
    const totalPaid = payments.reduce((acc, p) => acc + Number(p.amount_paid || 0), 0);
    const totalRemaining = Math.max(Number((totalAmount - totalPaid).toFixed(2)), 0);

    return `
      <div class="card panel">
        <div class="card-header py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h3 class="h5 fw-bold mb-0"><i class="bi bi-qr-code-scan me-2 text-primary"></i>Pagamentos e PIX</h3>
            <small class="text-secondary">Acompanhe o que já foi pago e o valor restante após o encerramento do semestre.</small>
          </div>
          <span class="badge badge-soft rounded-pill">${payments.length} cobrança(s)</span>
        </div>
        <div class="card-body">
          <div class="row g-3 mb-4">
            <div class="col-md-4">
              <div class="stat">
                <div>
                  <div class="text-secondary small fw-medium">Total cobrado</div>
                  <div class="number">${UI.currency(totalAmount)}</div>
                </div>
                <div class="stat-icon"><i class="bi bi-receipt"></i></div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="stat">
                <div>
                  <div class="text-secondary small fw-medium">Já pago</div>
                  <div class="number text-success">${UI.currency(totalPaid)}</div>
                </div>
                <div class="stat-icon text-success bg-success-subtle"><i class="bi bi-check-circle"></i></div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="stat">
                <div>
                  <div class="text-secondary small fw-medium">Ainda deve ser pago</div>
                  <div class="number ${totalRemaining > 0 ? 'text-danger' : 'text-success'}">${UI.currency(totalRemaining)}</div>
                </div>
                <div class="stat-icon ${totalRemaining > 0 ? 'text-danger bg-danger-subtle' : 'text-success bg-success-subtle'}">
                  <i class="bi ${totalRemaining > 0 ? 'bi-exclamation-circle' : 'bi-shield-check'}"></i>
                </div>
              </div>
            </div>
          </div>

          ${payments.length ? payments.map((p) => {
            const total = Number(p.amount_total || 0);
            const paid = Number(p.amount_paid || 0);
            const remaining = Math.max(Number((total - paid).toFixed(2)), 0);
            const percent = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 100;
            const subjects = Array.isArray(p.subjects_snapshot) ? p.subjects_snapshot : [];
            const transactions = [...(p.payment_transactions || [])].sort(
              (a, b) => new Date(b.created_at) - new Date(a.created_at)
            );
            const statusMap = {
              pending: { label: 'Aguardando pagamento', cls: 'text-bg-warning-subtle text-warning border border-warning-subtle' },
              partial: { label: 'Pago parcialmente', cls: 'text-bg-info-subtle text-info border border-info-subtle' },
              paid: { label: 'Quitado', cls: 'text-bg-success-subtle text-success' }
            };
            const st = statusMap[p.status] || statusMap.pending;
            const isValidPix = p.pix_code ? Pix.verifyCrc(p.pix_code) : false;

            return `
              <div class="payment-card p-3 p-md-4 mb-3">
                <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                  <div>
                    <h4 class="h6 fw-bold mb-1">
                      Semestre <span class="badge badge-soft ms-1">${UI.escape(p.terms?.name || '')}</span>
                    </h4>
                    <div class="small text-secondary">
                      ${p.total_credits} crédito(s) confirmado(s) × ${UI.currency(p.credit_value)} por crédito
                    </div>
                  </div>
                  <span class="badge rounded-pill ${st.cls} px-3 py-2">${st.label}</span>
                </div>

                <div class="row g-2 mb-3 small">
                  <div class="col-sm-4">
                    <div class="p-2 rounded bg-light border">
                      <div class="text-secondary">Valor total</div>
                      <div class="fw-bold fs-6">${UI.currency(total)}</div>
                    </div>
                  </div>
                  <div class="col-sm-4">
                    <div class="p-2 rounded bg-success-subtle border border-success-subtle">
                      <div class="text-success">O que foi pago</div>
                      <div class="fw-bold fs-6 text-success">${UI.currency(paid)}</div>
                    </div>
                  </div>
                  <div class="col-sm-4">
                    <div class="p-2 rounded ${remaining > 0 ? 'bg-warning-subtle border border-warning-subtle' : 'bg-light border'}">
                      <div class="${remaining > 0 ? 'text-dark' : 'text-secondary'}">Ainda deve ser pago</div>
                      <div class="fw-bold fs-6 ${remaining > 0 ? 'text-danger' : 'text-success'}">${UI.currency(remaining)}</div>
                    </div>
                  </div>
                </div>

                <div class="progress payment-progress mb-3" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
                  <div class="progress-bar ${remaining === 0 ? 'bg-success' : 'bg-primary'}" style="width: ${percent}%"></div>
                </div>

                ${subjects.length ? `
                  <div class="mb-3">
                    <div class="small fw-semibold text-secondary mb-2">Disciplinas confirmadas na cobrança:</div>
                    <div class="d-flex flex-wrap gap-2">
                      ${subjects.map((s) => `
                        <span class="badge rounded-pill text-bg-light border text-dark fw-normal px-3 py-2">
                          <strong>${UI.escape(s.code)}</strong> • ${UI.escape(s.name)} (${s.credits} cr. — ${UI.currency(s.subtotal)})
                        </span>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}

                ${remaining > 0 && p.pix_code ? `
                  <div class="border rounded-3 p-3 bg-light-subtle mt-3">
                    <div class="d-flex flex-column flex-md-row gap-3 align-items-center align-items-md-start">
                      <div class="pix-qr-box" data-qr-target="${p.id}"></div>
                      <div class="flex-grow-1 w-100">
                        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                          <span class="fw-bold text-primary">
                            <i class="bi bi-lightning-charge-fill me-1"></i>PIX para pagamento do saldo restante (${UI.currency(remaining)})
                          </span>
                          ${isValidPix ? '<span class="badge text-bg-success-subtle text-success rounded-pill"><i class="bi bi-patch-check me-1"></i>BR Code válido</span>' : ''}
                        </div>
                        <div class="small text-secondary mb-2">
                          Chave PIX: <code>${UI.escape(p.pix_key)}</code> • TXID: <code>${UI.escape(p.pix_txid)}</code>
                        </div>
                        <label class="form-label small fw-semibold text-secondary mb-1">PIX Copia e Cola</label>
                        <div class="input-group input-group-sm mb-2">
                          <input type="text" class="form-control pix-code-input" value="${UI.escape(p.pix_code)}" readonly aria-label="Código PIX Copia e Cola">
                          <button class="btn btn-primary" type="button" data-copy-pix="${UI.escape(p.pix_code)}">
                            <i class="bi bi-clipboard me-1"></i>Copiar código PIX
                          </button>
                        </div>
                        <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-2">
                          ${p.student_notified_at
                            ? `<span class="small text-primary fw-medium"><i class="bi bi-check2-all me-1"></i>Secretaria notificada em ${UI.datetime(p.student_notified_at)}</span>`
                            : `<button type="button" class="btn btn-sm btn-outline-success" data-notify-payment="${p.id}">
                                 <i class="bi bi-send-check me-1"></i>Já paguei via PIX (avisar secretaria)
                               </button>`}
                          <span class="small text-secondary">Escaneie o QR Code ou cole o código no app do seu banco.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ` : remaining > 0 ? `
                  <div class="alert alert-warning d-flex align-items-center gap-2 mb-0 py-2">
                    <i class="bi bi-exclamation-triangle-fill"></i>
                    <span>Saldo pendente de ${UI.currency(remaining)}. Aguarde a geração do código PIX pela secretaria.</span>
                  </div>
                ` : `
                  <div class="alert alert-success d-flex align-items-center gap-2 mb-0 py-2">
                    <i class="bi bi-check-circle-fill"></i>
                    <span>Semestre quitado! Nenhum valor pendente para este período.</span>
                  </div>
                `}

                <div class="mt-3 pt-3 border-top">
                  <div class="small fw-semibold text-secondary mb-2">
                    <i class="bi bi-clock-history me-1"></i>Histórico de pagamentos realizados
                  </div>
                  ${transactions.length ? `
                    <div class="table-responsive">
                      <table class="table table-sm mb-0">
                        <thead>
                          <tr>
                            <th>Data</th>
                            <th>Método</th>
                            <th>Observação</th>
                            <th class="text-end">Valor pago</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${transactions.map((t) => `
                            <tr>
                              <td class="text-secondary">${UI.datetime(t.created_at)}</td>
                              <td><span class="badge badge-soft text-uppercase">${UI.escape(t.method)}</span></td>
                              <td class="text-secondary">${UI.escape(t.note || 'Pagamento registrado')}</td>
                              <td class="text-end fw-semibold text-success">${UI.currency(t.amount)}</td>
                            </tr>
                          `).join('')}
                        </tbody>
                      </table>
                    </div>
                  ` : '<p class="small text-secondary mb-0">Nenhum pagamento registrado até o momento.</p>'}
                </div>
              </div>
            `;
          }).join('') : `
            <p class="empty-state mb-0">
              <i class="bi bi-receipt me-2"></i>Nenhuma cobrança gerada até o momento. Os códigos PIX são gerados quando a secretaria finaliza o semestre.
            </p>
          `}
        </div>
      </div>
    `;
  },

  bindPaymentEvents(root, payments) {
    payments.forEach((p) => {
      const remaining = Math.max(Number((Number(p.amount_total || 0) - Number(p.amount_paid || 0)).toFixed(2)), 0);
      if (remaining > 0 && p.pix_code) {
        const qrEl = root.querySelector(`[data-qr-target="${p.id}"]`);
        Pix.renderQr(qrEl, p.pix_code);
      }
    });

    root.querySelectorAll('[data-copy-pix]').forEach((b) => {
      b.onclick = () => Pix.copyCode(b.dataset.copyPix, b);
    });

    root.querySelectorAll('[data-notify-payment]').forEach((b) => {
      b.onclick = async () => {
        const { error } = await sb.rpc('notify_pix_payment', { p_payment_id: b.dataset.notifyPayment });
        if (error) {
          UI.appMessage(error.message, 'danger');
        } else {
          UI.appMessage('Aviso de pagamento enviado à secretaria.');
          await App.render();
        }
      };
    });
  },

  async enroll(profile, term, subject, type) {
    // Client-side date guard: give a clear message before hitting the trigger
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(`${term.start_date}T00:00:00`);
    const end   = new Date(`${term.end_date}T00:00:00`);

    if (today < start) {
      UI.appMessage(
        `O período de matrícula para ${term.name} começa em ${UI.date(term.start_date)}.`,
        'warning'
      );
      document.querySelector('#app-message').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (today > end) {
      UI.appMessage(
        `O período de matrícula para ${term.name} encerrou em ${UI.date(term.end_date)}.`,
        'warning'
      );
      document.querySelector('#app-message').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const { error } = await sb.from('enrollments').insert({
      student_id: profile.id,
      term_id: term.id,
      subject_id: subject,
      option_type: type
    });

    if (error) {
      // Map known trigger / RLS messages to friendly Portuguese text
      const friendlyMessages = {
        'Período de matrícula não está ativo.': 'O período de matrícula não está ativo no momento.',
        'Fora das datas do período de matrícula.': `Matrícula só é permitida entre ${UI.date(term.start_date)} e ${UI.date(term.end_date)}.`,
        'Disciplina não disponível para matrícula.': 'Esta disciplina não está disponível para matrícula.',
        'Disciplina lotada (limite de 60 alunos).': 'Esta disciplina já atingiu o limite de 60 alunos.',
        'Limite de opções desse tipo atingido.': type === 'primary'
          ? 'Você já selecionou 4 disciplinas como 1ª opção (limite máximo).'
          : 'Você já selecionou 2 disciplinas alternativas (limite máximo).',
        'Limite de 6 disciplinas no semestre atingido.': 'Você atingiu o limite de 6 disciplinas no semestre.',
        'Você só pode registrar sua própria matrícula.': 'Operação não permitida para este perfil.',
      };

      const knownMsg = Object.keys(friendlyMessages).find((k) => error.message?.includes(k));
      const displayMsg = knownMsg
        ? friendlyMessages[knownMsg]
        : error.message?.includes('row-level security')
          ? 'Você não tem permissão para realizar esta matrícula. Verifique se seu perfil é o de aluno.'
          : (error.message || 'Erro ao tentar realizar a matrícula.');

      UI.appMessage(displayMsg, 'danger');
      document.querySelector('#app-message').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      UI.appMessage('Matrícula registrada. O sistema de cobranças foi notificado.');
      document.querySelector('#app-message').scrollIntoView({ behavior: 'smooth', block: 'center' });
      await App.render();
    }
  },

  async cancel(id) {
    if (!confirm('Deseja cancelar esta matrícula?')) return;

    const { error } = await sb
      .from('enrollments')
      .update({ status: 'cancelled' })
      .eq('id', id);

    if (error) {
      UI.appMessage(error.message, 'danger');
    } else {
      UI.appMessage('Matrícula cancelada.');
      await App.render();
    }
  }
};
