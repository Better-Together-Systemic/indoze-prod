-- =====================================================================
-- INDOZE — histórias geradas no encerramento do Dia 12 (página "Histórias")
-- =====================================================================
-- COMO USAR:
--   Supabase → SQL Editor → cole este arquivo inteiro → Run
--   Rode UMA VEZ. É seguro rodar de novo (usa IF NOT EXISTS).
--
-- IDEIA GERAL:
--   Ao concluir o Dia 12, a pessoa responde 4 perguntas (antes, virada,
--   ação, frase). O "Escrivão" (IA) transforma as respostas num relato
--   em primeira pessoa, que é guardado aqui e aparece para todas as
--   pessoas logadas na página "Histórias".
--   Só quem concluiu os 12 dias consegue registrar (o banco confere).
--   Uma história por pessoa; quem escreveu pode remover a sua.
-- =====================================================================

create table if not exists public.historias (
  id              uuid primary key default gen_random_uuid(),
  usuario_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  autor           text not null check (char_length(btrim(autor)) between 1 and 60),
  titulo          text not null check (char_length(titulo) between 3 and 160),
  antes           text not null check (char_length(antes) between 10 and 2000),
  movimento       text not null check (char_length(movimento) between 10 and 3000),
  indez_no_mundo  text not null check (char_length(indez_no_mundo) between 10 and 2000),
  frase_destaque  text not null check (char_length(frase_destaque) between 3 and 400),
  respostas       jsonb not null default '{}'::jsonb,
  criado_em       timestamptz not null default now(),
  unique (usuario_id)
);

comment on table  public.historias is 'Relato gerado pelo Escrivão (IA) no encerramento do Dia 12, exibido na página Histórias.';
comment on column public.historias.respostas is 'Respostas brutas do formulário: {antes, virada, acao, frase}. Não são exibidas na página.';

create index if not exists idx_historias_criado on public.historias(criado_em desc);

-- O banco decide quem é a pessoa e confere se ela concluiu os 12 dias.
create or replace function public.preparar_historia()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.usuario_id := auth.uid();
  new.criado_em := now();
  if (select count(*) from public.reflexoes r where r.usuario_id = auth.uid()) < 12 then
    raise exception 'A história só pode ser registrada depois de concluir os 12 dias.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_preparar_historia on public.historias;
create trigger trg_preparar_historia
  before insert on public.historias
  for each row execute function public.preparar_historia();

-- ---------- PERMISSÕES ----------
revoke all on public.historias from anon;
revoke all on public.historias from authenticated;
-- as respostas brutas ficam só para a própria pessoa: os outros leem apenas o relato
grant select (id, usuario_id, autor, titulo, antes, movimento, indez_no_mundo, frase_destaque, criado_em)
  on public.historias to authenticated;
grant insert, delete on public.historias to authenticated;

alter table public.historias enable row level security;

drop policy if exists "historia: todos leem" on public.historias;
create policy "historia: todos leem"
  on public.historias for select
  to authenticated
  using ( true );

drop policy if exists "historia: registro a minha" on public.historias;
create policy "historia: registro a minha"
  on public.historias for insert
  to authenticated
  with check ( (select auth.uid()) = usuario_id );

drop policy if exists "historia: removo a minha" on public.historias;
create policy "historia: removo a minha"
  on public.historias for delete
  to authenticated
  using ( (select auth.uid()) = usuario_id );
