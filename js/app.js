window.App = {
  async render() {
    const user = (await sb.auth.getUser()).data.user;
    if (!user) return;

    const profile = await UI.profile();
    const roleLabels = {
      admin: 'Secretaria',
      professor: 'Professor',
      student: 'Aluno'
    };
    const roleLabel = roleLabels[profile.role] || profile.role;

    document.querySelector('#auth-screen').classList.add('d-none');
    document.querySelector('#app').classList.remove('d-none');
    document.querySelector('#user-label').innerHTML = `<i class="bi bi-person-circle me-1"></i>${UI.escape(profile.full_name || user.email)} • ${UI.escape(roleLabel)}`;

    if (profile.role === 'admin') {
      await AdminView.render(profile);
    } else if (profile.role === 'professor') {
      await ProfessorView.render(profile);
    } else {
      await StudentView.render(profile);
    }
  },

  async start() {
    if (!supabaseConfigured) return;

    sb.auth.onAuthStateChange((event, session) => {
      if (session) {
        setTimeout(() => {
          this.render().catch((e) => UI.appMessage(e.message, 'danger'));
        }, 0);
      } else {
        document.querySelector('#auth-screen').classList.remove('d-none');
        document.querySelector('#app').classList.add('d-none');
      }
    });

    const { data } = await sb.auth.getSession();
    if (data.session) {
      await this.render();
    }
  }
};

document.querySelector('#logout-btn').onclick = async () => {
  await sb.auth.signOut();
};

App.start().catch(console.error);
