# 🎓 Sistema de Matrículas

> Sistema web para gerenciamento do processo de matrícula acadêmica, permitindo que alunos selecionem disciplinas, acompanhem suas solicitações e consultem informações acadêmicas, enquanto professores e secretários acessam funcionalidades específicas de seus perfis.

---

## 📌 Sobre o Projeto

O **Sistema de Matrículas** é uma aplicação web desenvolvida para digitalizar e simplificar o processo de matrícula em disciplinas de uma instituição de ensino.

A plataforma permite que os alunos organizem suas preferências de disciplinas, realizem solicitações de matrícula, acompanhem o status de suas inscrições e consultem notificações. Além disso, disponibiliza funcionalidades administrativas para gerenciamento de cursos, disciplinas, períodos acadêmicos, vagas e matrículas.

O sistema utiliza controle de acesso baseado em perfis, garantindo que alunos, professores e secretários tenham acesso às funcionalidades correspondentes às suas responsabilidades.

O projeto foi desenvolvido como atividade acadêmica, aplicando conceitos de desenvolvimento web, banco de dados relacional, autenticação, autorização e engenharia de software.

---

## 🎯 Objetivos

- Digitalizar e centralizar o processo de matrícula acadêmica.
- Facilitar a escolha e organização de disciplinas pelos alunos.
- Automatizar o controle de vagas e regras de matrícula.
- Simplificar o gerenciamento acadêmico realizado pela secretaria.
- Permitir o acompanhamento das disciplinas pelos professores.
- Garantir segurança e integridade dos dados.
- Reduzir inconsistências e processos manuais.

---

## 🚀 Funcionalidades

### 👨‍🎓 Aluno

- Autenticação e acesso à plataforma.
- Consulta de cursos, disciplinas e períodos acadêmicos.
- Seleção de até 4 disciplinas prioritárias.
- Seleção de até 2 disciplinas alternativas.
- Realização e acompanhamento de solicitações de matrícula.
- Consulta às disciplinas matriculadas.
- Cancelamento de matrículas conforme as regras do sistema.
- Consulta de notificações relacionadas às matrículas.
- Acompanhamento de notificações financeiras simuladas.

### 👨‍🏫 Professor

- Acesso às funcionalidades destinadas ao perfil docente.
- Consulta às disciplinas atribuídas.
- Visualização das informações das disciplinas.
- Consulta aos alunos matriculados nas disciplinas sob sua responsabilidade.

### 🏢 Secretaria

- Gerenciamento de cursos.
- Cadastro e gerenciamento de disciplinas.
- Gerenciamento de períodos acadêmicos.
- Controle do período de matrícula.
- Gerenciamento e acompanhamento das solicitações.
- Ativação e cancelamento de matrículas.
- Associação de professores às disciplinas.
- Controle da capacidade de vagas.
- Consulta às informações acadêmicas.

### ⚙️ Sistema

- Controle de acesso por perfil de usuário.
- Validação das regras de matrícula.
- Controle de capacidade das disciplinas.
- Processamento das solicitações e alternativas.
- Controle de período letivo e prazos.
- Geração de notificações simuladas.
- Aplicação das regras de encerramento de disciplinas.
- Persistência de dados em banco relacional.
- Proteção de dados por políticas de segurança.

---

## 📖 Histórias de Usuário

As histórias de usuário representam as funcionalidades do sistema a partir da perspectiva de seus usuários e dos comportamentos esperados da aplicação.

### Aluno

| ID | História de usuário |
|---|---|
| HU01 | Como aluno, quero realizar login no sistema para acessar minhas funcionalidades. |
| HU02 | Como aluno, quero consultar as disciplinas disponíveis para conhecer as opções de matrícula. |
| HU03 | Como aluno, quero selecionar até 4 disciplinas prioritárias e 2 alternativas para organizar minhas preferências. |
| HU04 | Como aluno, quero confirmar minhas escolhas durante o período de matrícula para solicitar minha inscrição nas disciplinas. |
| HU05 | Como aluno, quero visualizar minhas disciplinas matriculadas e o status de cada solicitação. |
| HU06 | Como aluno, quero cancelar minha matrícula dentro das condições estabelecidas para liberar minha vaga. |
| HU07 | Como aluno, quero consultar notificações relacionadas às minhas matrículas e cobranças simuladas. |

