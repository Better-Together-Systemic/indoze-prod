/**
 * "O início do INDOZE: O Efeito Indez" — a história de origem, escrita pela Eli.
 * O texto é exatamente o dela; aqui só se decide a forma (parágrafos, falas, citações).
 *
 * Tipos de bloco:
 *   p    — parágrafo comum
 *   fala — uma fala em voz alta, no meio da narrativa
 *   cit  — citação em destaque
 *   def  — lista de termos (IN / DOZE)
 *   fim  — frase de fechamento do capítulo
 */
const CAPITULOS = [
  {
    numero: 'I',
    titulo: 'A Ruptura e o Rascunho',
    etapa: 'A Semente',
    icone: '🌱',
    blocos: [
      { t: 'p', x: 'Toda grande inovação exige que, em algum momento, você solte o que é seguro. Em 2021, tomei a decisão de exonerar meu cargo em um concurso público. Foi um salto no escuro.' },
      { t: 'p', x: 'Lembro-me de olhar para o meu pai, imersa na incerteza de quem estava deixando uma vida estável para trás, e perguntar:' },
      { t: 'fala', x: '— Pai, o que eu faço? Eu não sei fazer outra coisa a não ser trabalhar na escola.' },
      { t: 'p', x: 'A resposta dele foi de uma simplicidade que, na época, beirava o absurdo. Ele me olhou e disse:' },
      { t: 'cit', x: '"Vende ovos. Compra galinhas!"' },
      { t: 'p', x: 'Anotar aquilo em um rascunho parecia loucura, mas uma voz silenciosa me ancorava. A minha mãe, desnacida em 2016, sempre me dizia: "Calma, você vai conseguir!" Hoje, ela vive em mim.' },
      { t: 'fim', x: 'O rascunho foi guardado. A semente estava plantada.' },
    ],
  },
  {
    numero: 'II',
    titulo: 'A Sincronicidade',
    etapa: 'A Incubação',
    icone: '🥚',
    blocos: [
      { t: 'p', x: 'Cinco anos se passaram. Eu vinha me transformando, testando metodologias, e já havia aplicado a minha série de 12 dias de investigação interior por duas vezes. O terreno estava sendo preparado.' },
      { t: 'p', x: 'Até que, no dia 3 de março de 2026, a Mestra Olinda Guedes, em uma de suas aulas sistêmicas, começou a contar a história do "Indez" — o ovo deixado no ninho para sinalizar às galinhas o lugar seguro para a vida brotar. Aquilo me chamou uma atenção magnética. Como a própria Olinda ensina:' },
      { t: 'cit', x: '"Tudo que você busca dá um jeito de te encontrar."' },
      { t: 'fim', x: 'E a resposta estava prestes a bater na minha porta.' },
    ],
  },
  {
    numero: 'III',
    titulo: 'A Epifania',
    etapa: 'Conectando os Pontos',
    icone: '✨',
    blocos: [
      { t: 'p', x: 'Dias depois, meu pai chegou com um caderno velho de 5ª série, repleto de histórias antigas da nossa linhagem. Ele sentou-se na pontinha do sofá e a narrativa começou.' },
      { t: 'p', x: 'Ele narrou como minha bisavó trançava ninhos de taquara com as próprias mãos. A madeira espetava, machucava, mas ela não parava. O meu pai, ainda menino, a acompanhava, levava pães doces e a ajudava a recolher mais de 100 ovos por dia nos ninhos que ela mesma construía.' },
      { t: 'cit', x: '"Aí eu silenciei... silêncio total. E ele desenrolou a história."' },
      { t: 'p', x: 'Foi nesse exato segundo que o tempo dobrou sobre si mesmo. O rascunho de 2021, a aula da Olinda e a história da minha Bisa colidiram na minha mente. O "vender ovos" não era literal; era sobre criar ecossistemas seguros para que as pessoas pudessem botar para fora suas dores e chocar novos começos.' },
      { t: 'p', x: 'Na visão sistêmica, como nos lembra Bert Hellinger: "Assentir. Concordar. Dizer Sim. A vida é o que é!" Ao dizer sim à minha história, o método nasceu. Tomei a decisão imediata:' },
      { t: 'cit', x: '"Me aguarde, porque isso tá sendo meu material de construção."' },
    ],
  },
  {
    numero: 'IV',
    titulo: 'A Inovação e a Arquitetura',
    etapa: 'O Nascimento',
    icone: '🐣',
    blocos: [
      { t: 'p', x: 'Quando liguei os fatos, uma energia incontrolável tomou conta de mim. Olhei para o meu noivo, Bruno, e gritei com toda a força dos meus pulmões:' },
      { t: 'fala', x: '— "Bruno: Choqueiiiiii!"' },
      { t: 'p', x: 'A percepção foi avassaladora e matemática: se o Efeito Indez e a série de 12 dias foram tão transformadores para mim, eles poderiam ser bons para milhares de pessoas no mundo todo. Peguei minha base de materiais e, às 3h30 da manhã, em um fluxo ininterrupto, comecei a escrever para não perder nenhuma ideia.' },
      { t: 'cit', x: '"Botei tanto ovo que esqueci de carregar o computador."' },
      { t: 'p', x: 'Como um brilhante analista de sistemas, Bruno assumiu a linha de frente tecnológica. Como ele mesmo sempre diz diante dos desafios: "Tudo é o jeito." Sem ele, a grandiosidade desta plataforma não existiria. Ele traduziu a alma da minha ancestralidade em códigos de alto nível.' },
      { t: 'p', x: 'Assim surgiu o INDOZE:' },
      {
        t: 'def',
        itens: [
          ['IN', '— o movimento sistêmico de ir para dentro.'],
          ['DOZE', '— o ciclo exato de 12 dias de reprogramação mental e ação prática, um estudo completo baseado nos ensinamentos de Byron Katie.'],
        ],
      },
    ],
  },
]

