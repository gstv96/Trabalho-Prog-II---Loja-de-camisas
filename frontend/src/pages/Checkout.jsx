import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useCarrinho } from '../CarrinhoContext.jsx';
import { moeda, NOMES_PAGAMENTO } from '../formatar.js';

const so = (v) => v.replace(/\D/g, '');
const mascaraNumero = (v) => so(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
const mascaraValidade = (v) => {
  const d = so(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

const CODIGO_PIX = '00020126580014BR.GOV.BCB.PIX0136FICTICIO-LOJA-CAMISAS-0000520400005303986540510.005802BR';
const LINHA_BOLETO = '34191.79001 01043.510047 91020.150008 1 99990000010000';

export default function Checkout() {
  const { itens, total, limpar } = useCarrinho();
  const [metodo, setMetodo] = useState('cartao');
  const [cartao, setCartao] = useState({ numero: '', nome: '', validade: '', cvv: '' });
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [pedido, setPedido] = useState(null);

  if (pedido) return <Confirmacao pedido={pedido} />;
  if (itens.length === 0) return <Navigate to="/carrinho" replace />;

  const mudar = (campo, formatar = (v) => v) => (e) =>
    setCartao({ ...cartao, [campo]: formatar(e.target.value) });

  async function pagar(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const corpo = {
        itens: itens.map((i) => ({ produto_id: i.id, quantidade: i.quantidade })),
        pagamento: metodo === 'cartao' ? { metodo, ...cartao } : { metodo },
      };
      const criado = await api('/pedidos', { metodo: 'POST', corpo });
      setPedido(criado); // antes de limpar, para a tela de confirmação aparecer
      limpar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1>Pagamento</h1>
      <div className="mensagem aviso-demo">
        Ambiente de demonstração: nenhum valor é cobrado e os dados do cartão não são salvos.
        Para simular um pagamento recusado, use um cartão que termine em <strong>0000</strong>.
      </div>
      {erro && <div className="mensagem erro">{erro}</div>}

      <div className="carrinho-layout">
        <form className="cartao" onSubmit={pagar}>
          <h2>Forma de pagamento</h2>
          <div className="pagamento-opcoes">
            {Object.entries(NOMES_PAGAMENTO).map(([valor, rotulo]) => (
              <label key={valor} className={`opcao${metodo === valor ? ' ativa' : ''}`}>
                <input type="radio" name="metodo" value={valor} checked={metodo === valor} onChange={() => setMetodo(valor)} />
                {rotulo}
              </label>
            ))}
          </div>

          {metodo === 'cartao' && (
            <div className="form-grade">
              <label className="largo">
                Número do cartão
                <input inputMode="numeric" placeholder="0000 0000 0000 0000" value={cartao.numero} onChange={mudar('numero', mascaraNumero)} required />
              </label>
              <label className="largo">
                Nome impresso no cartão
                <input placeholder="NOME SOBRENOME" value={cartao.nome} onChange={mudar('nome', (v) => v.toUpperCase())} required />
              </label>
              <label>
                Validade
                <input inputMode="numeric" placeholder="MM/AA" value={cartao.validade} onChange={mudar('validade', mascaraValidade)} required />
              </label>
              <label>
                CVV
                <input inputMode="numeric" placeholder="123" value={cartao.cvv} onChange={mudar('cvv', (v) => so(v).slice(0, 4))} required />
              </label>
            </div>
          )}

          {metodo === 'pix' && (
            <div className="pix-caixa">
              <p>Pague com o PIX copia e cola (simulação):</p>
              <code className="codigo">{CODIGO_PIX}</code>
              <p className="suave pequeno">Ao confirmar, o pagamento é aprovado na hora.</p>
            </div>
          )}

          {metodo === 'boleto' && (
            <div className="pix-caixa">
              <p>Linha digitável (simulação):</p>
              <code className="codigo">{LINHA_BOLETO}</code>
              <p className="suave pequeno">O pedido fica como pendente até o pagamento ser confirmado pelo administrador.</p>
            </div>
          )}

          <button className="btn btn-grande" disabled={enviando}>
            {enviando ? 'Processando...' : `Pagar ${moeda(total)}`}
          </button>
        </form>

        <aside className="cartao resumo">
          <h2>Seu pedido</h2>
          {itens.map((i) => (
            <div className="resumo-linha" key={i.id}>
              <span>{i.quantidade}× {i.nome} ({i.cor}, {i.tamanho})</span>
              <span>{moeda(i.preco * i.quantidade)}</span>
            </div>
          ))}
          <div className="resumo-linha total"><span>Total</span><span>{moeda(total)}</span></div>
          <Link className="btn btn-secundario" to="/carrinho">Voltar ao carrinho</Link>
        </aside>
      </div>
    </>
  );
}

function Confirmacao({ pedido }) {
  const pago = pedido.status === 'pago';
  return (
    <div className="cartao confirmacao">
      <div className={`confirmacao-icone${pago ? '' : ' pendente'}`}>{pago ? '✓' : '…'}</div>
      <h1>{pago ? 'Pagamento aprovado!' : 'Pedido registrado!'}</h1>
      <p>
        Pedido <strong>#{pedido.id}</strong> · {moeda(pedido.total)} ·{' '}
        {NOMES_PAGAMENTO[pedido.forma_pagamento] || 'sem pagamento'}
      </p>
      <p><span className={`selo selo-${pedido.status}`}>{pedido.status}</span></p>
      {!pago && <p className="suave">Aguardando a confirmação do pagamento (simulação).</p>}
      <div className="acoes centro">
        <Link className="btn" to="/pedidos">Ver meus pedidos</Link>
        <Link className="btn btn-secundario" to="/loja">Continuar comprando</Link>
      </div>
    </div>
  );
}
