import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useCarrinho } from '../CarrinhoContext.jsx';
import { moeda } from '../formatar.js';
import CamisaIcone from '../components/CamisaIcone.jsx';
import CorPonto from '../components/CorPonto.jsx';
import EscolhaCor from '../components/EscolhaCor.jsx';

const ORDENACOES = {
  'nome:asc': 'Nome (A–Z)',
  'preco:asc': 'Menor preço',
  'preco:desc': 'Maior preço',
};

export default function Loja() {
  const { itens, adicionar, quantidadeTotal } = useCarrinho();
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('');
  const [cor, setCor] = useState('');
  const [ordem, setOrdem] = useState('nome:asc');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    api('/categorias').then(setCategorias).catch((e) => setErro(e.message));
  }, []);

  useEffect(() => {
    const [ordenar, direcao] = ordem.split(':');
    const q = new URLSearchParams({ busca, categoria_id: categoria, cor, ordenar, direcao });
    api(`/produtos?${q}`)
      .then((lista) => {
        setProdutos(lista);
        setErro('');
      })
      .catch((e) => setErro(e.message));
  }, [busca, categoria, cor, ordem]);

  const noCarrinho = (id) => itens.find((i) => i.id === id)?.quantidade || 0;

  function comprar(p) {
    adicionar(p, 1);
    setAviso(`"${p.nome}" foi para o carrinho.`);
    setTimeout(() => setAviso(''), 2500);
  }

  return (
    <>
      <div className="titulo-linha">
        <div>
          <h1>Camisas</h1>
          <p className="suave subtitulo">
            {produtos.length === 1 ? '1 modelo encontrado' : `${produtos.length} modelos encontrados`}
          </p>
        </div>
        <Link className="btn" to="/carrinho">
          Ver carrinho ({quantidadeTotal})
        </Link>
      </div>

      {erro && <div className="mensagem erro" role="alert">{erro}</div>}
      {aviso && <div className="mensagem ok" role="status">{aviso}</div>}

      <div className="painel-filtros">
        <div className="filtros">
          <input
            placeholder="Buscar camisa..."
            aria-label="Buscar camisa"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <select aria-label="Categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
          <select aria-label="Ordenar por" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
            {Object.entries(ORDENACOES).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>{rotulo}</option>
            ))}
          </select>
        </div>
        <EscolhaCor legenda="Filtrar por cor" valor={cor} onMudar={setCor} permitirTodas nome="filtro-cor" />
      </div>

      {produtos.length === 0 && !erro && (
        <div className="cartao vazio">
          <h2>Nada por aqui…</h2>
          <p className="suave">Tenta outra busca ou muda a cor do filtro.</p>
        </div>
      )}

      <div className="grade-produtos">
        {produtos.map((p) => {
          const esgotado = p.estoque === 0;
          const limite = noCarrinho(p.id) >= p.estoque;
          return (
            <article className="produto-card" key={p.id}>
              <div className="produto-imagem">
                <CamisaIcone cor={p.cor} icone={p.icone} tamanho={132} />
              </div>
              <div className="produto-corpo">
                <span className="suave pequeno">{p.categoria}</span>
                <h3>{p.nome}</h3>
                {p.descricao && <p className="suave pequeno">{p.descricao}</p>}
                <p className="produto-detalhes pequeno">
                  <span>Cor: <CorPonto cor={p.cor} /></span>
                  <span>Tamanho: <strong>{p.tamanho}</strong></span>
                </p>
                <p className="preco-linha">
                  <span className="preco">{moeda(p.preco)}</span>
                  <span className={`pequeno ${p.estoque <= 5 ? 'alerta' : 'suave'}`}>
                    {esgotado ? 'Esgotado' : p.estoque <= 5 ? `Restam ${p.estoque}` : `${p.estoque} em estoque`}
                  </span>
                </p>
              </div>
              <button className="btn" disabled={esgotado || limite} onClick={() => comprar(p)}>
                {esgotado ? 'Esgotado' : limite ? 'Máximo no carrinho' : 'Adicionar ao carrinho'}
              </button>
            </article>
          );
        })}
      </div>
    </>
  );
}
