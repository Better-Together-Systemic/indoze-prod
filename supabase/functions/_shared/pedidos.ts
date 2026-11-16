// Confirmação de pedidos da página de vendas (tabela public.pedidos).
// Usada pelo webhook da InfinitePay e pela tela de retorno do pagamento.
// Nunca confia no que chega de fora: sempre confere com a própria InfinitePay.
import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2'
import { confirmarPagamentoNaInfinitePay } from './infinitepay.ts'

export type Pedido = {
  id: string
  plano: 'standard' | 'premium'
  nome: string
  email: string
  cupom: string | null
  valor_centavos: number
  status: 'pendente' | 'pago'
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function buscarPedido(admin: SupabaseClient, id: unknown): Promise<Pedido | null> {
  if (typeof id !== 'string' || !UUID.test(id)) return null
  const { data } = await admin
    .from('pedidos')
    .select('id, plano, nome, email, cupom, valor_centavos, status')
    .eq('id', id)
    .maybeSingle()
  return (data as Pedido) ?? null
}

/**
 * Confere o pagamento com a InfinitePay e, se aprovado no valor do pedido,
 * marca o pedido como pago, conta o uso do cupom e libera a conta (se já existir).
 * Devolve true quando o pedido está pago (agora ou de antes).
 */
export async function confirmarPedido(admin: SupabaseClient, pedido: Pedido, dados: {
  transactionNsu: string
  slug: string
  receiptUrl?: string | null
}): Promise<boolean> {
  if (pedido.status === 'pago') return true

  const check = await confirmarPagamentoNaInfinitePay({
    orderNsu: pedido.id,
    transactionNsu: dados.transactionNsu,
    slug: dados.slug,
  })
  if (!check.paid || (check.paid_amount ?? 0) < pedido.valor_centavos) return false

  // Só um processo marca como pago (o webhook e a tela de retorno podem chegar juntos).
  const { data: atualizados, error } = await admin
    .from('pedidos')
    .update({
      status: 'pago',
      pago_em: new Date().toISOString(),
      transacao_nsu: dados.transactionNsu,
      comprovante_url: dados.receiptUrl ?? null,
    })
    .eq('id', pedido.id)
    .eq('status', 'pendente')
    .select('id')
  if (error) throw error

  if (atualizados?.length) {
    if (pedido.cupom) await admin.rpc('contar_uso_cupom', { p_codigo: pedido.cupom })
    const { error: erroAcesso } = await admin.rpc('aplicar_pedido_pago', { p_pedido: pedido.id })
    if (erroAcesso) throw erroAcesso
  }
  return true
}
