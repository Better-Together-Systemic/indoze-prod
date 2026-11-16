import { useEffect, useState } from 'react'
import { DOCUMENTOS_LEGAIS } from '../data/legal'
import DocumentoLegal from './DocumentoLegal'

/** Janela com os Termos de Uso ou a Política de Privacidade (Esc ou clique fora fecha). */
export function ModalDocumentoLegal({ id, aoFechar }) {
  useEffect(() => {
    const aoTeclar = (e) => e.key === 'Escape' && aoFechar()
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [aoFechar])

  const documento = DOCUMENTOS_LEGAIS[id]
  return (
    <div className="modal-fundo ativa" onClick={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="modal modal-legal" role="dialog" aria-modal="true" aria-label={documento.titulo}>
        <button type="button" className="fechar" onClick={aoFechar} aria-label="Fechar">&times;</button>
        <DocumentoLegal documento={documento} />
      </div>
    </div>
  )
}

/**
 * Rodapé da plataforma: Termos de Uso, Política de Privacidade e direitos.
 * variante 'sobre-arte' = texto claro, para a tela de entrada (por cima da arte).
 */
export default function Rodape({ variante = 'claro' }) {
  const [aberto, setAberto] = useState(null) // 'termos' | 'privacidade' | null
  const ano = new Date().getFullYear()

  return (
    <footer className={`rodape rodape-${variante}`}>
      <nav className="rodape-links" aria-label="Documentos da plataforma">
        <button type="button" onClick={() => setAberto('termos')}>Termos de Uso</button>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={() => setAberto('privacidade')}>Política de Privacidade</button>
      </nav>
      <p className="rodape-direitos">
        © {ano} INDOZE. Todos os direitos reservados.
        <br />
        Desenvolvido por Eli Simões, In.T. - Better Together Systemic
      </p>
      {aberto && <ModalDocumentoLegal id={aberto} aoFechar={() => setAberto(null)} />}
    </footer>
  )
}
