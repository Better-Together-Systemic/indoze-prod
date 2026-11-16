import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNinho } from '../lib/NinhoContext'
import { sair } from '../lib/auth'
import { LogoIndoze } from '../components/LogoIndoze'
import Rodape from '../components/Rodape'

/** Cadastro sozinho não abre o ninho — falta garantir o acesso. */
export default function Pagamento() {
  const { recarregar, sessao } = useNinho()
  const navegar = useNavigate()
  const [verificando, setVerificando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  // O acesso é comprado por plano, na página de vendas. Com o mesmo e-mail desta conta,
  // o pagamento libera o acesso sozinho (veja a migração 007).
  function aoClicarEscolherPlano() {
    navegar('/#planos')
  }

  async function aoClicarJaPaguei() {
    setErro(''); setAviso(''); setVerificando(true)
    try {
      await recarregar()
      setAviso('Ainda não encontramos seu pagamento. Se você acabou de pagar, espere um instante e tente de novo.')
    } catch (err) {
      setErro(err.message)
    } finally {
      setVerificando(false)
    }
  }

  return (
    <div className="tela-auth">
      <div className="modal">
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <LogoIndoze variante="topo" />
        </div>
        <h2>Falta um passo para entrar</h2>
        <p style={{ marginBottom: 20, color: 'var(--tinta-suave)' }}>
          Seu cadastro está pronto. Para acessar a plataforma, escolha o seu plano e conclua o pagamento
          usando o mesmo e-mail desta conta{sessao?.user?.email ? <> (<strong>{sessao.user.email}</strong>)</> : ''}.
        </p>

        {erro && <div className="erro-msg" role="alert">{erro}</div>}
        {aviso && <div className="aviso-msg" role="status">{aviso}</div>}

        <button className="btn btn-ouro" style={{ width: '100%' }} onClick={aoClicarEscolherPlano}>
          Escolher meu plano
        </button>

        <div style={{ textAlign: 'center', marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button type="button" className="link-texto" onClick={aoClicarJaPaguei} disabled={verificando}>
            {verificando ? 'Verificando…' : 'Já paguei, verificar'}
          </button>
          <button type="button" className="link-texto" onClick={sair}>Sair</button>
        </div>
      </div>
      <Rodape />
    </div>
  )
}
