import { jsPDF } from 'jspdf'
import { DIAS, FASES, textoComGenero } from '../data/conteudo'

/**
 * SUA REALIDADE INDOZE DIAS — o PDF final da jornada (versão em produção).
 *
 * Padrão visual: livro claro e encadernado, só tipografia (zero imagens),
 * letras ampliadas e fluxo contínuo: a única quebra de página forçada é logo
 * depois da capa. Do Dia 01 até o encerramento, um dia começa logo abaixo do
 * outro, separados por um fio dourado; o início de cada dia (fase, título,
 * subtítulo, pergunta e a citação da pessoa) nunca fica separado no rodapé.
 *
 * A especificação original citava ReportLab/Python; aqui o PDF é gerado no
 * navegador com jsPDF, com as mesmas regras.
 *
 * Backup da edição anterior (não usada em produção): ./livroPdfApple.js
 */

const corHex = (h) => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// Paleta (fundo claro de leitura)
const CAPA_FUNDO = corHex('#F9F7F2')     // marfim / linho claro nobre
const OURO = corHex('#A8843E')           // dourado acetinado
const OURO_CLARO = corHex('#C8B07B')
const MIOLO_FUNDO = corHex('#FAF8F5')    // papel livro claro
const PETROLEO = corHex('#1A2536')       // títulos
const CARVAO = corHex('#242933')         // corpo do texto
const SUAVE = corHex('#6B6F78')          // metadados
const LINHO_CRU = corHex('#F2EFE9')      // card da citação
const BEGE = corHex('#EFEAE1')           // card do Indez agora
const BEGE_BORDA = corHex('#E2D9C8')
const BLOCO_FUNDO = corHex('#FFFFFF')    // blocos estruturados do Espelho
const BLOCO_BORDA = corHex('#E7E1D6')    // borda suave dos blocos
const CARVAO_SUAVE = corHex('#3A4050')   // introdução do dia (regular, alto contraste)

const INSTAGRAM_URL = 'https://instagram.com/elianesimoescruz'
const WHATSAPP_URL = 'https://wa.me/13214294517'

// Cormorant Garamond (SIL OFL — /public/fontes/OFL-Cormorant.txt)
const FONTES_SERIFADAS = [
  { arquivo: 'CormorantGaramond-Regular.ttf', estilo: 'normal' },
  { arquivo: 'CormorantGaramond-Italic.ttf', estilo: 'italic' },
  { arquivo: 'CormorantGaramond-Bold.ttf', estilo: 'bold' },
  { arquivo: 'CormorantGaramond-MediumItalic.ttf', estilo: 'destaque' },
]

function emBase64(buffer) {
  const bytes = new Uint8Array(buffer)
  let binario = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binario += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
  }
  return btoa(binario)
}

/** Registra a Cormorant Garamond no PDF. Se não carregar, usa a Times (serifada padrão). */
async function registrarSerifada(doc) {
  try {
    const arquivos = await Promise.all(FONTES_SERIFADAS.map(async (f) => {
      const r = await fetch(`/fontes/${f.arquivo}`)
      if (!r.ok) throw new Error(`fonte ${f.arquivo} indisponível`)
      return { ...f, base64: emBase64(await r.arrayBuffer()) }
    }))
    arquivos.forEach((f) => {
      doc.addFileToVFS(f.arquivo, f.base64)
      doc.addFont(f.arquivo, 'Cormorant', f.estilo)
    })
    return { familia: 'Cormorant', normal: 'normal', italico: 'italic', negrito: 'bold', destaque: 'destaque' }
  } catch (e) {
    console.warn('SUA REALIDADE INDOZE DIAS: usando Times no lugar da Cormorant.', e)
    return { familia: 'times', normal: 'normal', italico: 'italic', negrito: 'bold', destaque: 'bolditalic' }
  }
}

// Textos da IA podem trazer emojis ou símbolos que as fontes não desenham: troca ou remove.
const CP1252_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'
function limparTexto(textoBruto) {
  return (textoBruto ?? '')
    .replace(/[→⇒➜➔]/g, '->')
    .split('')
    .filter((c) => c === '\n' || (c >= ' ' && c <= '~') || (c >= ' ' && c <= 'ÿ') || CP1252_EXTRA.includes(c))
    .join('')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}

