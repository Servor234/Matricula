window.StudentView = {
  async render(profile) {
    const root = document.querySelector('#dashboard');
    const term = await UI.activeTerm();

    if (!term) {
      root.innerHTML = `
        <div class="card panel p-5 empty-state">
          <i class="bi bi-calendar-x fs-1 text-primary d-block mb-3"></i>
          <h2 class="h4 fw-bold text-dark">Área do aluno</h2>
          <p class="mb-0">Não há semestre com matrículas ativo no momento. Consulte a secretaria.</p>
        </div>
      `;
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
    `;

    root.querySelectorAll('[data-enroll]').forEach((b) => {
      b.onclick = () => this.enroll(profile, term, b.dataset.enroll, b.dataset.type);
    });

    root.querySelectorAll('[data-cancel]').forEach((b) => {
      b.onclick = () => this.cancel(b.dataset.cancel);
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
