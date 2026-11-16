// Compra pela página de vendas (sem login).
//
// Ações (POST, corpo JSON):
//   { acao: 'validar',   plano, cupom }                → { valorOriginal, valorFinal, desconto, cupom, erroCupom }
//   { acao: 'criar',     plano, cupom, nome, email }   → { url }  (link de pagamento exclusivo)
//   { acao: 'confirmar', order_nsu, transaction_nsu, slug, receipt_url } → { pago, plano, email }
//
// O preço é sempre calculado aqui. Cada compra vira um PEDIDO (id = order_nsu
// na InfinitePay); quando o pagamento é confirmado, a conta com o mesmo e-mail
// fica paga e com o plano escolhido (veja a migração 007).
//
// IMPORTANTE NO DEPLOY: roda com a verificação de JWT desligada (quem compra
// ainda não tem conta). Veja supabase/config.toml.
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders, origemConfiavel } from '../_shared/cors.ts'
import { criarLinkCheckout } from '../_shared/infinitepay.ts'
import { PLANOS, calcularPreco, ehPlano, normalizarCupom, type Cupom } from '../_shared/planos.ts'
import { buscarPedido, confirmarPedido } from '../_shared/pedidos.ts'

const admin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
)

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

async function buscarCupom(codigo: string): Promise<Cupom | null> {
  if (!codigo) return null
  const { data } = await admin
    .from('cupons')
    .select('codigo, tipo, valor, planos, ativo, valido_ate, limite_usos, usos')
    .eq('codigo', codigo)
    .maybeSingle()
  return (data as Cupom) ?? null
}

Deno.serve(async (req) => {
  const origem = req.headers.get('origin') ?? ''
  const cors = corsHeaders(origem)
  const responder = (corpo: unknown, status = 200) =>
    new Response(JSON.stringify(corpo), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return responder({ error: 'método não permitido' }, 405)

  let corpo: Record<string, unknown>
  try {
    corpo = await req.json()
  } catch {
    return responder({ error: 'corpo inválido' }, 400)
  }

  try {
    /* ---------------- validar cupom (mostra o preço antes do checkout) ---------------- */
    if (corpo.acao === 'validar') {
      if (!ehPlano(corpo.plano)) return responder({ error: 'Plano inválido.' }, 400)
      const codigo = normalizarCupom(corpo.cupom)
      return responder(calcularPreco(corpo.plano, await buscarCupom(codigo), codigo))
    }

    /* ---------------- criar pedido + link de pagamento ---------------- */
    if (corpo.acao === 'criar') {
      if (!ehPlano(corpo.plano)) return responder({ error: 'Plano inválido.' }, 400)
      const nome = typeof corpo.nome === 'string' ? corpo.nome.trim() : ''
      const email = typeof corpo.email === 'string' ? corpo.email.trim().toLowerCase() : ''
      if (nome.length < 2 || nome.length > 120) return responder({ error: 'Informe o seu nome.' }, 400)
      if (!EMAIL.test(email) || email.length > 200) return responder({ error: 'Informe um e-mail válido.' }, 400)

      const codigo = normalizarCupom(corpo.cupom)
      const calculo = calcularPreco(corpo.plano, await buscarCupom(codigo), codigo)
      if (calculo.erroCupom) return responder({ error: calculo.erroCupom }, 400)

      const { data: pedido, error } = await admin
        .from('pedidos')
        .insert({
          plano: corpo.plano,
          nome,
          email,
          cupom: calculo.cupom,
          valor_original_centavos: calculo.valorOriginal,
          valor_centavos: calculo.valorFinal,
        })
        .select('id')
        .single()
      if (error) throw error

      const base = origemConfiavel(origem)
      const url = await criarLinkCheckout({
        orderNsu: pedido.id,
        redirectUrl: `${base}/compra/retorno`,
        webhookUrl: `${Deno.env.get('SUPABASE_URL')}/functions/v1/infinitepay-webhook`,
        nome,
        email,
        precoCentavos: calculo.valorFinal,
        descricao: PLANOS[corpo.plano].descricao,
      })
      return responder({ url })
    }

    /* ---------------- confirmar (volta do checkout para o site) ---------------- */
    if (corpo.acao === 'confirmar') {
      const pedido = await buscarPedido(admin, corpo.order_nsu)
      if (!pedido) return responder({ error: 'Pedido não encontrado.' }, 404)
      const transactionNsu = typeof corpo.transaction_nsu === 'string' ? corpo.transaction_nsu : ''
      const slug = typeof corpo.slug === 'string' ? corpo.slug : ''
      if (pedido.status !== 'pago' && (!transactionNsu || !slug)) {
        return responder({ error: 'Faltam dados do pagamento.' }, 400)
      }
      const pago = await confirmarPedido(admin, pedido, {
        transactionNsu,
        slug,
        receiptUrl: typeof corpo.receipt_url === 'string' ? corpo.receipt_url : null,
      })
      return responder({ pago, plano: pedido.plano, email: pedido.email })
    }

    return responder({ error: 'ação desconhecida' }, 400)
  } catch (erro) {
    console.error('checkout-planos:', erro)
    return responder({ error: 'Não foi possível concluir agora. Tente de novo em instantes.' }, 502)
  }
})
