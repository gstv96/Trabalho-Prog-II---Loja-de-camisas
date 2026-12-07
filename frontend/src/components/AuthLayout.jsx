import CamisaIcone from './CamisaIcone.jsx';
import { Selo } from './Logo.jsx';

// Moldura das telas de entrada (login e cadastro): painel da marca + formulário.
// Cada camisa da vitrine usa um modelo diferente, só pra mostrar o que a loja tem.
const VITRINE = [
  ['Azul', 'camiseta'],
  ['Branca', 'polo'],
  ['Vermelha', 'regata'],
  ['Verde', 'gola-v'],
  ['Preta', 'manga-longa'],
];

export default function AuthLayout({ children }) {
  return (
    <div className="auth-pagina">
      <aside className="auth-painel">
        <div className="auth-selo">
          <Selo tamanho={150} />
        </div>
        <div>
          <h2 className="auth-chamada">Camisa pra todo dia.</h2>
          <p className="auth-texto">
            Básica, estampada, de treino. Entra na sua conta (ou faz o cadastro) e monta o seu pedido.
          </p>
        </div>
        <div className="vitrine" aria-hidden="true">
          {VITRINE.map(([cor, icone]) => (
            <CamisaIcone key={cor} cor={cor} icone={icone} tamanho={104} />
          ))}
        </div>
      </aside>
      <main className="auth-formulario">{children}</main>
    </div>
  );
}
