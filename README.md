# Sistema de Matrículas — Laboratório 03 (DIW)

Protótipo web para apoiar o processo de matrícula semestral universitária. Implementado com HTML5, CSS3, JavaScript, Bootstrap 5 e Supabase (PostgreSQL + Supabase Auth + supabase-js).

## 1. Objetivo

Permitir que secretaria organize cursos, semestres, disciplinas e professores; estudantes escolham disciplinas durante o período de matrícula; e professores consultem as listas de inscritos.

## 2. Histórias de usuário

### Secretaria/Admin
- Como secretaria, quero cadastrar cursos com seus créditos para manter a estrutura curricular.
- Como secretaria, quero criar semestres e ativar um período de matrícula para que estudantes possam fazer suas escolhas.
- Como secretaria, quero cadastrar disciplinas por curso e semestre e atribuir professor.
- Como secretaria, quero encerrar o período e cancelar disciplinas com menos de três inscritos.
- Como secretaria, quero consultar os registros de disciplinas e seus números de inscritos.
- Como secretaria, quero receber o registro de notificação de cobrança gerado após matrícula, para que o processo de cobrança possa ser integrado.

### Estudante
- Como estudante, quero autenticar-me no sistema para acessar minhas matrículas.
- Como estudante, quero escolher até quatro disciplinas como 1ª opção e até duas alternativas.
- Como estudante, quero ver minhas escolhas e cancelar matrícula durante o período.
- Como estudante, quero visualizar vagas disponíveis e professores das disciplinas.

### Professor
- Como professor, quero entrar no sistema e consultar os alunos inscritos em cada disciplina que ministro.

## 3. Regras de negócio

1. Cada curso tem nome e créditos.
2. Cada semestre pode ter um período de matrícula ativo.
3. Estudante pode selecionar no máximo 4 disciplinas primárias e 2 alternativas (máximo total 6).
4. Disciplina aceita até 60 inscritos.
5. Ao encerrar o período, disciplina com 3 ou mais inscritos passa para `active`; com menos de 3 passa para `cancelled`.
6. Uma matrícula gera um registro na tabela `billing_notifications` (fila demonstrativa de integração com cobranças).
7. Professor visualiza inscritos nas disciplinas que estão atribuídas a ele.
8. Senhas são administradas pelo Supabase Auth; o protótipo não armazena senha na tabela de perfis.

## 4. Tecnologias

- HTML / CSS / JavaScript ES6 (sem framework)
- Bootstrap 5.3 via CDN
- Supabase JS v2 via CDN
- Supabase Auth e PostgreSQL

## 5. Estrutura

```text
index.html
css/styles.css
js/config.js                 # credenciais do Supabase (placeholders)
js/supabase-client.js        # cliente
js/auth.js                  # login e cadastro
js/ui.js                    # utilitários
js/student.js                # fluxo estudante
js/professor.js              # consulta de turmas
js/admin.js                  # secretaria/admin
js/app.js                    # inicialização/roteamento por papel
sql/schema.sql                # estrutura, triggers, RLS e RPC
 docs/                        # diagramas e orientações
```

## 6. Configuração local

1. Crie um projeto no Supabase.
2. Abra **SQL Editor** e execute o arquivo `sql/schema.sql` inteiro.
3. Em **Project Settings → API**, copie Project URL e a chave `anon`/`publishable`.
4. Edite `js/config.js` e substitua os placeholders pelas credenciais. Não inclua a chave `service_role` no navegador.
5. Abra a pasta com servidor local (VS Code Live Server, por exemplo). Evite abrir `index.html` diretamente por `file://`.
6. Cadastre uma conta pelo formulário. Confirme o e-mail caso a confirmação esteja habilitada.
7. Promova o usuário que será secretaria/admin no SQL Editor (substitua pelo e-mail):

```sql
update public.profiles
set role = 'admin'
where email = 'seu-email@exemplo.com';
```

8. Para habilitar um professor: crie a conta dele pela tela, depois no SQL Editor:

```sql
update public.profiles
set role = 'professor'
where email = 'email-do-professor@exemplo.com';
```

9. Faça login novamente para carregar o painel correto. No painel admin, crie curso, semestre, disciplinas e atribua professor.
10. Ative o semestre para permitir matrículas. O protótipo deixa apenas um semestre ativo via interface; se ativar outro diretamente no SQL, desative os demais.

## 7. Como usar

### Secretaria
- Criar semestre com datas.
- Cadastrar cursos.
- Cadastrar disciplinas, vinculando curso, semestre e professor.
- Ativar o período de matrícula.
- Encerrar o período: RPC `close_enrollment_period` aplica a regra de mínimo de 3 inscritos e desativa o semestre.

### Estudante
- Abrir o semestre ativo.
- Escolher botão **1ª opção** para até 4 escolhas e **Alternativa** para até 2.
- Cancelar escolha no botão correspondente.
- Limites de seleção e vagas também são validados no banco.

### Professor
- Ver as disciplinas atribuídas ao seu perfil e a lista de inscritos ativos.

## 8. Cobranças — integração demonstrativa

Cada nova matrícula cria uma linha em `billing_notifications` por trigger. É uma fila/evento interno demonstrativo, não envia dados para um sistema externo. A integração real exigiria endpoint/API, política de retry, autenticação e tratamento de confirmação.

## 9. Segurança e limitações

- Row Level Security (RLS) habilitada nas tabelas.
- O cadastro público cria perfil com papel `student`; papel `admin` ou `professor` deve ser atribuído pela administração via SQL Editor.
- O frontend utiliza somente a chave pública anon/publishable.
- Protótipo não possui edição de curso/disciplina, gestão avançada de currículo, horários/conflito de horários, relatórios ou fluxo de cobrança real.
- As regras de capacidade estão no trigger do banco. Em produção, teste cenários concorrentes de matrícula e use transação/lock para garantir o limite estritamente sob alta concorrência.
- O fechamento usa quantidade de inscritos registrada; matrícula cancelada não conta.

## 10. Modelos

Veja `docs/modelos.md` para diagramas Mermaid de casos de uso, classes e arquitetura.

## 11. Execução

Não há build. Hospede os arquivos estáticos (GitHub Pages, Netlify, Vercel ou servidor institucional) após configurar `js/config.js` e o projeto Supabase.
