import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from './supabase'
import {
  buscarPerfil,
  buscarReflexoes,
  guardarReflexao as salvarNoBanco,
  buscarDevolutivas,
  guardarDevolutiva as salvarDevolutivaNoBanco,
  guardarEscolha24h,
  buscarMinhaHistoria,
  buscarSerieAtual,
  iniciarNovaSerie as abrirNovaSerieNoBanco,
} from './dados'

/** Se a tabela de histórias ainda não existir no banco, a plataforma segue funcionando sem ela. */
async function buscarHistoriaSemQuebrar(serie) {
  try {
    return await buscarMinhaHistoria(serie)
  } catch (e) {
    console.error('Não consegui buscar a sua história (a migração 006 já rodou?):', e)
    return null
  }
}

/** Se a tabela de devolutivas ainda não existir no banco, o ninho segue funcionando sem elas. */
async function buscarDevolutivasSemQuebrar(serie) {
  try {
    return await buscarDevolutivas(serie)
  } catch (e) {
    console.error('Não consegui buscar as devolutivas (a migração 005 já rodou?):', e)
    return {}
  }
}

const NinhoContext = createContext(null)

/** O ninho inteiro da série em andamento: primeiro descobre a série, depois busca o que é dela. */
async function buscarNinho() {
  const serie = await buscarSerieAtual()
  const [p, r, dv, h] = await Promise.all([
    buscarPerfil(), buscarReflexoes(serie), buscarDevolutivasSemQuebrar(serie), buscarHistoriaSemQuebrar(serie),
  ])
  return { serie, perfil: p, reflexoes: r, devolutivas: dv, historia: h }
}

/**
 * O estado do ninho: quem está dentro e o que já chocou.
 * Fica num lugar só para as telas não brigarem entre si.
 */
export function NinhoProvider({ children }) {
  const [sessao, setSessao] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [reflexoes, setReflexoes] = useState({})
  const [devolutivas, setDevolutivas] = useState({})
  // a história do encerramento do Dia 12 (null enquanto não foi gerada)
  const [historia, setHistoria] = useState(null)
  // a série em andamento (null se o banco ainda não tem séries — migração 008)
  const [serieAtual, setSerieAtual] = useState(null)
  const [carregando, setCarregando] = useState(true)

  const aplicar = useCallback((n) => {
    setSerieAtual(n.serie)
    setPerfil(n.perfil)
    setReflexoes(n.reflexoes)
    setDevolutivas(n.devolutivas)
    setHistoria(n.historia)
  }, [])

  // Escuta o login: se a pessoa sai numa aba, sai em todas.
  useEffect(() => {
    let vivo = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!vivo) return
      setSessao(session)
      if (!session) setCarregando(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_evento, session) => {
      if (!vivo) return
      setSessao(session)
      if (!session) {
        setPerfil(null)
        setReflexoes({})
        setDevolutivas({})
        setHistoria(null)
        setSerieAtual(null)
        setCarregando(false)
      }
    })

    return () => { vivo = false; subscription.unsubscribe() }
  }, [])

  // Quando entra alguém, busca o ninho dela.
  useEffect(() => {
    if (!sessao) return
    let vivo = true

    ;(async () => {
      setCarregando(true)
      try {
        const n = await buscarNinho()
        if (!vivo) return
        aplicar(n)
      } catch (e) {
        console.error('Não consegui abrir seu ninho:', e)
      } finally {
        if (vivo) setCarregando(false)
      }
    })()

    return () => { vivo = false }
  }, [sessao, aplicar])

  /** Guarda a reflexão e já atualiza a tela (o banco é a fonte da verdade). */
  const guardarReflexao = useCallback(async (dia, texto) => {
    await salvarNoBanco(dia, texto)
    setReflexoes((atual) => ({ ...atual, [dia]: texto.trim() }))
  }, [])

  /** Guarda a devolutiva do Espelho e relê do banco (se já havia uma, vale a guardada). */
  const guardarDevolutiva = useCallback(async (dia, devolutiva) => {
    await salvarDevolutivaNoBanco(dia, devolutiva)
    setDevolutivas((atual) => ({ ...atual, [dia]: { devolutiva, escolha: null } }))
    const dv = await buscarDevolutivasSemQuebrar(serieAtual)
    if (dv[dia]) setDevolutivas(dv)
  }, [serieAtual])

  /** Registra a ação escolhida para as próximas 24 horas: 1, 2 ou 3. */
  const escolherAcao24h = useCallback(async (dia, escolha) => {
    await guardarEscolha24h(dia, escolha, serieAtual)
    setDevolutivas((atual) => ({ ...atual, [dia]: { ...atual[dia], escolha } }))
  }, [serieAtual])

  const recarregar = useCallback(async () => {
    aplicar(await buscarNinho())
  }, [aplicar])

  /** Fecha a série atual (com os 12 dias registrados) e começa a próxima, do Dia 1. */
  const iniciarNovaSerie = useCallback(async () => {
    await abrirNovaSerieNoBanco()
    aplicar(await buscarNinho())
  }, [aplicar])

  const valor = {
    sessao,
    perfil,
    reflexoes,
    devolutivas,
    historia,
    setHistoria,
    serieAtual,
    iniciarNovaSerie,
    carregando,
    logado: Boolean(sessao),
    genero: perfil?.genero ?? 'n',
    // Se o perfil não veio do banco, usa o nome que a pessoa digitou no cadastro
    // (fica guardado no próprio login, em user_metadata).
    nome:
      perfil?.nome?.trim() ||
      sessao?.user?.user_metadata?.nome?.trim() ||
      sessao?.user?.user_metadata?.full_name?.trim() ||
      '',
    guardarReflexao,
    guardarDevolutiva,
    escolherAcao24h,
    recarregar,
    setPerfil,
  }

  return <NinhoContext.Provider value={valor}>{children}</NinhoContext.Provider>
}

export function useNinho() {
  const ctx = useContext(NinhoContext)
  if (!ctx) throw new Error('useNinho precisa estar dentro de <NinhoProvider>')
  return ctx
}
