-- Sistema de Matrículas | Execute no Supabase SQL Editor
-- Remove a estrutura existente (tabelas, funções e triggers) e recria a nova versão limpa.
create extension if not exists pgcrypto;

-- Limpeza completa da versão anterior no schema public
drop trigger if exists on_auth_user_created on auth.users;

drop table if exists public.payment_transactions cascade;
drop table if exists public.student_payments cascade;
drop table if exists public.pix_settings cascade;
drop table if exists public.billing_notifications cascade;
drop table if exists public.enrollments cascade;
drop table if exists public.subjects cascade;
drop table if exists public.terms cascade;
drop table if exists public.courses cascade;
drop table if exists public.profiles cascade;

drop function if exists public.notify_pix_payment(uuid) cascade;
drop function if exists public.register_student_payment(uuid, numeric, text) cascade;
drop function if exists public.close_enrollment_period(uuid) cascade;
drop function if exists public.generate_term_pix_charges(uuid) cascade;
drop function if exists public.generate_pix_brcode(text, text, text, numeric, text, text) cascade;
drop function if exists public.crc16_ccitt(text) cascade;
drop function if exists public.pix_tlv(text, text) cascade;
drop function if exists public.clean_pix_ascii(text, integer) cascade;
drop function if exists public.notify_billing() cascade;
drop function if exists public.update_subject_count() cascade;
drop function if exists public.enrollment_guard() cascade;
drop function if exists public.professor_teaches_student(uuid) cascade;
drop function if exists public.is_student() cascade;
drop function if exists public.is_admin() cascade;
drop function if exists public.handle_new_user() cascade;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'student' check (role in ('student','professor','admin')),
  created_at timestamptz not null default now()
);

-- Recria os perfis para usuários já existentes em auth.users (promova o admin em profiles depois, se necessário).
insert into public.profiles (id, full_name, email, role)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'full_name', ''),
  coalesce(u.email, ''),
  'student'
from auth.users u
on conflict (id) do update set email = excluded.email;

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
  closed_at timestamptz,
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
  cancelled_at timestamptz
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

create table if not exists public.pix_settings (
  id integer primary key default 1 check (id = 1),
  pix_key text not null default 'financeiro@universidade.edu.br',
  merchant_name text not null default 'UNIVERSIDADE MATRICULA',
  merchant_city text not null default 'BELO HORIZONTE',
  credit_value numeric(10,2) not null default 150.00 check (credit_value >= 0),
  updated_at timestamptz not null default now()
);
insert into public.pix_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.student_payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  term_id uuid not null references public.terms(id) on delete cascade,
  total_credits integer not null default 0 check (total_credits >= 0),
  credit_value numeric(10,2) not null default 150.00 check (credit_value >= 0),
  amount_total numeric(10,2) not null default 0 check (amount_total >= 0),
  amount_paid numeric(10,2) not null default 0 check (amount_paid >= 0 and amount_paid <= amount_total),
  status text not null default 'pending' check (status in ('pending','partial','paid')),
  pix_key text not null default '',
  pix_txid text not null default '',
  pix_code text not null default '',
  subjects_snapshot jsonb not null default '[]'::jsonb,
  student_notified_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(student_id, term_id)
);

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.student_payments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  method text not null default 'pix',
  note text not null default '',
  recorded_by uuid references public.profiles(id) on delete set null,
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

create or replace function public.is_student() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='student'); $$;

