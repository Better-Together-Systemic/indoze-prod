// BACKUP — edição anterior do PDF ("Documento Autoral"). NÃO é usada em produção.
// O PDF em produção é gerado por ./livroDaRealidade.js ("O Livro da Sua Realidade").
import { jsPDF } from 'jspdf'
import { DIAS, FASES, textoComGenero } from '../data/conteudo'

/**
 * Documento Autoral dos 12 dias — edição moderna, inspirada no jeito Apple de
 * apresentar produto: muito branco, tipografia grande e hierárquica, cor só
 * onde ela significa algo.
 *
 * Conteúdo:
 *   capa → (por fase) página de capítulo → (por dia) pergunta de ativação,
 *   reflexão, devolutiva do Espelho da Mente e ação escolhida para as 24 horas
 *   → a história do encerramento (Escrivão) → frase de destaque → fechamento.
 * Quando um dia não cabe numa página, ele continua na seguinte.
 *
 * Tipografia: serifada clássica (Cormorant Garamond, em /public/fontes) nas citações e
 * reflexões; sem serifa (Helvetica) nos metadados. Sem ilustrações: só texto.
 */

const corHex = (h) => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const BRANCO = corHex('#ffffff')
const NEBLINA = corHex('#f5f5f7')
const TINTA = corHex('#1d1d1f')
const CINZA = corHex('#6e6e73')
const CINZACLARO = corHex('#86868b')
const LINHA = corHex('#d2d2d7')
const VERDE = corHex('#248a3d')

// Paleta de acento por fase — próxima das cores de sistema da Apple, mas
// ainda ligada às cores originais do FASES em src/data/conteudo.js.
const ACENTO = {
  mente: corHex('#ff3b30'),
  sistema: corHex('#30d158'),
  corpo: corHex('#0071e3'),
  manifesto: corHex('#c8952a'),
}

const INSTAGRAM_URL = 'https://instagram.com/elianesimoescruz'
const WHATSAPP_URL = 'https://wa.me/13214294517'

/** Espaça as letras manualmente — jsPDF não suporta letter-spacing nativo. */
const espacado = (s) => s.toUpperCase().split('').join('  ')

// As fontes padrão do jsPDF só desenham os caracteres do Windows-1252.
// Textos da IA podem trazer emojis ou símbolos fora disso: troca ou remove.
const CP1252_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'
function limparTexto(textoBruto) {
  return (textoBruto ?? '')
    .replace(/[→⇒➜➔]/g, '->')
    .replace(/[✓✔]/g, '')
    .replace(/[\u2028\u2029]/g, '\n')
    .split('')
    .filter((c) => c === '\n' || (c >= ' ' && c <= '~') || (c >= ' ' && c <= 'ÿ') || CP1252_EXTRA.includes(c))
    .join('')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}

async function carregarImagem(caminho) {
  try {
    const r = await fetch(caminho)
    if (!r.ok) return null
    const blob = await r.blob()
    const bitmap = await createImageBitmap(blob)
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    canvas.getContext('2d').drawImage(bitmap, 0, 0)
    return canvas.toDataURL('image/png')
  } catch {
    return null
  }
}

/** Fontes serifadas do documento (licença SIL OFL — veja /public/fontes/OFL-Cormorant.txt). */
const FONTES_SERIFADAS = [
  { arquivo: 'CormorantGaramond-Regular.ttf', estilo: 'normal' },
  { arquivo: 'CormorantGaramond-Italic.ttf', estilo: 'italic' },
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
    return { familia: 'Cormorant', italico: 'italic', destaque: 'destaque' }
  } catch (e) {
    console.warn('Documento Autoral: usando Times no lugar da Cormorant.', e)
    return { familia: 'times', italico: 'italic', destaque: 'bolditalic' }
  }
}

/**
 * @param nome        nome da pessoa (capa)
 * @param genero      'm' | 'f' | 'n' (concordância da pergunta de ativação)
 * @param reflexoes   { 1: 'texto', ... }
 * @param devolutivas { 1: { devolutiva: {...}, escolha: 1|2|3|null }, ... }
 * @param historia    a história do encerramento do Dia 12 (ou null)
 */
