create table if not exists public.novels (
  id bigserial not null,
  title text not null,
  author text not null,
  description text not null,
  cover_url text null,
  constraint novels_pkey primary key (id)
) TABLESPACE pg_default;

create table if not exists public.scenes (
  id bigserial not null,
  title text not null,
  content text not null,
  order_num integer null default 0,
  novel_id integer null,
  constraint scenes_pkey primary key (id)
) TABLESPACE pg_default;