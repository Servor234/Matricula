# Configuração do Supabase passo a passo

1. Acesse https://supabase.com e crie uma organização/projeto.
2. Anote a senha do banco que você definiu (não é usada diretamente no frontend).
3. No dashboard, navegue até **SQL Editor → New query**.
4. Abra `sql/schema.sql`, copie tudo e execute.
5. Vá a **Project Settings → API** (ou API Keys, conforme o dashboard) e copie a URL do projeto e a chave pública `anon`/`publishable`.
6. Coloque esses dois valores em `js/config.js`. A chave `service_role`/secret nunca deve ser exposta no JavaScript do navegador.
7. Em **Authentication → URL Configuration**, defina Site URL como URL de desenvolvimento (por exemplo, `http://localhost:5500`) e adicione essa URL às Redirect URLs se for necessário.
8. Se a confirmação por e-mail estiver ligada, valide o e-mail de cada usuário antes do login.
9. Crie usuário de secretaria pela tela de cadastro e promova-o com SQL: `update public.profiles set role='admin' where email='...';`.
10. Crie os usuários professores e promova cada perfil para `professor` via SQL. A secretaria então associa professor às disciplinas.
11. Teste com dois alunos: faça escolhas, cancelamento e confirme os contadores. Teste também disciplina com 3 alunos e outra com menos de 3 antes de encerrar.

## Verificação rápida do banco

```sql
select * from public.profiles;
select * from public.terms;
select * from public.subjects;
select * from public.enrollments;
select * from public.billing_notifications;
```

## Para deploy

- Configure o `SUPABASE_URL` e a chave pública no `js/config.js`.
- Hospede os arquivos estáticos (GitHub Pages/Netlify/Vercel).
- Ajuste Site URL e Redirect URLs do Supabase Auth para a URL publicada.
- Não use `service_role` no browser.
