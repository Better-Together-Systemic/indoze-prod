import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useNinho } from '../lib/NinhoContext'
import { validarCupom, criarCheckout, formatarReais } from '../lib/checkout'
import AceiteLegal from '../components/AceiteLegal'
import { DIAS, FASES, DEPOIMENTOS } from '../data/conteudo'
import { LogoIndoze } from '../components/LogoIndoze'
import Rodape from '../components/Rodape'
import '../styles/vendas.css'

/**
 * Página de vendas do INDOZE — a página inicial do site ("/").
 * Mesmo conceito visual da plataforma: estilo Apple, muito respiro,
 * tipografia grande e o dourado como único acento.
 */

const INSTAGRAM_URL = 'https://www.instagram.com/elianesimoescruz'
const WHATSAPP_URL = 'https://wa.me/13214294517'

const PILARES = [
  {
    icone: '🗓️',
    titulo: 'Os 12 Dias',
    texto: 'Doze etapas estruturadas de alinhamento mental e sistêmico. Cada dia traz um foco claro, uma investigação consciente e um passo prático na realidade.',
  },
  {
    icone: '🪞',
    titulo: 'O Espelho da Mente',
    texto: 'A inteligência do INDOZE lê o que você escreve, separa os fatos das histórias da mente e devolve, em poucos minutos, a sua leitura do dia e a sua próxima pequena ação.',
  },
  {
    icone: '🪺',
    titulo: 'O Indez',
    texto: 'Inspirado na sabedoria da roça: uma pequena ação concreta, feita no mundo real, que sinaliza que um novo ciclo começou.',
  },
  {
    icone: '👥',
    titulo: 'Encontros ao Vivo',
    texto: 'Três encontros práticos em grupo: Limpando a Lente (após o Dia 4), A Força da Raiz (após o Dia 8) e O INDOZE que Nasceu (no Dia 12).',
  },
  {
    icone: '🗂️',
    titulo: 'Seus Registros',
    texto: 'Cada reflexão, devolutiva e conversa fica guardada no seu histórico. Você relê quando quiser e acompanha a própria evolução.',
  },
  {
    icone: '📖',
    titulo: 'SUA REALIDADE INDOZE DIAS',
    texto: 'No fim do percurso, tudo o que você escreveu vira um documento em PDF, com os seus 12 dias e a sua história. Um registro concreto da sua transformação.',
  },
]

const PASSOS = [
  { n: '01', titulo: 'Leia o foco do dia', texto: 'Um texto curto apresenta o tema do dia e o que vale observar.' },
  { n: '02', titulo: 'Responda a pergunta de ativação', texto: 'Escreva do seu jeito. Uma linha já basta: tudo o que você traz é acolhido.' },
  { n: '03', titulo: 'Receba o Espelho da Mente', texto: 'Tema, movimento, um Indez para agora e o que ele fortalece em você.' },
  { n: '04', titulo: 'Escolha a sua ação de 24 horas', texto: 'Ação física, assentimento mental ou cuidado emocional. Você escolhe com um clique.' },
]

const PLANOS = [
  {
    id: 'standard',
    nome: 'Standard',
    preco: '144',
    centavos: 14400, // só para mostrar; quem decide o valor cobrado é o servidor
    resumo: 'A jornada completa do INDOZE, no seu ritmo.',
    itens: [
      'Os 12 dias completos da metodologia',
      'Espelho da Mente em todos os dias',
      'Ação de 24 horas e Indez de cada dia',
      'Chat com o Espelho da Mente',
      'Três encontros ao vivo em grupo',
      'Histórico com todos os seus registros',
      'A sua história no encerramento do Dia 12',
      'SUA REALIDADE INDOZE DIAS em PDF',
    ],
    destaque: false,
  },
  {
    id: 'premium',
    nome: 'Premium',
    preco: '512',
    centavos: 51200,
    resumo: 'A jornada completa, com a presença da Eli.',
    itens: [
      'Tudo o que está no Standard',
      'Um encontro presencial com a Eli',
      'Um segundo material personalizado, preparado e entregue pela Eli',
    ],
    destaque: true,
  },
]

