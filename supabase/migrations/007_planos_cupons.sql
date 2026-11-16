-- =====================================================================
-- INDOZE — planos (Standard / Premium), cupons de desconto e pedidos
-- =====================================================================
-- COMO USAR:
--   Supabase → SQL Editor → cole este arquivo inteiro → Run
--   Rode UMA VEZ. É seguro rodar de novo (usa IF NOT EXISTS / OR REPLACE).
--
-- IDEIA GERAL:
--   A compra começa na página de vendas, antes de existir conta:
--     1. a pessoa escolhe o plano, informa nome e e-mail e, se tiver, um cupom;
--     2. a Edge Function `checkout-planos` confere o cupom, calcula o preço
--        no servidor e cria um PEDIDO + um link de pagamento exclusivo;
--     3. quando a InfinitePay confirma o pagamento, o pedido vira "pago";
--     4. a conta com aquele e-mail fica com pago = true e o plano escolhido —
--        na hora, se a conta já existir; ou no cadastro, se ainda não existir.
--   O navegador nunca escreve nessas tabelas: só as Edge Functions
--   (service_role). Por isso não há GRANT para anon/authenticated aqui.
-- =====================================================================


-- ---------- Plano no perfil ----------
alter table public.perfis
  add column if not exists plano text check (plano is null or plano in ('standard', 'premium'));

comment on column public.perfis.plano is 'Plano comprado (standard ou premium). Escrito só pelas Edge Functions / gatilhos.';

-- ---------- Cupons ----------
create table if not exists public.cupons (
  codigo        text primary key check (codigo = upper(btrim(codigo)) and char_length(codigo) between 3 and 40),
  tipo          text not null check (tipo in ('percentual', 'valor')),
  -- percentual: 1 a 100 (%). valor: desconto em centavos (ex.: 2000 = R$ 20,00)
  valor         integer not null check (valor > 0),
  planos        text[],            -- null = vale para todos os planos; ex.: '{premium}'
  ativo         boolean not null default true,
  valido_ate    timestamptz,       -- null = sem prazo
  limite_usos   integer check (limite_usos is null or limite_usos > 0), -- null = sem limite
  usos          integer not null default 0,
  criado_em     timestamptz not null default now(),
  check (tipo <> 'percentual' or valor <= 100)
);

comment on table public.cupons is 'Cupons de desconto da página de vendas. Crie com INSERT (veja o exemplo no fim do arquivo).';
comment on column public.cupons.usos is 'Quantos pagamentos CONFIRMADOS usaram o cupom (conta só depois do pagamento).';

-- ---------- Pedidos ----------
create table if not exists public.pedidos (
  id                      uuid primary key default gen_random_uuid(), -- também é o order_nsu na InfinitePay
  plano                   text not null check (plano in ('standard', 'premium')),
  nome                    text not null check (char_length(btrim(nome)) between 2 and 120),
  email                   text not null check (position('@' in email) > 1),
  cupom                   text references public.cupons(codigo),
  valor_original_centavos integer not null check (valor_original_centavos > 0),
  valor_centavos          integer not null check (valor_centavos > 0),
  status                  text not null default 'pendente' check (status in ('pendente', 'pago')),
  transacao_nsu           text,
  comprovante_url         text,
  pago_em                 timestamptz,
  usuario_id              uuid references auth.users(id) on delete set null,
  criado_em               timestamptz not null default now()
);

comment on table public.pedidos is 'Compras iniciadas na página de vendas. id = order_nsu enviado à InfinitePay.';

create index if not exists idx_pedidos_email on public.pedidos (lower(email));
create index if not exists idx_pedidos_status on public.pedidos (status);

-- ---------- Tranca: ninguém pelo navegador lê ou escreve cupons e pedidos ----------
revoke all on public.cupons  from anon, authenticated;
revoke all on public.pedidos from anon, authenticated;
alter table public.cupons  enable row level security;
alter table public.pedidos enable row level security;
-- (sem policies: só a service_role, usada pelas Edge Functions, acessa)

-- =====================================================================
-- Liberar o acesso a partir de um pedido pago
-- =====================================================================

-- Chamado pelas Edge Functions depois que a InfinitePay confirma o pagamento:
-- se já existe conta com aquele e-mail, ela fica paga e com o plano.
create or replace function public.aplicar_pedido_pago(p_pedido uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype;
  v_usuario uuid;
begin
  select * into v_pedido from public.pedidos where id = p_pedido and status = 'pago';
  if not found then return; end if;

  select u.id into v_usuario from auth.users u where lower(u.email) = lower(v_pedido.email) limit 1;
  if v_usuario is null then return; end if; -- ainda sem conta: o gatilho do cadastro resolve

  update public.perfis
     set pago = true,
         plano = case when plano = 'premium' then 'premium' else v_pedido.plano end,
         pago_em = coalesce(pago_em, v_pedido.pago_em),
         pagamento_transacao_nsu = coalesce(pagamento_transacao_nsu, v_pedido.transacao_nsu),
         pagamento_comprovante_url = coalesce(pagamento_comprovante_url, v_pedido.comprovante_url)
   where id = v_usuario;

  update public.pedidos set usuario_id = v_usuario where id = p_pedido;
end;
$$;

revoke all on function public.aplicar_pedido_pago(uuid) from public, anon, authenticated;

-- Quando a conta é criada DEPOIS do pagamento: o perfil já nasce pago e com o plano.
create or replace function public.perfil_herda_pedido_pago()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_pedido public.pedidos%rowtype;
begin
  select email into v_email from auth.users where id = new.id;
  if v_email is null then return new; end if;

  -- Premium vence Standard; entre iguais, o pagamento mais recente
  select * into v_pedido
    from public.pedidos
   where status = 'pago' and lower(email) = lower(v_email)
   order by (plano = 'premium') desc, pago_em desc
   limit 1;

  if found then
    new.pago := true;
    new.plano := v_pedido.plano;
    new.pago_em := v_pedido.pago_em;
    new.pagamento_transacao_nsu := v_pedido.transacao_nsu;
    new.pagamento_comprovante_url := v_pedido.comprovante_url;
    update public.pedidos set usuario_id = new.id where status = 'pago' and lower(email) = lower(v_email);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_perfil_herda_pedido on public.perfis;
create trigger trg_perfil_herda_pedido
  before insert on public.perfis
  for each row execute function public.perfil_herda_pedido_pago();

-- Conta um uso do cupom (chamado só depois de um pagamento confirmado).
create or replace function public.contar_uso_cupom(p_codigo text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.cupons set usos = usos + 1 where codigo = upper(btrim(p_codigo));
$$;

revoke all on function public.contar_uso_cupom(text) from public, anon, authenticated;

-- =====================================================================
-- EXEMPLOS DE CUPOM (descomente e ajuste para criar):
--
-- 10% em qualquer plano, sem prazo e sem limite:
--   insert into public.cupons (codigo, tipo, valor) values ('INDOZE10', 'percentual', 10);
--
-- R$ 50,00 de desconto só no Premium, até 31/12/2026, para as 20 primeiras compras:
--   insert into public.cupons (codigo, tipo, valor, planos, valido_ate, limite_usos)
--   values ('PREMIUM50', 'valor', 5000, '{premium}', '2026-12-31 23:59:59-03', 20);
--
-- Desativar um cupom:
--   update public.cupons set ativo = false where codigo = 'INDOZE10';
-- =====================================================================
