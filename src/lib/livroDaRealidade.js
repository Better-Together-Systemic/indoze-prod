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

  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(...OURO)
  doc.text('INDOZE', CX, 120, { align: 'center' })

  doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(33); doc.setTextColor(...PETROLEO)
  const linhasTituloCapa = ['SUA REALIDADE', 'INDOZE DIAS'] // quebra equilibrada do nome
  let yCapa = 300 - ((linhasTituloCapa.length - 1) * 40) / 2
  linhasTituloCapa.forEach((l) => { doc.text(l, CX, yCapa, { align: 'center' }); yCapa += 40 })

  doc.setDrawColor(...OURO); doc.setLineWidth(0.8)
  doc.line(CX - 36, yCapa - 8, CX + 36, yCapa - 8)

  doc.setFont(SERIFA.familia, SERIFA.italico); doc.setFontSize(15); doc.setTextColor(...CARVAO)
  doc.text('12 Dias de Alinhamento, Presença e Ação Prática', CX, yCapa + 22, { align: 'center' })

  doc.setFont(SERIFA.familia, SERIFA.normal); doc.setFontSize(17); doc.setTextColor(...PETROLEO)
  doc.text(limparTexto(nome) || 'Registro pessoal', CX, PH / 2 + 110, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(...SUAVE)
  doc.text(`Concluído e gerado em ${geradoEm}`, CX, PH / 2 + 134, { align: 'center' })

  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...OURO)
  doc.text('Better Together Systemic', CX, PH - 96, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...SUAVE)
  doc.text('Eliane Simões Cruz · Indez Terapia', CX, PH - 80, { align: 'center' })

  /* ======================== MIOLO: FLUXO CONTÍNUO ======================== */
  // A única quebra de página forçada do documento é esta, logo depois da capa.
  let yy = TOPO

  const fundoMiolo = () => { doc.setFillColor(...MIOLO_FUNDO); doc.rect(0, 0, PW, PH, 'F') }
  const rodape = () => {
    doc.setFont(SERIFA.familia, SERIFA.italico); doc.setFontSize(10); doc.setTextColor(...SUAVE)
    doc.text('SUA REALIDADE INDOZE DIAS', MARGEM, PH - 34)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9)
    doc.text(String(doc.internal.getNumberOfPages() - 1), PW - MARGEM, PH - 34, { align: 'right' })
  }
  const novaPagina = () => {
    if (doc.internal.getNumberOfPages() > 1) rodape()
    doc.addPage(); fundoMiolo()
    yy = TOPO
  }
  const garantir = (altura) => { if (yy + altura > LIMITE) novaPagina() }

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
  const alturaDe = (linhas, entrelinha) => linhas.reduce((s, l) => s + (l === '' ? entrelinha * 0.5 : entrelinha), 0)

  /** Escreve linhas no fluxo, passando para a página seguinte quando preciso. */
  const escrever = (linhas, { fonte, estilo, tamanho, entrelinha, cor = CARVAO, x = MARGEM, alinhamento = 'left', depois = 0 }) => {
    linhas.forEach((l) => {
      if (l === '') { yy += entrelinha * 0.5; return }
      if (yy + entrelinha > LIMITE) novaPagina()
      doc.setFont(fonte, estilo); doc.setFontSize(tamanho); doc.setTextColor(...cor)
      doc.text(l, alinhamento === 'center' ? CX : x, yy + tamanho * 0.8, { align: alinhamento })
      yy += entrelinha
    })
    yy += depois
  }

  const paragrafo = (texto, opcoes) => {
    const largura = opcoes.largura ?? LARG
    escrever(linhasDe(texto, { ...opcoes, largura }), opcoes)
  }

  /** Rótulo pequeno em dourado (sem espaçamento manual entre letras). */
  const rotulo = (texto, { depois = 6, cor = OURO } = {}) => {
    garantir(14 + 20)
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...cor)
    doc.text(texto, MARGEM, yy + 8)
    yy += 14 + depois
  }

  /**
   * Card com fundo: as linhas são desenhadas por trechos; se o card não couber,
   * ele continua na página seguinte com o mesmo fundo.
   */
  const cartao = (linhas, { fundo, fonte, estilo, tamanho, entrelinha, cor = CARVAO, padX = 18, padY = 14, recuo = 0, rotuloInterno = null, aspas = false, depois = 0 }) => {
    let i = 0
    let primeiro = true
    while (i < linhas.length) {
      const extraTopo = primeiro && rotuloInterno ? 18 : 0
      const disponivel = LIMITE - yy - padY * 2 - extraTopo
      let n = 0, h = 0
      while (i + n < linhas.length) {
        const hl = linhas[i + n] === '' ? entrelinha * 0.5 : entrelinha
        if (h + hl > disponivel) break
        h += hl; n += 1
      }
      if (n === 0) { novaPagina(); continue }

      const alturaTrecho = padY * 2 + extraTopo + h
      doc.setFillColor(...fundo)
      doc.roundedRect(MARGEM, yy, LARG, alturaTrecho, 6, 6, 'F')

      let y = yy + padY
      if (primeiro && rotuloInterno) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...OURO)
        doc.text(rotuloInterno, MARGEM + padX, y + 8)
        y += extraTopo
      }
      if (primeiro && aspas) {
        doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(34); doc.setTextColor(...OURO)
        doc.text('“', MARGEM + padX - 2, y + 22)
      }
      for (let k = 0; k < n; k++) {
        const l = linhas[i + k]
        if (l === '') { y += entrelinha * 0.5; continue }
        doc.setFont(fonte, estilo); doc.setFontSize(tamanho); doc.setTextColor(...cor)
        doc.text(l, MARGEM + padX + recuo, y + tamanho * 0.8)
        // aspas de fechamento douradas, logo depois da última palavra
        if (aspas && i + k === linhas.length - 1) {
          const w = doc.getTextWidth(l)
          doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(tamanho + 4); doc.setTextColor(...OURO)
          doc.text('”', MARGEM + padX + recuo + w + 2, y + tamanho * 0.8)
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
  const alturaCartao = (linhas, { entrelinha, padY = 14, rotuloInterno = null }) =>
    padY * 2 + (rotuloInterno ? 18 : 0) + alturaDe(linhas, entrelinha)

  /** Divisor entre os dias: fio dourado centralizado, 0.8pt, 40% da largura útil. */
  const divisor = () => {
    if (yy + 18 + 18 > LIMITE) { novaPagina(); return }
    yy += 18
    doc.setDrawColor(...OURO); doc.setLineWidth(0.8)
    doc.line(CX - LARG * 0.2, yy, CX + LARG * 0.2, yy)
    yy += 18
  }

  // estilos do miolo
  const CITACAO = { fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho: 14, entrelinha: 20 }
  const ESPELHO = { fonte: 'helvetica', estilo: 'normal', tamanho: 11.5, entrelinha: 17 }
  const INDEZ = { fonte: 'helvetica', estilo: 'normal', tamanho: 11.25, entrelinha: 16.5 }
  const LARG_CITACAO = LARG - 36 - 28 // padX dos dois lados + recuo para as aspas

  novaPagina()

  DIAS.forEach((d) => {
    const f = FASES[d.fase]
    const texto = limparTexto(reflexoes?.[d.n])
    const registro = devolutivas?.[d.n] ?? null
    const dev = registro?.devolutiva ?? null
    const escolha = registro?.escolha ?? null

    // --- Bloco inicial do dia (KeepTogether): fase, título, subtítulo, pergunta e citação ---
    const cabecalho = `${f.nome.toUpperCase()} · DIA ${String(d.n).padStart(2, '0')}`
    const linhasTitulo = linhasDe(d.titulo, { fonte: SERIFA.familia, estilo: SERIFA.negrito, tamanho: 21, largura: LARG })
    const linhasSub = linhasDe(d.tema, { fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho: 12.5, largura: LARG })
    const linhasPergunta = linhasDe(textoComGenero(d.pergunta, genero), { fonte: 'helvetica', estilo: 'bold', tamanho: 11.5, largura: LARG })
    const linhasCitacao = texto
      ? linhasDe(texto, { ...CITACAO, largura: LARG_CITACAO })
      : linhasDe('Nenhuma reflexão registrada neste dia.', { ...CITACAO, largura: LARG_CITACAO })

    const alturaInicio = 14 + 6 + alturaDe(linhasTitulo, 26) + 6 + alturaDe(linhasSub, 17) + 14
      + 20 + alturaDe(linhasPergunta, 16) + 12
    const alturaCit = alturaCartao(linhasCitacao, { entrelinha: CITACAO.entrelinha })
    const capacidade = LIMITE - TOPO
    if (alturaInicio + alturaCit <= capacidade) {
      if (yy + alturaInicio + alturaCit > LIMITE) novaPagina()
    } else if (yy + alturaInicio + Math.min(alturaCit, 28 + CITACAO.entrelinha * 3) > LIMITE) {
      // citação muito longa: pelo menos o início do dia e as 3 primeiras linhas juntos
      novaPagina()
    }

    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...OURO)
    doc.text(cabecalho, MARGEM, yy + 8)
    yy += 14 + 6
    escrever(linhasTitulo, { fonte: SERIFA.familia, estilo: SERIFA.negrito, tamanho: 21, entrelinha: 26, cor: PETROLEO, depois: 6 })
    escrever(linhasSub, { fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho: 12.5, entrelinha: 17, cor: SUAVE, depois: 14 })
    rotulo('Pergunta de ativação')
    escrever(linhasPergunta, { fonte: 'helvetica', estilo: 'bold', tamanho: 11.5, entrelinha: 16, cor: PETROLEO, depois: 12 })
    cartao(linhasCitacao, {
      fundo: LINHO_CRU, ...CITACAO, cor: texto ? CARVAO : SUAVE,
      padX: 18, padY: 14, recuo: 28, aspas: Boolean(texto), depois: 16,
    })

    // --- Espelho da Mente ---
    if (dev) {
      rotulo('Espelho da Mente', { depois: 4 })
      if (dev.alerta) {
        paragrafo(dev.alerta, { ...ESPELHO, depois: 10 })
      } else {
        const item = (titulo, corpo) => {
          if (!limparTexto(corpo)) return
          garantir(16 + ESPELHO.entrelinha)
          doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...PETROLEO)
          doc.text(titulo, MARGEM, yy + 8)
          yy += 15
          paragrafo(corpo, { ...ESPELHO, depois: 9 })
        }
        item('Tema', dev.tema)
        item('Movimento', dev.movimento)
        if (limparTexto(dev.indez_agora)) {
          const linhasIndez = linhasDe(dev.indez_agora, { ...INDEZ, largura: LARG - 36 })
          const h = alturaCartao(linhasIndez, { entrelinha: INDEZ.entrelinha, rotuloInterno: 'Indez agora' })
          if (h <= LIMITE - TOPO && yy + h > LIMITE) novaPagina()
          cartao(linhasIndez, { fundo: BEGE, ...INDEZ, rotuloInterno: 'Indez agora', depois: 10 })
        }
        item('Fortalecimento', dev.fortalecimento)
      }
    }

    // --- Ação das próximas 24 horas (ou o assentimento do dia) ---
    if (dev && !dev.alerta) {
      const opcao = escolha ? dev.opcoes_24h?.[escolha - 1] : null
      if (opcao) {
        rotulo('Sua ação para as próximas 24 horas', { depois: 4 })
        garantir(ESPELHO.entrelinha)
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...PETROLEO)
        doc.text(limparTexto(opcao.tipo), MARGEM, yy + 8)
        yy += 15
        paragrafo(opcao.texto, { ...ESPELHO })
      } else {
        rotulo('Assentimento do dia', { depois: 4 })
        paragrafo(textoComGenero(d.assentimento, genero), { fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho: 14, entrelinha: 19, cor: PETROLEO })
      }
    }

    divisor()
  })

  /* ================= ENCERRAMENTO: A SUA HISTÓRIA ================= */
  if (historia) {
    const linhasTitulo = linhasDe(historia.titulo, { fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho: 16, largura: LARG })
    garantir(30 + alturaDe(linhasTitulo, 21) + 20 + 60)

    doc.setFont(SERIFA.familia, SERIFA.negrito); doc.setFontSize(22); doc.setTextColor(...PETROLEO)
    doc.text('A Sua História', MARGEM, yy + 18)
    yy += 30
    escrever(linhasTitulo, { fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho: 16, entrelinha: 21, cor: PETROLEO, depois: 4 })
    paragrafo(`${historia.autor} · Concluiu o Ciclo INDOZE`, { fonte: 'helvetica', estilo: 'normal', tamanho: 10, entrelinha: 14, cor: SUAVE, depois: 16 })

    ;[
      ['Antes', historia.antes],
      ['O Movimento', historia.movimento],
      ['O Indez no Mundo Real', historia.indez_no_mundo],
    ].forEach(([titulo, corpo]) => {
      rotulo(titulo, { depois: 4 })
      paragrafo(corpo, { fonte: SERIFA.familia, estilo: SERIFA.normal, tamanho: 13.5, entrelinha: 19, cor: CARVAO, depois: 14 })
    })

    // Frase de destaque emoldurada (moldura dupla, como a capa) — fica inteira numa página
    const linhasFrase = linhasDe(`“${limparTexto(historia.frase_destaque)}”`, { fonte: SERIFA.familia, estilo: SERIFA.destaque, tamanho: 18, largura: LARG - 80 })
    const alturaMoldura = 28 + 16 + alturaDe(linhasFrase, 24) + 28
    garantir(alturaMoldura + 12)
    yy += 6
    doc.setDrawColor(...OURO); doc.setLineWidth(1.2)
    doc.rect(MARGEM + 10, yy, LARG - 20, alturaMoldura)
    doc.setDrawColor(...OURO_CLARO); doc.setLineWidth(0.5)
    doc.rect(MARGEM + 16, yy + 6, LARG - 32, alturaMoldura - 12)
    let yFrase = yy + 28
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...OURO)
    doc.text('Frase de Destaque', CX, yFrase + 4, { align: 'center' })
    yFrase += 16
    doc.setFont(SERIFA.familia, SERIFA.destaque); doc.setFontSize(18); doc.setTextColor(...PETROLEO)
    linhasFrase.forEach((l) => { doc.text(l, CX, yFrase + 14, { align: 'center' }); yFrase += 24 })
    yy += alturaMoldura + 24
  }

  /* --- Colofão: assinatura discreta no fim do fluxo --- */
  garantir(60)
  doc.setFont(SERIFA.familia, SERIFA.normal); doc.setFontSize(12.5); doc.setTextColor(...PETROLEO)
  doc.text('Eliane Simões Cruz · Indez Terapia · Better Together Systemic', CX, yy + 10, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...OURO)
  const linkCentro = (t, y, url) => { const w = doc.getTextWidth(t); doc.textWithLink(t, CX - w / 2, y, { url }) }
  linkCentro('Instagram: @elianesimoescruz', yy + 28, INSTAGRAM_URL)
  linkCentro('WhatsApp — Fale com a Eli', yy + 42, WHATSAPP_URL)

  rodape()
  doc.save('SUA_REALIDADE_INDOZE_DIAS.pdf')
}
