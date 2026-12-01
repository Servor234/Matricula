window.UI = {
  escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  },

  message(el, text, type = 'success') {
    el.textContent = text;
    el.className = `alert alert-${type}`;
    el.classList.remove('d-none');
    setTimeout(() => el.classList.add('d-none'), 6000);
  },

  appMessage(text, type = 'success') {
    this.message(document.querySelector('#app-message'), text, type);
  },

  date(value) {
    return value ? new Date(`${value}T00:00:00`).toLocaleDateString('pt-BR') : '—';
  },

  datetime(value) {
    return value
      ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
      : '—';
  },

  currency(value) {
    return Number(value || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  },

  async profile() {
    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', (await sb.auth.getUser()).data.user.id)
      .single();

    if (error) throw error;
    return data;
  },

  async activeTerm() {
    const { data, error } = await sb
      .from('terms')
      .select('*')
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async enrollments(termId) {
    return await sb
      .from('enrollments')
      .select('*, subjects(id,code,name,credits,professor_id,professors:profiles!subjects_professor_id_fkey(full_name)), students:profiles!enrollments_student_id_fkey(full_name)')
      .eq('term_id', termId);
  }
};
