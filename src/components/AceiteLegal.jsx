import { useState } from 'react'
import { ModalDocumentoLegal } from './Rodape'

/**
 * Caixa de aceite do cadastro: Termos de Uso + Política de Privacidade, com o
 * consentimento específico para os dados sensíveis (LGPD, art. 11).
 */
export default function AceiteLegal({ marcado, aoMudar }) {
  const [aberto, setAberto] = useState(null)

  return (
    <div className="aceite-legal">
      <label>
        <input type="checkbox" checked={marcado} onChange={(e) => aoMudar(e.target.checked)} required />
        <span>
          Tenho 18 anos ou mais e li e aceito os{' '}
          <button type="button" className="link-texto" onClick={() => setAberto('termos')}>Termos de Uso</button>{' '}
          e a{' '}
          <button type="button" className="link-texto" onClick={() => setAberto('privacidade')}>Política de Privacidade</button>,
          inclusive o tratamento dos dados sensíveis que eu escolher registrar nas minhas reflexões.
        </span>
      </label>
      {aberto && <ModalDocumentoLegal id={aberto} aoFechar={() => setAberto(null)} />}
    </div>
  )
}