const FECHAMENTO = [
  'O que começou com as mãos de uma bisavó tecendo taquara, hoje é uma plataforma digital que acolhe histórias, desconstrói crenças e ensina o mundo a transformar dor em potência.',
  'A cada 12 dias concluídos, uma nova série se abre. Uma transformação que começa por dentro — e se multiplica.',
]

function Bloco({ b }) {
  if (b.t === 'fala') return <p className="origem-fala">{b.x}</p>
  if (b.t === 'cit') return <blockquote className="origem-citacao">{b.x}</blockquote>
  if (b.t === 'fim') return <p className="origem-fim">{b.x}</p>
  if (b.t === 'def') {
    return (
      <dl className="origem-def">
        {b.itens.map(([termo, desc]) => (
          <div key={termo}>
            <dt>{termo}</dt>
            <dd>{desc}</dd>
          </div>
        ))}
      </dl>
    )
  }
  return <p>{b.x}</p>
}

export default function HistoriaOrigem() {
  return (
    <article className="origem">
      <header className="origem-topo">
        <span className="origem-selo">Como o INDOZE nasceu</span>
        <h2 className="origem-titulo">O início do INDOZE: O Efeito Indez</h2>
        <p className="origem-sub">
          Da intuição ancestral à inovação digital — a história de uma ideia que já estava pronta muito antes de nascer.
        </p>
        <ol className="origem-trilha" aria-label="Capítulos">
          {CAPITULOS.map((c) => (
            <li key={c.numero}>
              <button
                type="button"
                onClick={() => document.getElementById(`origem-${c.numero}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                <span aria-hidden="true">{c.icone}</span>
                {c.etapa}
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
              {c.titulo} <span className="origem-etapa">— {c.etapa}</span>
            </h3>
            {c.blocos.map((b, i) => <Bloco key={i} b={b} />)}
          </div>
        </section>
      ))}

      <footer className="origem-fechamento">
        <span className="origem-ovo" aria-hidden="true">🥚</span>
        {FECHAMENTO.map((t) => <p key={t}>{t}</p>)}
      </footer>
    </article>
  )
}
