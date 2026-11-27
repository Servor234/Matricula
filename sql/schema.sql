-- Sistema de Matrículas | Execute no Supabase SQL Editor
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'student' check (role in ('student','professor','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  credits integer not null check (credits > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.terms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  start_date date not null,
  end_date date not null,
  is_active boolean not null default false,
  check (end_date >= start_date)
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  name text not null,
  course_id uuid not null references public.courses(id) on delete restrict,
  term_id uuid not null references public.terms(id) on delete cascade,
  professor_id uuid references public.profiles(id) on delete set null,
  credits integer not null default 1 check (credits > 0),
  status text not null default 'open' check (status in ('open','active','cancelled','closed')),
  enrolled_count integer not null default 0 check (enrolled_count between 0 and 60),
  unique(code,term_id)
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  term_id uuid not null references public.terms(id) on delete cascade,
  option_type text not null check(option_type in ('primary','alternative')),
  status text not null default 'enrolled' check(status in ('enrolled','cancelled')),
  created_at timestamptz not null default now(),
  cancelled_at timestamptz,
  -- A mesma disciplina pode ser escolhida novamente depois de cancelada.
);
create unique index if not exists enrollment_active_unique on public.enrollments(student_id,subject_id) where status='enrolled';

create table if not exists public.billing_notifications (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  term_id uuid not null references public.terms(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  event_type text not null default 'enrollment_created',
  payload jsonb not null default '{}'::jsonb,
  processed boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,full_name,email,role)
 values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),new.email,'student')
 on conflict(id) do update set email=excluded.email;
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='admin'); $$;

create or replace function public.enrollment_guard()
returns trigger language plpgsql security definer set search_path=public as $$
declare active_term boolean; current_count integer; option_count integer; max_options integer; term_start date; term_end date;
begin
 if new.status <> 'enrolled' then return new; end if;
 if new.student_id <> auth.uid() and not public.is_admin() then raise exception 'Você só pode registrar sua própria matrícula.'; end if;
 select is_active,start_date,end_date into active_term,term_start,term_end from public.terms where id=new.term_id;
 if not coalesce(active_term,false) then raise exception 'Período de matrícula não está ativo.'; end if;
 if current_date < term_start or current_date > term_end then raise exception 'Fora das datas do período de matrícula.'; end if;
 -- Locks serialize competing registrations for the same student and subject.
 perform 1 from public.profiles where id=new.student_id for update;
 if not exists(select 1 from public.subjects where id=new.subject_id and term_id=new.term_id and status='open' for update) then raise exception 'Disciplina não disponível para matrícula.'; end if;
 select count(*) into current_count from public.enrollments where subject_id=new.subject_id and status='enrolled' and id<>coalesce(new.id,'00000000-0000-0000-0000-000000000000');
 if current_count >= 60 then raise exception 'Disciplina lotada (limite de 60 alunos).'; end if;
 select count(*) into option_count from public.enrollments where student_id=new.student_id and term_id=new.term_id and status='enrolled' and option_type=new.option_type and id<>coalesce(new.id,'00000000-0000-0000-0000-000000000000');
 max_options := case when new.option_type='primary' then 4 else 2 end;
 if option_count >= max_options then raise exception 'Limite de opções desse tipo atingido.'; end if;
 if exists(select 1 from public.enrollments where student_id=new.student_id and term_id=new.term_id and status='enrolled' and id<>coalesce(new.id,'00000000-0000-0000-0000-000000000000')) then
   if (select count(*) from public.enrollments where student_id=new.student_id and term_id=new.term_id and status='enrolled' and id<>coalesce(new.id,'00000000-0000-0000-0000-000000000000')) >= 6 then raise exception 'Limite de 6 disciplinas no semestre atingido.'; end if;
 end if;
 return new;
end; $$;
drop trigger if exists enrollment_guard_trigger on public.enrollments;
create trigger enrollment_guard_trigger before insert or update of status,option_type on public.enrollments for each row execute function public.enrollment_guard();

