-- =====================================================================
-- INDOZE — séries: refazer os 12 dias sem perder o histórico
-- =====================================================================
-- COMO USAR:
--   Supabase → SQL Editor → cole este arquivo inteiro → Run
--   Rode UMA VEZ. É seguro rodar de novo.
--
-- IDEIA GERAL:
--   Cada passagem pelos 12 dias é uma "série" (1, 2, 3...).
--   Reflexões, devolutivas, conversas e histórias passam a pertencer a uma
--   série. Tudo o que já existe vira a Série 1 — nada é apagado.
--
--   Quem decide em que série a pessoa está é o BANCO, não o navegador:
--     • serie_atual()        → o número da série em andamento
--     • iniciar_nova_serie() → fecha a série atual (só se os 12 dias
--                               estiverem registrados) e abre a próxima
--     • os gatilhos abaixo carimbam a série atual em tudo que é gravado
--   Assim ninguém consegue "pular" de série nem escrever numa série antiga.
-- =====================================================================


-- =====================================================================
-- 1. A TABELA DE SÉRIES
-- =====================================================================
create table if not exists public.series (
  id            uuid primary key default gen_random_uuid(),
  usuario_id    uuid not null references auth.users(id) on delete cascade,
  numero        smallint not null check (numero >= 1),
  iniciada_em   timestamptz not null default now(),
  concluida_em  timestamptz,
  unique (usuario_id, numero)
);

comment on table public.series is 'Cada passagem da pessoa pelos 12 dias. A maior "numero" é a série em andamento.';

revoke all on public.series from anon;
revoke all on public.series from authenticated;
grant select on public.series to authenticated;   -- criar/fechar só pela função iniciar_nova_serie()

alter table public.series enable row level security;

drop policy if exists "serie: leio as minhas" on public.series;
create policy "serie: leio as minhas"
  on public.series for select
  to authenticated
  using ( (select auth.uid()) = usuario_id );


-- =====================================================================
-- 2. A COLUNA "serie" NAS TABELAS DA JORNADA (o que existe vira Série 1)
-- =====================================================================
alter table public.reflexoes   add column if not exists serie smallint not null default 1;
alter table public.devolutivas add column if not exists serie smallint not null default 1;
alter table public.conversas   add column if not exists serie smallint not null default 1;
alter table public.historias   add column if not exists serie smallint not null default 1;

-- Um registro por dia... agora por dia DENTRO de cada série.
-- Remove as travas antigas "uma por pessoa/dia" (qualquer que seja o nome delas);
-- as novas, por série, são criadas logo abaixo.
do $$
declare
  c record;
begin
  for c in
    select con.conname, cls.relname
      from pg_constraint con
      join pg_class cls on cls.oid = con.conrelid
      join pg_namespace ns on ns.oid = cls.relnamespace
     where ns.nspname = 'public'
       and cls.relname in ('reflexoes', 'devolutivas', 'conversas', 'historias')
       and con.contype = 'u'
       and con.conname not like '%serie%'
  loop
    execute format('alter table public.%I drop constraint %I', c.relname, c.conname);
  end loop;
end $$;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'reflexoes_usuario_serie_dia_key') then
    alter table public.reflexoes add constraint reflexoes_usuario_serie_dia_key unique (usuario_id, serie, dia);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'devolutivas_usuario_serie_dia_key') then
    alter table public.devolutivas add constraint devolutivas_usuario_serie_dia_key unique (usuario_id, serie, dia);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'conversas_usuario_serie_dia_key') then
    alter table public.conversas add constraint conversas_usuario_serie_dia_key unique (usuario_id, serie, dia);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'historias_usuario_serie_key') then
    alter table public.historias add constraint historias_usuario_serie_key unique (usuario_id, serie);
  end if;
end $$;

-- A Série 1 de quem já começou a jornada, com a data do primeiro registro.
insert into public.series (usuario_id, numero, iniciada_em)
select r.usuario_id, 1, min(r.criado_em)
  from public.reflexoes r
 group by r.usuario_id
on conflict (usuario_id, numero) do nothing;


-- =====================================================================
-- 3. EM QUE SÉRIE A PESSOA ESTÁ
-- =====================================================================
create or replace function public.serie_atual()
returns smallint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(max(s.numero), 1)::smallint
    from public.series s
   where s.usuario_id = auth.uid();
$$;

revoke all on function public.serie_atual() from public, anon;
grant execute on function public.serie_atual() to authenticated;


-- =====================================================================
-- 4. INICIAR UMA NOVA SÉRIE (só depois dos 12 dias da atual)
-- =====================================================================
create or replace function public.iniciar_nova_serie()
returns smallint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_atual smallint;
  v_dias  int;
begin
  if v_uid is null then
    raise exception 'Entre na sua conta primeiro.' using errcode = 'P0001';
  end if;

  v_atual := public.serie_atual();

  select count(*) into v_dias
    from public.reflexoes r
   where r.usuario_id = v_uid and r.serie = v_atual;

  if v_dias < 12 then
    raise exception 'Conclua os 12 dias da série atual antes de iniciar uma nova.' using errcode = 'P0001';
  end if;

  -- garante a linha da série atual (quem nunca teve uma) e a marca como concluída
  insert into public.series (usuario_id, numero, iniciada_em)
  select v_uid, v_atual, coalesce(min(r.criado_em), now())
    from public.reflexoes r
   where r.usuario_id = v_uid and r.serie = v_atual
  on conflict (usuario_id, numero) do nothing;

  update public.series
     set concluida_em = coalesce(concluida_em, now())
   where usuario_id = v_uid and numero = v_atual;

  insert into public.series (usuario_id, numero) values (v_uid, v_atual + 1);
  return v_atual + 1;
end;
$$;

revoke all on function public.iniciar_nova_serie() from public, anon;
grant execute on function public.iniciar_nova_serie() to authenticated;


-- =====================================================================
-- 5. O BANCO CARIMBA A SÉRIE ATUAL EM TUDO QUE É GRAVADO
-- =====================================================================
create or replace function public.carimbar_serie_atual()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.serie := public.serie_atual();
  return new;
end;
$$;

drop trigger if exists trg_reflexoes_serie on public.reflexoes;
create trigger trg_reflexoes_serie
  before insert on public.reflexoes
  for each row execute function public.carimbar_serie_atual();

drop trigger if exists trg_devolutivas_serie on public.devolutivas;
create trigger trg_devolutivas_serie
  before insert on public.devolutivas
  for each row execute function public.carimbar_serie_atual();

drop trigger if exists trg_conversas_serie on public.conversas;
create trigger trg_conversas_serie
  before insert on public.conversas
  for each row execute function public.carimbar_serie_atual();

-- A história: carimba a série atual e confere os 12 dias DESTA série.
create or replace function public.preparar_historia()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.usuario_id := auth.uid();
  new.criado_em := now();
  new.serie := public.serie_atual();
  if (select count(*) from public.reflexoes r
       where r.usuario_id = auth.uid() and r.serie = new.serie) < 12 then
    raise exception 'A história só pode ser registrada depois de concluir os 12 dias.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- a coluna "serie" da história também pode ser lida
grant select (serie) on public.historias to authenticated;


-- =====================================================================
-- 6. VISÃO DE PROGRESSO: agora da série em andamento
-- =====================================================================
create or replace view public.meu_progresso
with (security_invoker = true)
as
select
  r.usuario_id,
  count(*)::int          as dias_concluidos,
  max(r.dia)::int        as ultimo_dia,
  (count(*) >= 12)       as jornada_completa
from public.reflexoes r
where r.serie = public.serie_atual()
group by r.usuario_id;
