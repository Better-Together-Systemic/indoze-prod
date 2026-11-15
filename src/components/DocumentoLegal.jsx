import { EMPRESA } from '../data/legal'

/** Mostra os Termos de Uso ou a Política de Privacidade (src/data/legal.js). */
export default function DocumentoLegal({ documento }) {
  return (
    <article className="doc-legal">
      <h2>{documento.titulo}</h2>
      <p className="doc-legal-data">Última atualização: {EMPRESA.atualizadoEm}</p>
      {documento.secoes.map((s) => (
        <section key={s.titulo}>
          <h3>{s.titulo}</h3>
          {s.blocos.map((b, i) =>
            typeof b === 'string'
              ? <p key={i}>{b}</p>
              : <ul key={i}>{b.lista.map((item) => <li key={item}>{item}</li>)}</ul>
          )}
        </section>
      ))}
    </article>
  )
}
