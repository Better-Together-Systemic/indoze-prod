/**
 * "Como Nasceu o INDOZE: O Efeito Indez" — a história de origem, escrita pela Eli.
 * O texto é exatamente o dela; aqui só se decide a forma (parágrafos, falas, citações).
 * Dentro dos textos, **assim** vira negrito e *assim* vira itálico.
 *
 * Tipos de bloco:
 *   p     — parágrafo comum
 *   fala  — uma fala em voz alta, no meio da narrativa
 *   cit   — citação em destaque
 *   def   — lista de termos (IN / DOZE)
 *   lista — lista simples de itens
 *   fim   — frase de fechamento do capítulo
 */
const CAPITULOS = [
  {
    numero: 'I',
    titulo: 'A Ruptura e o Rascunho',
    trilha: 'A Ruptura',
    icone: '🚪',
    blocos: [
      { t: 'p', x: 'Toda mudança real exige, em algum momento, a coragem de soltar o que parece seguro. Em 2021, tomei a decisão de pedir exoneração de um cargo público estável na educação para empreender no desenvolvimento humano. Foi um salto no escuro.' },
      { t: 'p', x: 'Imersa na incerteza de deixar a estabilidade para trás, olhei para o meu pai e perguntei:' },
      { t: 'fala', x: '— "Pai, o que eu faço? Eu só sei trabalhar na escola."' },
      { t: 'p', x: 'A resposta dele veio com a simplicidade visceral de quem conhece a terra:' },
      { t: 'cit', x: '— "Vende ovos. Compra galinhas!"' },
      { t: 'p', x: 'Anotar aquela frase em um rascunho causou surpresa imediata, e sim uma voz silenciosa me sustentava. Minha mãe, falecida em 2016, sempre me dizia: *"Calma, você vai conseguir!"*. Hoje, a força dela vive em mim.' },
      { t: 'fim', x: 'O rascunho foi guardado. Uma pequena ação já estava em movimento.' },
    ],
  },
  {
    numero: 'II',
    titulo: 'A Preparação e o Chamado',
    trilha: 'O Chamado',
    icone: '⏳',
    blocos: [
      { t: 'p', x: 'Cinco anos se passaram. Continuei atendendo, aprofundando pesquisas sobre o comportamento humano e aplicando minha série prática de 12 dias de investigação mental.' },
      { t: 'p', x: 'Até que, no dia 3 de março de 2026, durante uma aula da professora Olinda Guedes sobre o **Algoritmo do Universo**, ouvi uma metáfora da roça sobre o **Indez**:' },
      { t: 'fala', x: 'Quando as galinhas botavam ovos dispersos pela mata, colocava-se em um ninho específico um "ovo indez" — muitas vezes feito de gesso ou cerâmica. Aquele ovo funcionava como um marcador de direção. A galinha olhava, reconhecia o local seguro e passava a botar ali. Rapidamente, as outras seguiam o mesmo comportamento e a produção se organizava.' },
      { t: 'p', x: 'A palavra **Indez** acendeu um alerta estratégico imediato. Como ensina Olinda Guedes:' },
      { t: 'cit', x: '"Tudo o que você busca dá um jeito de te encontrar."' },
    ],
  },
  {
    numero: 'III',
    titulo: 'A Memória da Bisavó',
    sub: 'O Dia dos Dois Pães Doces',
    trilha: 'A Bisavó',
    icone: '🍞',
    blocos: [
      { t: 'p', x: 'Na semana seguinte, meu pai veio buscar um caderno antigo de 5ª série dele que eu estava digitalizando. Ele sentou-se na ponta do sofá e começou a resgatar a história da minha bisavó.' },
      { t: 'p', x: 'Ela vivia na roça e tecia ninhos de taquara com as próprias mãos. Um dia, meu pai foi visitá-la e levou **dois pães doces de presente, porque sabia o quanto ela gostava**. Ela ficou imensamente feliz com a presença do neto e pediu que ele a ajudasse a recolher a produção do dia. Ele foi ao galinheiro e recolheu dezenas de ovos acomodados com segurança nos ninhos de taquara que ela mesma havia construído.' },
      { t: 'cit', x: 'Aí eu silenciei... silêncio total.' },
      { t: 'p', x: 'Naquele exato instante, os fatos se conectaram:' },
      {
        t: 'lista',
        itens: [
          'O rascunho de 2021: *"Vende ovos. Compra galinhas"*.',
          'O conceito do **Indez**: o sinal concreto que direciona o comportamento.',
          'As mãos da minha bisavó criando ninhos funcionais e o meu pai colhendo os resultados.',
        ],
      },
      { t: 'p', x: 'Compreendi que o conselho do meu pai nunca foi sobre vender ovos na feira, e sim sobre **criar ecossistemas seguros para que as pessoas organizem suas dores, clareiem os pensamentos e façam diferente**. Ao validar a minha história, a metodologia ganhou forma.' },
    ],
  },
  {
    numero: 'IV',
    titulo: 'A Construção e a Tecnologia',
    trilha: 'A Construção',
    icone: '💡',
    blocos: [
      { t: 'p', x: 'Com os pontos conectados, a visão tornou-se evidente. Olhei para o meu noivo, Bruno, e falei:' },
      { t: 'fala', x: '— "Bruno: Choquei!"' },
      { t: 'p', x: 'Percebi um padrão claro de mercado: a maioria das pessoas passa anos falando sobre suas dores, mas as palavras se perdem no ar. Se o método de investigação em 12 dias aliado ao Efeito Indez funcionou para mim, ele resolveria a paralisia de milhares de pessoas ao redor do mundo. Naquela mesma madrugada, comecei a estruturar a metodologia.' },
      { t: 'p', x: 'Para transformar essa sabedoria em uma solução escalável, segura e intuitiva, a engenharia do Bruno foi decisiva. Analista de sistemas com a mentalidade prática de que *"tudo tem um jeito"*, ele liderou a arquitetura tecnológica, traduzindo esse método em código e inteligência.' },
      { t: 'p', x: 'Assim nasceu o **INDOZE**:' },
      {
        t: 'def',
        itens: [
          ['IN', '— O movimento de ir para dentro (*Inward*), resgatando presença, clareza e autorresponsabilidade.'],
          ['DOZE', '— O protocolo de 12 dias para questionar crenças paralisantes, integrar a postura adulta e aplicar pequenas ações práticas no cotidiano.'],
        ],
      },
    ],
  },
  {
    numero: 'V',
    titulo: 'O Efeito Indez',
    sub: 'A Sabedoria Aplicada',
    trilha: 'O Efeito Indez',
    icone: '🧭',
    blocos: [
      { t: 'cit', x: 'Indez (s.m.) — elemento de referência colocado no ninho para orientar o foco e fazer a vida convergir no lugar certo.' },
      { t: 'p', x: 'Esse movimento opera em três dimensões:' },
      {
        t: 'def',
        itens: [
          ['O ATIVO ANCESTRAL', '— O modelo da bisavó e os ninhos de taquara como referência de estrutura e acolhimento.'],
          ['A POSTURA ADULTA', '— O compromisso de estudar, investigar a mente e compreender os padrões que travam decisões.'],
          ['A PLATAFORMA INDOZE', '— A materialização de um método estruturado para o mundo contemporâneo, unindo raízes sólidas a uma experiência digital funcional.'],
        ],
      },
      { t: 'p', x: 'Na geração da minha bisavó, o ninho era físico: fibras de taquara trançadas à mão para sustentar a família. Na nossa geração, o ninho é digital: a dedicação foi sistematizar o conhecimento para devolver autonomia, foco e poder de ação a quem precisa.' },
    ],
  },
  {
    numero: 'VI',
    titulo: 'Os Pilares Estruturais do INDOZE',
    trilha: 'Os Pilares',
    icone: '🏛️',
    blocos: [
      { t: 'p', x: 'O método integra fundamentos sólidos de transformação humana:' },
      {
        t: 'def',
        itens: [
          ['INVESTIGAÇÃO DA MENTE', '— (Byron Katie – *Ame a Realidade*): Quatro perguntas estratégicas para desconstruir narrativas estressantes e pacificar a relação com os fatos.'],
          ['CONSCIÊNCIA SISTÊMICA', '— Compreensão de vínculos, pertencimento e lealdades invisíveis que travam a prosperidade.'],
          ['PEDAGOGIA SISTÊMICA', '— (*O que traz quem levamos para a escola*, Olinda Guedes): Reconhecimento da bagagem que cada indivíduo carrega e fortalecimento do adulto funcional.'],
          ['O TOQUE DE TISTU', '— (*O Menino do Dedo Verde*, Maurice Druon): A certeza de que conflitos e ambientes áridos não se vencem com confronto, e sim com presença consciente e ação construtiva.'],
        ],
      },
    ],
  },
]

