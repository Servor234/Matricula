# 🎓 Sistema de Matrículas 👨‍💻

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        Sistema web para gerenciamento do processo de matrícula acadêmica, permitindo que alunos organizem suas escolhas de disciplinas, professores acompanhem suas turmas e administradores gerenciem cursos, disciplinas, períodos acadêmicos e vagas.
      </div>
    </td>
    <td>
      <div>
        <img src="assets/LogoSistemadeMatrículas.png" alt="Logo do Projeto" width="800px"/>
      </div>
    </td>
  </tr> 
</table>


---


## 🚧 Status do Projeto

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white" alt="Bootstrap">
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub">
</p>

---

## 📚 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Histórias de Usuário](#-histórias-de-usuário)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
  - [Organização das responsabilidades](#organização-das-responsabilidades)
  - [Fluxo de funcionamento](#fluxo-de-funcionamento)
  - [Estrutura de diretórios](#estrutura-de-diretórios)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Clonar o repositório](#1-clonar-o-repositório)
  - [Executar o projeto](#5-executar-o-projeto)
  - [Variáveis de Ambiente e Configurações](#-variáveis-de-ambiente-e-configurações)
  - [Instalação de Dependências](#-instalação-de-dependências)
  - [Inicialização do Banco de Dados](#-inicialização-do-banco-de-dados)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Documentações Utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 📌 Sobre o Projeto

O **Sistema de Matrículas** foi desenvolvido com o objetivo de digitalizar e simplificar o processo de matrícula em disciplinas de uma instituição de ensino.

A plataforma permite que os alunos consultem as disciplinas disponíveis, organizem suas preferências entre disciplinas prioritárias e alternativas, realizem suas escolhas e acompanhem as informações relacionadas às suas matrículas.

Além disso, disponibiliza funcionalidades administrativas para gerenciamento de cursos, disciplinas, períodos acadêmicos e vagas, assim como funcionalidades destinadas aos professores, permitindo o acompanhamento das disciplinas sob sua responsabilidade.

O sistema utiliza tecnologias web integradas ao Supabase, que fornece serviços de autenticação, banco de dados relacional e mecanismos de segurança para controle de acesso às informações.

O projeto foi desenvolvido como atividade acadêmica, aplicando conceitos de desenvolvimento web, banco de dados relacional, autenticação, autorização e engenharia de software.

---

## ✨ Funcionalidades Principais

- **Autenticação:** cadastro, login e controle de sessão dos usuários.
- **Gerenciamento de matrículas:** seleção de disciplinas prioritárias e alternativas.
- **Controle de vagas:** gerenciamento da capacidade máxima das disciplinas.
- **Gerenciamento acadêmico:** cadastro e remoção de cursos, cadastro de disciplinas, remoção de alunos (exclusivo da secretaria) e gerenciamento de períodos letivos.
- **Controle de períodos:** ativação e encerramento de períodos acadêmicos.
- **Acompanhamento docente:** consulta às disciplinas e alunos matriculados.
- **Controle administrativo:** gerenciamento das informações acadêmicas exclusivamente pelo painel administrativo.
- **Interface e identidade visual:** layout responsivo com Bootstrap 5, ícones do Bootstrap Icons, tipografia `Plus Jakarta Sans` e logotipo institucional em SVG.
- **Notificações simuladas:** registro de eventos relacionados às matrículas.
- **Segurança:** controle de acesso por perfil e políticas de segurança no banco de dados.

---

## 📖 Histórias de Usuário

As histórias de usuário representam as funcionalidades do sistema a partir da perspectiva de seus usuários e dos comportamentos esperados da aplicação.

### 👨‍🎓 Aluno

| ID | História de usuário |
|---|---|
| HU01 | Como aluno, quero realizar login no sistema para acessar minhas funcionalidades. |
| HU02 | Como aluno, quero consultar as disciplinas disponíveis no semestre ativo para conhecer as opções de matrícula. |
| HU03 | Como aluno, quero selecionar até 4 disciplinas prioritárias e 2 alternativas para organizar minhas preferências. |
| HU04 | Como aluno, quero registrar cada disciplina escolhida como prioridade ou alternativa para organizar minhas opções de matrícula. |
| HU05 | Como aluno, quero consultar minhas escolhas registradas no semestre ativo para acompanhar as disciplinas selecionadas. |
| HU06 | Como aluno, quero cancelar uma escolha registrada para remover uma disciplina das minhas opções de matrícula. |

### 👨‍🏫 Professor

| ID | História de usuário |
|---|---|
| HU08 | Como professor, quero visualizar as disciplinas sob minha responsabilidade para acompanhar minhas turmas. |
| HU09 | Como professor, quero visualizar os alunos matriculados em minhas disciplinas para acompanhar a composição das turmas. |

### 🏢 Secretaria

| ID | História de usuário |
|---|---|
| HU10 | Como secretário, quero cadastrar cursos para manter a estrutura acadêmica atualizada. |
| HU11 | Como secretário, quero cadastrar disciplinas para disponibilizá-las no processo de matrícula. |
| HU12 | Como secretário, quero configurar períodos letivos e prazos de matrícula para controlar o calendário acadêmico. |
| HU13 | Como secretário, quero consultar as informações das matrículas para acompanhar o processo de inscrição dos alunos. |
| HU14 | Como secretário, quero associar professores às disciplinas para definir os responsáveis pelas turmas. |
| HU15 | Como secretário, quero controlar a quantidade de vagas das disciplinas para evitar exceder a capacidade máxima. |
| HU16 | Como secretário, quero encerrar o período de matrícula e identificar disciplinas com quantidade insuficiente de alunos para aplicar as regras de encerramento. |
| HU22 | Como secretário, quero remover cursos sem disciplinas vinculadas e remover cadastros de alunos exclusivamente pelo painel administrativo. |

### ⚙️ Regras e funcionalidades automatizadas

| ID | História de usuário |
|---|---|
| HU17 | Como sistema, quero impedir matrículas que excedam o limite de vagas para garantir a capacidade das turmas. |
| HU18 | Como sistema, quero validar as matrículas conforme o período acadêmico ativo e as datas autorizadas para respeitar o calendário acadêmico. |
| HU19 | Como sistema, quero registrar disciplinas alternativas conforme as escolhas dos alunos para organizar suas opções de matrícula. |
| HU20 | Como sistema, quero gerar notificações financeiras simuladas para registrar eventos relacionados às matrículas. |
| HU21 | Como sistema, quero restringir o acesso às funcionalidades conforme o perfil do usuário para proteger os dados acadêmicos. |

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

- **HTML5:** estruturação das páginas e dos componentes.
- **CSS3:** estilização, posicionamento dos elementos e responsividade.
- **JavaScript:** manipulação do DOM, gerenciamento de eventos, validações e comunicação com o banco de dados.
- **Bootstrap 5 e Bootstrap Icons:** construção de componentes visuais, ícones e interfaces responsivas via CDN.
- **Google Fonts (`Plus Jakarta Sans`):** tipografia moderna carregada via CDN.
- **SVG (`assets/logo.svg`):** logotipo institucional integrado ao cabeçalho, tela de login e favicon.

### 🗄️ Back-end e Banco de Dados

- **Supabase:** plataforma backend utilizada para disponibilizar serviços de autenticação e banco de dados.
- **PostgreSQL:** armazenamento relacional das informações acadêmicas.
- **Supabase Auth:** autenticação e gerenciamento de sessões dos usuários.
- **Supabase RLS:** controle de acesso aos registros do banco de dados.
- **Triggers:** automatização de operações e atualização de informações.
- **Functions:** implementação de regras e operações diretamente no banco de dados.
- **supabase-js:** biblioteca responsável pela comunicação entre o frontend e o Supabase.

### 🧰 Ferramentas de Desenvolvimento

- **Visual Studio Code:** edição e manutenção dos arquivos.
- **Git:** controle de versão.
- **GitHub:** hospedagem do código-fonte e documentação.
- **Supabase Dashboard:** gerenciamento do banco de dados, autenticação e configurações.
- **Navegador Web:** execução e testes da aplicação.

---

## 🏗 Arquitetura

O projeto segue uma arquitetura web composta por páginas HTML, folhas de estilo CSS e arquivos JavaScript responsáveis pela interação com os usuários e pela comunicação com os serviços disponibilizados pelo Supabase.

### Organização das responsabilidades

| Componente | Responsabilidade |
|---|---|
| HTML | Define a estrutura das interfaces e componentes da aplicação. |
| CSS | Controla o layout, cores, tipografia e apresentação visual. |
| JavaScript | Implementa as interações, validações e comunicação com os serviços. |
| Bootstrap | Auxilia na construção de interfaces responsivas. |
| Supabase Client | Realiza a comunicação entre a aplicação e o backend. |
| Supabase Auth | Gerencia autenticação e sessões. |
| PostgreSQL | Armazena os dados acadêmicos e registros de matrícula. |
| RLS | Controla o acesso aos registros conforme as permissões do usuário. |
| Triggers | Automatizam operações relacionadas à integridade e atualização dos dados. |
| Functions | Implementam operações e regras de negócio no banco de dados. |

### Fluxo de funcionamento

1. O navegador carrega a estrutura HTML da aplicação.
2. Os arquivos CSS definem a apresentação visual dos elementos.
3. O JavaScript configura eventos, navegação e funcionalidades.
4. O usuário realiza autenticação por meio do Supabase Auth.
5. O frontend comunica-se com o Supabase Client.
6. As operações são realizadas no banco de dados PostgreSQL.
7. As políticas RLS verificam as permissões de acesso.
8. Triggers e Functions executam operações automatizadas.
9. Os resultados são apresentados na interface conforme o perfil do usuário.

### Estrutura de diretórios

A estrutura do projeto está organizada de maneira a separar os arquivos de interface, lógica, configuração, banco de dados e documentação.

```text
Matricula/
├── index.html
├── README.md
├── .gitignore
│
├── assets/
│   ├── Admin.png
|   ├── Admin2.png
|   ├── AdminG.gif
|   ├── AlunoCM.png
|   ├── AlunoG.gif
|   ├── AlunoSM.png
|   ├── Cadastro.png
|   ├── Login.png
|   ├── logo.svg
|   ├── ProfessorCM.png
|   ├── ProfessorCMA.png
|   ├── ProfessorG.gif
│   └── logo.svg
│
├── css/
│   └── styles.css
│
├── js/
│   ├── admin.js
│   ├── app.js
│   ├── auth.js
│   ├── config.js
│   ├── professor.js
│   ├── student.js
│   ├── supabase-client.js
│   └── ui.js
│
├── sql/
│   └── schema.sql
│
└── docs/
    ├── diagrama-casos-de-uso.pdf
    └── diagrama-de-classes.pdf
```

---

## 🚀 Instalação e Execução

### Pré-requisitos

- Navegador atualizado, como Google Chrome, Microsoft Edge ou Firefox.
- Git.
- Conta no Supabase.
- Projeto Supabase configurado.
- Visual Studio Code (opcional).
- Extensão Live Server (opcional, recomendada para execução local).

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

Entre na pasta do projeto:

```bash
cd Matricula
```

### 2. Configurar o Supabase

Crie um projeto no Supabase ou utilize o projeto previamente configurado.

Obtenha as credenciais de conexão:

| Configuração | Descrição |
|---|---|
| `SUPABASE_URL` | URL do projeto Supabase. |
| `SUPABASE_ANON_KEY` | Chave pública utilizada pelo frontend. |

### 3. Configurar o banco de dados

Acesse o painel do Supabase e abra o **SQL Editor**.

Execute o script SQL disponibilizado no repositório:

```text
sql/
└── schema.sql
```

O script contém a estrutura do banco de dados, incluindo tabelas, relacionamentos, restrições, políticas de segurança, triggers e funções utilizadas pelo sistema.

### 4. Configurar a conexão

Configure a URL e a chave pública do Supabase no arquivo de configuração utilizado pelo frontend:

```text
js/config.js
```

Utilize as credenciais correspondentes ao seu projeto.

> **Atenção:** não exponha credenciais privadas ou a chave `service_role` no frontend.

### 5. Executar o projeto

**Opção A — Utilizando o Live Server**

1. Abra a pasta do projeto no Visual Studio Code.
2. Instale a extensão Live Server, caso ainda não esteja instalada.
3. Abra o arquivo `index.html`.
4. Clique com o botão direito e selecione **Open with Live Server**.

**Opção B — Utilizando Python**

Caso tenha Python instalado, execute:

```bash
python -m http.server 5500
```

Acesse no navegador:

```text
http://localhost:5500
```

> Não é recomendado abrir diretamente os arquivos utilizando `file://`, pois determinadas funcionalidades JavaScript e integrações podem exigir um servidor HTTP local.

---

### 🔑 Variáveis de Ambiente e Configurações

O projeto utiliza JavaScript para configurar a conexão com o Supabase, responsável pela autenticação, persistência dos dados e execução das operações acadêmicas.

### 1. Integração com o Supabase

Para realizar a conexão com o Supabase, são necessários os seguintes dados:

| Configuração | Descrição |
|---|---|
| `SUPABASE_URL` | Endereço do projeto Supabase. |
| `SUPABASE_ANON_KEY` | Chave pública utilizada na comunicação com o Supabase. |

Essas informações são obtidas no painel do projeto Supabase e utilizadas nos arquivos de configuração e inicialização do cliente.

**Documentação oficial:** [Supabase Documentation](https://supabase.com/docs)

### 2. Configuração do Cliente

O cliente Supabase é inicializado por meio da biblioteca `supabase-js`, permitindo que os arquivos JavaScript realizem consultas, autenticação e operações de persistência.

A configuração deve ser realizada no arquivo correspondente, respeitando a estrutura de inicialização utilizada pelo projeto.

### 3. Segurança e Configuração

- Não incluir senhas, tokens privados ou credenciais secretas no código-fonte.
- Não versionar arquivos que contenham informações sensíveis.
- Utilizar somente a chave pública apropriada no frontend.
- Configurar corretamente as políticas de RLS.
- Não disponibilizar a chave `service_role` no navegador.

> **Observação:** como o projeto utiliza uma aplicação frontend estática, as credenciais públicas são utilizadas pelo cliente. A proteção dos dados deve ser garantida pelas políticas e restrições implementadas no Supabase.

---

### 📦 Instalação de Dependências

O projeto utiliza tecnologias frontend e bibliotecas disponibilizadas por meio de CDN, não sendo necessário utilizar gerenciadores de pacotes como NPM ou Yarn para a execução da estrutura atual.

As dependências utilizadas incluem:

- Bootstrap 5 (CSS via CDN).
- Bootstrap Icons (ícones via CDN).
- Google Fonts (`Plus Jakarta Sans` via CDN).
- Biblioteca JavaScript do Supabase (`@supabase/supabase-js`).

A conexão com os serviços externos exige acesso à internet.

---

### 💾 Inicialização do Banco de Dados

O projeto utiliza **PostgreSQL**, disponibilizado por meio do Supabase.

A inicialização do banco é realizada pelo SQL Editor da plataforma.

1. Acesse o projeto no Supabase.
2. Abra o SQL Editor.
3. Execute o script `sql/schema.sql`.
4. Verifique a criação das tabelas e funções.
5. Verifique as políticas de segurança.
6. Configure o projeto para utilização pela aplicação.

O banco de dados é hospedado e gerenciado pelo Supabase, portanto, não é necessário instalar um servidor PostgreSQL local para utilizar a configuração online.

---

### ⚡ Como Executar a Aplicação

A aplicação utiliza uma estrutura frontend estática integrada aos serviços do Supabase.

Para executar localmente:

1. Abra a pasta raiz do projeto.
2. Inicie um servidor HTTP local.
3. Acesse o endereço disponibilizado pelo servidor.
4. Realize o login ou cadastro.
5. Utilize as funcionalidades correspondentes ao perfil autenticado.

---

### 🐳 Execução com Docker

Atualmente, o projeto não utiliza Docker ou Docker Compose para sua execução.

O frontend pode ser executado por meio de um servidor HTTP local, enquanto o banco de dados e os serviços de autenticação são disponibilizados pelo Supabase.

---

## ☁️ Deploy

O sistema pode ser disponibilizado por meio de serviços de hospedagem de aplicações frontend estáticas, como GitHub Pages, Vercel ou Netlify, desde que a configuração de publicação seja compatível com a estrutura do projeto.

O backend e o banco de dados permanecem hospedados no Supabase.

### Publicação e atualizações

- O código-fonte é mantido em um repositório GitHub.
- A aplicação frontend pode ser hospedada em um serviço de publicação de sites estáticos.
- Novas alterações podem ser publicadas por meio de commits e atualizações no repositório.
- O Supabase permanece responsável pelos serviços de autenticação e persistência.

### Configuração

Por se tratar de uma aplicação frontend desenvolvida com HTML, CSS e JavaScript, não é necessário configurar um servidor backend próprio para executar a estrutura atual.

> A publicação online depende da configuração de hospedagem e das credenciais do projeto Supabase.

---

## 📂 Estrutura de Pastas

```text
Matricula/
├── index.html              # Estrutura principal da aplicação
├── README.md               # Documentação do projeto
├── .gitignore              # Arquivos ignorados pelo Git
│
├── assets/
│   └── logo.svg            # Logotipo institucional em SVG
│
├── css/
│   └── styles.css          # Estilização das interfaces
│
├── js/
│   ├── admin.js            # Funcionalidades administrativas
│   ├── app.js              # Inicialização da aplicação
│   ├── auth.js             # Autenticação
│   ├── config.js           # Configurações
│   ├── professor.js        # Funcionalidades docentes
│   ├── student.js           # Funcionalidades dos alunos
│   ├── supabase-client.js  # Cliente Supabase
│   └── ui.js               # Manipulação da interface
│
├── sql/
│   └── schema.sql          # Estrutura do banco de dados
│
└── docs/
    ├── diagrama-casos-de-uso.pdf
    └── diagrama-de-classes.pdf
```

---

## 🎥 Demonstração

### 🎥 Videos

|  | Telas | |
| :---: | :---: | :--: |
| **Aluno** | **Professor** | **Administrador** |
| ![Tela aluno](assets/AlunoG.gif) | ![Tela professor](assets/ProfessorG.gif) | ![Tela administrador](assets/AdminG.gif)|


### 🌐 Aplicação Web


|  | Telas | |
| :---: | :---: | :--: |
| **Login** | **Painel do Aluno** | **Painel do aluno sem materias** |
| ![Tela de Login](assets/Login.png) | ![Painel do Aluno](assets/AlunoCM.png) | ![Painel do Aluno Sem materia](assets/AlunoSM.png)|
| **Cadastro** | **Painel do Professor** | **Painel do Professor com Aluno** |
| ![Cadastro](assets/Cadastro.png) | ![Painel do Professor](assets/ProfessorCM.png) | ![Painel do Professor Com aluno](assets/ProfessorCMA.png) |
| **Painel Administrativo** | **Gerenciamento de Disciplinas** |
| ![Painel Administrativo](assets/Admin.png) | ![Disciplinas](assets/Admin2.png) |

---

## 🧪 Testes

### Como testar o sistema por perfil de usuário

O sistema possui três perfis com funcionalidades distintas: **Aluno**, **Professor** e **Secretaria (Admin)**. Para verificar cada um, siga os passos abaixo.

---

#### 👨‍🎓 Testando como Aluno

1. Acesse a aplicação e crie uma conta pelo botão **Criar conta**.
2. Preencha nome completo, e-mail e senha (mínimo 6 caracteres).
3. O perfil criado terá automaticamente o papel `student`.
4. Após o login, verifique:
   - Se há um semestre ativo, as disciplinas disponíveis aparecem listadas.
   - É possível selecionar até **4 disciplinas como 1ª opção** e até **2 como alternativa**.
   - As disciplinas escolhidas aparecem na tabela "Minhas escolhas".
   - O botão **Cancelar** remove a matrícula da disciplina correspondente.
   - Disciplinas com 60 alunos inscritos aparecem como "Turma lotada".
   - Disciplinas já selecionadas aparecem com o indicador "Já selecionada".

> **Pré-requisito:** para que o aluno veja disciplinas, é necessário que um admin tenha criado um semestre ativo com disciplinas cadastradas.

---

#### 👨‍🏫 Testando como Professor

1. Crie uma conta normalmente pela tela de **Criar conta**.
2. Acesse o **Supabase Dashboard → Table Editor → `profiles`**.
3. Localize o usuário criado e altere o campo `role` de `student` para `professor`.
4. Faça logout e login novamente na aplicação.
5. Após o login, verifique:
   - O painel exibe apenas as disciplinas em que o professor está atribuído como responsável.
   - Para cada disciplina, é listada a tabela de alunos inscritos com nome, e-mail e tipo de opção.
   - Disciplinas sem alunos exibem a mensagem "Sem alunos inscritos".

> **Pré-requisito:** o professor precisa estar atribuído a alguma disciplina pelo painel da secretaria.

---

#### 🏢 Testando como Secretaria (Admin)

1. Crie uma conta normalmente pela tela de **Criar conta**.
2. Acesse o **Supabase Dashboard → Table Editor → `profiles`**.
3. Localize o usuário e altere o campo `role` para `admin`.
4. Faça logout e login novamente.
5. No painel administrativo, verifique:

**Semestres**
- Crie um semestre preenchendo nome, data de início e data de fim.
- Clique em **Ativar matrícula** para liberar o período de inscrição dos alunos.
- Clique em **Encerrar e avaliar** para encerrar o período: disciplinas com menos de 3 alunos são canceladas automaticamente.

**Cursos**
- Cadastre um curso com nome e créditos totais.
- Na tabela de cursos, clique em **Remover** para excluir um curso.
- Se existirem disciplinas vinculadas ao curso, o sistema exibirá uma mensagem de erro impedindo a exclusão.

**Disciplinas**
- Cadastre uma disciplina informando código, nome, curso, semestre, professor (opcional) e créditos.
- As disciplinas cadastradas aparecem na tabela inferior com status, professor e contagem de inscritos.

**Alunos**
- A tabela de alunos lista todos os usuários com papel `student`.
- Clique em **Remover** para excluir o perfil do aluno (matrículas são removidas em cascata pelo banco de dados).

---

### Testes Funcionais

| Cenário | O que verificar |
|---|---|
| Cadastro e login | Conta criada com papel `student`; acesso correto ao painel do aluno. |
| Seleção de disciplinas | Limite de 4 prioridades e 2 alternativas respeitado. |
| Capacidade máxima | Disciplinas com 60 inscrições bloqueiam novos alunos. |
| Cancelamento de matrícula | Vaga liberada e contagem atualizada. |
| Semestre inativo | Aluno vê mensagem de ausência de período ativo. |
| Encerramento do período | Disciplinas com menos de 3 alunos são canceladas; semestre marcado como inativo. |
| Remoção de curso com disciplinas | Operação bloqueada com mensagem de erro. |
| Remoção de aluno | Perfil e matrículas removidos em cascata. |
| Acesso por perfil | Professor e aluno não visualizam o painel administrativo. |
| Segurança (RLS) | Operações realizadas fora do perfil são bloqueadas pelo banco de dados. |

---

### Testes de Compatibilidade

Verificação da apresentação e funcionamento das interfaces em diferentes navegadores e resoluções de tela:

- Google Chrome (recomendado)
- Microsoft Edge
- Firefox
- Dispositivos móveis (layout responsivo via Bootstrap 5)

---

### Ferramentas utilizadas

- **Navegador Web:** execução e verificação das funcionalidades.
- **DevTools (F12):** inspeção de elementos, erros no console e comportamento da aplicação.
- **Supabase Dashboard:** inspeção e modificação de registros, gerenciamento de perfis e roles.
- **SQL Editor (Supabase):** execução e validação de operações SQL diretamente no banco.

---


## 🔗 Documentações Utilizadas

Abaixo estão listadas as documentações técnicas e referências utilizadas como apoio no desenvolvimento do projeto.

- **HTML:** [MDN Web Docs — HTML](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
- **CSS:** [MDN Web Docs — CSS](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
- **JavaScript:** [MDN Web Docs — JavaScript](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
- **Design responsivo:** [MDN Web Docs — Design Responsivo](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout/Responsive_Design)
- **Bootstrap:** [Bootstrap Documentation](https://getbootstrap.com/docs/5.3/)
- **Supabase:** [Supabase Documentation](https://supabase.com/docs)
- **PostgreSQL:** [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- **Git:** [Git Documentation](https://git-scm.com/doc)
- **GitHub:** [GitHub Documentation](https://docs.github.com/)

---

## 👥 Autores

| 👤 Nome | 🖼️ Foto | :octocat: GitHub | 💼 LinkedIn | 📤 Gmail |
|---|---|---|---|---|
| Renato Teixeira Miranda Guimarães | <div align="center"><img src="https://github.com/Servor234/Portifolio/blob/main/Assets/Foto.jpg" width="70px" height="70px"></div> | <div align="center"><a href="https://github.com/Servor234"><img src="https://joaopauloaramuni.github.io/image/github6.png" width="50px" height="50px"></a></div> | <div align="center"><a href="https://www.linkedin.com/in/renato-teixeira-miranda-guimar%C3%A3es-6a26a0417/"><img src="https://joaopauloaramuni.github.io/image/linkedin2.png" width="50px" height="50px"></a></div> | <div align="center"><a href="mailto:teixeirarenato603@gmail.com"><img src="https://joaopauloaramuni.github.io/image/gmail3.png" width="50px" height="50px"></a></div> |

---

## 🙏 Agradecimentos

Em ambiente acadêmico, citar fontes e inspirações é importante para valorizar o aprendizado, a integridade acadêmica e a contribuição da comunidade de desenvolvimento.

Gostaríamos de agradecer aos seguintes canais e pessoas que contribuíram para nossa formação e desenvolvimento do projeto:

- **[Ciência da Computação PUC Minas](https://www.instagram.com/ccpucminas)** — Pelo apoio institucional, estrutura acadêmica e incentivo ao desenvolvimento de projetos.
- **[Prof. Dr. João Paulo Aramuni](https://github.com/joaopauloaramuni)** — Pelos ensinamentos sobre Engenharia de Software, Arquitetura de Software e boas práticas de desenvolvimento.
- **[Fernanda Kipper](https://www.instagram.com/kipper.dev/)** — Pelos conteúdos educacionais relacionados ao desenvolvimento de software e tecnologias.
- **[Rodrigo Branas](https://branas.io/)** — Pelos conteúdos relacionados à arquitetura de software, Clean Code e boas práticas de programação.
- **[Código Fonte TV](https://codigofonte.tv/)** — Pelo conteúdo educativo, tutoriais e divulgação de tecnologias e conceitos de desenvolvimento.

---

## 📄 Licença
Este projeto é distribuído sob a **[Licença MIT](https://github.com/joaopauloaramuni/laboratorio-de-desenvolvimento-de-software/blob/main/LICENSE)**.

---

<p align="center">
  Desenvolvido para facilitar e modernizar o processo de matrícula acadêmica. 🎓
</p>

---
