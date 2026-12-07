import { Link, useNavigate } from 'react-router-dom';
import { useCarrinho } from '../CarrinhoContext.jsx';
import { moeda } from '../formatar.js';
import CamisaIcone from '../components/CamisaIcone.jsx';

export default function Carrinho() {
  const { itens, alterar, remover, limpar, total, quantidadeTotal } = useCarrinho();
  const navigate = useNavigate();

  if (itens.length === 0) {
    return (
      <div className="cartao vazio">
        <h1>Carrinho vazio</h1>
        <p className="suave">Dá uma olhada na loja e escolhe umas camisas.</p>
        <Link className="btn" to="/loja">Ir pra loja</Link>
      </div>
    );
  }

  return (
    <>
      <h1>Carrinho</h1>
      <div className="carrinho-layout">
        <div>
          {itens.map((i) => (
            <div className="cartao carrinho-linha" key={i.id}>
              <div className="carrinho-imagem"><CamisaIcone cor={i.cor} icone={i.icone} tamanho={64} /></div>
              <div className="carrinho-info">
                <strong>{i.nome}</strong>
                <span className="suave pequeno">Cor {i.cor} · Tamanho {i.tamanho} · {moeda(i.preco)} cada</span>
              </div>
              <div className="qtd-controle">
                <button type="button" onClick={() => alterar(i.id, i.quantidade - 1)} disabled={i.quantidade <= 1} aria-label="Diminuir">−</button>
                <span>{i.quantidade}</span>
                <button type="button" onClick={() => alterar(i.id, i.quantidade + 1)} disabled={i.quantidade >= i.estoque} aria-label="Aumentar">+</button>
              </div>
              <strong className="carrinho-subtotal">{moeda(i.preco * i.quantidade)}</strong>
              <button className="btn btn-pequeno btn-perigo" onClick={() => remover(i.id)}>Remover</button>
            </div>
          ))}
          <button className="btn btn-secundario btn-pequeno" onClick={limpar}>Esvaziar carrinho</button>
        </div>

        <aside className="cartao resumo">
          <h2>Resumo</h2>
          <div className="resumo-linha"><span>Itens</span><span>{quantidadeTotal}</span></div>
          <div className="resumo-linha total"><span>Total</span><span>{moeda(total)}</span></div>
          <button className="btn" onClick={() => navigate('/checkout')}>Ir para o pagamento</button>
          <Link className="btn btn-secundario" to="/loja">Continuar comprando</Link>
        </aside>
      </div>
    </>
  );
}
