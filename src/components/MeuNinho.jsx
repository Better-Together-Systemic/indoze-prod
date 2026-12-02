import { useState, useEffect } from 'react'
import { useNinho } from '../lib/NinhoContext'
import { buscarConversas, buscarSeries, buscarRegistrosDaSerie } from '../lib/dados'
import { DIAS } from '../data/conteudo'
import CartaoHistoria from './CartaoHistoria'

const dataBR = (d) => (d ? new Date(d).toLocaleDateString('pt-BR') : '')

export default function MeuNinho() {
  const { reflexoes, serieAtual } = useNinho()
  const [conversas, setConversas] = useState([])
  const [lendo, setLendo] = useState(null)
  const [carregando, setCarregando] = useState(true)
  // série antiga aberta no histórico (número), ou null para a série em andamento
  const [serieAberta, setSerieAberta] = useState(null)

  useEffect(() => {
    let vivo = true
    buscarConversas(serieAtual)
      .then((c) => { if (vivo) setConversas(c) })
      .catch((e) => console.error('Não consegui buscar as conversas:', e))
      .finally(() => { if (vivo) setCarregando(false) })
    return () => { vivo = false }
  }, [serieAtual])

  if (serieAberta) {
    return <SerieDoHistorico numero={serieAberta} aoVoltar={() => setSerieAberta(null)} />
  }

  const diasFeitos = DIAS.filter((d) => reflexoes[d.n]?.trim())
  const vazio = diasFeitos.length === 0 && conversas.length === 0

  return (
    <div className="painel ativa container">
      <h2 className="titulo-painel">
        Registros{serieAtual > 1 && <span className="selo-serie">Série {serieAtual} · em andamento</span>}
      </h2>
      <p className="intro">
        Aqui fica o seu histórico: as reflexões registradas em cada dia e as conversas
        com o Espelho da Mente.
      </p>

      {carregando && <p className="intro">Carregando seu histórico…</p>}

      {!carregando && vazio && (
        <div className="vazio">
          <div className="emoji">🪺</div>
          <p>
            {serieAtual > 1
              ? `A Série ${serieAtual} acabou de começar. Conforme você conclui os dias e conversa com o Espelho da Mente, tudo aparece aqui. As séries anteriores estão logo abaixo.`
              : 'Seu histórico ainda está vazio. Conforme você conclui os dias e conversa com o Espelho da Mente, tudo aparece aqui.'}
          </p>
        </div>
      )}

      <ListaDeRegistros reflexoes={reflexoes} conversas={conversas} aoLer={setLendo} />

      <HistoricoDeSeries serieAtual={serieAtual} aoAbrir={setSerieAberta} />

      {lendo && <LeitorDeConversa conversa={lendo} aoFechar={() => setLendo(null)} />}
    </div>
  )
}

