import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { moeda } from '../formatar.js';

const INTERVALO_MS = 15000; // o painel se atualiza sozinho a cada 15 segundos

function Indicador({ titulo, valor }) {
  return (
    <div className="indicador">
      <span className="suave">{titulo}</span>
      <strong>{valor}</strong>
    </div>
  );
}

export default function Dashboard() {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [atualizadoEm, setAtualizadoEm] = useState(null);

  const carregar = useCallback(() => {
    api('/dashboard')
      .then((d) => {
        setDados(d);
        setErro('');
        setAtualizadoEm(new Date());
      })
      .catch((e) => setErro(e.message));
  }, []);

  useEffect(() => {
    carregar();
    const timer = setInterval(carregar, INTERVALO_MS);
    window.addEventListener('focus', carregar); // ao voltar para a aba, atualiza na hora
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', carregar);
    };
  }, [carregar]);

  if (!dados) return erro ? <div className="mensagem erro" role="alert">{erro}</div> : <p>Carregando...</p>;

  const admin = dados.perfil === 'admin';
  const totalPedidos = dados.pedidosPorStatus.reduce((soma, s) => soma + s.quantidade, 0);

  return (
    <>
      <div className="titulo-linha">
        <h1>Dashboard</h1>
        <span className="suave pequeno">
          {atualizadoEm && `Atualizado às ${atualizadoEm.toLocaleTimeString('pt-BR')}`}
          {' '}
          <button className="btn btn-pequeno btn-secundario" onClick={carregar}>Atualizar</button>
        </span>
      </div>

      {erro && <div className="mensagem erro" role="alert">{erro}</div>}

      <div className="grade-indicadores">
        {admin ? (
          <>
            <Indicador titulo="Valor vendido" valor={moeda(dados.valorVendido)} />
            <Indicador titulo="Pedidos" valor={dados.pedidos} />
            <Indicador titulo="Produtos" valor={dados.produtos} />
            <Indicador titulo="Categorias" valor={dados.categorias} />
            <Indicador titulo="Usuários" valor={dados.usuarios} />
          </>
        ) : (
          <>
            <Indicador titulo="Meus pedidos" valor={dados.meusPedidos} />
            <Indicador titulo="Total gasto" valor={moeda(dados.totalGasto)} />
            <Indicador titulo="Camisas disponíveis" valor={dados.produtosDisponiveis} />
          </>
        )}
      </div>

      <div className="grade-duas">
        <section className="cartao">
          <h2>Pedidos por status</h2>
          {dados.pedidosPorStatus.length === 0 ? (
            <p className="suave">Ainda não tem pedido nenhum.</p>
          ) : (
            <ul className="barras">
              {dados.pedidosPorStatus.map((s) => (
                <li key={s.status}>
                  <span className={`selo selo-${s.status}`}>{s.status}</span>
                  <span className="barra-trilho" aria-hidden="true">
                    <span
                      className={`barra barra-${s.status}`}
                      style={{ width: `${(s.quantidade / totalPedidos) * 100}%` }}
                    />
                  </span>
                  <strong>{s.quantidade}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        {admin && (
          <section className="cartao">
            <h2>Estoque baixo</h2>
            {dados.estoqueBaixo.length === 0 ? (
              <p className="suave">Estoque tranquilo por enquanto.</p>
            ) : (
              <ul className="lista-simples">
                {dados.estoqueBaixo.map((p) => (
                  <li key={p.id}>
                    <span>{p.nome} ({p.tamanho})</span>
                    <strong className="alerta">{p.estoque} un.</strong>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </>
  );
}
