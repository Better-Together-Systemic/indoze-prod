import { supabase } from './supabase'
import { montarSistemaIndez } from '../data/conteudo'
import { instrucaoGenero } from './linguagem'

const PROXY_URL = import.meta.env.VITE_INDEZ_PROXY_URL

/**
 * Conversa com o Indez.
 *
 * A chave da Anthropic NUNCA fica aqui. Quem fala com a Anthropic é o proxy
 * (Edge Function no Supabase), que guarda a chave no servidor.
 * O navegador só mostra o crachá de quem está logado.
 */
export async function perguntarAoIndez({ historico, nome, genero, dia }) {
  if (!PROXY_URL) {
    throw new Error('O ninho ainda não sabe onde encontrar o Espelho da Mente (falta VITE_INDEZ_PROXY_URL).')
  }

  // O crachá da pessoa logada: o proxy usa isto para saber que o pedido é legítimo.
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Entre no ninho para conversar com o Espelho da Mente.')

  const resposta = await fetch(PROXY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      // Cache de prompt: as instruções fixas (marcadas dentro de montarSistemaIndez)
      // e a conversa até a última mensagem ficam em cache entre um envio e outro.
      system: montarSistemaIndez(dia, instrucaoGenero(nome, genero)),
      messages: comCacheNaUltima(historico),
    }),
  })

  if (!resposta.ok) {
    if (resposta.status === 401 || resposta.status === 403) {
      throw new Error('O Espelho da Mente não reconheceu seu crachá. Tente sair e entrar de novo.')
    }
    if (resposta.status === 429) {
      throw new Error('O Espelho da Mente está com muitas conversas ao mesmo tempo. Respire e tente de novo em instantes.')
    }
    throw new Error('O Espelho da Mente está sem sinal agora. Tente de novo daqui a pouco.')
  }

  const dados = await resposta.json()
  if (import.meta.env.DEV && dados.usage) {
    // Em desenvolvimento, mostra no console se o cache está funcionando
    // (cache_read_input_tokens > 0 a partir da segunda mensagem).
    console.info('[Espelho] uso de tokens:', dados.usage)
  }
  const texto = (dados.content ?? [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .trim()

  if (!texto) throw new Error('O Espelho da Mente ficou em silêncio. Tente perguntar de novo.')
  return texto
}

/**
 * Marca a última mensagem com cache_control: assim a conversa inteira até aqui
 * fica em cache, e na próxima mensagem só o que for novo é cobrado por inteiro.
 */
function comCacheNaUltima(historico) {
  return historico.map((m, i) => {
    if (i < historico.length - 1) return { role: m.role, content: m.content }
    return {
      role: m.role,
      content: [{ type: 'text', text: m.content, cache_control: { type: 'ephemeral' } }],
    }
  })
}