/**
 * @param nome        nome da pessoa (capa)
 * @param genero      'm' | 'f' | 'n' (concordância da pergunta e do assentimento)
 * @param reflexoes   { 1: 'texto', ... }
 * @param devolutivas { 1: { devolutiva: {...}, escolha: 1|2|3|null }, ... }
 * @param historia    a história do encerramento do Dia 12 (ou null)
 */
export async function gerarLivroDaRealidade({ nome, genero = 'f', reflexoes, devolutivas = {}, historia = null }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const PW = doc.internal.pageSize.getWidth()
  const PH = doc.internal.pageSize.getHeight()
  const CX = PW / 2
  const MARGEM = 64
  const LARG = PW - MARGEM * 2
  const TOPO = 72
  const LIMITE = PH - 66 // abaixo disso, o texto continua na próxima página

  // Data dinâmica: o momento exato em que a pessoa clicou para gerar.
  const geradoEm = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

  const SERIFA = await registrarSerifada(doc)

  /* ============================== CAPA ============================== */
  doc.setFillColor(...CAPA_FUNDO); doc.rect(0, 0, PW, PH, 'F')
  // moldura geométrica dupla, como o relevo de um livro físico
  doc.setDrawColor(...OURO); doc.setLineWidth(1.6)
  doc.rect(28, 28, PW - 56, PH - 56)
  doc.setDrawColor(...OURO_CLARO); doc.setLineWidth(0.6)
  doc.rect(37, 37, PW - 74, PH - 74)

  // Título principal: INDOZE · SUA REALIDADE INDOZE DIAS
  let yCapa = 244
  doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(20); doc.setTextColor(...OURO)
  doc.text('INDOZE', CX, yCapa, { align: 'center' })
  doc.setDrawColor(...OURO); doc.setLineWidth(0.6)
  doc.line(CX - 70, yCapa - 6, CX - 46, yCapa - 6)
  doc.line(CX + 46, yCapa - 6, CX + 70, yCapa - 6)
  yCapa += 52
  doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(34); doc.setTextColor(...PETROLEO)
  ;['SUA REALIDADE', 'INDOZE DIAS'].forEach((l) => { doc.text(l, CX, yCapa, { align: 'center' }); yCapa += 42 })

  doc.setDrawColor(...OURO); doc.setLineWidth(0.8)
  doc.line(CX - 36, yCapa - 12, CX + 36, yCapa - 12)

  doc.setFont(SERIFA.familia, SERIFA.normal); doc.setFontSize(16); doc.setTextColor(...CARVAO)
  doc.text('12 Dias de Alinhamento, Presença e Ação Prática', CX, yCapa + 18, { align: 'center' })

  // Nome da pessoa e a data em que o PDF foi gerado
  doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(18); doc.setTextColor(...PETROLEO)
  // Só o primeiro nome, como a pessoa é chamada na plataforma
  const primeiroNome = limparTexto(nome).trim().split(/\s+/)[0]
  doc.text(primeiroNome || 'Registro pessoal', CX, PH / 2 + 118, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.setTextColor(...SUAVE)
  doc.text(`Concluído e gerado em ${geradoEm}`, CX, PH / 2 + 140, { align: 'center' })

  // Rodapé da capa: só a identificação institucional (sem nome civil)
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...OURO)
  doc.text('IndezTerapia', CX, PH - 98, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(...PETROLEO)
  doc.text('Better Together Systemic', CX, PH - 82, { align: 'center' })

  /* ======================== MIOLO: FLUXO CONTÍNUO ======================== */
  // A única quebra de página forçada do documento é esta, logo depois da capa.
  let yy = TOPO

  const fundoMiolo = () => { doc.setFillColor(...MIOLO_FUNDO); doc.rect(0, 0, PW, PH, 'F') }
  const rodape = () => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...SUAVE)
    doc.text('SUA REALIDADE INDOZE DIAS', MARGEM, PH - 34)
    doc.text(String(doc.internal.getNumberOfPages() - 1), PW - MARGEM, PH - 34, { align: 'right' })
  }
  const novaPagina = () => {
    if (doc.internal.getNumberOfPages() > 1) rodape()
    doc.addPage(); fundoMiolo()
    yy = TOPO
  }
  const garantir = (altura) => { if (yy + altura > LIMITE) novaPagina() }

  // Linhas soltas: no mínimo 3 linhas de um parágrafo no pé da página e 3 no topo da seguinte.
  const ORFAS = 3
  const VIUVAS = 3
  const RESPIRO_PARAGRAFO = 10 // espaço entre parágrafos (8 a 12pt)

  /** Quebra um texto (com parágrafos) em linhas; '' marca o respiro entre parágrafos. */
  const linhasDe = (texto, { fonte, estilo, tamanho, largura }) => {
    doc.setFont(fonte, estilo); doc.setFontSize(tamanho)
    const linhas = []
    limparTexto(texto).split(/\n\s*\n/).filter(Boolean).forEach((p, i) => {
      if (i > 0) linhas.push('')
      linhas.push(...doc.splitTextToSize(p.replace(/\n/g, ' '), largura))
    })
    return linhas
  }
  const alturaLinha = (l, entrelinha) => (l === '' ? RESPIRO_PARAGRAFO : entrelinha)
  const alturaDe = (linhas, entrelinha) => linhas.reduce((s, l) => s + alturaLinha(l, entrelinha), 0)

  /**
   * Quantas linhas cabem agora, respeitando órfãs e viúvas:
   * nunca menos de 3 no pé da página nem menos de 3 no topo da próxima.
   * Devolve 0 quando é melhor começar o trecho na página seguinte.
   */
  const linhasQueCabem = (linhas, inicio, disponivel, entrelinha) => {
    let n = 0, h = 0
    while (inicio + n < linhas.length) {
      const hl = alturaLinha(linhas[inicio + n], entrelinha)
      if (h + hl > disponivel) break
      h += hl; n += 1
    }
    const restante = linhas.length - inicio
    if (n >= restante) return restante
    const reais = (de, ate) => linhas.slice(de, ate).filter((l) => l !== '').length
    if (reais(inicio, inicio + n) < ORFAS) return 0
    // se sobrariam poucas linhas para a página seguinte, leva algumas junto
    while (n > 0 && reais(inicio + n, linhas.length) < VIUVAS) n -= 1
    if (reais(inicio, inicio + n) < ORFAS) return 0
    // não termina um trecho num respiro de parágrafo
    while (n > 0 && linhas[inicio + n - 1] === '') n -= 1
    return n
  }

  /** Escreve linhas no fluxo, passando para a página seguinte quando preciso. */
  const escrever = (linhas, { fonte, estilo, tamanho, entrelinha, cor = CARVAO, x = MARGEM, alinhamento = 'left', depois = 0 }) => {
    let i = 0
    while (i < linhas.length) {
      const n = linhasQueCabem(linhas, i, LIMITE - yy, entrelinha)
      if (n === 0) { novaPagina(); continue }
      for (let k = 0; k < n; k++) {
        const l = linhas[i + k]
        if (l === '') { yy += RESPIRO_PARAGRAFO; continue }
        doc.setFont(fonte, estilo); doc.setFontSize(tamanho); doc.setTextColor(...cor)
        doc.text(l, alinhamento === 'center' ? CX : x, yy + tamanho * 0.8, { align: alinhamento })
        yy += entrelinha
      }
      i += n
      if (i < linhas.length) novaPagina()
    }
    yy += depois
  }

  const paragrafo = (texto, opcoes) => {
    const largura = opcoes.largura ?? LARG
    escrever(linhasDe(texto, { ...opcoes, largura }), opcoes)
  }

  /** Rótulo em dourado (sem espaçamento manual entre letras). */
  const rotulo = (texto, { depois = 6, cor = OURO } = {}) => {
    garantir(16 + 40)
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...cor)
    doc.text(texto, MARGEM, yy + 9)
    yy += 16 + depois
  }

  /**
   * Bloco com fundo e borda suave (padding moderado). As linhas são desenhadas
   * por trechos; se o bloco não couber, continua na página seguinte, sempre
   * com pelo menos 3 linhas de cada lado da quebra. Blocos curtos ficam inteiros.
   */
  const ROTULO_INTERNO = 18
  const cartao = (linhas, {
    fundo, borda = null, fonte, estilo, tamanho, entrelinha, cor = CARVAO,
    padX = 14, padY = 11, recuo = 0, rotuloInterno = null, aspas = false, depois = 0,
    destaque = null, // { linhas, tamanho, entrelinha }: linha em negrito logo abaixo do rótulo
  }) => {
    const alturaDestaque = destaque ? alturaDe(destaque.linhas, destaque.entrelinha) + 2 : 0
    const total = alturaCartao(linhas, { entrelinha, padY, rotuloInterno }) + alturaDestaque
    const curto = linhas.filter((l) => l !== '').length < ORFAS + VIUVAS
    if ((curto || total <= LIMITE - TOPO) && yy + total > LIMITE && total <= LIMITE - TOPO) novaPagina()

    let i = 0
    let primeiro = true
    while (i < linhas.length) {
      const extraTopo = primeiro ? (rotuloInterno ? ROTULO_INTERNO : 0) + alturaDestaque : 0
      const n = linhasQueCabem(linhas, i, LIMITE - yy - padY * 2 - extraTopo, entrelinha)
      if (n === 0) { novaPagina(); continue }

      const h = alturaDe(linhas.slice(i, i + n), entrelinha)
      const alturaTrecho = padY * 2 + extraTopo + h
      doc.setFillColor(...fundo)
      if (borda) {
        doc.setDrawColor(...borda); doc.setLineWidth(0.7)
        doc.roundedRect(MARGEM, yy, LARG, alturaTrecho, 6, 6, 'FD')
      } else {
        doc.roundedRect(MARGEM, yy, LARG, alturaTrecho, 6, 6, 'F')
      }

      let y = yy + padY
      if (primeiro && rotuloInterno) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...OURO)
        doc.text(rotuloInterno, MARGEM + padX, y + 9)
        y += ROTULO_INTERNO
      }
      if (primeiro && destaque) {
        destaque.linhas.forEach((l) => {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(destaque.tamanho); doc.setTextColor(...PETROLEO)
          doc.text(l, MARGEM + padX, y + destaque.tamanho * 0.8)
          y += destaque.entrelinha
        })
        y += 2
      }
      if (primeiro && aspas) {
        doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(30); doc.setTextColor(...OURO)
        doc.text('“', MARGEM + padX - 2, y + 20)
      }
      for (let k = 0; k < n; k++) {
        const l = linhas[i + k]
        if (l === '') { y += RESPIRO_PARAGRAFO; continue }
        doc.setFont(fonte, estilo); doc.setFontSize(tamanho); doc.setTextColor(...cor)
        doc.text(l, MARGEM + padX + recuo, y + tamanho * 0.8)
        // aspas de fechamento douradas, logo depois da última palavra
        if (aspas && i + k === linhas.length - 1) {
          const w = doc.getTextWidth(l)
          doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(tamanho + 6); doc.setTextColor(...OURO)
          doc.text('”', MARGEM + padX + recuo + w + 2, y + tamanho * 0.8 + 2)
        }
        y += entrelinha
      }
      yy += alturaTrecho
      i += n
      primeiro = false
      if (i < linhas.length) novaPagina()
    }
    yy += depois
  }
  function alturaCartao(linhas, { entrelinha, padY = 11, rotuloInterno = null }) {
    return padY * 2 + (rotuloInterno ? ROTULO_INTERNO : 0) + alturaDe(linhas, entrelinha)
  }

  /** Divisor entre os dias: fio dourado centralizado, 0.8pt, 40% da largura útil. */
  const divisor = () => {
    if (yy + 18 + 18 > LIMITE) { novaPagina(); return }
    yy += 18
    doc.setDrawColor(...OURO); doc.setLineWidth(0.8)
    doc.line(CX - LARG * 0.2, yy, CX + LARG * 0.2, yy)
    yy += 18
  }

  // Estilos do miolo — texto corrido em sem serifa, 11.5–12pt, entrelinha ~1.47
  const CORPO = { fonte: 'helvetica', estilo: 'normal', tamanho: 11.5, entrelinha: 17 }
  const INTRO = { fonte: 'helvetica', estilo: 'normal', tamanho: 12, entrelinha: 17.5 }
  const PERGUNTA = { fonte: 'helvetica', estilo: 'bold', tamanho: 12.5, entrelinha: 18 }
  const DESTAQUE = { fonte: 'helvetica', estilo: 'bold', tamanho: 12, entrelinha: 17.5 }
  const LARG_CARTAO = LARG - 28 // padX dos dois lados
  const LARG_CITACAO = LARG_CARTAO - 26 // + recuo para as aspas

  // Blocos estruturados (Tema, Movimento, Fortalecimento, Ação/Assentimento)
  const BLOCO = { fundo: BLOCO_FUNDO, borda: BLOCO_BORDA }

  novaPagina()

  DIAS.forEach((d) => {
    const f = FASES[d.fase]
    const texto = limparTexto(reflexoes?.[d.n])
    const registro = devolutivas?.[d.n] ?? null
    const dev = registro?.devolutiva ?? null
    const escolha = registro?.escolha ?? null

    // --- Início do dia: fase, título, introdução, pergunta e o começo da resposta ficam juntos ---
    const cabecalho = `${f.nome.toUpperCase()} · DIA ${String(d.n).padStart(2, '0')}`
    const linhasTitulo = linhasDe(d.titulo, { fonte: SERIFA.familia, estilo: SERIFA.negrito, tamanho: 22, largura: LARG })
    const linhasIntro = linhasDe(d.tema, { ...INTRO, largura: LARG })
    const linhasPergunta = linhasDe(textoComGenero(d.pergunta, genero), { ...PERGUNTA, largura: LARG })
    const linhasResposta = texto
      ? linhasDe(texto, { ...CORPO, largura: LARG_CITACAO })
      : linhasDe('Nenhuma reflexão registrada neste dia.', { ...CORPO, largura: LARG_CITACAO })

    const alturaInicio = 16 + 6 + alturaDe(linhasTitulo, 27) + 6 + alturaDe(linhasIntro, INTRO.entrelinha) + 12
      + 22 + alturaDe(linhasPergunta, PERGUNTA.entrelinha) + 10
    const inicioResposta = 22 + CORPO.entrelinha * Math.min(linhasResposta.length, ORFAS)
    if (yy + alturaInicio + inicioResposta > LIMITE) novaPagina()

    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...OURO)
    doc.text(cabecalho, MARGEM, yy + 9)
    yy += 16 + 6
    escrever(linhasTitulo, { fonte: SERIFA.familia, estilo: SERIFA.negrito, tamanho: 22, entrelinha: 27, cor: PETROLEO, depois: 6 })
    escrever(linhasIntro, { ...INTRO, cor: CARVAO_SUAVE, depois: 12 })
    rotulo('Pergunta de ativação')
    escrever(linhasPergunta, { ...PERGUNTA, cor: PETROLEO, depois: 10 })
    cartao(linhasResposta, {
      fundo: LINHO_CRU, ...CORPO, cor: texto ? CARVAO : SUAVE,
      padX: 14, padY: 12, recuo: 26, aspas: Boolean(texto), depois: 14,
    })

    // --- Espelho da Mente ---
    if (dev) {
      rotulo('Espelho da Mente', { depois: 6 })
      if (dev.alerta) {
        cartao(linhasDe(dev.alerta, { ...CORPO, largura: LARG_CARTAO }), { ...BLOCO, ...CORPO, depois: 8 })
      } else {
        const bloco = (titulo, corpo, extra = {}) => {
          if (!limparTexto(corpo)) return
          cartao(linhasDe(corpo, { ...CORPO, largura: LARG_CARTAO }), { ...BLOCO, ...CORPO, rotuloInterno: titulo, depois: 8, ...extra })
        }
        bloco('Tema', dev.tema)
        bloco('Movimento', dev.movimento)
        bloco('Indez agora', dev.indez_agora, { fundo: BEGE, borda: BEGE_BORDA })
        bloco('Fortalecimento', dev.fortalecimento)
      }
    }

    // --- Ação das próximas 24 horas (ou o assentimento do dia) ---
    if (dev && !dev.alerta) {
      const opcao = escolha ? dev.opcoes_24h?.[escolha - 1] : null
      if (opcao) {
        cartao(linhasDe(opcao.texto, { ...CORPO, largura: LARG_CARTAO }), {
          ...BLOCO, ...CORPO, rotuloInterno: 'Sua ação para as próximas 24 horas', depois: 8,
          destaque: { linhas: linhasDe(limparTexto(opcao.tipo), { ...DESTAQUE, largura: LARG_CARTAO }), tamanho: DESTAQUE.tamanho, entrelinha: DESTAQUE.entrelinha },
        })
      } else {
        cartao(linhasDe(textoComGenero(d.assentimento, genero), { ...DESTAQUE, largura: LARG_CARTAO }),
          { ...BLOCO, ...DESTAQUE, cor: PETROLEO, rotuloInterno: 'Assentimento do dia', depois: 8 })
      }
    }

    divisor()
  })

  /* ================= ENCERRAMENTO: A SUA HISTÓRIA ================= */
  if (historia) {
    const linhasTitulo = linhasDe(historia.titulo, { fonte: SERIFA.familia, estilo: SERIFA.negrito, tamanho: 17, largura: LARG })
    garantir(32 + alturaDe(linhasTitulo, 22) + 22 + 16 + 40 + CORPO.entrelinha * ORFAS)

    doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(24); doc.setTextColor(...PETROLEO)
    doc.text('A Sua História', MARGEM, yy + 20)
    yy += 32
    escrever(linhasTitulo, { fonte: SERIFA.familia, estilo: SERIFA.negrito, tamanho: 17, entrelinha: 22, cor: CARVAO, depois: 4 })
    paragrafo(`${historia.autor} · Concluiu o Ciclo INDOZE`, { fonte: 'helvetica', estilo: 'normal', tamanho: 11, entrelinha: 15, cor: SUAVE, depois: 14 })

    ;[
      ['Antes', historia.antes],
      ['O Movimento', historia.movimento],
      ['O Indez no Mundo Real', historia.indez_no_mundo],
    ].forEach(([titulo, corpo]) => {
      rotulo(titulo, { depois: 4 })
      paragrafo(corpo, { ...CORPO, tamanho: 12, entrelinha: 17.5, cor: CARVAO, depois: 12 })
    })

    // Frase de destaque emoldurada (moldura dupla, como a capa) — fica inteira numa página
    const linhasFrase = linhasDe(`“${limparTexto(historia.frase_destaque)}”`, { fonte: SERIFA.familia, estilo: SERIFA.negrito, tamanho: 18, largura: LARG - 80 })
    const alturaMoldura = 26 + 18 + alturaDe(linhasFrase, 24) + 26
    garantir(alturaMoldura + 12)
    // Se a frase abriu sozinha a última página, ela fica centralizada (como uma contracapa),
    // no espaço entre o topo e a assinatura do rodapé.
    if (yy === TOPO) yy = Math.max(TOPO, (TOPO + (LIMITE - 62)) / 2 - alturaMoldura / 2 - 20)
    yy += 6
    doc.setFillColor(...CAPA_FUNDO)
    doc.setDrawColor(...OURO); doc.setLineWidth(1.2)
    doc.rect(MARGEM + 10, yy, LARG - 20, alturaMoldura, 'FD')
    doc.setDrawColor(...OURO_CLARO); doc.setLineWidth(0.5)
    doc.rect(MARGEM + 16, yy + 6, LARG - 32, alturaMoldura - 12)
    let yFrase = yy + 26
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...OURO)
    doc.text('Frase de Destaque', CX, yFrase + 4, { align: 'center' })
    yFrase += 18
    doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(18); doc.setTextColor(...PETROLEO)
    linhasFrase.forEach((l) => { doc.text(l, CX, yFrase + 14, { align: 'center' }); yFrase += 24 })
    yy += alturaMoldura + 18
  }

  /* --- Rodapé da última página: assinatura e canais de contato --- */
  const ALTURA_ASSINATURA = 62
  const yAssinatura = LIMITE - ALTURA_ASSINATURA
  if (yy + 14 > yAssinatura) novaPagina()
  doc.setDrawColor(...OURO); doc.setLineWidth(0.6)
  doc.line(CX - 40, yAssinatura, CX + 40, yAssinatura)
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...PETROLEO)
  doc.text('IndezTerapia · Better Together Systemic', CX, yAssinatura + 20, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(...OURO)
  const linkCentro = (t, y, url) => { const w = doc.getTextWidth(t); doc.textWithLink(t, CX - w / 2, y, { url }) }
  linkCentro('Instagram: @elianesimoescruz', yAssinatura + 38, INSTAGRAM_URL)
  linkCentro('WhatsApp — Fale com a Eli', yAssinatura + 54, WHATSAPP_URL)

  rodape()
  doc.save('SUA_REALIDADE_INDOZE_DIAS.pdf')
}