/** As reflexões e as conversas de uma série (a atual ou uma antiga). */
function ListaDeRegistros({ reflexoes, conversas, aoLer, devolutivas = null }) {
  const diasFeitos = DIAS.filter((d) => reflexoes[d.n]?.trim())

  return (
    <>
      {diasFeitos.length > 0 && (
        <>
          <h3 className="sub-ninho">Suas reflexões registradas</h3>
          <div className="indez-lista">
            {diasFeitos.map((d) => {
              const reg = devolutivas?.[d.n]
              const acao = reg?.escolha ? reg.devolutiva?.opcoes_24h?.[reg.escolha - 1] : null
              return (
                <div className="indez-item" key={d.n}>
                  <div className="ovo">{d.emoji}</div>
                  <div className="conteudo">
                    <h4>Dia {d.n} · {d.titulo}</h4>
                    <p>{reflexoes[d.n]}</p>
                    {reg?.devolutiva?.tema && (
                      <p className="registro-devolutiva"><strong>Tema:</strong> {reg.devolutiva.tema}</p>
                    )}
                    {acao && (
                      <p className="registro-devolutiva"><strong>Ação escolhida:</strong> {acao.texto}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {conversas.length > 0 && (
        <>
          <h3 className="sub-ninho">Suas conversas com o Espelho da Mente</h3>
          <div className="indez-lista">
            {conversas.map((c) => {
              const d = DIAS.find((x) => x.n === c.dia)
              const trocas = (c.mensagens ?? []).filter((m) => m.role === 'user').length
              return (
                <button className="indez-item conversa-item" key={c.dia} onClick={() => aoLer(c)}>
                  <div className="ovo">💬</div>
                  <div className="conteudo">
                    <h4>Dia {c.dia} · {d?.titulo ?? ''}</h4>
                    <p>Conversa registrada, com {trocas} {trocas === 1 ? 'mensagem sua' : 'mensagens suas'}. Toque para reler.</p>
                    <div className="data">
                      registrada em {dataBR(c.atualizado_em)} · abrir ›
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}

/* --------------------------- histórico de séries --------------------------- */

/** A lista das séries já concluídas. Só aparece depois que a pessoa inicia uma segunda série. */
function HistoricoDeSeries({ serieAtual, aoAbrir }) {
  const [series, setSeries] = useState([])

  useEffect(() => {
    if (!serieAtual || serieAtual < 2) return
    let vivo = true
    buscarSeries()
      .then((s) => { if (vivo) setSeries(s.filter((x) => x.numero < serieAtual)) })
      .catch((e) => console.error('Não consegui buscar o histórico de séries:', e))
    return () => { vivo = false }
  }, [serieAtual])

  if (!series.length) return null

  return (
    <>
      <h3 className="sub-ninho">Histórico de séries</h3>
      <div className="indez-lista">
        {series.map((s) => (
          <button className="indez-item conversa-item" key={s.numero} onClick={() => aoAbrir(s.numero)}>
            <div className="ovo">🐣</div>
            <div className="conteudo">
              <h4>Série {s.numero} · 12 dias concluídos</h4>
              <p>Reflexões, devolutivas, conversas e a sua história desta série. Toque para reler.</p>
              <div className="data">
                {s.iniciada_em && <>iniciada em {dataBR(s.iniciada_em)}</>}
                {s.concluida_em && <> · concluída em {dataBR(s.concluida_em)}</>} · abrir ›
              </div>
            </div>
          </button>
        ))}
      </div>
    </>
  )
}

/** Uma série antiga, só para leitura, com o PDF daquela série. */
function SerieDoHistorico({ numero, aoVoltar }) {
  const { nome, genero } = useNinho()
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')
  const [lendo, setLendo] = useState(null)
  const [gerando, setGerando] = useState(false)

  useEffect(() => {
    let vivo = true
    buscarRegistrosDaSerie(numero)
      .then((d) => { if (vivo) setDados(d) })
      .catch((e) => { if (vivo) setErro('Não consegui abrir esta série: ' + e.message) })
    return () => { vivo = false }
  }, [numero])

  async function gerarPdf() {
    setGerando(true)
    try {
      const { gerarLivroDaRealidade } = await import('../lib/livroDaRealidade')
      await gerarLivroDaRealidade({ nome, genero, ...dados })
    } catch (e) {
      console.error(e)
      alert('Não foi possível montar o documento desta série agora. Tente de novo em um instante.')
    } finally {
      setGerando(false)
    }
  }

  return (
    <div className="painel ativa container">
      <button className="link-texto" onClick={aoVoltar} style={{ marginBottom: 20 }}>
        ← Voltar para os registros
      </button>
      <h2 className="titulo-painel">Série {numero}</h2>
      <p className="intro">O registro completo desta série, guardado como você deixou.</p>

      {erro && <div className="erro-msg" role="alert">{erro}</div>}
      {!dados && !erro && <p className="intro">Carregando a série…</p>}

      {dados && (
        <>
          <ListaDeRegistros
            reflexoes={dados.reflexoes}
            devolutivas={dados.devolutivas}
            conversas={dados.conversas}
            aoLer={setLendo}
          />

          {dados.historia && (
            <>
              <h3 className="sub-ninho">Sua história nesta série</h3>
              <CartaoHistoria historia={dados.historia} />
            </>
          )}

          <div className="bloco documento-autoral">
            <div className="rotulo">SUA REALIDADE INDOZE DIAS · Série {numero}</div>
            <div className="dia-acoes">
              <button className="btn btn-ouro" onClick={gerarPdf} disabled={gerando}>
                {gerando ? 'Preparando o seu PDF…' : 'Gerar o PDF desta série'}
              </button>
            </div>
          </div>
        </>
      )}

      {lendo && <LeitorDeConversa conversa={lendo} aoFechar={() => setLendo(null)} />}
    </div>
  )
}

function LeitorDeConversa({ conversa, aoFechar }) {
  const d = DIAS.find((x) => x.n === conversa.dia)
  return (
    <div className="modal-fundo ativa" onClick={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="modal modal-leitor" role="dialog" aria-modal="true">
        <button className="fechar" onClick={aoFechar} aria-label="Fechar">&times;</button>
        <h2>Dia {conversa.dia} · {d?.titulo}</h2>
        <p style={{ marginTop: -8, color: 'var(--dourado)', fontWeight: 600, fontSize: 15 }}>
          conversa registrada em {dataBR(conversa.atualizado_em)}
        </p>
        <div className="leitor-corpo">
          {(conversa.mensagens ?? []).map((m, i) => (
            <div key={i} className={`msg ${m.role === 'user' ? 'eu' : 'indez'}`}>{m.content}</div>
          ))}
        </div>
      </div>
    </div>
  )
}