const PERGUNTAS = [
  {
    p: 'O INDOZE é terapia?',
    r: 'Não. O INDOZE é um processo educacional de autoconhecimento e organização dos pensamentos. Ele não substitui acompanhamento médico, psicológico ou psiquiátrico. Em sofrimento intenso ou situação de risco, procure ajuda imediata: CVV 188 (gratuito, 24 horas) ou SAMU 192.',
  },
  {
    p: 'Como os 12 dias são liberados?',
    r: 'Um de cada vez. Cada dia fica disponível depois que você conclui o anterior, para que o processo tenha profundidade, e não pressa.',
  },
  {
    p: 'Preciso de algum conhecimento prévio?',
    r: 'Nenhum. Cada dia explica o próprio foco e faz uma pergunta simples. Você só precisa estar disposta(o) a escrever com verdade.',
  },
  {
    p: 'O que eu escrevo fica privado?',
    r: 'Sim. Suas reflexões, as devolutivas e as conversas com o Espelho da Mente são visíveis só para você. Apenas a história que você registra no Dia 12 aparece na página Histórias, para as pessoas da plataforma, com o seu primeiro nome e a inicial do sobrenome, e você pode removê-la quando quiser.',
  },
  {
    p: 'O que eu recebo no final?',
    r: 'O documento SUA REALIDADE INDOZE DIAS, em PDF, com os seus 12 dias, as devolutivas do Espelho da Mente e a sua história.',
  },
  {
    p: 'Como funciona o pagamento?',
    r: 'O pagamento é feito com segurança pela InfinitePay. Nós não recebemos nem guardamos os dados do seu cartão. Você pode desistir em até 7 dias após a compra, conforme o Código de Defesa do Consumidor.',
  },
  {
    p: 'No Premium, como é marcado o encontro com a Eli?',
    r: 'Depois da compra, a data e o local do encontro presencial são combinados diretamente com a Eli. O material personalizado é preparado e entregue por ela.',
  },
]

