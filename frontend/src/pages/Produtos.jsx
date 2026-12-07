import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useOrdenacao } from '../useOrdenacao.js';
import { moeda, TAMANHOS } from '../formatar.js';
import ThOrdenavel from '../components/ThOrdenavel.jsx';
import CorPonto from '../components/CorPonto.jsx';
import EscolhaCor from '../components/EscolhaCor.jsx';
import EscolhaIcone from '../components/EscolhaIcone.jsx';
import CamisaIcone from '../components/CamisaIcone.jsx';

const VAZIO = { nome: '', descricao: '', preco: '', estoque: '', tamanho: 'M', cor: 'Branca', icone: 'camiseta', categoria_id: '' };

export default function Produtos() {
  const { usuario } = useAuth();
  const admin = usuario.perfil === 'admin';

  const [lista, setLista] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busca, setBusca] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const { ordenar, direcao, alternar } = useOrdenacao('nome');
  const [form, setForm] = useState(VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');

  const carregar = useCallback(async () => {
    try {
      const q = new URLSearchParams({ busca, categoria_id: filtroCategoria, ordenar, direcao });
      setLista(await api(`/produtos?${q}`));
    } catch (e) {
      setErro(e.message);
    }
  }, [busca, filtroCategoria, ordenar, direcao]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    api('/categorias').then(setCategorias).catch((e) => setErro(e.message));
  }, []);

  const mudar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  function limparForm() {
    setForm(VAZIO);
    setEditandoId(null);
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setOk('');
    try {
      if (editandoId) {
        await api(`/produtos/${editandoId}`, { metodo: 'PUT', corpo: form });
        setOk('Produto atualizado.');
      } else {
        await api('/produtos', { metodo: 'POST', corpo: form });
        setOk('Produto criado.');
      }
      limparForm();
      carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  function editar(p) {
    setEditandoId(p.id);
    setForm({
      nome: p.nome,
      descricao: p.descricao || '',
      preco: p.preco,
      estoque: p.estoque,
      tamanho: p.tamanho,
      cor: p.cor,
      icone: p.icone || 'camiseta',
      categoria_id: p.categoria_id,
    });
    setErro('');
    setOk('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function excluir(p) {
    if (!window.confirm(`Excluir o produto "${p.nome}"?`)) return;
    setErro('');
    setOk('');
    try {
      await api(`/produtos/${p.id}`, { metodo: 'DELETE' });
      setOk('Produto excluído.');
      carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  const th = { ordenar, direcao, onOrdenar: alternar };

  return (
    <>
      <div className="titulo-linha">
        <h1>Produtos</h1>
        <Link className="btn" to="/loja">Ver a loja</Link>
      </div>

      {erro && <div className="mensagem erro">{erro}</div>}
      {ok && <div className="mensagem ok">{ok}</div>}

      {admin && (
        <form className="cartao form-grade" onSubmit={salvar}>
          <h2>{editandoId ? 'Editar produto' : 'Novo produto'}</h2>
          <label>
            Nome
            <input value={form.nome} onChange={mudar('nome')} required minLength={2} maxLength={120} />
          </label>
          <label>
            Categoria
            <select value={form.categoria_id} onChange={mudar('categoria_id')} required>
              <option value="">Selecione...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </label>
          <label>
            Preço (R$)
            <input type="number" step="0.01" min="0" value={form.preco} onChange={mudar('preco')} required />
          </label>
          <label>
            Estoque
            <input type="number" step="1" min="0" value={form.estoque} onChange={mudar('estoque')} required />
          </label>
          <label>
            Tamanho
            <select value={form.tamanho} onChange={mudar('tamanho')}>
              {TAMANHOS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <div className="largo">
            <EscolhaCor
              legenda="Cor da camisa"
              valor={form.cor}
              onMudar={(c) => setForm({ ...form, cor: c })}
              nome="cor-produto"
            />
          </div>
          <div className="largo">
            <EscolhaIcone
              valor={form.icone}
              cor={form.cor}
              onMudar={(i) => setForm({ ...form, icone: i })}
            />
          </div>
          <label className="largo">
            Descrição
            <textarea rows="2" value={form.descricao} onChange={mudar('descricao')} />
          </label>
          <div className="acoes largo">
            <button className="btn">{editandoId ? 'Salvar' : 'Adicionar'}</button>
            {editandoId && (
              <button type="button" className="btn btn-secundario" onClick={limparForm}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}

      <div className="filtros">
        <input placeholder="Buscar por nome ou descrição..." value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}>
          <option value="">Todas as categorias</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
      </div>

      <div className="tabela-wrap">
        <table>
          <thead>
            <tr>
              <ThOrdenavel campo="nome" rotulo="Nome" {...th} />
              <ThOrdenavel campo="categoria" rotulo="Categoria" {...th} />
              <ThOrdenavel campo="cor" rotulo="Cor" {...th} />
              <ThOrdenavel campo="tamanho" rotulo="Tam." {...th} />
              <ThOrdenavel campo="preco" rotulo="Preço" {...th} />
              <ThOrdenavel campo="estoque" rotulo="Estoque" {...th} />
              {admin && <th>Ações</th>}
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && (
              <tr><td colSpan={admin ? 7 : 6} className="suave">Nenhum produto encontrado.</td></tr>
            )}
            {lista.map((p) => (
              <tr key={p.id}>
                <td data-rotulo="Nome">
                  <span className="nome-com-icone">
                    <CamisaIcone cor={p.cor} icone={p.icone} tamanho={34} />
                    <span>{p.nome}</span>
                  </span>
                  {p.descricao && <div className="suave pequeno">{p.descricao}</div>}
                </td>
                <td data-rotulo="Categoria">{p.categoria}</td>
                <td data-rotulo="Cor"><CorPonto cor={p.cor} /></td>
                <td data-rotulo="Tamanho">{p.tamanho}</td>
                <td data-rotulo="Preço">{moeda(p.preco)}</td>
                <td data-rotulo="Estoque" className={p.estoque <= 5 ? 'alerta' : ''}>{p.estoque}</td>
                {admin && (
                  <td className="acoes" data-rotulo="Ações">
                    <button className="btn btn-pequeno btn-secundario" onClick={() => editar(p)}>Editar</button>
                    <button className="btn btn-pequeno btn-perigo" onClick={() => excluir(p)}>Excluir</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
