/**
 * Compra pela página de vendas (Edge Function `checkout-planos`).
 * Não precisa de login: quem compra ainda não tem conta.
 * O preço e o desconto do cupom são sempre calculados no servidor.
 */
const URL_FUNCAO = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/checkout-planos`

async function chamar(corpo) {
  let resposta
  try {
    resposta = await fetch(URL_FUNCAO, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify(corpo),
    })
  } catch {
    throw new Error('Não foi possível conectar ao pagamento agora. Verifique sua internet e tente de novo.')
  }
  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) throw new Error(dados.error || 'Não foi possível continuar agora. Tente de novo em instantes.')
  return dados
}

/** Mostra o preço com o cupom antes de abrir o checkout. */
export function validarCupom({ plano, cupom }) {
  return chamar({ acao: 'validar', plano, cupom })
}

/** Cria o pedido e devolve o link de pagamento exclusivo dele. */
export function criarCheckout({ plano, cupom, nome, email }) {
  return chamar({ acao: 'criar', plano, cupom, nome, email })
}

/** Na volta do checkout: confere o pagamento e devolve { pago, plano, email }. */
export function confirmarCompra({ orderNsu, transactionNsu, slug, receiptUrl }) {
  return chamar({ acao: 'confirmar', order_nsu: orderNsu, transaction_nsu: transactionNsu, slug, receipt_url: receiptUrl })
}

/** 14400 → "R$ 144,00" */
export function formatarReais(centavos) {
  return (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