### Professor

| ID | História de usuário |
|---|---|
| HU08 | Como professor, quero visualizar as disciplinas sob minha responsabilidade para acompanhar minhas turmas. |
| HU09 | Como professor, quero visualizar os alunos matriculados em minhas disciplinas para acompanhar a composição das turmas. |

### Secretaria

| ID | História de usuário |
|---|---|
| HU10 | Como secretário, quero cadastrar e gerenciar cursos para manter a estrutura acadêmica atualizada. |
| HU11 | Como secretário, quero cadastrar, editar e disponibilizar disciplinas para o processo de matrícula. |
| HU12 | Como secretário, quero configurar períodos letivos e prazos de matrícula para controlar o calendário acadêmico. |
| HU13 | Como secretário, quero consultar, ativar e cancelar matrículas para administrar o processo. |
| HU14 | Como secretário, quero associar professores às disciplinas para definir os responsáveis pelas turmas. |
| HU15 | Como secretário, quero controlar a quantidade de vagas das disciplinas para evitar exceder a capacidade máxima. |
| HU16 | Como secretário, quero identificar disciplinas com quantidade insuficiente de alunos para aplicar as regras de encerramento. |

### Regras e funcionalidades automatizadas

| ID | História de usuário |
|---|---|
| HU17 | Como sistema, quero impedir matrículas que excedam o limite de vagas para garantir a capacidade das turmas. |
| HU18 | Como sistema, quero controlar matrículas e cancelamentos conforme os períodos autorizados para respeitar o calendário acadêmico. |
| HU19 | Como sistema, quero processar as disciplinas alternativas conforme as regras de matrícula para atender às preferências dos alunos. |
| HU20 | Como sistema, quero gerar notificações financeiras simuladas para informar o aluno sobre eventos relacionados às suas matrículas. |
| HU21 | Como sistema, quero restringir o acesso às funcionalidades conforme o perfil do usuário para proteger os dados acadêmicos. |

---

## 📐 Regras de Negócio

O funcionamento do sistema é baseado nas seguintes regras:

| Regra | Descrição |
|---|---|
| RN01 | O aluno pode selecionar até 4 disciplinas prioritárias. |
| RN02 | O aluno pode selecionar até 2 disciplinas alternativas. |
| RN03 | Cada disciplina possui capacidade máxima de 60 alunos. |
| RN04 | Matrículas e cancelamentos devem respeitar as condições e períodos estabelecidos. |
| RN05 | A matrícula depende da disponibilidade de vagas e das regras de processamento. |
| RN06 | Disciplinas com menos de 3 alunos matriculados podem ser canceladas conforme a regra de encerramento do período. |
| RN07 | O acesso às funcionalidades é condicionado ao perfil do usuário autenticado. |
| RN08 | O gerenciamento de cursos, disciplinas e períodos acadêmicos é realizado pelo perfil administrativo. |
| RN09 | As notificações financeiras são simuladas, não constituindo integração com sistemas reais de pagamento. |
| RN10 | O professor possui acesso às informações acadêmicas relacionadas às disciplinas sob sua responsabilidade. |

---

## 🏗️ Arquitetura da Solução

O sistema utiliza uma arquitetura web com frontend integrado aos serviços do Supabase.

<pre>
┌──────────────────────────────────────────────┐
│                  USUÁRIOS                   │
│                                              │
│       Aluno       Professor      Secretaria  │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│                 FRONTEND                     │
│                                              │
│          HTML5 · CSS3 · JavaScript           │
│                 Bootstrap 5                  │
│                                              │
│     Interfaces · Validações · Navegação      │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│              SUPABASE CLIENT                 │
│                                              │
│                supabase-js                  │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│                  SUPABASE                    │
│                                              │
│  ┌────────────────┐  ┌────────────────────┐  │
│  │ Supabase Auth  │  │ PostgreSQL         │  │
│  │                │  │                    │  │
│  │ Autenticação   │  │ Dados acadêmicos   │  │
│  │ Sessões        │  │ Matrículas         │  │
│  └────────────────┘  └────────────────────┘  │
│                                              │
│       RLS · Triggers · Functions             │
└──────────────────────────────────────────────┘
</pre>

