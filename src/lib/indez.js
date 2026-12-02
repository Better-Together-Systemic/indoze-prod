import { supabase } from './supabase'
import { montarSistemaIndez, ESQUEMA_DEVOLUTIVA, DIAS } from '../data/conteudo'
import { PROMPT_ESCRIVAO, ESQUEMA_HISTORIA, PERGUNTAS_HISTORIA } from '../data/escrivao'
import { instrucaoGenero } from './linguagem'

const PROXY_URL = import.meta.env.VITE_INDEZ_PROXY_URL
const MODELO = 'claude-sonnet-4-6'

/**
 * Conversa com o Espelho da Mente (chat).
 *
 * A chave da Anthropic NUNCA fica aqui. Quem fala com a Anthropic é o proxy
 * (Edge Function no Supabase), que guarda a chave no servidor.
 * O navegador só mostra o crachá de quem está logado.
 */
export async function perguntarAoIndez({ historico, nome, genero, dia }) {
  const dados = await chamarEspelho({
    model: MODELO,
    max_tokens: 2000,
    // Cache de prompt: as instruções fixas (marcadas dentro de montarSistemaIndez)
    // e a conversa até a última mensagem ficam em cache entre um envio e outro.
    system: montarSistemaIndez(dia, instrucaoGenero(nome, genero), { genero }),
    messages: comCacheNaUltima(historico),
  })
  const texto = textoDaResposta(dados)
  if (!texto) throw new Error('O Espelho da Mente não retornou uma resposta. Tente de novo.')
  return texto
}

/**
 * Devolutiva da tela do dia (MODO REGISTRO): a reflexão entra, os blocos saem em JSON.
 * Devolve { alerta, tema, movimento, indez_agora, fortalecimento, opcoes_24h: [{tipo, texto}] }.
 * No Dia 12, os registros dos dias anteriores vão junto, para a síntese final.
 */
export async function gerarDevolutivaDoDia({ nome, genero, dia, reflexao, reflexoes = {} }) {
  let conteudo = `Minha reflexão do Dia ${dia}:\n"${reflexao.trim()}"`
  if (dia === 12) {
    const anteriores = DIAS.filter((d) => d.n < 12 && reflexoes[d.n]?.trim())
      .map((d) => `Dia ${d.n} (${d.titulo}): "${reflexoes[d.n].trim()}"`)
    if (anteriores.length) conteudo += `\n\nMeus registros dos dias anteriores:\n${anteriores.join('\n')}`
  }

  const dados = await chamarEspelho({
    model: MODELO,
    max_tokens: 2000,
    system: montarSistemaIndez(dia, instrucaoGenero(nome, genero), { genero, modoRegistro: true }),
    messages: [{ role: 'user', content: conteudo }],
    output_config: { format: { type: 'json_schema', schema: ESQUEMA_DEVOLUTIVA } },
  })

  if (dados.stop_reason === 'max_tokens') {
    throw new Error('A devolutiva do Espelho da Mente veio incompleta. Tente registrar de novo.')
  }
  const devolutiva = lerDevolutiva(textoDaResposta(dados))
  if (!devolutiva) throw new Error('O Espelho da Mente não conseguiu organizar a devolutiva. Tente de novo.')
  return devolutiva
}

/**
 * História do encerramento (Escrivão Oficial): as 4 respostas do Dia 12 viram o relato
 * da página "Histórias". Devolve { titulo, antes, movimento, indez_no_mundo, frase_destaque }.
 */
