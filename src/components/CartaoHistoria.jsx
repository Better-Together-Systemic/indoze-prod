/** Um parágrafo por bloco de texto separado por linha em branco. */
function Paragrafos({ texto }) {
  return (texto ?? '')
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t, i) => <p key={i}>{t}</p>)
}

/** A história gerada no encerramento do Dia 12, no formato da página "Histórias". */
export default function CartaoHistoria({ historia }) {
  return (
    <article className="depoimento historia">
      <h4 className="historia-titulo">🪺 {historia.titulo}</h4>
      <div className="autor">{historia.autor} · Concluiu o Ciclo INDOZE</div>

      <div className="historia-secao">
        <div className="historia-rotulo">Antes:</div>
        <Paragrafos texto={historia.antes} />
      </div>
      <div className="historia-secao">
        <div className="historia-rotulo">O Movimento:</div>
        <Paragrafos texto={historia.movimento} />
      </div>
      <div className="historia-secao">
        <div className="historia-rotulo">O Indez no Mundo Real:</div>
        <Paragrafos texto={historia.indez_no_mundo} />
      </div>

      <blockquote className="historia-frase">“{historia.frase_destaque}”</blockquote>
    </article>
  )
}