### Componentes

**Frontend**
- Responsável pela interface e interação com os usuários.
- Apresenta as funcionalidades conforme o perfil autenticado.
- Realiza validações de entrada e comunicação com os serviços.

**Supabase Auth**
- Gerenciamento de autenticação.
- Controle de sessão.
- Identificação do usuário autenticado.

**PostgreSQL**
- Armazenamento dos dados acadêmicos.
- Persistência de matrículas, cursos, disciplinas e notificações.
- Aplicação de restrições e integridade dos dados.

**Row Level Security (RLS)**
- Restrição de acesso aos registros.
- Proteção de dados conforme o usuário autenticado e suas permissões.

**Triggers e Functions**
- Automatização de regras de negócio.
- Execução de operações relacionadas ao processamento das matrículas e integridade dos dados.

---

## 🛠️ Tecnologias Utilizadas

### Frontend

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização das interfaces |
| JavaScript | Lógica e interatividade |
| Bootstrap 5 | Componentes responsivos e layout |

### Backend e Banco de Dados

| Tecnologia | Finalidade |
|---|---|
| Supabase | Plataforma backend |
| PostgreSQL | Banco de dados relacional |
| Supabase Auth | Autenticação |
| Supabase RLS | Controle de acesso aos dados |
| Triggers | Automatização de operações |
| Functions | Regras e operações no banco |
| supabase-js | Comunicação entre frontend e Supabase |

---

## 🗄️ Banco de Dados

O banco de dados foi desenvolvido utilizando PostgreSQL através do Supabase.

### Principais entidades

| Entidade | Descrição |
|---|---|
| `profiles` | Informações complementares dos usuários e seus perfis. |
| `courses` | Cursos oferecidos pela instituição. |
| `terms` | Períodos ou semestres acadêmicos. |
| `subjects` | Disciplinas e informações de oferta, vagas e professores. |
| `enrollments` | Solicitações e registros de matrícula dos alunos. |
| `billing_notifications` | Notificações relacionadas às cobranças simuladas. |

### Relacionamentos

O banco de dados permite relacionar:

- Usuários aos seus perfis e permissões.
- Cursos às disciplinas oferecidas.
- Períodos acadêmicos às ofertas de disciplinas.
- Alunos às respectivas matrículas.
- Professores às disciplinas sob sua responsabilidade.
- Matrículas às notificações relacionadas.

A estrutura utiliza chaves primárias, chaves estrangeiras, restrições e mecanismos de segurança para garantir a integridade das informações.

---

## 🔐 Segurança

A segurança da aplicação é baseada nos recursos disponibilizados pelo Supabase e nas regras implementadas no banco de dados.

- Autenticação de usuários.
- Controle de acesso conforme perfil.
- Políticas de Row Level Security (RLS).
- Restrição de acesso aos dados acadêmicos.
- Validação de operações no banco de dados.
- Proteção de operações administrativas.
- Uso da chave pública apropriada para acesso pelo frontend.

> A chave `service_role` do Supabase não deve ser exposta no frontend, pois possui privilégios elevados e pode contornar as políticas de segurança.

---

## 💻 Como Executar o Projeto

### Pré-requisitos

- Navegador web atualizado.
- Git.
- Conta no Supabase.
- Projeto Supabase configurado.
- Editor de código (recomendado: Visual Studio Code).
- Extensão Live Server ou servidor HTTP local.

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

Entre na pasta do projeto:

```bash
cd sistema-matriculas
```

### 2. Configurar o Supabase

Crie um projeto no Supabase ou utilize o projeto já configurado.

Obtenha as credenciais de conexão:

- URL do projeto.
- Chave pública (Publishable Key ou anon key, conforme a configuração).

### 3. Configurar o banco de dados

Acesse o painel do Supabase e abra o **SQL Editor**.

Execute os scripts SQL disponibilizados no repositório para criar:

- Tabelas.
- Relacionamentos.
- Restrições.
- Políticas de segurança.
- Triggers.
- Functions.
- Dados iniciais, quando aplicável.

Scripts de banco de dados:

```text
database/
├── ddl.sql
└── dml.sql
```

> Os nomes dos arquivos podem ser ajustados conforme a estrutura real do repositório.

