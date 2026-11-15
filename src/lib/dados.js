import { supabase } from './supabase'
import { validarWhatsapp } from './auth'

/**
 * Camada de dados do ninho.
 *
 * Repare que nenhuma função aqui recebe "usuario_id" de fora.
 * Quem diz quem é a pessoa é o token de login, e o RLS no banco confere.
 * Assim, mesmo que alguém mexa no código do navegador, não alcança o ninho alheio.
 */

/* ---------------------------------- PERFIL --------------------------------- */

export async function buscarPerfil() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('perfis')
    .select('id, nome, instagram, genero, whatsapp, pago')
    .eq('id', user.id)
    .maybeSingle()

  if (!error) return data

  // Se alguma coluna pedida ainda não existe no banco (ex.: migração não rodada),
  // não deixa a pessoa sem nome: busca o que houver na linha dela.
  console.error('Perfil: busca completa falhou, tentando de novo com todas as colunas:', error)
  const { data: dataSimples, error: erroSimples } = await supabase
    .from('perfis')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  if (erroSimples) throw erroSimples
  return dataSimples
}

export async function atualizarPerfil({ nome, instagram, genero }) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Você precisa entrar na sua conta primeiro.')

  const { data, error } = await supabase
    .from('perfis')
    .update({ nome, instagram: instagram || null, genero })
    .eq('id', user.id)
    .select()
    .single()

  if (error) throw error
  return data
}

/** Usado na telinha que pede o WhatsApp de quem entrou pelo Google. */
export async function definirWhatsapp(whatsapp) {
  const erro = validarWhatsapp(whatsapp)
  if (erro) throw new Error(erro)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Você precisa entrar na sua conta primeiro.')

  const { data, error } = await supabase
    .from('perfis')
    .update({ whatsapp: whatsapp.trim() })
    .eq('id', user.id)
    .select()
    .single()

  if (error) throw error
  return data
}

/* -------------------------------- REFLEXÕES -------------------------------- */

/** Todas as reflexões da pessoa, no formato { 1: 'texto', 2: 'texto', ... } */
export async function buscarReflexoes() {
  const { data, error } = await supabase
    .from('reflexoes')
    .select('dia, texto, criado_em')
    .order('dia')

  if (error) throw error

  const mapa = {}
  for (const r of data ?? []) mapa[r.dia] = r.texto
  return mapa
}

/**
 * Guarda a reflexão de um dia. É definitivo: vira memória.
 * O banco também recusa qualquer tentativa de editar depois — não é só a tela.
 */
export async function guardarReflexao(dia, texto) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Você precisa entrar na sua conta primeiro.')

  const limpo = (texto ?? '').trim()
  if (!limpo) throw new Error('Escreva algo antes de guardar.')
  if (limpo.length > 5000) throw new Error('Texto muito longo (máximo 5000 letras).')
  if (!Number.isInteger(dia) || dia < 1 || dia > 12) throw new Error('Dia inválido.')

  const { data, error } = await supabase
    .from('reflexoes')
    .insert({ usuario_id: user.id, dia, texto: limpo })
    .select()
    .single()

  if (error) {
    // 23505 = tentou guardar duas vezes o mesmo dia
    if (error.code === '23505') throw new Error('A reflexão deste dia já foi registrada.')
    throw error
  }
  return data
}

/* ------------------------------- DEVOLUTIVAS ------------------------------- */

/**
 * As devolutivas do Espelho da Mente, no formato
 * { 1: { devolutiva: {...}, escolha: 1|2|3|null }, ... }
 */
export async function buscarDevolutivas() {
  const { data, error } = await supabase
    .from('devolutivas')
    .select('dia, devolutiva, escolha_24h')
    .order('dia')

  if (error) throw error

  const mapa = {}
  for (const r of data ?? []) mapa[r.dia] = { devolutiva: r.devolutiva, escolha: r.escolha_24h ?? null }
  return mapa
}

