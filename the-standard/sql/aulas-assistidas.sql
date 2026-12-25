create table if not exists public.lesson_progress (
  student_id uuid not null references public.students(id) on delete cascade,
  material_id text not null,
  course_id text not null,
  watched_seconds integer not null default 0,
  segments integer[] not null default '{}',
  last_position integer not null default 0,
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  primary key (student_id, material_id)
);

create table if not exists public.lesson_durations (
  material_id text primary key,
  seconds integer not null check (seconds > 0),
  updated_at timestamptz not null default now()
);

alter table public.lesson_progress enable row level security;
alter table public.lesson_durations enable row level security;

create policy "admin le progresso das aulas" on public.lesson_progress
  for select to authenticated
  using (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()));

create policy "admin gerencia duracoes" on public.lesson_durations
  for all to authenticated
  using (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()));

create policy "admin le atividade dos alunos" on public.student_activity
  for select to authenticated
  using (exists (select 1 from public.admin_users a where a.auth_user_id = auth.uid()));

create or replace function public.registrar_aula(
  p_material_id text,
  p_segments integer[],
  p_seconds integer,
  p_position integer,
  p_duration integer
) returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_student uuid;
  v_course text;
  v_duration integer;
begin
  select id into v_student from public.students where auth_user_id = auth.uid();
  if v_student is null then
    return;
  end if;

  select m.course_id into v_course
  from public.materials m
  join public.course_access ca on ca.course_id = m.course_id and ca.student_id = v_student
  where m.id = p_material_id and m.type = 'video'
    and (ca.valid_until is null or ca.valid_until >= current_date)
  limit 1;
  if v_course is null then
    return;
  end if;

  if p_duration between 1 and 43200 then
    insert into public.lesson_durations (material_id, seconds)
    values (p_material_id, p_duration)
    on conflict (material_id) do nothing;
  end if;
  select seconds into v_duration from public.lesson_durations where material_id = p_material_id;

  insert into public.lesson_progress as lp
    (student_id, material_id, course_id, watched_seconds, segments, last_position)
  values (
    v_student, p_material_id, v_course,
    greatest(0, least(coalesce(p_seconds, 0), 600)),
    array(select distinct s from unnest(coalesce(p_segments, '{}')) s
          where s >= 0 and s <= (coalesce(v_duration, 43200) - 1) / 5),
    greatest(0, coalesce(p_position, 0))
  )
  on conflict (student_id, material_id) do update set
    watched_seconds = lp.watched_seconds + excluded.watched_seconds,
    segments = array(select distinct s from unnest(lp.segments || excluded.segments) s),
    last_position = excluded.last_position,
    last_at = now();
end;
$$;

revoke all on function public.registrar_aula(text, integer[], integer, integer, integer) from public, anon;
grant execute on function public.registrar_aula(text, integer[], integer, integer, integer) to authenticated;
