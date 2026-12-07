import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useOrdenacao } from '../useOrdenacao.js';
import ThOrdenavel from '../components/ThOrdenavel.jsx';

export default function Categorias() {
  const [lista, setLista] = useState([]);
  const [busca, setBusca] = useState('');
  const { ordenar, direcao, alternar } = useOrdenacao('nome');
  const [nome, setNome] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');

  const carregar = useCallback(async () => {
    try {
      const q = new URLSearchParams({ busca, ordenar, direcao });
      setLista(await api(`/categorias?${q}`));
    } catch (e) {
      setErro(e.message);
    }
  }, [busca, ordenar, direcao]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function limparForm() {
    setNome('');
    setEditandoId(null);
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setOk('');
    try {
      if (editandoId) {
        await api(`/categorias/${editandoId}`, { metodo: 'PUT', corpo: { nome } });
        setOk('Categoria atualizada.');
      } else {
        await api('/categorias', { metodo: 'POST', corpo: { nome } });
        setOk('Categoria criada.');
      }
      limparForm();
      carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  function editar(c) {
    setEditandoId(c.id);
    setNome(c.nome);
    setErro('');
    setOk('');
  }

  async function excluir(c) {
    if (!window.confirm(`Excluir a categoria "${c.nome}"?`)) return;
    setErro('');
    setOk('');
    try {
      await api(`/categorias/${c.id}`, { metodo: 'DELETE' });
      setOk('Categoria excluída.');
      carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <>
      <h1>Categorias</h1>

      {erro && <div className="mensagem erro">{erro}</div>}
      {ok && <div className="mensagem ok">{ok}</div>}

      <form className="cartao form-linha" onSubmit={salvar}>
        <label>
          {editandoId ? 'Editar categoria' : 'Nova categoria'}
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Básica" required minLength={2} maxLength={80} />
        </label>
        <div className="acoes">
          <button className="btn">{editandoId ? 'Salvar' : 'Adicionar'}</button>
          {editandoId && (
            <button type="button" className="btn btn-secundario" onClick={limparForm}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="filtros">
        <input placeholder="Buscar por nome..." value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      <div className="tabela-wrap">
        <table>
          <thead>
            <tr>
              <ThOrdenavel campo="id" rotulo="#" ordenar={ordenar} direcao={direcao} onOrdenar={alternar} />
              <ThOrdenavel campo="nome" rotulo="Nome" ordenar={ordenar} direcao={direcao} onOrdenar={alternar} />
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && (
              <tr><td colSpan="3" className="suave">Nenhuma categoria encontrada.</td></tr>
            )}
            {lista.map((c) => (
              <tr key={c.id}>
                <td data-rotulo="Código">{c.id}</td>
                <td data-rotulo="Nome">{c.nome}</td>
                <td className="acoes" data-rotulo="Ações">
                  <button className="btn btn-pequeno btn-secundario" onClick={() => editar(c)}>Editar</button>
                  <button className="btn btn-pequeno btn-perigo" onClick={() => excluir(c)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
