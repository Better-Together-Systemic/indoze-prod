import { useState } from 'react'
import { DIAS, FASES, textoComGenero } from '../data/conteudo'
import { useNinho } from '../lib/NinhoContext'
import { estadoDoDia, contarDiasFeitos } from '../lib/linguagem'
import { gerarDevolutivaDoDia, gerarHistoria } from '../lib/indez'
import { buscarMinhaHistoria, publicarHistoria, removerMinhaHistoria } from '../lib/dados'
import { PERGUNTAS_HISTORIA, nomeDeExibicao } from '../data/escrivao'
import CartaoHistoria from './CartaoHistoria'

export default function DozeDias({ aoConversar }) {
  const { reflexoes } = useNinho()
  const [diaAberto, setDiaAberto] = useState(null)
  const [aviso, setAviso] = useState('')

  const feitos = contarDiasFeitos(reflexoes)

  function tocarNoDia(n) {
    const est = estadoDoDia(n, reflexoes)
    if (est === 'trancado') {
      setAviso(`🔒 O Dia ${n} é liberado após a conclusão do Dia ${n - 1}. Um dia de cada vez.`)
      setTimeout(() => setAviso(''), 4200)
      return
    }
    setDiaAberto(n)
  }

  if (diaAberto) {
    return (
      <DetalheDoDia
        key={diaAberto}
        n={diaAberto}
        aoVoltar={() => setDiaAberto(null)}
        aoAvancar={(proximo) => { setDiaAberto(proximo); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
        aoConversar={aoConversar}
      />
    )
  }

  return (
    <div className="painel ativa container">
      <h2 className="titulo-painel">Os 12 Dias</h2>
      <p className="intro">
        Os 12 dias para organizar seus pensamentos, compreender a mente e fazer diferente.
      </p>
      <p className="intro">
        Doze etapas estruturadas de alinhamento mental e sistêmico. Cada dia um foco claro, uma
        investigação consciente e um passo prático na realidade.
      </p>

      <BarraDoLivro feitos={feitos} aoAbrirDia12={() => setDiaAberto(12)} />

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

/* ------------------------- a barra do livro ------------------------- */

function BarraDoLivro({ feitos, aoAbrirDia12 }) {
  const { nome, genero, reflexoes, devolutivas, historia } = useNinho()

  // A ordem é: 12 dias concluídos (o Dia 12 com a ação das 24 horas escolhida)
  // → história registrada no Dia 12 → Documento Autoral em PDF.
  const registroDia12 = devolutivas[12]
  const dia12Concluido = Boolean(reflexoes[12]?.trim()) && Boolean(registroDia12) &&
    (Boolean(registroDia12.escolha) || Boolean(registroDia12.devolutiva?.alerta))
  const [gerando, setGerando] = useState('')

  async function gerar(estilo) {
    setGerando(estilo)
    try {
      if (estilo === 'apple') {
        // o gerador só é baixado quando alguém realmente vai gerar o livro
        const { gerarLivroPDFApple } = await import('../lib/livroPdfApple')
        await gerarLivroPDFApple({ nome, genero, reflexoes, devolutivas, historia })
      } else {
        const { gerarLivroPDF } = await import('../lib/livroPdf')
        await gerarLivroPDF({ nome, reflexoes })
      }
    } catch (e) {
      console.error(e)
      alert('Não foi possível montar o seu documento agora. Tente de novo em um instante.')
    } finally {
      setGerando('')
    }
  }

  if (feitos >= 12 && (!dia12Concluido || !historia)) {
    return (
      <div className="barra-livro pendente">
        <div>
          <strong>{dia12Concluido ? 'Falta registrar a sua história' : 'Falta concluir o Dia 12'}</strong>
          <span>
            {dia12Concluido
              ? 'Registre a sua história no Dia 12 para gerar o seu Documento Autoral.'
              : 'Escolha a sua ação para as próximas 24 horas no Dia 12. Depois, registre a sua história para gerar o seu Documento Autoral.'}
          </span>
        </div>
        <div className="botoes-livro">
          <button className="btn-livro" onClick={aoAbrirDia12}>Ir para o Dia 12 →</button>
        </div>
      </div>
    )
  }

  if (feitos >= 12) {
    return (
      <div className="barra-livro pronta">
        <div>
          <strong>✓ Metodologia concluída</strong>
          <span>Você concluiu os doze dias. Agora você pode gerar o seu documento autoral.</span>
        </div>
        <div className="botoes-livro">
          <button className="btn-livro" onClick={() => gerar('jornal')} disabled={!!gerando}>
            {gerando === 'jornal' ? 'Preparando seu documento…' : 'Gerar jornal em PDF ✨'}
          </button>
          <button className="btn-livro btn-livro-apple" onClick={() => gerar('apple')} disabled={!!gerando}>
            {gerando === 'apple' ? 'Preparando sua edição…' : 'Gerar edição moderna em PDF'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="barra-livro">
      <div>
        <strong>Seu Progresso na Metodologia</strong>
        <span>
          <em>{feitos} de 12 dias concluídos</em> Ao completar os doze dias, suas reflexões serão organizadas
          em um documento autoral exclusivo com a sua história.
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

function DetalheDoDia({ n, aoVoltar, aoAvancar, aoConversar }) {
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
        {concluido && <div className="status-concluido">✓ Concluído e registrado no seu histórico</div>}

        {/* Encerramento do Dia 12: a história que vai para a página "Histórias" */}
        {concluido && n === 12 && <RegistroDaHistoria />}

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
          {concluido && (
            n < 12 ? (
              <button className="btn btn-ouro" onClick={() => aoAvancar(n + 1)}>
                Avançar para o Próximo Dia →
              </button>
            ) : historia && (
              <button className="btn btn-ouro" onClick={aoVoltar}>
                Gerar meu Documento Autoral →
              </button>
            )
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
  const { nome, genero, historia, setHistoria } = useNinho()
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
      setHistoria((await buscarMinhaHistoria()) ?? { ...gerada, autor: nomeDeExibicao(nome) })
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
      await removerMinhaHistoria()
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
