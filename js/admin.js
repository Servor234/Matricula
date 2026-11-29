window.AdminView = {
  async render(profile) {
    if (profile?.role !== 'admin') return;

    const root = document.querySelector('#dashboard');

    const [terms, courses, profiles, subjects] = await Promise.all([
      sb.from('terms').select('*').order('start_date', { ascending: false }),
      sb.from('courses').select('*').order('name'),
      sb.from('profiles').select('id,full_name,email,role').order('full_name'),
      sb
        .from('subjects')
        .select('*, courses(name), professors:profiles!subjects_professor_id_fkey(full_name), terms(name)')
        .order('code')
    ]);

    for (const r of [terms, courses, profiles, subjects]) {
      if (r.error) throw r.error;
    }

    const termList = terms.data;
    const courseList = courses.data;
    const profList = profiles.data.filter((p) => p.role === 'professor');
    const studentList = profiles.data.filter((p) => p.role === 'student');
    const allUsers = profiles.data.filter((p) => p.id !== profile.id);

    const termOptions = termList
      .map((t) => `<option value="${t.id}">${UI.escape(t.name)}</option>`)
      .join('');
    const courseOptions = courseList
      .map((c) => `<option value="${c.id}">${UI.escape(c.name)}</option>`)
      .join('');
    const profOptions = profList
      .map((p) => `<option value="${p.id}">${UI.escape(p.full_name || p.email)}</option>`)
      .join('');

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="h3 fw-bold mb-1"><i class="bi bi-shield-check me-2 text-primary"></i>Painel da secretaria</h2>
          <p class="text-secondary mb-0">Gerencie semestres, cursos, disciplinas e períodos de matrícula.</p>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-md-3">
          <div class="stat">
            <div>
              <div class="small text-secondary fw-medium">Semestres</div>
              <div class="number">${termList.length}</div>
            </div>
            <div class="stat-icon"><i class="bi bi-calendar3"></i></div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="stat">
            <div>
              <div class="small text-secondary fw-medium">Cursos</div>
              <div class="number">${courseList.length}</div>
            </div>
            <div class="stat-icon"><i class="bi bi-award"></i></div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="stat">
            <div>
              <div class="small text-secondary fw-medium">Disciplinas</div>
              <div class="number">${subjects.data.length}</div>
            </div>
            <div class="stat-icon"><i class="bi bi-journal-bookmark"></i></div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="stat">
            <div>
              <div class="small text-secondary fw-medium">Usuários</div>
              <div class="number">${profiles.data.length}</div>
            </div>
            <div class="stat-icon"><i class="bi bi-people"></i></div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-lg-6">
          <div class="card panel h-100">
            <div class="card-header py-3">
              <h3 class="h5 fw-bold mb-0"><i class="bi bi-calendar-plus me-2 text-primary"></i>Criar semestre</h3>
            </div>
            <div class="card-body">
              <form id="term-form">
                <label class="form-label small fw-semibold text-secondary">Nome</label>
                <input class="form-control mb-2" name="name" placeholder="2027/1" required>
                <div class="row">
                  <div class="col">
                    <label class="form-label small fw-semibold text-secondary">Início</label>
                    <input class="form-control mb-2" type="date" name="start_date" required>
                  </div>
                  <div class="col">
                    <label class="form-label small fw-semibold text-secondary">Fim</label>
                    <input class="form-control mb-2" type="date" name="end_date" required>
                  </div>
                </div>
                <button class="btn btn-primary mt-2"><i class="bi bi-plus-lg me-1"></i>Criar semestre</button>
              </form>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card panel h-100">
            <div class="card-header py-3">
              <h3 class="h5 fw-bold mb-0"><i class="bi bi-book me-2 text-primary"></i>Cadastrar curso</h3>
            </div>
            <div class="card-body">
              <form id="course-form">
                <label class="form-label small fw-semibold text-secondary">Nome do curso</label>
                <input class="form-control mb-2" name="name" required>
                <label class="form-label small fw-semibold text-secondary">Créditos totais</label>
                <input class="form-control mb-2" name="credits" type="number" min="1" required>
                <button class="btn btn-primary mt-2"><i class="bi bi-plus-lg me-1"></i>Cadastrar curso</button>
              </form>
            </div>
          </div>
        </div>

        <div class="col-lg-12">
          <div class="card panel">
            <div class="card-header py-3">
              <h3 class="h5 fw-bold mb-0"><i class="bi bi-journal-plus me-2 text-primary"></i>Cadastrar disciplina</h3>
            </div>
            <div class="card-body">
              <form id="subject-form" class="row g-2">
                <div class="col-md-2">
                  <input class="form-control" name="code" placeholder="Código" required>
                </div>
                <div class="col-md-3">
                  <input class="form-control" name="name" placeholder="Nome da disciplina" required>
                </div>
                <div class="col-md-2">
                  <select class="form-select" name="course_id" required>
                    <option value="">Curso</option>
                    ${courseOptions}
                  </select>
                </div>
                <div class="col-md-2">
                  <select class="form-select" name="term_id" required>
                    <option value="">Semestre</option>
                    ${termOptions}
                  </select>
                </div>
                <div class="col-md-2">
                  <select class="form-select" name="professor_id">
                    <option value="">Professor</option>
                    ${profOptions}
                  </select>
                </div>
                <div class="col-md-1">
                  <input class="form-control" type="number" min="1" max="20" name="credits" value="4" title="Créditos">
                </div>
                <div class="col-12 mt-3">
                  <button class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Criar disciplina</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div class="col-12">
          <div class="card panel">
            <div class="card-header py-3 d-flex justify-content-between align-items-center">
              <h3 class="h5 fw-bold mb-0"><i class="bi bi-calendar-range me-2 text-primary"></i>Semestres</h3>
              <span class="badge badge-soft rounded-pill">${termList.length} cadastrado(s)</span>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Semestre</th>
                      <th>Período</th>
                      <th>Status</th>
                      <th class="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${termList.map((t) => `
                      <tr>
                        <td class="fw-semibold">${UI.escape(t.name)}</td>
                        <td class="text-secondary">${UI.date(t.start_date)} – ${UI.date(t.end_date)}</td>
                        <td>
                          <span class="badge rounded-pill ${t.is_active ? 'text-bg-success-subtle text-success' : 'text-bg-light border text-secondary'}">
                            ${t.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td class="text-end">
                          <button class="btn btn-sm btn-outline-primary" data-activate="${t.id}">
                            <i class="bi bi-play-circle me-1"></i>Ativar matrícula
                          </button>
                          <button class="btn btn-sm btn-outline-secondary ms-1" data-close="${t.id}">
                            <i class="bi bi-check2-all me-1"></i>Encerrar e avaliar
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12">
          <div class="card panel">
            <div class="card-header py-3 d-flex justify-content-between align-items-center">
              <h3 class="h5 fw-bold mb-0"><i class="bi bi-journals me-2 text-primary"></i>Disciplinas cadastradas</h3>
              <span class="badge badge-soft rounded-pill">${subjects.data.length} disciplina(s)</span>
            </div>
            <div class="card-body table-responsive">
              <table class="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Disciplina</th>
                    <th>Curso</th>
                    <th>Semestre</th>
                    <th>Professor</th>
                    <th>Inscritos</th>
                    <th>Status</th>
                    <th class="text-end">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  ${subjects.data.map((s) => `
                    <tr>
                      <td><span class="badge badge-soft">${UI.escape(s.code)}</span></td>
                      <td class="fw-medium">${UI.escape(s.name)}</td>
                      <td class="text-secondary">${UI.escape(s.courses?.name || '')}</td>
                      <td class="text-secondary">${UI.escape(s.terms?.name || '')}</td>
                      <td class="text-secondary">${UI.escape(s.professors?.full_name || '—')}</td>
                      <td>${s.enrolled_count ?? 0}/60</td>
                      <td><span class="badge rounded-pill text-bg-light border text-secondary">${UI.escape(s.status)}</span></td>
                      <td class="text-end">
                        <button class="btn btn-sm btn-outline-danger" data-delete-subject="${s.id}">
                          <i class="bi bi-trash me-1"></i>Remover
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card panel h-100">
            <div class="card-header py-3 d-flex justify-content-between align-items-center">
              <h3 class="h5 fw-bold mb-0"><i class="bi bi-award me-2 text-primary"></i>Cursos cadastrados</h3>
              <span class="badge badge-soft rounded-pill">${courseList.length} curso(s)</span>
            </div>
            <div class="card-body">
              ${courseList.length ? `
                <div class="table-responsive">
                  <table class="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Curso</th>
                        <th>Créditos</th>
                        <th class="text-end">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${courseList.map((c) => `
                        <tr>
                          <td class="fw-medium">${UI.escape(c.name)}</td>
                          <td class="text-secondary">${c.credits}</td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-outline-danger" data-delete-course="${c.id}">
                              <i class="bi bi-trash me-1"></i>Remover
                            </button>
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              ` : '<p class="empty-state mb-0"><i class="bi bi-inbox me-2"></i>Nenhum curso cadastrado.</p>'}
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card panel h-100">
            <div class="card-header py-3 d-flex justify-content-between align-items-center">
              <h3 class="h5 fw-bold mb-0"><i class="bi bi-mortarboard me-2 text-primary"></i>Alunos cadastrados</h3>
              <span class="badge badge-soft rounded-pill">${studentList.length} aluno(s)</span>
            </div>
            <div class="card-body">
              ${studentList.length ? `
                <div class="table-responsive">
                  <table class="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Aluno</th>
                        <th>E-mail</th>
                        <th class="text-end">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${studentList.map((s) => `
                        <tr>
                          <td class="fw-medium">${UI.escape(s.full_name || 'Sem nome')}</td>
                          <td class="text-secondary">${UI.escape(s.email)}</td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-outline-danger" data-delete-student="${s.id}">
                              <i class="bi bi-trash me-1"></i>Remover
                            </button>
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              ` : '<p class="empty-state mb-0"><i class="bi bi-person-dash me-2"></i>Nenhum aluno cadastrado.</p>'}
            </div>
          </div>
        </div>
      </div>

        <div class="col-12">
          <div class="card panel">
            <div class="card-header py-3 d-flex justify-content-between align-items-center">
              <h3 class="h5 fw-bold mb-0"><i class="bi bi-person-gear me-2 text-primary"></i>Gerenciar perfis de usuário</h3>
              <span class="badge badge-soft rounded-pill">${allUsers.length} usuário(s)</span>
            </div>
            <div class="card-body">
              ${allUsers.length ? `
                <div class="table-responsive">
                  <table class="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Nome</th>
                        <th>E-mail</th>
                        <th>Perfil atual</th>
                        <th class="text-end">Alterar para</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${allUsers.map((u) => {
                        const roleLabel = { student: 'Aluno', professor: 'Professor', admin: 'Admin' };
                        const badgeClass = {
                          student: 'badge-soft',
                          professor: 'text-bg-warning-subtle text-warning border border-warning-subtle',
                          admin: 'text-bg-danger-subtle text-danger border border-danger-subtle'
                        }[u.role] || 'badge-soft';

                        const buttons = [];
                        if (u.role !== 'student') {
                          buttons.push(`<button class="btn btn-sm btn-outline-primary" data-promote="${u.id}" data-role="student"><i class="bi bi-mortarboard me-1"></i>Aluno</button>`);
                        }
                        if (u.role !== 'professor') {
                          buttons.push(`<button class="btn btn-sm btn-outline-warning" data-promote="${u.id}" data-role="professor"><i class="bi bi-person-workspace me-1"></i>Professor</button>`);
                        }
                        if (u.role !== 'admin') {
                          buttons.push(`<button class="btn btn-sm btn-outline-danger" data-promote="${u.id}" data-role="admin"><i class="bi bi-shield-check me-1"></i>Admin</button>`);
                        }

                        return `
                          <tr>
                            <td class="fw-medium">${UI.escape(u.full_name || 'Sem nome')}</td>
                            <td class="text-secondary">${UI.escape(u.email)}</td>
                            <td><span class="badge rounded-pill ${badgeClass}">${roleLabel[u.role] || u.role}</span></td>
                            <td class="text-end">
                              <div class="d-flex gap-2 justify-content-end flex-wrap">
                                ${buttons.join('')}
                              </div>
                            </td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              ` : '<p class="empty-state mb-0"><i class="bi bi-people me-2"></i>Nenhum outro usuário cadastrado.</p>'}
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#term-form').onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const { error } = await sb.from('terms').insert({
        name: f.get('name'),
        start_date: f.get('start_date'),
        end_date: f.get('end_date'),
        is_active: false
      });

      if (error) {
        UI.appMessage(error.message, 'danger');
      } else {
        UI.appMessage('Semestre criado.');
        await App.render();
      }
    };

    root.querySelector('#course-form').onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const { error } = await sb.from('courses').insert({
        name: f.get('name'),
        credits: Number(f.get('credits'))
      });

      if (error) {
        UI.appMessage(error.message, 'danger');
      } else {
        UI.appMessage('Curso cadastrado.');
        await App.render();
      }
    };

    root.querySelector('#subject-form').onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const { error } = await sb.from('subjects').insert({
        code: f.get('code'),
        name: f.get('name'),
        course_id: f.get('course_id'),
        term_id: f.get('term_id'),
        professor_id: f.get('professor_id') || null,
        credits: Number(f.get('credits')),
        status: 'open'
      });

      if (error) {
        UI.appMessage(error.message, 'danger');
      } else {
        UI.appMessage('Disciplina cadastrada.');
        await App.render();
      }
    };

    root.querySelectorAll('[data-activate]').forEach((b) => {
      b.onclick = async () => {
        const off = await sb.from('terms').update({ is_active: false }).neq('id', b.dataset.activate);
        if (off.error) {
          UI.appMessage(off.error.message, 'danger');
          return;
        }

        const { error } = await sb.from('terms').update({ is_active: true }).eq('id', b.dataset.activate);
        if (error) {
          UI.appMessage(error.message, 'danger');
        } else {
          UI.appMessage('Semestre ativado.');
          await App.render();
        }
      };
    });

    root.querySelectorAll('[data-close]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('Encerrar o período e cancelar disciplinas com menos de 3 alunos?')) return;

        const { data, error } = await sb.rpc('close_enrollment_period', { p_term_id: b.dataset.close });
        if (error) {
          UI.appMessage(error.message, 'danger');
        } else {
          UI.appMessage(`Período encerrado. ${data} disciplina(s) cancelada(s) por baixa procura.`);
          await App.render();
        }
      };
    });

    root.querySelectorAll('[data-delete-course]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('Deseja remover este curso?')) return;

        const { error } = await sb.from('courses').delete().eq('id', b.dataset.deleteCourse);
        if (error) {
          const msg = error.code === '23503'
            ? 'Não é possível remover o curso porque existem disciplinas vinculadas a ele.'
            : error.message;
          UI.appMessage(msg, 'danger');
        } else {
          UI.appMessage('Curso removido.');
          await App.render();
        }
      };
    });

    root.querySelectorAll('[data-delete-student]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('Deseja remover este aluno e suas matrículas?')) return;

        const { error } = await sb
          .from('profiles')
          .delete()
          .eq('id', b.dataset.deleteStudent)
          .eq('role', 'student');

        if (error) {
          UI.appMessage(error.message, 'danger');
        } else {
          UI.appMessage('Aluno removido.');
          await App.render();
        }
      };
    });

    root.querySelectorAll('[data-delete-subject]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('Deseja remover esta disciplina? As matrículas vinculadas também serão removidas.')) return;

        const { error } = await sb.from('subjects').delete().eq('id', b.dataset.deleteSubject);
        if (error) {
          UI.appMessage(error.message, 'danger');
        } else {
          UI.appMessage('Disciplina removida.');
          await App.render();
        }
      };
    });

    root.querySelectorAll('[data-promote]').forEach((b) => {
      b.onclick = async () => {
        const newRole = b.dataset.role;
        const labels = { student: 'aluno', professor: 'professor', admin: 'administrador' };
        const label = labels[newRole] || newRole;
        if (!confirm(`Deseja alterar o perfil deste usuário para ${label}?`)) return;

        const { error } = await sb
          .from('profiles')
          .update({ role: newRole })
          .eq('id', b.dataset.promote);

        if (error) {
          UI.appMessage(error.message, 'danger');
        } else {
          UI.appMessage(`Perfil atualizado para ${label}.`);
          await App.render();
        }
      };
    });
  }
};
