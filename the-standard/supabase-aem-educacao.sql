insert into public.courses (id, title, description, cover_path, status)
values (
  'metodo-tdoc',
  'Método TDOC',
  'Curso Método TDOC da A&M Educação.',
  'https://amincorporacoes.mainstay-x.com.br/assets/acompanhamento-casa.jpg',
  'published'
)
on conflict (id) do update
set title = excluded.title,
    description = excluded.description,
    cover_path = excluded.cover_path,
    status = excluded.status;

insert into public.materials (id, course_id, type, title, description, format, duration, sort_order, is_private, public_url)
values (
  'tdoc-aula-1',
  'metodo-tdoc',
  'video',
  'Aula 1',
  'Primeira aula do Método TDOC.',
  'video',
  'Liberação em 14/01/2027',
  10,
  true,
  null
)
on conflict (id) do update
set course_id = excluded.course_id,
    type = excluded.type,
    title = excluded.title,
    description = excluded.description,
    format = excluded.format,
    duration = excluded.duration,
    sort_order = excluded.sort_order;

alter table public.notifications add column if not exists platform text not null default 'the-standard';
