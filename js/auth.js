(function () {
  const loginTab = document.querySelector('#login-tab');
  const signupTab = document.querySelector('#signup-tab');
  const loginForm = document.querySelector('#login-form');
  const signupForm = document.querySelector('#signup-form');
  const msg = document.querySelector('#auth-message');

  function showSignup(on) {
    loginForm.classList.toggle('d-none', on);
    signupForm.classList.toggle('d-none', !on);
    loginTab.classList.toggle('active', !on);
    signupTab.classList.toggle('active', on);
    msg.classList.add('d-none');
  }

  loginTab.onclick = () => showSignup(false);
  signupTab.onclick = () => showSignup(true);

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!supabaseConfigured) {
      UI.message(msg, 'Configure URL e chave do Supabase em js/config.js antes de entrar.', 'warning');
      return;
    }

    const { error } = await sb.auth.signInWithPassword({
      email: document.querySelector('#login-email').value,
      password: document.querySelector('#login-password').value
    });

    if (error) {
      UI.message(msg, error.message, 'danger');
    }
  });

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!supabaseConfigured) {
      UI.message(msg, 'Configure URL e chave do Supabase em js/config.js antes de criar conta.', 'warning');
      return;
    }

    const { data, error } = await sb.auth.signUp({
      email: document.querySelector('#signup-email').value,
      password: document.querySelector('#signup-password').value,
      options: {
        data: {
          full_name: document.querySelector('#signup-name').value
        }
      }
    });

    if (error) {
      UI.message(msg, error.message, 'danger');
    } else {
      UI.message(
        msg,
        data.session
          ? 'Conta criada!'
          : 'Conta criada. Verifique seu e-mail para confirmar o cadastro.',
        'success'
      );
    }
  });

  window.Auth = { showSignup };
})();