create or replace function public.professor_teaches_student(p_student_id uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(
   select 1
   from public.enrollments e
   join public.subjects s on s.id = e.subject_id
   where e.student_id = p_student_id
     and s.professor_id = auth.uid()
     and e.status = 'enrolled'
 ); $$;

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

create or replace function public.clean_pix_ascii(p_text text, p_max_len integer)
returns text language plpgsql immutable as $$
declare
  v_clean text;
begin
  v_clean := translate(
    coalesce(p_text, ''),
    'ÁÀÃÂÄáàãâäÉÈÊËéèêëÍÌÎÏíìîïÓÒÕÔÖóòõôöÚÙÛÜúùûüÇçÑñ',
    'AAAAAaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn'
  );
  v_clean := regexp_replace(v_clean, '[^A-Za-z0-9 ]', ' ', 'g');
  v_clean := trim(regexp_replace(v_clean, '\s+', ' ', 'g'));
  return left(upper(v_clean), p_max_len);
end; $$;

create or replace function public.pix_tlv(p_id text, p_val text)
returns text language sql immutable as $$
  select p_id || lpad(octet_length(p_val)::text, 2, '0') || p_val;
$$;

create or replace function public.crc16_ccitt(p_payload text)
returns text language plpgsql immutable as $$
declare
  v_bytes bytea := convert_to(p_payload, 'UTF8');
  v_len integer := octet_length(v_bytes);
  v_crc integer := 65535;
  v_i integer;
  v_byte integer;
  v_bit integer;
begin
  for v_i in 0 .. v_len - 1 loop
    v_byte := get_byte(v_bytes, v_i);
    v_crc := v_crc # (v_byte << 8);
    for v_bit in 0 .. 7 loop
      if (v_crc & 32768) <> 0 then
        v_crc := ((v_crc << 1) # 4129) & 65535;
      else
        v_crc := (v_crc << 1) & 65535;
      end if;
    end loop;
  end loop;
  return upper(lpad(to_hex(v_crc), 4, '0'));
end; $$;

create or replace function public.generate_pix_brcode(
  p_pix_key text,
  p_merchant_name text,
  p_merchant_city text,
  p_amount numeric,
  p_txid text default '***',
  p_description text default ''
)
returns text language plpgsql immutable as $$
declare
  v_key text := trim(coalesce(p_pix_key, ''));
  v_name text := public.clean_pix_ascii(p_merchant_name, 25);
  v_city text := public.clean_pix_ascii(p_merchant_city, 15);
  v_txid text := left(regexp_replace(coalesce(p_txid, ''), '[^A-Za-z0-9]', '', 'g'), 25);
  v_desc text := public.clean_pix_ascii(p_description, 40);
  v_gui text := public.pix_tlv('00', 'br.gov.bcb.pix');
  v_mai text;
  v_max_desc integer;
  v_amt_str text;
  v_add text;
  v_payload text;
begin
  if v_key = '' then
    raise exception 'Chave PIX não configurada.';
  end if;
  if v_name = '' then v_name := 'UNIVERSIDADE'; end if;
  if v_city = '' then v_city := 'BRASIL'; end if;
  if v_txid = '' then v_txid := '***'; end if;

  v_mai := v_gui || public.pix_tlv('01', v_key);
  v_max_desc := 99 - octet_length(v_mai) - 4;
  if v_desc <> '' and v_max_desc > 0 then
    v_mai := v_mai || public.pix_tlv('02', left(v_desc, v_max_desc));
  end if;

  v_payload := public.pix_tlv('00', '01')
    || public.pix_tlv('26', v_mai)
    || public.pix_tlv('52', '0000')
    || public.pix_tlv('53', '986');

  if coalesce(p_amount, 0) > 0 then
    v_amt_str := to_char(round(p_amount, 2), 'FM999999990.00');
    v_payload := v_payload || public.pix_tlv('54', v_amt_str);
  end if;

  v_add := public.pix_tlv('05', v_txid);
  v_payload := v_payload
    || public.pix_tlv('58', 'BR')
    || public.pix_tlv('59', v_name)
    || public.pix_tlv('60', v_city)
    || public.pix_tlv('62', v_add)
    || '6304';

  return v_payload || public.crc16_ccitt(v_payload);
end; $$;

create or replace function public.generate_term_pix_charges(p_term_id uuid)
returns integer language plpgsql security definer set search_path=public as $$
declare
  v_settings record;
  v_term_name text;
  v_rec record;
  v_existing record;
  v_amount_total numeric(10,2);
  v_amount_paid numeric(10,2);
  v_remaining numeric(10,2);
  v_status text;
  v_txid text;
  v_pix_code text;
  v_count integer := 0;
begin
  if not public.is_admin() then
    raise exception 'Apenas secretaria/admin pode gerar cobranças PIX.';
  end if;

  select name into v_term_name from public.terms where id = p_term_id;
  if v_term_name is null then
    raise exception 'Semestre não encontrado.';
  end if;

  insert into public.pix_settings (id) values (1) on conflict (id) do nothing;
  select * into v_settings from public.pix_settings where id = 1;

  for v_rec in
    select
      e.student_id,
      coalesce(sum(s.credits), 0)::integer as total_credits,
      coalesce(
        jsonb_agg(
          jsonb_build_object(
            'code', s.code,
            'name', s.name,
            'credits', s.credits,
            'option_type', e.option_type,
            'subtotal', round(s.credits * v_settings.credit_value, 2)
          )
          order by s.code
        ),
        '[]'::jsonb
      ) as subjects_snapshot
    from public.enrollments e
    join public.subjects s on s.id = e.subject_id
    where e.term_id = p_term_id
      and e.status = 'enrolled'
      and s.status = 'active'
    group by e.student_id
    having coalesce(sum(s.credits), 0) > 0
  loop
    v_amount_total := round(v_rec.total_credits * v_settings.credit_value, 2);

    select * into v_existing
    from public.student_payments
    where student_id = v_rec.student_id and term_id = p_term_id
    for update;

    v_amount_paid := least(coalesce(v_existing.amount_paid, 0), v_amount_total);
    v_remaining := greatest(round(v_amount_total - v_amount_paid, 2), 0);

    if v_remaining = 0 then
      v_status := 'paid';
      v_pix_code := '';
    elsif v_amount_paid > 0 then
      v_status := 'partial';
    else
      v_status := 'pending';
    end if;

    v_txid := coalesce(
      nullif(v_existing.pix_txid, ''),
      'MAT' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 18))
    );

    if v_remaining > 0 then
      v_pix_code := public.generate_pix_brcode(
        v_settings.pix_key,
        v_settings.merchant_name,
        v_settings.merchant_city,
        v_remaining,
        v_txid,
        'Semestre ' || v_term_name
      );
    end if;

    insert into public.student_payments (
      student_id, term_id, total_credits, credit_value,
      amount_total, amount_paid, status,
      pix_key, pix_txid, pix_code, subjects_snapshot, paid_at, updated_at
    )
    values (
      v_rec.student_id, p_term_id, v_rec.total_credits, v_settings.credit_value,
      v_amount_total, v_amount_paid, v_status,
      v_settings.pix_key, v_txid, v_pix_code, v_rec.subjects_snapshot,
      case when v_status = 'paid' then now() else null end,
      now()
    )
    on conflict (student_id, term_id) do update set
      total_credits = excluded.total_credits,
      credit_value = excluded.credit_value,
      amount_total = excluded.amount_total,
      amount_paid = excluded.amount_paid,
      status = excluded.status,
      pix_key = excluded.pix_key,
      pix_txid = excluded.pix_txid,
      pix_code = excluded.pix_code,
      subjects_snapshot = excluded.subjects_snapshot,
      paid_at = case when excluded.status = 'paid' then coalesce(student_payments.paid_at, now()) else null end,
      updated_at = now();

    v_count := v_count + 1;
  end loop;

  return v_count;