/** Guarda a devolutiva do dia (uma por dia; depois de guardada, não muda). */
export async function guardarDevolutiva(dia, devolutiva) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Você precisa entrar na sua conta primeiro.')
  if (!Number.isInteger(dia) || dia < 1 || dia > 12) throw new Error('Dia inválido.')

  const { error } = await supabase
    .from('devolutivas')
    .insert({ usuario_id: user.id, dia, devolutiva })

  // 23505 = já existe devolutiva para este dia: a que está guardada vale
  if (error && error.code !== '23505') throw error
}

/** Grava a ação escolhida para as próximas 24 horas (1, 2 ou 3). */
export async function guardarEscolha24h(dia, escolha) {
  if (![1, 2, 3].includes(escolha)) throw new Error('Escolha inválida.')

  const { data, error } = await supabase
    .from('devolutivas')
    .update({ escolha_24h: escolha })
    .eq('dia', dia)
    .select('dia')

  if (error) throw error
  if (!data?.length) throw new Error('Não encontrei a devolutiva deste dia para registrar sua escolha.')
}

/* -------------------------------- CONVERSAS -------------------------------- */

export async function buscarConversas() {
  const { data, error } = await supabase
    .from('conversas')
    .select('dia, mensagens, atualizado_em')
    .order('dia')

  if (error) throw error
  return data ?? []
}

export async function buscarConversaDoDia(dia) {
  const { data, error } = await supabase
    .from('conversas')
    .select('dia, mensagens, atualizado_em')
    .eq('dia', dia)
    .maybeSingle()

  if (error) throw error
  return data
}

/** Guarda (ou atualiza) a conversa de um dia. Conversa pode ser retomada. */
export async function guardarConversa(dia, mensagens) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Você precisa entrar na sua conta primeiro.')

  const { data, error } = await supabase
    .from('conversas')
    .upsert(
      { usuario_id: user.id, dia, mensagens },
      { onConflict: 'usuario_id,dia' }
    )
    .select()
    .single()

  if (error) throw error
  return data
}

/* -------------------------------- HISTÓRIAS -------------------------------- */

const CAMPOS_HISTORIA = 'id, usuario_id, autor, titulo, antes, movimento, indez_no_mundo, frase_destaque, criado_em'

/** As histórias geradas no encerramento do Dia 12 (de todas as pessoas), da mais nova para a mais antiga. */
export async function buscarHistorias() {
  const { data: { user } } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('historias')
    .select(CAMPOS_HISTORIA)
    .order('criado_em', { ascending: false })
    .limit(200)

  if (error) throw error
  return (data ?? []).map(({ usuario_id, ...resto }) => ({ ...resto, minha: usuario_id === user?.id }))
}

/** A história da pessoa logada (ou null). */
export async function buscarMinhaHistoria() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('historias')
    .select(CAMPOS_HISTORIA)
    .eq('usuario_id', user.id)
    .maybeSingle()

  if (error) throw error
  if (!data) return null
  const { usuario_id: _, ...historia } = data
  return { ...historia, minha: true }
}

/** Publica a história gerada pelo Escrivão (uma por pessoa; só depois dos 12 dias). */
export async function publicarHistoria({ autor, historia, respostas }) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Você precisa entrar na sua conta primeiro.')

  const { error } = await supabase.from('historias').insert({
    usuario_id: user.id,
    autor,
    titulo: historia.titulo,
    antes: historia.antes,
    movimento: historia.movimento,
    indez_no_mundo: historia.indez_no_mundo,
    frase_destaque: historia.frase_destaque,
    respostas,
  })

  if (error) {
    if (error.code === '23505') throw new Error('Você já registrou a sua história.')
    if (error.code === 'P0001') throw new Error('A história só pode ser registrada depois de concluir os 12 dias.')
    throw error
  }
}

/** Remove a história da pessoa logada (para ela poder registrar de novo). */
export async function removerMinhaHistoria() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Você precisa entrar na sua conta primeiro.')

  const { error } = await supabase.from('historias').delete().eq('usuario_id', user.id)
  if (error) throw error
}

/* -------------------------------- PROGRESSO -------------------------------- */

export async function buscarProgresso() {
  const { data, error } = await supabase
    .from('meu_progresso')
    .select('dias_concluidos, ultimo_dia, jornada_completa')
    .maybeSingle()

  if (error) throw error
  return data ?? { dias_concluidos: 0, ultimo_dia: 0, jornada_completa: false }
}
