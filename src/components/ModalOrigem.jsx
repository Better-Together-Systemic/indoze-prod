import { useEffect } from 'react'
import HistoriaOrigem from './HistoriaOrigem'

export default function ModalOrigem({ aoFechar }) {
  // Esc fecha, como em qualquer janela.
  useEffect(() => {
    const aoTeclar = (e) => e.key === 'Escape' && aoFechar()
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [aoFechar])

  return (
    <div className="modal-fundo ativa" onClick={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="modal modal-origem" role="dialog" aria-modal="true" aria-label="Como o INDOZE nasceu">
        <button type="button" className="fechar" onClick={aoFechar} aria-label="Fechar">&times;</button>
        <HistoriaOrigem />
      </div>
    </div>
  )
}
