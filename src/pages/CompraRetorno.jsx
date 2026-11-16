import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { confirmarCompra } from '../lib/checkout'
import { useNinho } from '../lib/NinhoContext'
import { LogoIndoze } from '../components/LogoIndoze'
import Rodape from '../components/Rodape'

const NOME_PLANO = { standard: 'Standard', premium: 'Premium' }

/**
 * /compra/retorno — a InfinitePay traz a pessoa de volta para cá depois do pagamento
 * feito pela página de vendas. Aqui o pagamento é conferido e a pessoa segue para
 * criar a conta (ou entrar) com o mesmo e-mail da compra.
 */
export default function CompraRetorno() {
  const [params] = useSearchParams()
  const { logado, recarregar } = useNinho()
  const [estado, setEstado] = useState('conferindo') // conferindo | pago | pendente | erro
  const [compra, setCompra] = useState(null)
  const [erro, setErro] = useState('')
  const jaTentou = useRef(false)

  useEffect(() => {
    if (jaTentou.current) return
    jaTentou.current = true
    const orderNsu = params.get('order_nsu')
    if (!orderNsu) { setEstado('erro'); setErro('Não encontramos os dados da compra no retorno do pagamento.'); return }

    confirmarCompra({
      orderNsu,
      transactionNsu: params.get('transaction_nsu'),
      slug: params.get('slug'),
      receiptUrl: params.get('receipt_url'),
    })
      .then(async (r) => {
        setCompra(r)
        setEstado(r.pago ? 'pago' : 'pendente')
        if (r.pago && logado) await recarregar().catch(() => {})
      })
      .catch((e) => { setEstado('erro'); setErro(e.message) })
  }, [params, logado, recarregar])

  const cadastro = compra ? `/criar-ninho?email=${encodeURIComponent(compra.email)}&plano=${compra.plano}` : '/criar-ninho'

  return (
    <div className="tela-auth">
      <div className="modal">
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <LogoIndoze variante="topo" />
        </div>

        {estado === 'conferindo' && (
          <>
            <h2>Confirmando seu pagamento…</h2>
            <p style={{ color: 'var(--tinta-suave)' }}>Só um instante.</p>
          </>
        )}

        {estado === 'pago' && (
          <>
            <h2>Pagamento confirmado</h2>
            <p>
              Seu plano <strong>{NOME_PLANO[compra.plano]}</strong> está garantido.
            </p>
            {logado ? (
              <Link className="btn btn-ouro" style={{ width: '100%', textAlign: 'center' }} to="/ninho">
                Ir para a plataforma
              </Link>
            ) : (
              <>
                <p>
                  Agora crie a sua conta com o mesmo e-mail da compra, <strong>{compra.email}</strong>.
                  Se você já tem conta com esse e-mail, é só entrar.
                </p>
                <Link className="btn btn-ouro" style={{ width: '100%', textAlign: 'center' }} to={cadastro}>
                  Criar minha conta
                </Link>
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  <Link className="link-texto" to="/entrar">Já tenho conta, entrar</Link>
                </div>
              </>
            )}
          </>
        )}

        {estado === 'pendente' && (
          <>
            <h2>Pagamento em processamento</h2>
            <p>
              Ainda não recebemos a confirmação da InfinitePay. Isso pode levar alguns minutos.
              Assim que for aprovado, a sua conta com o e-mail <strong>{compra?.email}</strong> é liberada.
            </p>
            <Link className="btn btn-ouro" style={{ width: '100%', textAlign: 'center' }} to={cadastro}>
              Criar minha conta
            </Link>
          </>
        )}

        {estado === 'erro' && (
          <>
            <h2>Não conseguimos confirmar agora</h2>
            <div className="erro-msg" role="alert">{erro}</div>
            <p>
              Se o pagamento foi aprovado, ele será confirmado automaticamente em alguns minutos.
              Em caso de dúvida, fale com a Eli pelo WhatsApp.
            </p>
            <Link className="btn btn-ouro" style={{ width: '100%', textAlign: 'center' }} to="/">
              Voltar para o início
            </Link>
          </>
        )}
      </div>
      <Rodape />
    </div>
  )
}
