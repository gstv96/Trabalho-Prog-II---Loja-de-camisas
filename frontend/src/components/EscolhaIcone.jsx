import { ICONES, CHAVES_ICONES } from '../formatar.js';
import CamisaIcone from './CamisaIcone.jsx';

// Escolha do modelo da camisa no cadastro de produtos (radios de verdade, então dá pra usar
// o teclado). Cada opção já aparece pintada com a cor que está selecionada no formulário.
export default function EscolhaIcone({ valor, cor, onMudar }) {
  return (
    <fieldset className="escolha-icone">
      <legend>Modelo da camisa</legend>
      <div className="icones">
        {CHAVES_ICONES.map((chave) => (
          <label className="icone-opcao" key={chave}>
            <input
              type="radio"
              name="icone-produto"
              className="so-leitor"
              checked={valor === chave}
              onChange={() => onMudar(chave)}
            />
            <span className="icone-caixa">
              <CamisaIcone cor={cor} icone={chave} tamanho={56} />
              <span>{ICONES[chave]}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
