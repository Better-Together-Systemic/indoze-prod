import { EMPRESA } from '../data/legal'

/** Transforma **negrito** e *itálico* do texto em elementos. */
function fmt(texto) {
  return texto.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((parte, i) => {
    if (parte.startsWith('**') && parte.endsWith('**') && parte.length > 4) return <strong key={i}>{parte.slice(2, -2)}</strong>
    if (parte.startsWith('*') && parte.endsWith('*') && parte.length > 2) return <em key={i}>{parte.slice(1, -1)}</em>
    return parte
  })
}

/** Lista (com ou sem números); cada item pode ter subitens. */
function Lista({ bloco }) {
  const Tag = bloco.numerada ? 'ol' : 'ul'
  return (
    <Tag>
      {bloco.lista.map((item, i) => {
        // Atenção: todo texto em JavaScript tem um método antigo chamado .sub(),
        // então os subitens só existem quando o item é um objeto { texto, sub: [...] }.
        const ehTexto = typeof item === 'string'
        const texto = ehTexto ? item : item.texto
        const subitens = !ehTexto && Array.isArray(item.sub) ? item.sub : null
        return (
          <li key={i}>
            {fmt(texto)}
            {subitens && <ul>{subitens.map((s, j) => <li key={j}>{fmt(s)}</li>)}</ul>}
          </li>
        )
      })}
    </Tag>
  )
}

/** Tabela (rola de lado no celular, sem quebrar a página). */
function Tabela({ tabela }) {
  return (
    <div className="doc-legal-tabela">
      <table>
        <thead>
          <tr>{tabela.cabecalho.map((c) => <th key={c} scope="col">{fmt(c)}</th>)}</tr>
        </thead>
        <tbody>
          {tabela.linhas.map((linha, i) => (
            <tr key={i}>{linha.map((celula, j) => <td key={j}>{fmt(celula)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Um bloco do documento: parágrafo, subtítulo, lista ou tabela. */
function Bloco({ bloco }) {
  if (typeof bloco === 'string') return <p>{fmt(bloco)}</p>
  if (bloco.subtitulo) return <h4>{fmt(bloco.subtitulo)}</h4>
  if (bloco.tabela) return <Tabela tabela={bloco.tabela} />
  return <Lista bloco={bloco} />
}

/** Mostra os Termos de Uso ou a Política de Privacidade (src/data/legal.js). */
export default function DocumentoLegal({ documento }) {
  return (
    <article className="doc-legal">
      <h2>{documento.titulo}</h2>
      {documento.subtitulo && <p className="doc-legal-sub">{documento.subtitulo}</p>}
      <p className="doc-legal-data">{documento.data ?? `Última atualização: ${EMPRESA.atualizadoEm}`}</p>
      {documento.secoes.map((s) => (
        <section key={s.titulo}>
          <h3>{s.titulo}</h3>
          {s.blocos.map((b, i) => <Bloco key={i} bloco={b} />)}
        </section>
      ))}
    </article>
  )
}
