// Planos e cupons da página de vendas. O preço é sempre calculado AQUI,
// no servidor — o navegador só mostra; nunca decide quanto a pessoa paga.

export type Plano = 'standard' | 'premium'

export const PLANOS: Record<Plano, { nome: string; precoCentavos: number; descricao: string }> = {
  standard: { nome: 'Standard', precoCentavos: 14400, descricao: 'INDOZE · Plano Standard' },
  premium: { nome: 'Premium', precoCentavos: 51200, descricao: 'INDOZE · Plano Premium' },
}

/** Valor mínimo cobrado depois do desconto (a InfinitePay não aceita cobrança zerada). */
export const MINIMO_CENTAVOS = 100

export function ehPlano(valor: unknown): valor is Plano {
  return valor === 'standard' || valor === 'premium'
}

export type Cupom = {
  codigo: string
  tipo: 'percentual' | 'valor'
  valor: number
  planos: string[] | null
  ativo: boolean
  valido_ate: string | null
  limite_usos: number | null
  usos: number
}

export type Calculo = {
  valorOriginal: number
  valorFinal: number
  desconto: number
  cupom: string | null
  erroCupom: string | null
}

export function normalizarCupom(texto: unknown): string {
  return typeof texto === 'string' ? texto.trim().toUpperCase() : ''
}

/** Confere o cupom e calcula o valor final do plano. Sem cupom = preço cheio. */
export function calcularPreco(plano: Plano, cupom: Cupom | null, codigoDigitado: string): Calculo {
  const valorOriginal = PLANOS[plano].precoCentavos
  const semDesconto = (erroCupom: string | null): Calculo =>
    ({ valorOriginal, valorFinal: valorOriginal, desconto: 0, cupom: null, erroCupom })

  if (!codigoDigitado) return semDesconto(null)
  if (!cupom || !cupom.ativo) return semDesconto('Cupom inválido.')
  if (cupom.valido_ate && new Date(cupom.valido_ate).getTime() < Date.now()) return semDesconto('Este cupom expirou.')
  if (cupom.limite_usos !== null && cupom.usos >= cupom.limite_usos) return semDesconto('Este cupom já atingiu o limite de usos.')
  if (cupom.planos && cupom.planos.length && !cupom.planos.includes(plano)) {
    return semDesconto(`Este cupom não vale para o plano ${PLANOS[plano].nome}.`)
  }

  const desconto = cupom.tipo === 'percentual'
    ? Math.round(valorOriginal * cupom.valor / 100)
    : cupom.valor
  const valorFinal = Math.max(MINIMO_CENTAVOS, valorOriginal - desconto)
  return { valorOriginal, valorFinal, desconto: valorOriginal - valorFinal, cupom: cupom.codigo, erroCupom: null }
}
