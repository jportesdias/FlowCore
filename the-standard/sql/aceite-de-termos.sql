create table if not exists public.terms_acceptance (
  student_id uuid not null references public.students(id) on delete cascade,
  version text not null,
  accepted_at timestamptz not null default now(),
  primary key (student_id, version)
);
alter table public.terms_acceptance enable row level security;
revoke all on public.terms_acceptance from anon, authenticated;
grant select on public.terms_acceptance to authenticated;
grant insert (student_id, version) on public.terms_acceptance to authenticated;
create policy "aluno le o proprio aceite" on public.terms_acceptance
  for select to authenticated
  using (exists (select 1 from public.students s where s.id = student_id and s.auth_user_id = auth.uid()));
create policy "aluno registra o proprio aceite" on public.terms_acceptance
  for insert to authenticated
  with check (exists (select 1 from public.students s where s.id = student_id and s.auth_user_id = auth.uid()));
create policy "admin le os aceites" on public.terms_acceptance
  for select to authenticated
  using (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()));
