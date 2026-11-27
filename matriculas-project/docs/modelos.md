# Modelos do Sistema de Matrículas

## Diagrama de casos de uso

```mermaid
flowchart LR
  A[Secretaria/Admin] --> UC1((Gerenciar cursos))
  A --> UC2((Criar semestre))
  A --> UC3((Cadastrar disciplinas e professores))
  A --> UC4((Ativar matrícula))
  A --> UC5((Encerrar período e avaliar oferta))
  E[Estudante] --> UC6((Entrar))
  E --> UC7((Selecionar até 4 prioridades))
  E --> UC8((Selecionar até 2 alternativas))
  E --> UC9((Cancelar matrícula))
  P[Professor] --> UC10((Consultar inscritos))
  UC7 --> UC11((Notificar cobranças))
  UC8 --> UC11
```

## Diagrama de classes (visão de domínio)

```mermaid
classDiagram
  class Usuario {UUID id; String nome; String email; Role papel}
  class Curso {UUID id; String nome; int creditos}
  class Semestre {UUID id; String nome; Date inicio; Date fim; bool ativo}
  class Disciplina {UUID id; String codigo; String nome; int creditos; Status status; int inscritos}
  class Matricula {UUID id; TipoOpcao tipo; StatusMatricula status; DateTime criadaEm}
  class NotificacaoCobranca {UUID id; String evento; bool processada; DateTime criadaEm}
  Usuario "1" --> "0..*" Matricula : aluno
  Usuario "1" --> "0..*" Disciplina : professor
  Curso "1" --> "1..*" Disciplina
  Semestre "1" --> "0..*" Disciplina
  Semestre "1" --> "0..*" Matricula
  Disciplina "1" --> "0..*" Matricula
  Matricula "1" --> "0..1" NotificacaoCobranca
```

## Arquitetura

```mermaid
flowchart TD
  Browser[Browser: HTML/CSS/Bootstrap/JS] --> Auth[Supabase Auth]
  Browser --> SDK[supabase-js]
  SDK --> DB[(Supabase PostgreSQL)]
  DB --> RLS[Row Level Security]
  DB --> Triggers[Triggers: limite de vagas / contagem / billing event]
  DB --> RPC[RPC: fechamento do período]
  Triggers --> Queue[(billing_notifications)]
```
