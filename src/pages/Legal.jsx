import { Link } from 'react-router-dom'
import { DOCUMENTOS_LEGAIS } from '../data/legal'
import DocumentoLegal from '../components/DocumentoLegal'
import { LogoIndoze } from '../components/LogoIndoze'
import Rodape from '../components/Rodape'

/** /termos e /privacidade — abertas a qualquer pessoa, com ou sem login. */
export default function Legal({ id }) {
  return (
    <div className="tela-legal">
      <div className="container">
        <div className="tela-legal-topo">
          <Link to="/" aria-label="Voltar para o INDOZE"><LogoIndoze variante="topo" /></Link>
          <Link className="link-texto" to="/">← Voltar</Link>
        </div>
        <DocumentoLegal documento={DOCUMENTOS_LEGAIS[id]} />
      </div>
      <Rodape />
    </div>
  )
}