export async function gerarHistoria({ nome, genero, respostas }) {
  const primeiro = (nome ?? '').trim().split(/\s+/)[0] || 'a pessoa'
  const conteudo = PERGUNTAS_HISTORIA
    .map((p) => `input_${p.id} — ${p.texto}\n"${(respostas[p.id] ?? '').trim()}"`)
    .join('\n\n')

  const dados = await chamarEspelho({
    model: MODELO,
    max_tokens: 2000,
    system: [
      { type: 'text', text: PROMPT_ESCRIVAO, cache_control: { type: 'ephemeral' } },
      { type: 'text', text: instrucaoGenero(primeiro, genero) },
    ],
    messages: [{ role: 'user', content: conteudo }],
    output_config: { format: { type: 'json_schema', schema: ESQUEMA_HISTORIA } },
  })

  if (dados.stop_reason === 'max_tokens') throw new Error('A história veio incompleta. Tente gerar de novo.')
  const obj = lerJson(textoDaResposta(dados))
  const txt = (v) => (typeof v === 'string' ? v.trim() : '')
  const h = {
    titulo: txt(obj?.titulo),
    antes: txt(obj?.antes),
    movimento: txt(obj?.movimento),
    indez_no_mundo: txt(obj?.indez_no_mundo),
    frase_destaque: txt(obj?.frase_destaque).replace(/^["“”]+|["“”]+$/g, ''),
  }
  if (Object.values(h).some((v) => !v)) throw new Error('Não foi possível organizar a sua história. Tente gerar de novo.')
  return h
}

/** Lê um objeto JSON, mesmo que venha com algum texto em volta. */
function lerJson(texto) {
  const inicio = texto.indexOf('{')
  const fim = texto.lastIndexOf('}')
  if (inicio < 0 || fim <= inicio) return null
  try { return JSON.parse(texto.slice(inicio, fim + 1)) } catch { return null }
}

/** Lê o JSON da devolutiva, mesmo que venha com algum texto em volta, e confere os campos. */
function lerDevolutiva(texto) {
  const obj = lerJson(texto)
  if (!obj) return null

  const txt = (v) => (typeof v === 'string' ? v.trim() : '')
  const d = {
    alerta: txt(obj.alerta),
    tema: txt(obj.tema),
    movimento: txt(obj.movimento),
    indez_agora: txt(obj.indez_agora),
    fortalecimento: txt(obj.fortalecimento),
    opcoes_24h: (Array.isArray(obj.opcoes_24h) ? obj.opcoes_24h : [])
      .map((o) => ({ tipo: txt(o?.tipo), texto: txt(o?.texto) }))
      .filter((o) => o.texto)
      .slice(0, 3),
  }
  if (d.alerta) return d
  if (!d.tema || !d.movimento || !d.indez_agora || !d.fortalecimento || d.opcoes_24h.length !== 3) return null
  return d
}

/** O pedido ao proxy, com as mensagens de erro que a pessoa vê. */
async function chamarEspelho(corpo) {
  if (!PROXY_URL) {
    throw new Error('O Espelho da Mente não está configurado (falta VITE_INDEZ_PROXY_URL).')
  }

  // O crachá da pessoa logada: o proxy usa isto para saber que o pedido é legítimo.
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Entre na sua conta para conversar com o Espelho da Mente.')

  let resposta
  try {
    resposta = await fetch(PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(corpo),
    })
  } catch (erro) {
    // "Failed to fetch": a conexão caiu ou a resposta foi bloqueada pelo navegador.
    console.error('[Espelho] falha de rede:', erro)
    throw new Error('Não foi possível falar com o Espelho da Mente. Verifique sua conexão e tente de novo.')
  }

  if (!resposta.ok) {
    if (import.meta.env.DEV) console.error('[Espelho]', resposta.status, await resposta.clone().text())
    if (resposta.status === 401 || resposta.status === 403) {
      throw new Error('Sua sessão expirou. Saia e entre de novo na sua conta.')
    }
    if (resposta.status === 429) {
      throw new Error('O Espelho da Mente está com muitas solicitações no momento. Tente de novo em instantes.')
    }
    throw new Error('O Espelho da Mente está indisponível no momento. Tente de novo daqui a pouco.')
  }

  const dados = await resposta.json()
  if (import.meta.env.DEV && dados.usage) {
    // Em desenvolvimento, mostra no console se o cache está funcionando
    // (cache_read_input_tokens > 0 a partir da segunda mensagem).
    console.info('[Espelho] uso de tokens:', dados.usage)
  }
  if (dados.stop_reason === 'refusal') {
    throw new Error('O Espelho da Mente não conseguiu responder a este relato. Tente escrever de outro jeito.')
  }
  return dados
}

function textoDaResposta(dados) {
  return (dados.content ?? [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .trim()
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
