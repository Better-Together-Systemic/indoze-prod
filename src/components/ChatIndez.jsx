import { useState, useEffect, useRef } from 'react'
import { useNinho } from '../lib/NinhoContext'
import { perguntarAoIndez } from '../lib/indez'
import { saudacaoIndez, diaAtualDaJornada } from '../lib/linguagem'
import { guardarConversa, buscarConversaDoDia } from '../lib/dados'
import { DIAS } from '../data/conteudo'

export default function ChatIndez({ diaDaConversa, setDiaDaConversa }) {
  const { nome, genero, reflexoes, serieAtual } = useNinho()
  const [historico, setHistorico] = useState([])
  const [entrada, setEntrada] = useState('')
  const [pensando, setPensando] = useState(false)
  const [erro, setErro] = useState('')
  const [guardando, setGuardando] = useState(false)
  const fimDaLista = useRef(null)
  const campo = useRef(null)

  // Abre a conversa: retoma a do dia, se já existir; senão, saúda.
  useEffect(() => {
    let vivo = true
    ;(async () => {
      if (diaDaConversa) {
        try {
          const c = await buscarConversaDoDia(diaDaConversa, serieAtual)
          if (!vivo) return
          if (c?.mensagens?.length) { setHistorico(c.mensagens); return }
        } catch { /* segue com a saudação */ }
      }
      if (!vivo) return
      setHistorico((h) => (h.length ? h : [{ role: 'assistant', content: saudacaoIndez(nome, genero) }]))
    })()
    return () => { vivo = false }
  }, [diaDaConversa, nome, genero, serieAtual])

  // Quando vem de um dia, já deixa o contexto pronto no campo.
  useEffect(() => {
    if (!diaDaConversa) return
    const d = DIAS.find((x) => x.n === diaDaConversa)
    const r = reflexoes[diaDaConversa]
    setEntrada(
      `Quero conversar sobre o Dia ${diaDaConversa} — "${d.titulo}". ` +
      (r ? `Escrevi isto na minha reflexão: "${r}"` : 'Ainda não escrevi minha reflexão.')
    )
  }, [diaDaConversa, reflexoes])

  useEffect(() => { fimDaLista.current?.scrollIntoView({ behavior: 'smooth' }) }, [historico, pensando])

  // A caixa de texto cresce conforme a pessoa escreve (até um limite; depois rola).
  useEffect(() => {
    const el = campo.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 180) + 'px'
  }, [entrada])

  async function enviar() {
    const texto = entrada.trim()
    if (!texto || pensando) return
    setErro('')
    const novo = [...historico, { role: 'user', content: texto }]
    setHistorico(novo)
    setEntrada('')
    setPensando(true)
    try {
      // O Espelho sempre sabe em que dia a pessoa está: o dia escolhido no card
      // ou, se ela abriu o chat direto, o dia em que está na travessia.
      const dia = diaDaConversa ?? diaAtualDaJornada(reflexoes)
      const resposta = await perguntarAoIndez({ historico: novo, nome, genero, dia })
      setHistorico([...novo, { role: 'assistant', content: resposta }])
    } catch (e) {
      setErro(e.message)
      setHistorico(novo)
    } finally {
      setPensando(false)
    }
  }

  async function concluir() {
    if (!diaDaConversa) return
    setGuardando(true)
    try {
      await guardarConversa(diaDaConversa, historico, serieAtual)
      setDiaDaConversa(null)
      setHistorico([{ role: 'assistant', content: saudacaoIndez(nome, genero) }])
      alert('Conversa registrada no seu histórico. Você pode reler quando quiser em "Registros".')
    } catch (e) {
      setErro('Não consegui guardar a conversa: ' + e.message)
    } finally {
      setGuardando(false)
    }
  }

  const dia = diaDaConversa ? DIAS.find((x) => x.n === diaDaConversa) : null

  return (
    <div className="painel ativa container">
      <h2 className="titulo-painel">O Espelho da Mente</h2>
      <p className="intro">
        <strong>Inteligência de clareza mental e direção prática</strong>
      </p>
      <p className="intro">
        O Espelho da Mente é a inteligência do ecossistema INDOZE. Não entrega respostas prontas
        nem valida narrativas de sofrimento: escuta com precisão, ajuda você a separar os fatos da
        realidade das histórias que a mente insiste em sustentar e aponta a pequena ação prática
        para você fazer diferente.
      </p>

      <div className="chat">
        <div className="chat-topo">
          <div className="chat-ovo" aria-hidden="true" />
          <div>
            <strong>Espelho da Mente</strong>
            <small>Clareza mental · Postura adulta · Ação prática</small>
          </div>
        </div>

        <div className="chat-msgs">
          {historico.map((m, i) => (
            <div key={i} className={`msg ${m.role === 'user' ? 'eu' : 'indez'}`}>
              {m.content}
            </div>
          ))}
          {pensando && <div className="msg indez pensando">Aguarde…</div>}
          {erro && <div className="erro-msg" role="alert">{erro}</div>}
          <div ref={fimDaLista} />
        </div>

        {diaDaConversa && (
          <div className="barra-concluir" style={{ display: 'flex' }}>
            <span className="rotulo-dia">Conversa sobre o Dia {dia.n} · {dia.titulo}</span>
            <button className="btn-concluir" onClick={concluir} disabled={guardando}>
              {guardando ? 'Registrando…' : 'Concluir e registrar no histórico ✓'}
            </button>
          </div>
        )}

        <div className="chat-entrada">
          {/* Enter pula linha. Para enviar: botão ↑ (ou Ctrl/Cmd + Enter). */}
          <textarea
            ref={campo}
            rows={1}
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault()
                enviar()
              }
            }}
            placeholder="Escreva o que está sentindo…"
            disabled={pensando}
          />
          <button className="chat-enviar" onClick={enviar} disabled={pensando} aria-label="Enviar">↑</button>
        </div>
      </div>
    </div>
  )
}