const FECHAMENTO_TITULO = 'A Sua Estrutura Está Pronta'

const FECHAMENTO = [
  'Décadas atrás, uma mulher compartilhou com o neto o fruto do seu trabalho em um gesto simples de afeto. Três gerações depois, essa mesma força foi codificada em tecnologia, método e direção.',
  'O trabalho manual de tecer ninhos se transformou em uma plataforma de clareza e ação prática.',
  'O seu ninho está pronto. Coloque sua pequena ação no mundo, organize seus pensamentos e faça diferente.',
]

/** Transforma **negrito** e *itálico* do texto em elementos. */
function fmt(texto) {
  return texto.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((parte, i) => {
    if (parte.startsWith('**') && parte.endsWith('**') && parte.length > 4) return <strong key={i}>{parte.slice(2, -2)}</strong>
    if (parte.startsWith('*') && parte.endsWith('*') && parte.length > 2) return <em key={i}>{parte.slice(1, -1)}</em>
    return parte
  })
}

function Bloco({ b }) {
  if (b.t === 'fala') return <p className="origem-fala">{fmt(b.x)}</p>
  if (b.t === 'cit') return <blockquote className="origem-citacao">{fmt(b.x)}</blockquote>
  if (b.t === 'fim') return <p className="origem-fim">{fmt(b.x)}</p>
  if (b.t === 'lista') {
    return (
      <ul className="origem-lista">
        {b.itens.map((item) => <li key={item}>{fmt(item)}</li>)}
      </ul>
    )
  }
  if (b.t === 'def') {
    return (
      <dl className="origem-def">
        {b.itens.map(([termo, desc]) => (
          <div key={termo}>
            <dt>{termo}</dt>
            <dd>{fmt(desc)}</dd>
          </div>
        ))}
      </dl>
    )
  }
  return <p>{fmt(b.x)}</p>
}

