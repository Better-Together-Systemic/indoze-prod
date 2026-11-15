-- =====================================================================
-- INDOZE — devolutivas do Espelho da Mente nos 12 dias
-- =====================================================================
-- COMO USAR:
--   Supabase → SQL Editor → cole este arquivo inteiro → Run
--   Rode UMA VEZ. É seguro rodar de novo (usa IF NOT EXISTS).
--
-- IDEIA GERAL:
--   Na tela de cada dia, a pessoa registra a reflexão (tabela reflexoes,
--   que continua imutável) e o Espelho da Mente devolve os blocos
--   tema / movimento / indez_agora / fortalecimento / opcoes_24h.
--   Essa devolutiva e a ação escolhida para as próximas 24 horas
--   ([ 1 ], [ 2 ] ou [ 3 ]) ficam guardadas aqui, para o documento final
--   do Dia 12.
--
--   A devolutiva não se edita depois de guardada. Só a escolha (1, 2 ou 3)
--   pode ser gravada depois — veja o GRANT de coluna no final.
-- =====================================================================

create table if not exists public.devolutivas (
  id            uuid primary key default gen_random_uuid(),
  usuario_id    uuid not null references auth.users(id) on delete cascade,
  dia           smallint not null check (dia between 1 and 12),
  devolutiva    jsonb not null,
  escolha_24h   smallint check (escolha_24h is null or escolha_24h between 1 and 3),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (usuario_id, dia)
);

comment on table  public.devolutivas is 'Devolutiva do Espelho da Mente para a reflexão de cada dia, e a ação escolhida para as 24 horas.';
comment on column public.devolutivas.devolutiva is '{alerta, tema, movimento, indez_agora, fortalecimento, opcoes_24h: [{tipo, texto}]}';
comment on column public.devolutivas.escolha_24h is 'Alternativa escolhida: 1 = ação física, 2 = assentimento mental, 3 = cuidado emocional';

create index if not exists idx_devolutivas_usuario on public.devolutivas(usuario_id);

drop trigger if exists trg_devolutivas_atualizado on public.devolutivas;
create trigger trg_devolutivas_atualizado
  before update on public.devolutivas
  for each row execute function public.tocar_atualizado_em();

-- ---------- PERMISSÕES ----------
revoke all on public.devolutivas from anon;
revoke all on public.devolutivas from authenticated;
grant select, insert on public.devolutivas to authenticated;
-- só a escolha pode mudar depois; a devolutiva em si fica como memória
grant update (escolha_24h) on public.devolutivas to authenticated;

alter table public.devolutivas enable row level security;

drop policy if exists "devolutiva: leio as minhas" on public.devolutivas;
create policy "devolutiva: leio as minhas"
  on public.devolutivas for select
  to authenticated
  using ( (select auth.uid()) = usuario_id );

drop policy if exists "devolutiva: guardo a minha" on public.devolutivas;
create policy "devolutiva: guardo a minha"
  on public.devolutivas for insert
  to authenticated
  with check ( (select auth.uid()) = usuario_id );

drop policy if exists "devolutiva: escolho a minha acao" on public.devolutivas;
create policy "devolutiva: escolho a minha acao"
  on public.devolutivas for update
  to authenticated
  using ( (select auth.uid()) = usuario_id )
  with check ( (select auth.uid()) = usuario_id );