export async function gerarLivroPDFApple({ nome, genero = 'f', reflexoes, devolutivas = {}, historia = null }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const PW = doc.internal.pageSize.getWidth()
  const PH = doc.internal.pageSize.getHeight()
  const CX = PW / 2
  const MARGEM = 64
  const LARG = PW - MARGEM * 2
  const TOPO = 96
  const LIMITE = PH - 72 // abaixo disso, o texto continua na próxima página

  const hoje = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

  const [logoMarinho, SERIFA] = await Promise.all([
    carregarImagem('/logo-bt-marinho.webp'),
    registrarSerifada(doc),
  ])

  const fundo = (cor = NEBLINA) => { doc.setFillColor(...cor); doc.rect(0, 0, PW, PH, 'F') }

  const linkCentro = (texto, x, y, url) => {
    const w = doc.getTextWidth(texto)
    doc.textWithLink(texto, x - w / 2, y, { url })
  }

  /** Rodapé minimalista: marca discreta à esquerda, número de página à direita. */
  const rodape = () => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...CINZACLARO)
    doc.text('INDOZE · Documento Autoral', MARGEM, PH - 34)
    doc.text(String(doc.internal.getNumberOfPages()), PW - MARGEM, PH - 34, { align: 'right' })
  }

  const kicker = (texto, cor, x, y, alinhamento = 'left') => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...cor)
    doc.text(espacado(texto), x, y, { align: alinhamento })
  }

  const rotulo = (texto, cor = CINZACLARO, x = MARGEM, y) => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...cor)
    doc.text(espacado(texto), x, y)
  }

  /* ====================== fluxo de texto com quebra ====================== */
  // Cada página de conteúdo usa um "cursor" (yy). Quando o próximo bloco não cabe,
  // fecha a página com o rodapé e abre a continuação com o título da seção.
  let yy = TOPO
  let tituloContinuacao = null
  let corContinuacao = CINZA
  let larguraAte = { y: 0, largura: LARG } // largura reduzida enquanto há ilustração ao lado

  const largura = () => (yy < larguraAte.y ? larguraAte.largura : LARG)

  const novaPaginaDeConteudo = () => {
    rodape()
    doc.addPage(); fundo(BRANCO)
    yy = TOPO
    larguraAte = { y: 0, largura: LARG }
    if (tituloContinuacao) {
      kicker(tituloContinuacao, corContinuacao, MARGEM, yy)
      yy += 34
    }
  }

  const garantir = (altura) => { if (yy + altura > LIMITE) novaPaginaDeConteudo() }

  /** Escreve um texto (com parágrafos), quebrando linhas e páginas quando preciso. */
  const paragrafo = (texto, { fonte = 'helvetica', tamanho = 13, estilo = 'normal', cor = TINTA, entrelinha, x = MARGEM, recuo = 0, direita = 0, depois = 0 } = {}) => {
    const alturaLinha = entrelinha ?? Math.round(tamanho * 1.42)
    const blocos = limparTexto(texto).split(/\n\s*\n/).filter(Boolean)
    blocos.forEach((bloco, i) => {
      doc.setFont(fonte, estilo); doc.setFontSize(tamanho)
      const linhas = doc.splitTextToSize(bloco.replace(/\n/g, ' '), largura() - recuo - direita)
      linhas.forEach((linha) => {
        if (yy + alturaLinha > LIMITE) novaPaginaDeConteudo()
        doc.setFont(fonte, estilo); doc.setFontSize(tamanho); doc.setTextColor(...cor)
        doc.text(linha, x + recuo, yy)
        yy += alturaLinha
      })
      if (i < blocos.length - 1) yy += Math.round(alturaLinha * 0.5)
    })
    yy += depois
  }

  /** Altura que um texto vai ocupar (para decidir se um quadro cabe na página). */
  const medir = (texto, { fonte = 'helvetica', tamanho = 13, estilo = 'normal', entrelinha, larguraUtil }) => {
    const alturaLinha = entrelinha ?? Math.round(tamanho * 1.42)
    doc.setFont(fonte, estilo); doc.setFontSize(tamanho)
    const blocos = limparTexto(texto).split(/\n\s*\n/).filter(Boolean)
    return blocos.reduce((soma, b, i) =>
      soma + doc.splitTextToSize(b.replace(/\n/g, ' '), larguraUtil).length * alturaLinha
      + (i < blocos.length - 1 ? Math.round(alturaLinha * 0.5) : 0), 0)
  }

  /** O texto da pessoa como citação nobre: serifada, itálico, aspas elegantes e recuo. */
  const citacao = (texto, { tamanho = 17, entrelinha = 23, depois = 16 } = {}) => {
    paragrafo(`“${limparTexto(texto)}”`, {
      fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho, entrelinha, cor: TINTA, recuo: 22, depois,
    })
  }

  /* ============================== CAPA ============================== */
  fundo(BRANCO)
  if (logoMarinho) { try { doc.addImage(logoMarinho, 'PNG', CX - 46, 90, 92, 34) } catch { /* segue sem logo */ } }

  kicker('Documento Autoral', CINZA, CX, 168, 'center')

  doc.setFont('helvetica', 'bold'); doc.setFontSize(42); doc.setTextColor(...TINTA)
  let yCapa = 240
  ;['Doze dias.', 'A sua história.'].forEach((linha) => {
    doc.text(linha, CX, yCapa, { align: 'center' })
    yCapa += 50
  })

  doc.setFont('helvetica', 'normal'); doc.setFontSize(14); doc.setTextColor(...CINZA)
  doc.text(nome ? limparTexto(`Autoria de ${nome}`) : 'Registro pessoal', CX, yCapa + 18, { align: 'center' })
  doc.setFontSize(11.5); doc.setTextColor(...CINZACLARO)
  doc.text(`Concluído em ${hoje}`, CX, yCapa + 40, { align: 'center' })

  const yBarra = PH - 150
  doc.setDrawColor(...LINHA); doc.setLineWidth(1)
  doc.line(MARGEM, yBarra, PW - MARGEM, yBarra)
  const larguraFase = LARG / 4
  Object.values(FASES).forEach((f, i) => {
    const cor = corHex(f.cor)
    const x0 = MARGEM + i * larguraFase
    doc.setFillColor(...cor); doc.rect(x0, yBarra - 3, larguraFase - 6, 3, 'F')
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...cor)
    doc.text(espacado(f.nome), x0, yBarra + 20)
  })

  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(...CINZACLARO)
  doc.text('Better Together Systemic · Eliane Simões Cruz · Indez Terapia', CX, PH - 60, { align: 'center' })
  rodape()

  /* ======================= UM DIA POR PÁGINA ======================= */
  let faseAnterior = null
  DIAS.forEach((d) => {
    const cor = ACENTO[d.fase]
    const f = FASES[d.fase]
    const texto = limparTexto(reflexoes?.[d.n])
    const registro = devolutivas?.[d.n] ?? null
    const dev = registro?.devolutiva ?? null
    const escolha = registro?.escolha ?? null
    const rotuloDia = `Dia ${String(d.n).padStart(2, '0')}`

    /* Divisor de capítulo: uma página cheia de cor sempre que a fase muda. */
    if (d.fase !== faseAnterior) {
      faseAnterior = d.fase
      doc.addPage(); fundo(cor)
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...BRANCO)
      doc.text(espacado(`Parte ${Object.keys(FASES).indexOf(d.fase) + 1} de 4`), CX, PH / 2 - 34, { align: 'center' })
      doc.setFontSize(38)
      doc.text(f.nome, CX, PH / 2 + 8, { align: 'center' })
      doc.setFont('helvetica', 'normal'); doc.setFontSize(12.5)
      const linhasSub = doc.splitTextToSize(subtituloFase(d.fase), 360)
      doc.text(linhasSub, CX, PH / 2 + 34, { align: 'center' })
    }

    doc.addPage(); fundo(BRANCO)
    yy = TOPO
    tituloContinuacao = `${rotuloDia} · continuação`
    corContinuacao = cor
    larguraAte = { y: 0, largura: LARG }

    kicker(`${rotuloDia} · ${f.nome}`, cor, MARGEM, yy)
    yy += 30

    doc.setFont('helvetica', 'bold'); doc.setFontSize(30); doc.setTextColor(...TINTA)
    const linhasTitulo = doc.splitTextToSize(d.titulo, largura())
    doc.text(linhasTitulo, MARGEM, yy)
    yy += linhasTitulo.length * 34 + 6

    doc.setDrawColor(...cor); doc.setLineWidth(2.5)
    doc.line(MARGEM, yy, MARGEM + 46, yy)
    yy += 30

    // O foco do dia
    paragrafo(d.tema, { tamanho: 10.5, estilo: 'italic', cor: CINZA, entrelinha: 14, depois: 22 })

    // 1. Pergunta de ativação
    garantir(60)
    rotulo('Pergunta de ativação', cor, MARGEM, yy)
    yy += 18
    paragrafo(textoComGenero(d.pergunta, genero), { tamanho: 13.5, estilo: 'bold', cor: TINTA, entrelinha: 19, depois: 22 })

    // 2. O que a pessoa escreveu
    garantir(56)
    rotulo('O que você escreveu', CINZACLARO, MARGEM, yy)
    yy += 20
    if (texto) {
      citacao(texto)
    } else {
      paragrafo('Nenhuma reflexão registrada neste dia.', { tamanho: 12.5, estilo: 'italic', cor: CINZACLARO, depois: 16 })
    }

    // 3. Devolutiva do Espelho da Mente (num quadro claro)
    if (dev) quadroDoEspelho(dev, cor)

    // 4. Ação escolhida para as 24 horas
    if (dev && !dev.alerta && dev.opcoes_24h?.length) acaoDas24h(dev.opcoes_24h, escolha, cor, d)

    rodape()
  })

  /* ===================== A SUA HISTÓRIA (Dia 12) ===================== */
  if (historia) {
    const ouro = ACENTO.manifesto

    doc.addPage(); fundo(BRANCO)
    yy = TOPO
    tituloContinuacao = 'A sua história · continuação'
    corContinuacao = ouro
    larguraAte = { y: 0, largura: LARG }

    kicker('A sua história', ouro, MARGEM, yy)
    yy += 32
    paragrafo(historia.titulo, { tamanho: 26, estilo: 'bold', cor: TINTA, entrelinha: 31, depois: 4 })
    paragrafo(`${historia.autor} · Concluiu o Ciclo INDOZE`, { tamanho: 11.5, cor: CINZA, depois: 10 })
    doc.setDrawColor(...ouro); doc.setLineWidth(2.5)
    doc.line(MARGEM, yy, MARGEM + 46, yy)
    yy += 30

    ;[
      ['Antes', historia.antes],
      ['O Movimento', historia.movimento],
      ['O Indez no Mundo Real', historia.indez_no_mundo],
    ].forEach(([titulo, corpo]) => {
      garantir(60)
      rotulo(titulo, ouro, MARGEM, yy)
      yy += 20
      paragrafo(corpo, { fonte: SERIFA.familia, estilo: 'normal', tamanho: 16, cor: TINTA, entrelinha: 22, depois: 20 })
    })
    rodape()

    /* A frase de destaque, sozinha numa página — a citação em tipografia grande. */
    doc.addPage(); fundo(NEBLINA)
    doc.setFont(SERIFA.familia, SERIFA.destaque); doc.setFontSize(32); doc.setTextColor(...TINTA)
    const linhasFrase = doc.splitTextToSize(`“${limparTexto(historia.frase_destaque)}”`, LARG - 40)
    const alturaFrase = linhasFrase.length * 40
    let yFrase = PH / 2 - alturaFrase / 2
    kicker('Frase de destaque', ouro, CX, yFrase - 44, 'center')
    doc.setFont(SERIFA.familia, SERIFA.destaque); doc.setFontSize(32); doc.setTextColor(...TINTA)
    linhasFrase.forEach((l) => { doc.text(l, CX, yFrase, { align: 'center' }); yFrase += 40 })
    doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.setTextColor(...CINZA)
    doc.text(limparTexto(historia.autor), CX, yFrase + 18, { align: 'center' })
    rodape()
  }

  /* ============================ FECHAMENTO ============================ */
  doc.addPage(); fundo(TINTA)
  doc.setFont('helvetica', 'bold'); doc.setFontSize(30); doc.setTextColor(...BRANCO)
  doc.text('Isto não termina aqui.', CX, PH / 2 - 60, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(200, 200, 205)
  doc.text('Você pode reler este registro sempre que precisar.', CX, PH / 2 - 30, { align: 'center' })

  doc.setDrawColor(90, 90, 95); doc.setLineWidth(1)
  doc.line(CX - 90, PH / 2, CX + 90, PH / 2)

  doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...BRANCO)
  doc.text('Eliane Simões Cruz', CX, PH / 2 + 40, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.setTextColor(180, 180, 186)
  doc.text('Indez Terapia · Better Together Systemic', CX, PH / 2 + 58, { align: 'center' })

  doc.setFontSize(10.5); doc.setTextColor(120, 200, 255)
  linkCentro('Instagram: @elianesimoescruz', CX, PH / 2 + 90, INSTAGRAM_URL)
  doc.setTextColor(...corHex('#c8952a'))
  linkCentro('WhatsApp — Fale com a Eli', CX, PH / 2 + 110, WHATSAPP_URL)

  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(120, 120, 126)
  doc.text('INDOZE', CX, PH - 40, { align: 'center' })

  doc.save('INDOZE_documento_autoral.pdf')

  /* ------------------------------------------------------------------ */

  /** Quadro claro "Espelho da Mente" com os 4 blocos (ou o alerta de cuidado). */
  function quadroDoEspelho(dev, cor) {
    const PAD = 16
    const larguraUtil = LARG - PAD * 2
    const itens = dev.alerta
      ? [['Cuidado', dev.alerta]]
      : [['Tema', dev.tema], ['Movimento', dev.movimento], ['Indez agora', dev.indez_agora], ['Fortalecimento', dev.fortalecimento]]
          .filter(([, t]) => limparTexto(t))

    const estiloTexto = { tamanho: 11.5, entrelinha: 16 }
    const alturaItens = itens.reduce((s, [, t]) => s + 14 + medir(t, { ...estiloTexto, larguraUtil }) + 8, 0)
    const alturaQuadro = PAD + 20 + alturaItens + PAD - 20

    // Se o quadro inteiro cabe numa página, mantém junto (abre página nova se preciso).
    const cabeInteiro = alturaQuadro <= LIMITE - TOPO - 34
    if (cabeInteiro && yy + alturaQuadro > LIMITE) novaPaginaDeConteudo()
    else garantir(80)

    if (cabeInteiro) {
      if (yy < larguraAte.y) yy = larguraAte.y // não invade a ilustração ao lado
      larguraAte = { y: 0, largura: LARG }
      doc.setFillColor(...NEBLINA)
      doc.roundedRect(MARGEM, yy, LARG, alturaQuadro, 12, 12, 'F')
      doc.setFillColor(...cor)
      doc.rect(MARGEM, yy + 12, 3, alturaQuadro - 24, 'F')
    }

    yy += PAD + 6
    rotulo('Espelho da Mente', CINZA, MARGEM + PAD, yy)
    yy += 20
    itens.forEach(([titulo, corpo]) => {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...cor)
      if (yy + 14 > LIMITE) novaPaginaDeConteudo()
      doc.text(titulo, MARGEM + PAD, yy)
      yy += 14
      paragrafo(corpo, { ...estiloTexto, cor: TINTA, x: MARGEM, recuo: PAD, direita: PAD, depois: 8 })
    })
    yy += cabeInteiro ? PAD + 4 : 8
  }

  /**
   * Ação das 24 horas: as três alternativas, com a escolhida em destaque.
   * Sem escolha, não há aviso: entra a afirmação institucional de assentimento do dia.
   */
  function acaoDas24h(opcoes, escolha, cor, dia) {
    if (!escolha) {
      const afirmacao = textoComGenero(dia.assentimento, genero)
      const altura = 20 + medir(afirmacao, { fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho: 16, entrelinha: 21, larguraUtil: LARG - 22 }) + 8
      if (yy + altura > LIMITE) novaPaginaDeConteudo()
      rotulo('Assentimento do dia', cor, MARGEM, yy)
      yy += 20
      paragrafo(afirmacao, { fonte: SERIFA.familia, estilo: SERIFA.italico, tamanho: 16, entrelinha: 21, cor: TINTA, recuo: 22, depois: 8 })
      return
    }

    // A seção fica inteira na mesma página (as três alternativas juntas).
    const alturaSecao = 20
      + opcoes.reduce((soma, o) => soma + 14 + medir(o.texto, { tamanho: 11.5, entrelinha: 16, larguraUtil: LARG - 38 }) + 6, 0)
      - 6 // o respiro depois da última alternativa não precisa caber na página
    const cabeInteira = alturaSecao <= LIMITE - TOPO - 34
    if (cabeInteira && yy + alturaSecao > LIMITE) novaPaginaDeConteudo()
    else if (!cabeInteira) garantir(56)
    rotulo('Sua ação para as próximas 24 horas', cor, MARGEM, yy)
    yy += 20

    opcoes.forEach((o, i) => {
      const numero = i + 1
      const marcada = escolha === numero
      const corTexto = marcada ? TINTA : CINZACLARO

      if (!cabeInteira) garantir(40)
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11)
      doc.setTextColor(...(marcada ? VERDE : CINZACLARO))
      doc.text(`[ ${numero} ]`, MARGEM, yy)
      doc.setTextColor(...corTexto)
      doc.text(limparTexto(o.tipo) + (marcada ? '  ·  escolhida' : ''), MARGEM + 38, yy)
      yy += 14
      paragrafo(o.texto, { tamanho: 11.5, cor: corTexto, entrelinha: 16, x: MARGEM, recuo: 38, depois: 6 })
    })
  }
}

function subtituloFase(fase) {
  const textos = {
    mente: 'Separar os fatos das histórias que a mente insiste em sustentar.',
    sistema: 'Reconhecer a bagagem familiar e o lugar de cada um no sistema.',
    corpo: 'Perceber o que o corpo registra e recuperar a clareza para decidir.',
    manifesto: 'Transformar clareza em pequenas ações no mundo real.',
  }
  return textos[fase] ?? ''
}