### 4. Configurar a conexão

Configure a URL e a chave pública do Supabase no arquivo de configuração utilizado pelo frontend.

Exemplo:

```javascript
const SUPABASE_URL = "SUA_URL_SUPABASE";
const SUPABASE_ANON_KEY = "SUA_CHAVE_PUBLICA";
```

A inicialização do cliente pode ser realizada utilizando o `supabase-js`:

```javascript
const supabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);
```

> Adapte o exemplo ao método de importação e inicialização utilizado pelo projeto.

### 5. Executar a aplicação

Utilize o Live Server no Visual Studio Code ou outro servidor HTTP local.

Alternativamente, caso tenha Python instalado:

```bash
python -m http.server 5500
```

Acesse:

```text
http://localhost:5500
```

Não é recomendado abrir diretamente os arquivos utilizando `file://`, pois determinadas funcionalidades JavaScript e integrações podem exigir um servidor HTTP.

---

## 🧪 Testes e Validação

O funcionamento do sistema pode ser validado através dos seguintes cenários:

| Cenário | Resultado esperado |
|---|---|
| Login de aluno | Acesso às funcionalidades do aluno. |
| Login de professor | Acesso às funcionalidades docentes. |
| Login de secretário | Acesso às funcionalidades administrativas. |
| Seleção de disciplinas | Respeito ao limite de 4 prioridades e 2 alternativas. |
| Matrícula em disciplina lotada | Impedimento de exceder a capacidade de 60 vagas. |
| Matrícula fora do período | Operação impedida conforme as regras do sistema. |
| Cancelamento de matrícula | Atualização do registro e disponibilidade da vaga, conforme regra. |
| Processamento de alternativas | Aplicação das regras de seleção alternativas. |
| Disciplina com menos de 3 alunos | Aplicação da regra de encerramento. |
| Acesso a dados de outros usuários | Restrição conforme as políticas de segurança. |
| Notificações | Exibição das notificações relacionadas ao usuário. |

---

## 📷 Demonstração

Adicione capturas de tela das principais interfaces do sistema.

Sugestão de organização:

```text
docs/
└── assets/
    ├── login.png
    ├── dashboard-aluno.png
    ├── matriculas.png
    ├── disciplinas.png
    └── dashboard-secretaria.png
```

Exemplo:

```markdown
![Tela de Login](docs/assets/login.png)
```

---

## 📂 Estrutura do Projeto

Exemplo de organização dos arquivos:

```text
sistema-matriculas/
│
├── index.html
├── README.md
│
├── css/
│   ├── style.css
│   └── ...
│
├── js/
│   ├── supabase.js
│   ├── auth.js
│   ├── matriculas.js
│   ├── disciplinas.js
│   └── ...
│
├── pages/
│   ├── aluno/
│   ├── professor/
│   └── secretaria/
│
├── assets/
│   ├── images/
│   └── icons/
│
├── database/
│   ├── ddl.sql
│   └── dml.sql
│
└── docs/
    └── assets/
```

> A estrutura acima é ilustrativa e deve ser ajustada para corresponder à organização real do código-fonte.

---

## 📈 Benefícios da Solução

- Centralização do processo de matrícula.
- Melhor organização das preferências acadêmicas.
- Redução de inconsistências no controle de vagas.
- Facilidade de acompanhamento das solicitações.
- Maior organização das atividades da secretaria.
- Separação de responsabilidades por perfil.
- Automatização de regras de negócio.
- Maior integridade e segurança dos dados.

---

## 👨‍💻 Equipe de Desenvolvimento

Projeto desenvolvido por:

- **[Nome do integrante 1]**
- **[Nome do integrante 2]**
- **[Nome do integrante 3]**
- **[Nome do integrante 4]**

Instituição: **[Nome da instituição]**

Disciplina: **[Nome da disciplina]**

Professor: **[Nome do professor]**

---

## 📄 Licença

Este projeto foi desenvolvido para fins acadêmicos.

Caso seja disponibilizado publicamente, a licença de utilização deverá ser definida conforme as condições estabelecidas pelos autores.

---

<p align="center">
  Desenvolvido para facilitar e modernizar o processo de matrícula acadêmica. 🎓
</p>
