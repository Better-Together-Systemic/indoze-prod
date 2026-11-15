import { useEffect, useState } from 'react'
import { DEPOIMENTOS } from '../data/conteudo'
import { buscarHistorias } from '../lib/dados'
import CartaoHistoria from './CartaoHistoria'

export default function Historias() {
  // Histórias geradas automaticamente no encerramento do Dia 12 (tabela historias).
  const [historias, setHistorias] = useState([])

  useEffect(() => {
    let vivo = true
    buscarHistorias()
      .then((h) => { if (vivo) setHistorias(h) })
      .catch((e) => console.error('Não consegui buscar as histórias (a migração 006 já rodou?):', e))
    return () => { vivo = false }
  }, [])

  return (
    <div className="painel ativa container">
      <h2 className="titulo-painel">Histórias</h2>
      <p className="intro">
        Relatos de pessoas que já concluíram os doze dias.
      </p>

      {historias.length > 0 && (
        <div className="grade-depoimentos grade-historias">
          {historias.map((h) => <CartaoHistoria key={h.id} historia={h} />)}
        </div>
      )}

      <div className="grade-depoimentos">
        {DEPOIMENTOS.map((d, i) => (
          <div className="depoimento" key={i}>
            <p>{d.texto}</p>
            <div className="autor">{d.autor}</div>
            <div className="relacao">{d.relacao}</div>
            {d.selo && <div className="selo-depoimento">🥚 {d.selo}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
