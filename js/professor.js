window.ProfessorView = {
  async render(profile) {
    const root = document.querySelector('#dashboard');
    const { data: subjects, error } = await sb
      .from('subjects')
      .select('*, terms(name), courses(name)')
      .eq('professor_id', profile.id)
      .order('code');

    if (error) throw error;

    let html = `
      <div class="page-header">
        <div>
          <h2 class="h3 fw-bold mb-1"><i class="bi bi-easel2 me-2 text-primary"></i>Área do professor</h2>
          <p class="text-secondary mb-0">Consulte os alunos inscritos nas suas disciplinas.</p>
        </div>
        <span class="badge badge-soft rounded-pill px-3 py-2">${subjects.length} disciplina(s)</span>
      </div>
    `;

    if (!subjects.length) {
      html += `
        <div class="card panel p-4 empty-state">
          <i class="bi bi-journal-x fs-2 d-block mb-2"></i>
          Nenhuma disciplina atribuída ao seu perfil.
        </div>
      `;
    }

    for (const s of subjects) {
      const { data: rows, error: e } = await sb
        .from('enrollments')
        .select('student_id,option_type,status,profiles:profiles!enrollments_student_id_fkey(full_name,email)')
        .eq('subject_id', s.id)
        .eq('term_id', s.term_id)
        .neq('status', 'cancelled');

      if (e) throw e;

      html += `
        <div class="card panel mb-3">
          <div class="card-header py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h3 class="h5 fw-bold mb-1">
                <span class="badge badge-soft me-2">${UI.escape(s.code)}</span>${UI.escape(s.name)}
              </h3>
              <small class="text-secondary">
                <i class="bi bi-calendar3 me-1"></i>${UI.escape(s.terms?.name || '')}
                <span class="mx-1">•</span>
                <i class="bi bi-book me-1"></i>${UI.escape(s.courses?.name || '')}
              </small>
            </div>
            <span class="badge badge-soft rounded-pill px-3 py-2">
              <i class="bi bi-people me-1"></i>${rows.length} inscritos
            </span>
          </div>
          <div class="card-body">
            ${rows.length ? `
              <div class="table-responsive">
                <table class="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Aluno</th>
                      <th>E-mail</th>
                      <th>Tipo de opção</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rows.map((r) => `
                      <tr>
                        <td class="fw-medium">${UI.escape(r.profiles?.full_name || '')}</td>
                        <td class="text-secondary">${UI.escape(r.profiles?.email || '')}</td>
                        <td>
                          <span class="badge rounded-pill ${r.option_type === 'primary' ? 'badge-soft' : 'text-bg-light border'}">
                            ${r.option_type === 'primary' ? '1ª opção' : 'Alternativa'}
                          </span>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : '<p class="empty-state mb-0"><i class="bi bi-person-dash me-2"></i>Sem alunos inscritos.</p>'}
          </div>
        </div>
      `;
    }

    root.innerHTML = html;
  }
};