function Check() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="vd-check">
      <path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Vendas() {
  const { logado } = useNinho()
  const { hash } = useLocation()
  const [planoEscolhido, setPlanoEscolhido] = useState(null)

  useEffect(() => {
    const anterior = document.title
    document.title = 'INDOZE · Sua realidade em doze dias'
    return () => { document.title = anterior }
  }, [])

  // Chegou por um link com âncora (ex.: "/#planos"): rola até a seção.
  useEffect(() => {
    if (!hash) return
    const alvo = document.getElementById(hash.slice(1))
    if (alvo) setTimeout(() => alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }, [hash])

  const fases = Object.entries(FASES).map(([id, f]) => ({
    id, ...f, dias: DIAS.filter((d) => d.fase === id),
  }))

  return (
    <div className="vd">
      {/* ===== Navegação ===== */}
      <header className="vd-nav">
        <div className="vd-nav-dentro">
          <a href="#topo" className="vd-marcas" aria-label="INDOZE — voltar ao topo">
            <img src="/logo-bt-marinho.webp" alt="Better Together Systemic" className="vd-logo-bt" />
            <LogoIndoze variante="topo" />
          </a>
          <nav className="vd-nav-links" aria-label="Seções">
            <a href="#plataforma">A plataforma</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#quem-criou">Quem criou</a>
            <a href="#planos">Planos</a>
          </nav>
          <div className="vd-nav-acoes">
            {/* Entrar: quem já está logado vai direto à plataforma; quem não está, à tela de entrada */}
            <Link to={logado ? '/ninho' : '/inicio'} className="vd-link-entrar">Entrar</Link>
            <a href="#planos" className="vd-btn vd-btn-pequeno">Começar</a>
          </div>
        </div>
      </header>

      <main id="topo">
        {/* ===== Hero ===== */}
        <section className="vd-hero">
          <p className="vd-sobretitulo">Better Together Systemic apresenta</p>
          <div className="vd-hero-logo"><LogoIndoze /></div>
          <h1 className="vd-titulo">Sua realidade<br />em doze dias.</h1>
          <p className="vd-hero-texto">
            Organize seus pensamentos, compreenda a mente e faça diferente.
            Um dia de cada vez, com método, presença e ação prática.
          </p>
          <div className="vd-hero-acoes">
            <a href="#planos" className="vd-btn">Ver planos</a>
            <a href="#como-funciona" className="vd-link-seta">Como funciona ›</a>
          </div>
          <p className="vd-hero-nota">A partir de R$ 144 · pagamento único</p>
        </section>

        {/* ===== A ideia central ===== */}
        <section className="vd-faixa-escura">
          <div className="vd-estreito">
            <p className="vd-sobretitulo vd-claro">A ideia que sustenta o método</p>
            <h2 className="vd-manifesto">
              O sofrimento não nasce dos fatos.
              <span> Nasce da briga da mente com a realidade.</span>
            </h2>
            <p className="vd-texto-claro">
              O INDOZE foi criado para quem cansou do ruído mental: das brigas diárias com o que já aconteceu,
              do cansaço silencioso e dos pesos que não são seus. Em doze dias, você aprende a separar os fatos
              das histórias da sua cabeça e transforma clareza em pequenas ações concretas.
            </p>
          </div>
        </section>

        {/* ===== A plataforma ===== */}
        <section id="plataforma" className="vd-secao">
          <div className="vd-largo">
            <p className="vd-sobretitulo">A plataforma</p>
            <h2 className="vd-h2">Tudo o que você precisa, num só lugar.</h2>
            <p className="vd-lead">
              Um ambiente seguro e reservado para a sua história ganhar forma e clareza.
            </p>
            <div className="vd-grade-pilares">
              {PILARES.map((p) => (
                <article className="vd-cartao" key={p.titulo}>
                  <div className="vd-icone" aria-hidden="true">{p.icone}</div>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Como funciona ===== */}
        <section id="como-funciona" className="vd-secao vd-fundo-branco">
          <div className="vd-largo">
            <p className="vd-sobretitulo">Como funciona</p>
            <h2 className="vd-h2">Quatro passos por dia.<br />Doze dias de mudança real.</h2>
            <ol className="vd-passos">
              {PASSOS.map((p) => (
                <li key={p.n}>
                  <span className="vd-passo-num">{p.n}</span>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                </li>
              ))}
            </ol>
            <p className="vd-nota-central">
              Cada dia é liberado depois da conclusão do anterior. No seu ritmo, sem pressa e sem pular etapas.
            </p>
          </div>
        </section>

        {/* ===== As 4 fases ===== */}
        <section className="vd-secao">
          <div className="vd-largo">
            <p className="vd-sobretitulo">O percurso</p>
            <h2 className="vd-h2">Quatro fases. Um caminho completo.</h2>
            <div className="vd-grade-fases">
              {fases.map((f, i) => (
                <article className="vd-fase" key={f.id} style={{ '--cor-fase': f.cor, '--cor-fase-bg': f.bg }}>
                  <span className="vd-fase-parte">Parte {i + 1}</span>
                  <h3>{f.nome}</h3>
                  <ul>
                    {f.dias.map((d) => (
                      <li key={d.n}><span>Dia {d.n}</span>{d.titulo}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== O que você leva ===== */}
        <section className="vd-secao vd-fundo-branco">
          <div className="vd-dividido">
            <div>
              <p className="vd-sobretitulo">No fim dos doze dias</p>
              <h2 className="vd-h2">A sua história, registrada.</h2>
              <p className="vd-lead vd-esquerda">
                No Dia 12, você responde quatro perguntas e o INDOZE escreve a sua história em primeira pessoa:
                como você chegou, o que mudou e qual foi o seu Indez no mundo real.
              </p>
              <p className="vd-lead vd-esquerda">
                Depois, tudo vira <strong>SUA REALIDADE INDOZE DIAS</strong>: um documento em PDF, com
                tipografia de livro, para você reler sempre que precisar.
              </p>
            </div>
            <div className="vd-documento" aria-hidden="true">
              <div className="vd-documento-capa">
                <span className="vd-doc-marca">INDOZE</span>
                <span className="vd-doc-titulo">SUA REALIDADE<br />EM DOZE DIAS</span>
                <span className="vd-doc-fio" />
                <span className="vd-doc-sub">12 Dias de Alinhamento, Presença e Ação Prática</span>
                <span className="vd-doc-rodape">Indez Terapia<br />Better Together Systemic</span>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Quem criou ===== */}
        <section id="quem-criou" className="vd-secao">
          <div className="vd-estreito">
            <p className="vd-sobretitulo">Quem criou</p>
            <h2 className="vd-h2">Eu precisei percorrer este caminho primeiro.</h2>
            <div className="vd-autora">
              <p>
                Meu nome é <strong>Eliane Simões Cruz, Eli</strong>. Sou a fundadora da{' '}
                <strong>Better Together Systemic</strong> e a criadora da metodologia integrada na plataforma{' '}
                <strong>INDOZE</strong>.
              </p>
              <p>
                Durante muito tempo, senti nas minhas emoções e no meu próprio corpo o peso de um cansaço silencioso.
                Foi preciso um processo consistente de amadurecimento e observação dos pensamentos para compreender
                que <strong>o sofrimento não nasce dos fatos, e sim da disputa constante da nossa mente contra a realidade</strong>.
              </p>
              <p>
                O INDOZE é o fruto dessa experiência: o ninho estruturado para quem decidiu, com coragem e
                discernimento, assumir a autoria da própria história.
              </p>
              <div className="vd-assinatura">
                <div>
                  <strong>Eliane Simões Cruz (Eli), In.T.</strong>
                  <span>Better Together Systemic · Indez Terapia</span>
                </div>
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="vd-link-seta">
                  @elianesimoescruz ›
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Histórias ===== */}
        <section className="vd-secao vd-fundo-branco">
          <div className="vd-largo">
            <p className="vd-sobretitulo">Histórias</p>
            <h2 className="vd-h2">Quem já percorreu os doze dias.</h2>
            <div className="vd-grade-depoimentos">
              {/* depoimentos de quem fez a jornada (o da própria fundadora fica de fora) */}
              {DEPOIMENTOS.filter((d) => d.selo !== 'Fundou o método').slice(0, 3).map((d) => (
                <figure className="vd-depoimento" key={d.autor}>
                  <blockquote>“{d.texto}”</blockquote>
                  <figcaption>
                    <strong>{d.autor}</strong>
                    <span>{d.relacao}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Planos ===== */}
        <section id="planos" className="vd-secao">
          <div className="vd-largo">
            <p className="vd-sobretitulo">Planos</p>
            <h2 className="vd-h2">Escolha como você quer começar.</h2>
            <div className="vd-grade-planos">
              {PLANOS.map((p) => (
                <article className={`vd-plano${p.destaque ? ' vd-plano-destaque' : ''}`} key={p.id}>
                  {p.destaque && <span className="vd-selo">Mais completo</span>}
                  <h3>{p.nome}</h3>
                  <p className="vd-plano-resumo">{p.resumo}</p>
                  <p className="vd-preco">
                    <span className="vd-moeda">R$</span>{p.preco}<span className="vd-centavos">,00</span>
                  </p>
                  <p className="vd-preco-nota">pagamento único</p>
                  <button type="button" onClick={() => setPlanoEscolhido(p)}
                    className={`vd-btn vd-btn-largo${p.destaque ? '' : ' vd-btn-escuro'}`}>
                    Quero o {p.nome}
                  </button>
                  <ul className="vd-itens">
                    {p.itens.map((item) => <li key={item}><Check />{item}</li>)}
                  </ul>
                </article>
              ))}
            </div>
            <p className="vd-nota-central">
              Pagamento seguro pela InfinitePay · Direito de desistência em até 7 dias
            </p>
          </div>
        </section>

        {/* ===== Perguntas frequentes ===== */}
        <section className="vd-secao vd-fundo-branco">
          <div className="vd-estreito">
            <p className="vd-sobretitulo">Perguntas frequentes</p>
            <h2 className="vd-h2">Antes de começar.</h2>
            <div className="vd-faq">
              {PERGUNTAS.map((q) => (
                <details key={q.p}>
                  <summary>{q.p}</summary>
                  <p>{q.r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Chamada final ===== */}
        <section className="vd-faixa-escura vd-final">
          <div className="vd-estreito">
            <img src="/logo-bt-areia.webp" alt="Better Together Systemic" className="vd-logo-bt-final" />
            <h2 className="vd-manifesto">O seu ninho está pronto.</h2>
            <p className="vd-texto-claro">
              Coloque a sua pequena ação no mundo, organize seus pensamentos e faça diferente.
            </p>
            <div className="vd-hero-acoes">
              <a href="#planos" className="vd-btn">Ver planos</a>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="vd-link-seta vd-claro">
                Fale com a Eli ›
              </a>
            </div>
          </div>
        </section>
      </main>

      <Rodape />

      {planoEscolhido && <ComprarPlano plano={planoEscolhido} aoFechar={() => setPlanoEscolhido(null)} />}
    </div>
  )
}

/**
 * Janela de compra: nome, e-mail e cupom (opcional) antes de abrir o checkout.
 * O cupom é conferido no servidor, que mostra o valor final; o pedido criado
 * guarda o plano escolhido e o e-mail, que depois libera a conta com esse plano.
 */
function ComprarPlano({ plano, aoFechar }) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [cupom, setCupom] = useState('')
  const [preco, setPreco] = useState(null) // resposta da validação do cupom
  const [aceite, setAceite] = useState(false)
  const [etapa, setEtapa] = useState('') // '' | 'cupom' | 'pagamento'
  const [erro, setErro] = useState('')
  const [erroCupom, setErroCupom] = useState('')

  useEffect(() => {
    const aoTeclar = (e) => e.key === 'Escape' && !etapa && aoFechar()
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [aoFechar, etapa])

  const valorFinal = preco?.cupom ? preco.valorFinal : plano.centavos

  async function aplicarCupom() {
    const codigo = cupom.trim()
    setErroCupom(''); setPreco(null)
    if (!codigo) return
    setEtapa('cupom')
    try {
      const r = await validarCupom({ plano: plano.id, cupom: codigo })
      if (r.erroCupom) setErroCupom(r.erroCupom)
      else setPreco(r)
    } catch (e) {
      setErroCupom(e.message)
    } finally {
      setEtapa('')
    }
  }

  async function irParaPagamento(e) {
    e.preventDefault()
    setErro('')
    if (nome.trim().length < 2) { setErro('Informe o seu nome.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setErro('Informe um e-mail válido.'); return }
    if (cupom.trim() && !preco?.cupom) { setErro('Aplique o cupom antes de continuar, ou apague o campo.'); return }
    if (!aceite) { setErro('Para continuar, aceite os Termos de Uso e a Política de Privacidade.'); return }
    setEtapa('pagamento')
    try {
      const { url } = await criarCheckout({ plano: plano.id, cupom: preco?.cupom ?? '', nome: nome.trim(), email: email.trim() })
      window.location.href = url
    } catch (e2) {
      setErro(e2.message)
      setEtapa('')
    }
  }

  return (
    <div className="modal-fundo ativa" onClick={(e) => e.target === e.currentTarget && !etapa && aoFechar()}>
      <form className="modal vd-compra" onSubmit={irParaPagamento} role="dialog" aria-modal="true" aria-label={`Comprar o plano ${plano.nome}`}>
        <button type="button" className="fechar" onClick={aoFechar} aria-label="Fechar" disabled={Boolean(etapa)}>&times;</button>
        <p className="vd-compra-sobre">Plano {plano.nome}</p>
        <h2>Finalize a sua compra</h2>

        <div className="campo">
          <label htmlFor="compra-nome">Seu nome</label>
          <input id="compra-nome" type="text" value={nome} onChange={(e) => setNome(e.target.value)}
            autoComplete="name" maxLength={120} required />
        </div>
        <div className="campo">
          <label htmlFor="compra-email">Seu e-mail</label>
          <input id="compra-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            autoComplete="email" maxLength={200} required />
          <p className="vd-compra-ajuda">Use este mesmo e-mail para criar a sua conta depois do pagamento.</p>
        </div>

        <div className="campo">
          <label htmlFor="compra-cupom">Cupom de desconto <span className="vd-opcional">(opcional)</span></label>
          <div className="vd-cupom">
            <input id="compra-cupom" type="text" value={cupom}
              onChange={(e) => { setCupom(e.target.value.toUpperCase()); setPreco(null); setErroCupom('') }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); aplicarCupom() } }}
              autoComplete="off" maxLength={40} placeholder="Digite o cupom" />
            <button type="button" className="vd-btn-cupom" onClick={aplicarCupom} disabled={!cupom.trim() || Boolean(etapa)}>
              {etapa === 'cupom' ? 'Aplicando…' : 'Aplicar'}
            </button>
          </div>
          {erroCupom && <div className="erro-msg" role="alert">{erroCupom}</div>}
          {preco?.cupom && <div className="aviso-msg" role="status">Cupom {preco.cupom} aplicado: {formatarReais(preco.desconto)} de desconto.</div>}
        </div>

        <div className="vd-resumo">
          <div><span>Plano {plano.nome}</span><span>{formatarReais(plano.centavos)}</span></div>
          {preco?.cupom && <div className="vd-resumo-desconto"><span>Desconto ({preco.cupom})</span><span>− {formatarReais(preco.desconto)}</span></div>}
          <div className="vd-resumo-total"><span>Total</span><span>{formatarReais(valorFinal)}</span></div>
        </div>

        <AceiteLegal marcado={aceite} aoMudar={setAceite} />

        {erro && <div className="erro-msg" role="alert">{erro}</div>}

        <button type="submit" className="vd-btn vd-btn-largo" disabled={Boolean(etapa)}>
          {etapa === 'pagamento' ? 'Abrindo o pagamento…' : `Ir para o pagamento · ${formatarReais(valorFinal)}`}
        </button>
        <p className="vd-compra-seguro">Pagamento seguro pela InfinitePay</p>
      </form>
    </div>
  )
}