end; $$;

create or replace function public.close_enrollment_period(p_term_id uuid)
returns integer language plpgsql security definer set search_path=public as $$
declare cancelled_count integer;
begin
 if not public.is_admin() then raise exception 'Apenas secretaria/admin pode encerrar período.'; end if;
 update public.subjects s set status=case when s.enrolled_count >= 3 then 'active' else 'cancelled' end
 where s.term_id=p_term_id and s.status in ('open','active');
 update public.terms set is_active=false, closed_at=now() where id=p_term_id;
 perform public.generate_term_pix_charges(p_term_id);
 select count(*) into cancelled_count from public.subjects where term_id=p_term_id and status='cancelled';
 return cancelled_count;
end; $$;

create or replace function public.register_student_payment(
  p_payment_id uuid,
  p_amount numeric,
  p_note text default ''
)
returns public.student_payments language plpgsql security definer set search_path=public as $$
declare
  v_payment public.student_payments%rowtype;
  v_settings public.pix_settings%rowtype;
  v_term_name text;
  v_amount numeric(10,2) := round(coalesce(p_amount, 0), 2);
  v_new_paid numeric(10,2);
  v_remaining numeric(10,2);
  v_new_status text;
  v_new_pix text := '';
begin
  if not public.is_admin() then
    raise exception 'Apenas secretaria/admin pode registrar pagamentos.';
  end if;

  if v_amount <= 0 then
    raise exception 'Informe um valor de pagamento maior que zero.';
  end if;

  select * into v_payment from public.student_payments where id = p_payment_id for update;
  if v_payment.id is null then
    raise exception 'Cobrança não encontrada.';
  end if;

  if round(v_payment.amount_paid + v_amount, 2) > v_payment.amount_total then
    raise exception 'O valor informado excede o saldo restante a pagar.';
  end if;

  insert into public.payment_transactions (payment_id, student_id, amount, method, note, recorded_by)
  values (v_payment.id, v_payment.student_id, v_amount, 'pix', coalesce(trim(p_note), ''), auth.uid());

  v_new_paid := round(v_payment.amount_paid + v_amount, 2);
  v_remaining := greatest(round(v_payment.amount_total - v_new_paid, 2), 0);

  if v_remaining = 0 then
    v_new_status := 'paid';
    v_new_pix := '';
  else
    v_new_status := 'partial';
    select * into v_settings from public.pix_settings where id = 1;
    select name into v_term_name from public.terms where id = v_payment.term_id;
    v_new_pix := public.generate_pix_brcode(
      coalesce(nullif(v_settings.pix_key, ''), v_payment.pix_key),
      coalesce(v_settings.merchant_name, 'UNIVERSIDADE MATRICULA'),
      coalesce(v_settings.merchant_city, 'BELO HORIZONTE'),
      v_remaining,
      v_payment.pix_txid,
      'Semestre ' || coalesce(v_term_name, '')
    );
  end if;

  update public.student_payments
  set amount_paid = v_new_paid,
      status = v_new_status,
      pix_code = v_new_pix,
      paid_at = case when v_new_status = 'paid' then now() else paid_at end,
      student_notified_at = null,
      updated_at = now()
  where id = v_payment.id
  returning * into v_payment;

  return v_payment;