create or replace function public.update_subject_count()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if tg_op='INSERT' then
   if new.status='enrolled' then update public.subjects set enrolled_count=(select count(*) from public.enrollments where subject_id=new.subject_id and status='enrolled') where id=new.subject_id; end if;
 elsif tg_op='UPDATE' then
   update public.subjects set enrolled_count=(select count(*) from public.enrollments where subject_id=old.subject_id and status='enrolled') where id=old.subject_id;
   if new.subject_id<>old.subject_id then update public.subjects set enrolled_count=(select count(*) from public.enrollments where subject_id=new.subject_id and status='enrolled') where id=new.subject_id; end if;
 end if;
 return coalesce(new,old);
end; $$;
drop trigger if exists enrollment_count_trigger on public.enrollments;
create trigger enrollment_count_trigger after insert or update of status on public.enrollments for each row execute function public.update_subject_count();

create or replace function public.notify_billing()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.status='enrolled' then
   insert into public.billing_notifications(enrollment_id,student_id,term_id,subject_id,payload)
   values(new.id,new.student_id,new.term_id,new.subject_id,jsonb_build_object('option_type',new.option_type,'subject_id',new.subject_id));
 end if;
 return new;
end; $$;
drop trigger if exists billing_notification_trigger on public.enrollments;
create trigger billing_notification_trigger after insert on public.enrollments for each row execute function public.notify_billing();

create or replace function public.close_enrollment_period(p_term_id uuid)
returns integer language plpgsql security definer set search_path=public as $$
declare cancelled_count integer;
begin
 if not public.is_admin() then raise exception 'Apenas secretaria/admin pode encerrar período.'; end if;
 update public.subjects s set status=case when s.enrolled_count >= 3 then 'active' else 'cancelled' end
 where s.term_id=p_term_id and s.status in ('open','active');
 get diagnostics cancelled_count = row_count;
 update public.terms set is_active=false where id=p_term_id;
 select count(*) into cancelled_count from public.subjects where term_id=p_term_id and status='cancelled';
 return cancelled_count;
end; $$;

-- RLS
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.terms enable row level security;
alter table public.subjects enable row level security;
alter table public.enrollments enable row level security;
alter table public.billing_notifications enable row level security;

-- Profiles: user reads self; admin reads all; professor sees profiles of students enrolled in own subjects.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin() or exists(select 1 from public.enrollments e join public.subjects s on s.id=e.subject_id where e.student_id=profiles.id and s.professor_id=auth.uid() and e.status='enrolled'));
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy courses_read on public.courses for select to authenticated using(true);
create policy courses_admin_write on public.courses for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy terms_read on public.terms for select to authenticated using(true);
create policy terms_admin_write on public.terms for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy subjects_read on public.subjects for select to authenticated using(true);
create policy subjects_admin_write on public.subjects for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy enrollments_read on public.enrollments for select to authenticated using(student_id=auth.uid() or public.is_admin() or exists(select 1 from public.subjects s where s.id=enrollments.subject_id and s.professor_id=auth.uid()));
create policy enrollments_student_insert on public.enrollments for insert to authenticated with check(student_id=auth.uid() and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='student'));
create policy enrollments_student_update on public.enrollments for update to authenticated using(student_id=auth.uid() or public.is_admin()) with check(student_id=auth.uid() or public.is_admin());
create policy enrollments_admin_all on public.enrollments for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy billing_admin_read on public.billing_notifications for select to authenticated using(public.is_admin());

-- Registre cursos/disciplinas/semestres pelo painel depois de promover seu usuário a admin.

-- Permissões SQL (RLS continuará restringindo o que cada usuário pode fazer).
grant usage on schema public to authenticated;
grant select,insert,update,delete on public.profiles, public.courses, public.terms, public.subjects, public.enrollments to authenticated;
grant select on public.billing_notifications to authenticated;
revoke all on function public.close_enrollment_period(uuid) from public;
grant execute on function public.close_enrollment_period(uuid) to authenticated;
