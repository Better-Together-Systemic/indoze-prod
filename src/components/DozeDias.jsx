import { useEffect, useRef, useState } from 'react'
import { DIAS, FASES, textoComGenero } from '../data/conteudo'
import { useNinho } from '../lib/NinhoContext'
import { estadoDoDia, contarDiasFeitos } from '../lib/linguagem'
import { gerarDevolutivaDoDia, gerarHistoria } from '../lib/indez'
import { buscarMinhaHistoria, publicarHistoria, removerMinhaHistoria } from '../lib/dados'
import { PERGUNTAS_HISTORIA, nomeDeExibicao } from '../data/escrivao'
import CartaoHistoria from './CartaoHistoria'

export default function DozeDias({ aoConversar }) {
  const { reflexoes, serieAtual } = useNinho()
  const [diaAberto, setDiaAberto] = useState(null)
  const [focarHistoria, setFocarHistoria] = useState(false)
  const [aviso, setAviso] = useState('')

  const feitos = contarDiasFeitos(reflexoes)

  function tocarNoDia(n) {
    const est = estadoDoDia(n, reflexoes)
    if (est === 'trancado') {
      setAviso(`🔒 O Dia ${n} é liberado após a conclusão do Dia ${n - 1}. Um dia de cada vez.`)
      setTimeout(() => setAviso(''), 4200)
      return
    }
    setFocarHistoria(false)
    setDiaAberto(n)
  }

  function abrirHistoriaNoDia12() {
    setFocarHistoria(true)
    setDiaAberto(12)
  }

  if (diaAberto) {
    return (
      <DetalheDoDia
        key={diaAberto}
        n={diaAberto}
        focarHistoria={focarHistoria}
        aoVoltar={() => setDiaAberto(null)}
        aoAvancar={(proximo) => { setDiaAberto(proximo); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
        aoConversar={aoConversar}
      />
    )
  }

  return (
    <div className="painel ativa container">
      <h2 className="titulo-painel">
        Os 12 Dias{serieAtual > 1 && <span className="selo-serie">Série {serieAtual}</span>}
      </h2>
      <p className="intro">
        Os 12 dias para organizar seus pensamentos, compreender a mente e fazer diferente.
      </p>
      <p className="intro">
        Doze etapas estruturadas de alinhamento mental e sistêmico. Cada dia um foco claro, uma
        investigação consciente e um passo prático na realidade.
      </p>

      <BarraDeProgresso feitos={feitos} />

      {aviso && <div className="aviso-trancado aparece">{aviso}</div>}

      {gruposPorFase(DIAS).map((grupo) => {
        const f = FASES[grupo.fase]
        return (
          <div className="grupo-fase" key={grupo.fase} style={{ '--cor-fase': f.cor }}>
            <div className="grupo-fase-titulo">
              <span className="bola" />
              {f.nome}
            </div>
            <div className="grade-dias">
              {grupo.dias.map((d) => {
                const est = estadoDoDia(d.n, reflexoes)
                return (
                  <div
                    key={d.n}
                    className={`dia-card ${est}`}
                    style={{ '--cor-fase': f.cor, '--cor-fase-bg': f.bg }}
                    onClick={() => tocarNoDia(d.n)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && tocarNoDia(d.n)}
                    title={est === 'trancado' ? `Disponível após a conclusão do Dia ${d.n - 1}` : undefined}
                  >
                    {est === 'feito' && <div className="selo">✓</div>}
                    {est === 'trancado' && <div className="selo cadeado">🔒</div>}
                    {est === 'aberto' && <div className="selo agora">🥚</div>}
                    <div className="num">Dia {d.n}</div>
                    <div className="emoji">{d.emoji}</div>
                    <h4>{d.titulo}</h4>
                    {est === 'feito' && <span className="estado-dia">Concluído e registrado</span>}
                    {est === 'aberto' && <span className="estado-dia agora">Disponível para você hoje</span>}
                    {est === 'trancado' && (
                      <span className="estado-dia">Disponível após a conclusão do Dia {d.n - 1}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* Encerramento: logo abaixo do Dia 12 — primeiro a história, depois o PDF */}
      <EncerramentoDaJornada aoRegistrarHistoria={abrirHistoriaNoDia12} />
    </div>
  )
}

/** Dia 12 concluído = reflexão registrada + ação das 24 horas escolhida (ou devolutiva de alerta). */
function dia12Concluido(reflexoes, devolutivas) {
  const r = devolutivas[12]
  return Boolean(reflexoes[12]?.trim()) && Boolean(r) && (Boolean(r.escolha) || Boolean(r.devolutiva?.alerta))
}

/** Gera "SUA REALIDADE INDOZE DIAS" em PDF (o backup da edição anterior fica em lib/livroPdfApple.js). */
function useDocumentoAutoral() {
  const { nome, genero, reflexoes, devolutivas, historia } = useNinho()
  const [gerando, setGerando] = useState(false)

  async function gerar() {
    setGerando(true)
    try {
      // o gerador só é baixado quando alguém realmente vai gerar o documento
      const { gerarLivroDaRealidade } = await import('../lib/livroDaRealidade')
      await gerarLivroDaRealidade({ nome, genero, reflexoes, devolutivas, historia })
    } catch (e) {
      console.error(e)
      alert('Não foi possível montar o seu documento agora. Tente de novo em um instante.')
    } finally {
      setGerando(false)
    }
  }

  return { gerar, gerando }
}

/** O botão do PDF (aparece só depois da história registrada). */
function BotaoDocumento() {
  const { gerar, gerando } = useDocumentoAutoral()
  return (
    <button className="btn btn-ouro" onClick={gerar} disabled={gerando}>
      {gerando ? 'Preparando o seu PDF…' : 'Gerar O Registro da Sua Transformação INDOZE dias'}
    </button>
  )
}

/** Bloco abaixo do Dia 12 na lista: registrar a história → gerar o PDF → (se quiser) nova série. */
function EncerramentoDaJornada({ aoRegistrarHistoria }) {
  const { reflexoes, devolutivas, historia } = useNinho()
  if (!dia12Concluido(reflexoes, devolutivas)) return null

  return (
    <>
      <div className={`encerramento${historia ? ' pronto' : ''}`}>
        {historia ? (
          <>
            <strong>🌿 Os seus 12 dias foram percebidos e registrados.</strong>
            <span>
              O seu percurso na plataforma está concluído. Agora, o seu documento autoral SUA REALIDADE
              INDOZE DIAS está pronto para ser baixado e levado para a sua vida.
            </span>
            <div className="dia-acoes"><BotaoDocumento /></div>
          </>
        ) : (
          <>
            <strong>🌿 Os seus 12 dias foram percebidos e registrados.</strong>
            <span>
              O seu percurso na plataforma está concluído. Registre a sua história para liberar o seu
              documento autoral SUA REALIDADE INDOZE DIAS.
            </span>
            <div className="dia-acoes">
              <button className="btn btn-ouro" onClick={aoRegistrarHistoria}>Registrar minha história →</button>
            </div>
          </>
        )}
      </div>
      <NovaSerie />
    </>
  )
}

/** Depois dos 12 dias: começar outra série, do Dia 1, guardando a atual no histórico. */
function NovaSerie() {
  const { serieAtual, iniciarNovaSerie, historia } = useNinho()
  const [abrindo, setAbrindo] = useState(false)
  const [erro, setErro] = useState('')

  // sem a migração 008 no banco, não há como separar as séries
  if (!serieAtual) return null

  async function iniciar() {
    const ok = window.confirm(
      `Iniciar a Série ${serieAtual + 1}?\n\n` +
      'Você volta ao Dia 1 com uma jornada nova. A série atual fica guardada, completa, em ' +
      '"Registros → Histórico de séries": reflexões, devolutivas, conversas' +
      (historia ? ', a sua história' : '') + ' e o PDF.' +
      (historia ? '' : '\n\nAtenção: a história desta série ainda não foi registrada e não poderá ser registrada depois.')
    )
    if (!ok) return
    setErro(''); setAbrindo(true)
    try {
      await iniciarNovaSerie()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      setErro('Não consegui iniciar a nova série: ' + e.message)
    } finally {
      setAbrindo(false)
    }
  }

  return (
    <div className="encerramento nova-serie">
      <strong>Quer percorrer os 12 dias de novo?</strong>
      <span>
        Inicie uma nova série quando sentir que é o momento. Tudo o que você registrou na
        Série {serieAtual} continua guardado no seu histórico.
      </span>
      {erro && <div className="erro-msg" role="alert">{erro}</div>}
      <div className="dia-acoes">
        <button className="btn btn-linha" onClick={iniciar} disabled={abrindo}>
          {abrindo ? 'Iniciando…' : `Iniciar a Série ${serieAtual + 1} →`}
        </button>
      </div>
    </div>
  )
}

/** Os 12 dias já vêm em blocos contíguos por fase — aqui só agrupamos pra exibir. */
function gruposPorFase(dias) {
  const grupos = []
  for (const d of dias) {
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo.fase === d.fase) ultimo.dias.push(d)
    else grupos.push({ fase: d.fase, dias: [d] })
  }
  return grupos
}

/* ------------------------- a barra de progresso ------------------------- */

function BarraDeProgresso({ feitos }) {
  return (
    <div className={`barra-livro${feitos >= 12 ? ' pronta' : ''}`}>
      <div>
        <strong>Seu Progresso na Metodologia</strong>
        <span>
          <em>{feitos} de 12 dias concluídos</em>{' '}
          {feitos >= 12
            ? 'Registre a sua história e gere SUA REALIDADE INDOZE DIAS logo abaixo do Dia 12.'
            : 'Ao completar os doze dias, suas reflexões serão organizadas em um documento autoral exclusivo com a sua história.'}
        </span>
      </div>
      <div className="progresso-livro">
        <span style={{ width: `${(feitos / 12) * 100}%` }} />
      </div>
    </div>
  )
}

/* ------------------------- o dia por dentro ------------------------- */
/*
 * Fluxo de cada dia:
 *   1. Card de introdução (título, ícone, foco do dia)
 *   2. Pergunta de ativação + [ Registrar Reflexão ]
 *   3. Devolutiva do Espelho da Mente (tema, movimento, indez agora, fortalecimento)
 *      + menu [ 1 ] [ 2 ] [ 3 ] para a ação das próximas 24 horas
 *   4. ✓ Concluído e registrado no seu histórico + [ Avançar para o Próximo Dia ]
 * A reflexão fica na tabela reflexoes; a devolutiva e a escolha, em devolutivas.
 */

function DetalheDoDia({ n, focarHistoria = false, aoVoltar, aoAvancar, aoConversar }) {
  const {
    nome, genero, reflexoes, devolutivas, historia,
    guardarReflexao, guardarDevolutiva, escolherAcao24h,
  } = useNinho()
  const d = DIAS.find((x) => x.n === n)
  const f = FASES[d.fase]

  const registrada = Boolean(reflexoes[n]?.trim())
  const salva = devolutivas[n] ?? null
  // devolutiva já gerada, mas que ainda não conseguiu ser guardada no banco
  const [pendente, setPendente] = useState(null)
  const devolutiva = salva?.devolutiva ?? pendente
  const escolha = salva?.escolha ?? null

  const [texto, setTexto] = useState('')
  const [etapa, setEtapa] = useState('') // '' | 'gerando' | 'guardando' | 'escolhendo'
  const [erro, setErro] = useState('')

  const concluido = registrada && Boolean(salva) && (Boolean(escolha) || Boolean(devolutiva?.alerta))

  // Dia 12: assim que um passo termina, a tela leva ao próximo
  // (escolha das 24 horas → formulário da história → botão do PDF).
  const refHistoria = useRef(null)
  const refDocumento = useRef(null)
  const concluidoAntes = useRef(concluido)
  const historiaAntes = useRef(Boolean(historia))

  useEffect(() => {
    if (n !== 12) return
    const rolar = (ref) => setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
    if (concluido && !concluidoAntes.current && !historia) rolar(refHistoria)
    if (historia && !historiaAntes.current) rolar(refDocumento)
    concluidoAntes.current = concluido
    historiaAntes.current = Boolean(historia)
  }, [n, concluido, historia])

  // Veio do botão "Registrar minha história" da lista: vai direto ao formulário.
  useEffect(() => {
    if (focarHistoria && n === 12) {
      setTimeout(() => refHistoria.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
    }
  }, [focarHistoria, n])

  /** Gera a devolutiva (se preciso) e guarda no banco. */
  async function devolverEGuardar(reflexao) {
    let dev = pendente
    if (!dev) {
      setEtapa('gerando')
      dev = await gerarDevolutivaDoDia({ nome, genero, dia: n, reflexao, reflexoes })
    }
    if (!registrada) {
      setEtapa('guardando')
      await guardarReflexao(n, reflexao)
    }
    setPendente(dev)
    setEtapa('guardando')
    await guardarDevolutiva(n, dev)
    setPendente(null)
  }

  async function registrar() {
    if (!texto.trim()) { setErro('Escreva sua reflexão antes de registrar.'); return }
    const ok = window.confirm(
      `Registrar sua reflexão do Dia ${n}?\n\n` +
      'Depois de registrada, ela fica no seu histórico: você poderá reler sempre que quiser, ' +
      'mas não poderá mais alterar o texto.'
    )
    if (!ok) return
    setErro('')
    try {
      await devolverEGuardar(texto)
    } catch (e) {
      setErro(e.message)
    } finally {
      setEtapa('')
    }
  }

  /** Para dias registrados sem devolutiva (antes desta tela existir, ou se algo falhou). */
  async function receberDevolutiva() {
    setErro('')
    try {
      await devolverEGuardar(reflexoes[n])
    } catch (e) {
      setErro(e.message)
    } finally {
      setEtapa('')
    }
  }

  async function escolher(numero) {
    if (!salva || escolha) return
    setErro(''); setEtapa('escolhendo')
    try {
      await escolherAcao24h(n, numero)
    } catch (e) {
      setErro('Não consegui registrar sua escolha: ' + e.message)
    } finally {
      setEtapa('')
    }
  }

  const ocupado = Boolean(etapa)

  return (
    <div className="painel ativa container" style={{ '--cor-fase': f.cor, '--cor-fase-bg': f.bg }}>
      <button className="link-texto" onClick={aoVoltar} style={{ marginBottom: 20 }}>
        ← Voltar para os 12 dias
      </button>

      <div className="dia-detalhe">
        {/* 1. Card de introdução */}
        <div className="emoji-grande">{d.emoji}</div>
        <span className="fase-badge">{f.nome} · Dia {d.n}</span>
        <h2>{d.titulo}</h2>

        <div className="bloco">
          <div className="rotulo">O foco de hoje</div>
          <p>{d.tema}</p>
        </div>

        {/* 2. Pergunta de ativação */}
        <div className="bloco">
          <div className="rotulo">Pergunta de ativação</div>
          <p className="pergunta-ativacao">{textoComGenero(d.pergunta, genero)}</p>
        </div>

        {registrada ? (
          <div className="bloco">
            <div className="rotulo">Sua reflexão</div>
            <div className="reflexao-guardada">{reflexoes[n]}</div>
          </div>
        ) : (
          <div className="bloco">
            <textarea
              className="reflexao"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva aqui a sua reflexão. Uma linha já basta."
              maxLength={5000}
              disabled={ocupado}
              aria-label="Sua reflexão"
            />
          </div>
        )}

        {etapa === 'gerando' && (
          <div className="espelho-aguarde" role="status">O Espelho da Mente está lendo a sua reflexão…</div>
        )}
        {erro && <div className="erro-msg" role="alert">{erro}</div>}

        {/* 3. Retorno do Espelho da Mente */}
        {devolutiva && <Devolutiva dev={devolutiva} />}

        {devolutiva && !devolutiva.alerta && (
          <div className="bloco">
            <div className="rotulo">Sua ação para as próximas 24 horas</div>
            <p className="opcoes-instrucao">
              {escolha ? 'Esta é a ação que você escolheu:' : 'Escolha uma das alternativas para concluir o dia:'}
            </p>
            <div className="opcoes-24h">
              {devolutiva.opcoes_24h.map((o, i) => {
                const numero = i + 1
                const marcada = escolha === numero
                return (
                  <button
                    key={numero}
                    type="button"
                    className={`opcao-24h${marcada ? ' escolhida' : ''}${escolha && !marcada ? ' apagada' : ''}`}
                    onClick={() => escolher(numero)}
                    disabled={ocupado || Boolean(escolha) || !salva}
                    aria-pressed={marcada}
                  >
                    <span className="opcao-num">[ {numero} ]</span>
                    <span>
                      <strong>{o.tipo}</strong>
                      {o.texto}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 4. Fechamento */}
        {concluido && (
          <div className="status-concluido">
            {n === 12
              ? '🌿 Os seus 12 dias foram percebidos e registrados. O seu percurso na plataforma está concluído.'
              : '✓ Concluído e registrado no seu histórico'}
          </div>
        )}

        {/* Encerramento do Dia 12: a história que vai para a página "Histórias" */}
        {concluido && n === 12 && (
          <div ref={refHistoria} className="ancora-rolagem">
            <RegistroDaHistoria />
          </div>
        )}

        {/* Depois da história: SUA REALIDADE INDOZE DIAS em PDF */}
        {concluido && n === 12 && historia && (
          <div ref={refDocumento} className="bloco documento-autoral ancora-rolagem">
            <div className="rotulo">SUA REALIDADE INDOZE DIAS</div>
            <p className="registro-historia-nota">
              Seus 12 dias, as devolutivas do Espelho da Mente e a sua história, reunidos em um único documento.
            </p>
            <BotaoDocumento />
          </div>
        )}

        <div className="dia-acoes">
          {!registrada && (
            <button className="btn btn-ouro" onClick={registrar} disabled={ocupado}>
              {etapa === 'gerando' ? 'Aguarde…' : etapa === 'guardando' ? 'Registrando…' : 'Registrar Reflexão'}
            </button>
          )}
          {registrada && !salva && (
            <button className="btn btn-ouro" onClick={receberDevolutiva} disabled={ocupado}>
              {etapa ? 'Aguarde…' : pendente ? 'Tentar registrar a devolutiva de novo' : 'Receber a devolutiva do Espelho da Mente'}
            </button>
          )}
          {concluido && n < 12 && (
            <button className="btn btn-ouro" onClick={() => aoAvancar(n + 1)}>
              Avançar para o Próximo Dia →
            </button>
          )}
          <button className="btn btn-linha" onClick={() => aoConversar(n)}>
            Conversar com o Espelho da Mente sobre este dia
          </button>
        </div>
      </div>
    </div>
  )
}

/** Os 4 blocos da devolutiva (ou o alerta de cuidado, quando houver risco). */
function Devolutiva({ dev }) {
  if (dev.alerta) {
    return (
      <div className="bloco espelho">
        <div className="rotulo">Espelho da Mente</div>
        <p className="espelho-alerta">{dev.alerta}</p>
      </div>
    )
  }
  return (
    <div className="bloco espelho">
      <div className="rotulo">Espelho da Mente</div>
      <div className="espelho-item">
        <h4>Tema</h4>
        <p>{dev.tema}</p>
      </div>
      <div className="espelho-item">
        <h4>Movimento</h4>
        <p>{dev.movimento}</p>
      </div>
      <div className="espelho-item indez-agora">
        <h4>Indez agora</h4>
        <p>{dev.indez_agora}</p>
      </div>
      <div className="espelho-item">
        <h4>Fortalecimento</h4>
        <p>{dev.fortalecimento}</p>
      </div>
    </div>
  )
}

/* ------------------- encerramento do Dia 12: a sua história ------------------- */

function RegistroDaHistoria() {
  const { nome, genero, historia, setHistoria, serieAtual } = useNinho()
  const [respostas, setRespostas] = useState({ antes: '', virada: '', acao: '', frase: '' })
  const [etapa, setEtapa] = useState('') // '' | 'gerando' | 'publicando' | 'removendo'
  const [erro, setErro] = useState('')

  async function gerarEPublicar(e) {
    e.preventDefault()
    const faltando = PERGUNTAS_HISTORIA.find((p) => !respostas[p.id].trim())
    if (faltando) { setErro('Responda as quatro perguntas, em poucas linhas, para gerar a sua história.'); return }
    setErro('')
    try {
      setEtapa('gerando')
      const gerada = await gerarHistoria({ nome, genero, respostas })
      setEtapa('publicando')
      await publicarHistoria({ autor: nomeDeExibicao(nome), historia: gerada, respostas })
      setHistoria((await buscarMinhaHistoria(serieAtual)) ?? { ...gerada, autor: nomeDeExibicao(nome) })
    } catch (e2) {
      setErro(e2.message)
    } finally {
      setEtapa('')
    }
  }

  async function removerERefazer() {
    if (!window.confirm('Remover a sua história da página "Histórias" para registrar uma nova?')) return
    setErro(''); setEtapa('removendo')
    try {
      await removerMinhaHistoria(serieAtual)
      setHistoria(null)
    } catch (e) {
      setErro('Não consegui remover a sua história: ' + e.message)
    } finally {
      setEtapa('')
    }
  }

  if (historia) {
    return (
      <div className="bloco registro-historia">
        <div className="rotulo">Sua história no INDOZE</div>
        <p className="registro-historia-nota">
          Sua história foi gerada e publicada na página “Histórias”.
        </p>
        <CartaoHistoria historia={historia} />
        {erro && <div className="erro-msg" role="alert">{erro}</div>}
        <div className="dia-acoes">
          <button className="btn btn-linha" onClick={removerERefazer} disabled={Boolean(etapa)}>
            {etapa === 'removendo' ? 'Removendo…' : 'Remover e registrar de novo'}
          </button>
        </div>
      </div>
    )
  }

  const ocupado = Boolean(etapa)
  return (
    <form className="bloco registro-historia" onSubmit={gerarEPublicar}>
      <h3>🌟 Seu Percurso Concluído: Registre a Sua História</h3>
      <p className="registro-historia-nota">
        Você concluiu os 12 dias de investigação e ação prática. Para consolidar o seu documento final
        e inspirar quem está iniciando o processo, responda em poucas linhas:
      </p>

      {PERGUNTAS_HISTORIA.map((p, i) => (
        <div className="campo" key={p.id}>
          <label htmlFor={`historia-${p.id}`}>{i + 1}. {p.texto}</label>
          <textarea
            id={`historia-${p.id}`}
            className="reflexao"
            value={respostas[p.id]}
            onChange={(e) => setRespostas((r) => ({ ...r, [p.id]: e.target.value }))}
            maxLength={1500}
            disabled={ocupado}
          />
        </div>
      ))}

      <p className="registro-historia-aviso">
        A história será escrita em primeira pessoa a partir das suas respostas e publicada na página
        “Histórias”, visível para as demais pessoas da plataforma, assinada como “{nomeDeExibicao(nome)}”.
      </p>

      {etapa === 'gerando' && (
        <div className="espelho-aguarde" role="status">Escrevendo a sua história…</div>
      )}
      {erro && <div className="erro-msg" role="alert">{erro}</div>}

      <div className="dia-acoes">
        <button className="btn btn-ouro" type="submit" disabled={ocupado}>
          {etapa === 'gerando' ? 'Gerando…' : etapa === 'publicando' ? 'Publicando…' : 'Salvar e Gerar Minha História no INDOZE'}
        </button>
      </div>
    </form>
  )
}
