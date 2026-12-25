create table if not exists public.renewal_campaign (
  student_id uuid primary key references public.students(id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  last_sent_at timestamptz,
  sent_count integer not null default 0,
  opted_out_at timestamptz,
  last_error text
);

alter table public.renewal_campaign enable row level security;

create policy "admin le campanha de renovacao" on public.renewal_campaign
  for select to authenticated
  using (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()));