end; $$;

create or replace function public.notify_pix_payment(p_payment_id uuid)
returns timestamptz language plpgsql security definer set search_path=public as $$
declare
  v_now timestamptz := now();
  v_row public.student_payments%rowtype;
begin
  select * into v_row from public.student_payments where id = p_payment_id for update;
  if v_row.id is null then
    raise exception 'Cobrança não encontrada.';
  end if;
  if v_row.student_id <> auth.uid() then
    raise exception 'Você só pode notificar seus próprios pagamentos.';
  end if;
  if v_row.status = 'paid' then
    raise exception 'Esta cobrança já está quitada.';
  end if;

  update public.student_payments
  set student_notified_at = v_now,
      updated_at = v_now
  where id = p_payment_id;

  return v_now;
end; $$;

-- RLS
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.terms enable row level security;
alter table public.subjects enable row level security;
alter table public.enrollments enable row level security;
alter table public.billing_notifications enable row level security;
alter table public.pix_settings enable row level security;
alter table public.student_payments enable row level security;
alter table public.payment_transactions enable row level security;

-- Profiles: user reads self; professors are visible for subject display; admin reads all; professor sees enrolled students without RLS recursion.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using(id=auth.uid() or role='professor' or public.is_admin() or public.professor_teaches_student(profiles.id));
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy courses_read on public.courses for select to authenticated using(true);
create policy courses_admin_write on public.courses for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy terms_read on public.terms for select to authenticated using(true);
create policy terms_admin_write on public.terms for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy subjects_read on public.subjects for select to authenticated using(true);
create policy subjects_admin_write on public.subjects for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy enrollments_read on public.enrollments for select to authenticated using(student_id=auth.uid() or public.is_admin() or exists(select 1 from public.subjects s where s.id=enrollments.subject_id and s.professor_id=auth.uid()));
create policy enrollments_student_insert on public.enrollments for insert to authenticated with check(student_id=auth.uid() and public.is_student());
create policy enrollments_student_update on public.enrollments for update to authenticated using(student_id=auth.uid() or public.is_admin()) with check(student_id=auth.uid() or public.is_admin());
create policy enrollments_admin_all on public.enrollments for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists billing_admin_read on public.billing_notifications;
create policy billing_admin_read on public.billing_notifications for select to authenticated using(public.is_admin());

drop policy if exists pix_settings_read on public.pix_settings;
create policy pix_settings_read on public.pix_settings for select to authenticated using(true);
drop policy if exists pix_settings_admin_write on public.pix_settings;
create policy pix_settings_admin_write on public.pix_settings for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists student_payments_read on public.student_payments;
create policy student_payments_read on public.student_payments for select to authenticated using(student_id=auth.uid() or public.is_admin());
drop policy if exists student_payments_admin_write on public.student_payments;
create policy student_payments_admin_write on public.student_payments for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists payment_transactions_read on public.payment_transactions;
create policy payment_transactions_read on public.payment_transactions for select to authenticated using(student_id=auth.uid() or public.is_admin());
drop policy if exists payment_transactions_admin_write on public.payment_transactions;
create policy payment_transactions_admin_write on public.payment_transactions for all to authenticated using(public.is_admin()) with check(public.is_admin());

-- Registre cursos/disciplinas/semestres pelo painel depois de promover seu usuário a admin.

-- Permissões SQL (RLS continuará restringindo o que cada usuário pode fazer).
grant usage on schema public to authenticated;
grant select,insert,update,delete on public.profiles, public.courses, public.terms, public.subjects, public.enrollments, public.pix_settings, public.student_payments, public.payment_transactions to authenticated;
grant select on public.billing_notifications to authenticated;
revoke all on function public.close_enrollment_period(uuid) from public;
grant execute on function public.close_enrollment_period(uuid) to authenticated;
revoke all on function public.generate_term_pix_charges(uuid) from public;
grant execute on function public.generate_term_pix_charges(uuid) to authenticated;
revoke all on function public.register_student_payment(uuid, numeric, text) from public;
grant execute on function public.register_student_payment(uuid, numeric, text) to authenticated;
revoke all on function public.is_student() from public;
grant execute on function public.is_student() to authenticated;
revoke all on function public.professor_teaches_student(uuid) from public;
grant execute on function public.professor_teaches_student(uuid) to authenticated;
revoke all on function public.notify_pix_payment(uuid) from public;
grant execute on function public.notify_pix_payment(uuid) to authenticated;
