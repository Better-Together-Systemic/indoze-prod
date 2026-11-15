import { useNinho } from '../lib/NinhoContext'
import { textoAcolhida } from '../lib/linguagem'

export default function Sala() {
  const { genero } = useNinho()
  const acolhida = textoAcolhida(genero)
  

  return (
    <div className="painel ativa container">
      <h2 className="titulo-painel">A Sala</h2>
      <p className="intro">
        Aqui é onde tudo começa. Este espaço foi criado para você organizar seus pensamentos e encontrar
        direção prática: antes de iniciar seus doze dias, você conhece a estrutura e os pilares que vão
        acompanhar a sua experiência.
      </p>
      <div className="grade-cards">
        <div className="card">
          <div className="icone">🪺</div>
          <h3>O Ninho, o Indez e o Espelho</h3>
          <p><strong>O Ninho:</strong> Esta plataforma. Um ambiente seguro e reservado para a sua história ganhar forma e clareza.</p>
          <p><strong>O Indez:</strong> A pequena ação concreta que você faz para materializar, para você conseguir o que tanto deseja. Inspirado na sabedoria da roça, é um gesto simples no mundo real que sinaliza para a vida que um novo ciclo começou.</p>
          <p><strong>O Espelho da Mente:</strong> Você pode aprender a questionar olhando para o seu dia a dia, organizando os pensamentos e desatando nós internos.</p>
        </div>
        <div className="card">
          <div className="icone">🔍</div>
          <h3>As 4 Perguntas</h3>
          <p>Baseado no método de Byron Katie, o Espelho da Mente conduz a sua reflexão através de quatro perguntas investigativas fundamentais. Elas desconstroem as histórias dolorosas que a mente insiste em contar e devolvem a sua paz diante da realidade.</p>
        </div>
        <div className="card">
          <div className="icone">🌿</div>
          <h3>O Toque de Tistu</h3>
          <p>Inspirado na obra de Maurice Druon, você vai descobrir que os conflitos e a aridez da rotina não se resolvem no confronto, e sim na presença consciente. Onde o adulto coloca a sua atenção com verdade, a vida floresce.</p>
        </div>
        <div className="card">
          <div className="icone">📖</div>
          <h3>O Seu Registro Final</h3>
          <p>No décimo segundo dia, tudo o que você escreveu e organizou se transforma em um documento autoral. As suas palavras deixam de se perder no vento e viram um registro concreto da sua própria história.</p>
        </div>
        <div className="card">
          <div className="icone">👥</div>
          <h3>Encontros ao Vivo</h3>
          <p>Três encontros práticos em grupo para aprofundar o seu processo:</p>
          <p><strong>Limpando a Lente:</strong> Integrando a fase da mente (após o Dia 4).</p>
          <p><strong>A Força da Raiz:</strong> Reconhecendo a bagagem e o sistema familiar (após o Dia 8).</p>
          <p><strong>O INDOZE que Nasceu:</strong> A celebração da experiência e a colheita dos resultados (no Dia 12).</p>
        </div>
        <div className="card">
          <div className="icone">🕊️</div>
          <h3>{acolhida.titulo}</h3>
          <p>{acolhida.texto}</p>
        </div>
      </div>
    </div>
  )
}