export default function HistoriaOrigem() {
  return (
    <article className="origem">
      <header className="origem-topo">
        <span className="origem-selo">Como o INDOZE nasceu</span>
        <h2 className="origem-titulo">Como Nasceu o INDOZE: O Efeito Indez</h2>
        <p className="origem-sub">
          Da memória ancestral à arquitetura digital — a história de uma solução que já estava pronta antes de nascer.
        </p>
        <ol className="origem-trilha" aria-label="Capítulos">
          {CAPITULOS.map((c) => (
            <li key={c.numero}>
              <button
                type="button"
                onClick={() => document.getElementById(`origem-${c.numero}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                <span aria-hidden="true">{c.icone}</span>
                {c.trilha}
              </button>
            </li>
          ))}
        </ol>
      </header>

      {CAPITULOS.map((c) => (
        <section key={c.numero} id={`origem-${c.numero}`} className="origem-capitulo">
          <div className="origem-marcador" aria-hidden="true">
            <span className="origem-numero">{c.numero}</span>
          </div>
          <div className="origem-corpo">
            <h3>
              {c.titulo}
              {c.sub && <>: <span className="origem-etapa">{c.sub}</span></>}
            </h3>
            {c.blocos.map((b, i) => <Bloco key={i} b={b} />)}
          </div>
        </section>
      ))}

      <footer className="origem-fechamento">
        <span className="origem-ovo" aria-hidden="true">🪺</span>
        <h3 className="origem-fechamento-titulo">{FECHAMENTO_TITULO}</h3>
        {FECHAMENTO.map((t) => <p key={t}>{t}</p>)}
      </footer>
    </article>
  )
}
