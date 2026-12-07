import { Fragment, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useOrdenacao } from '../useOrdenacao.js';
import { dataHora, moeda, NOMES_PAGAMENTO, STATUS } from '../formatar.js';
import ThOrdenavel from '../components/ThOrdenavel.jsx';

export default function Pedidos() {
  const { usuario } = useAuth();
  const admin = usuario.perfil === 'admin';

  const [lista, setLista] = useState([]);
  const [status, setStatus] = useState('');
  const [busca, setBusca] = useState('');
  const { ordenar, direcao, alternar } = useOrdenacao('data', 'desc');
  const [abertoId, setAbertoId] = useState(null);
  const [detalhe, setDetalhe] = useState(null);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');

  const carregar = useCallback(async () => {
    try {
      const q = new URLSearchParams({ status, busca, ordenar, direcao });
      setLista(await api(`/pedidos?${q}`));
    } catch (e) {
      setErro(e.message);
    }
  }, [status, busca, ordenar, direcao]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function alternarDetalhe(id) {
    if (abertoId === id) {
      setAbertoId(null);
      return;
    }
    try {
      setDetalhe(await api(`/pedidos/${id}`));
      setAbertoId(id);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function mudarStatus(p, novo) {
    if (novo === p.status) return;
    if (novo === 'cancelado' && !window.confirm(`Cancelar o pedido #${p.id}? Os itens voltam ao estoque.`)) return;
    setErro('');
    setOk('');
    try {
      await api(`/pedidos/${p.id}/status`, { metodo: 'PUT', corpo: { status: novo } });
      setOk(`Pedido #${p.id} atualizado.`);
      setAbertoId(null);
      carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function excluir(p) {
    if (!window.confirm(`Excluir o pedido #${p.id}?`)) return;
    setErro('');
    setOk('');
    try {
      await api(`/pedidos/${p.id}`, { metodo: 'DELETE' });
      setOk(`Pedido #${p.id} excluído.`);
      setAbertoId(null);
      carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  const th = { ordenar, direcao, onOrdenar: alternar };
  const colunas = admin ? 7 : 5;

  return (
    <>
      <div className="titulo-linha">
        <h1>{admin ? 'Pedidos' : 'Meus pedidos'}</h1>
        <Link className="btn" to="/loja">Ir à loja</Link>
      </div>

      {erro && <div className="mensagem erro">{erro}</div>}
      {ok && <div className="mensagem ok">{ok}</div>}

      <div className="filtros">
        {admin && (
          <input placeholder="Buscar por cliente..." value={busca} onChange={(e) => setBusca(e.target.value)} />
        )}
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos os status</option>
          {STATUS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="tabela-wrap">
        <table>
          <thead>
            <tr>
              <ThOrdenavel campo="id" rotulo="#" {...th} />
              {admin && <ThOrdenavel campo="cliente" rotulo="Cliente" {...th} />}
              <ThOrdenavel campo="data" rotulo="Data" {...th} />
              <ThOrdenavel campo="total" rotulo="Total" {...th} />
              <ThOrdenavel campo="status" rotulo="Status" {...th} />
              <th>Itens</th>
              {admin && <th>Ações</th>}
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && (
              <tr><td colSpan={colunas} className="suave">Nenhum pedido encontrado.</td></tr>
            )}
            {lista.map((p) => (
              <Fragment key={p.id}>
                <tr>
                  <td data-rotulo="Pedido">#{p.id}</td>
                  {admin && <td data-rotulo="Cliente">{p.cliente}</td>}
                  <td data-rotulo="Data">{dataHora(p.data)}</td>
                  <td data-rotulo="Total">{moeda(p.total)}</td>
                  <td data-rotulo="Status"><span className={`selo selo-${p.status}`}>{p.status}</span></td>
                  <td data-rotulo="Itens">
                    <button className="btn btn-pequeno btn-secundario" onClick={() => alternarDetalhe(p.id)}>
                      {abertoId === p.id ? 'Ocultar' : 'Ver'}
                    </button>
                  </td>
                  {admin && (
                    <td className="acoes" data-rotulo="Ações">
                      {p.status !== 'cancelado' && (
                        <select value={p.status} onChange={(e) => mudarStatus(p, e.target.value)}>
                          {STATUS.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      )}
                      {p.status === 'cancelado' && (
                        <button className="btn btn-pequeno btn-perigo" onClick={() => excluir(p)}>Excluir</button>
                      )}
                    </td>
                  )}
                </tr>
                {abertoId === p.id && detalhe && (
                  <tr className="linha-detalhe">
                    <td colSpan={colunas}>
                      <p className="suave pequeno">
                        Pagamento: {NOMES_PAGAMENTO[detalhe.forma_pagamento] || 'não informado'}
                      </p>
                      <ul className="lista-simples">
                        {detalhe.itens.map((i) => (
                          <li key={i.id}>
                            <span>{i.quantidade}× {i.produto} ({i.cor}, {i.tamanho})</span>
                            <span>{moeda(i.preco_unitario * i.quantidade)}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
