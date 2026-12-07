import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useCarrinho } from '../CarrinhoContext.jsx';
import { ROTULO_PERFIL } from '../formatar.js';
import { Marca } from './Logo.jsx';

export default function Layout() {
  const { usuario, logout } = useAuth();
  const { quantidadeTotal, limpar } = useCarrinho();
  const [aberto, setAberto] = useState(false);
  const navigate = useNavigate();
  const fechar = () => setAberto(false);
  const admin = usuario.perfil === 'admin';
  const inicial = usuario.nome.trim().charAt(0).toUpperCase();

  function sair() {
    limpar(); // o próximo usuário não herda o carrinho
    logout();
    navigate('/login');
  }

  return (
    <>
      <header className="topo">
        <div className="topo-conteudo">
          <Marca />
          <button
            className="menu-botao"
            onClick={() => setAberto(!aberto)}
            aria-label="Abrir menu"
            aria-expanded={aberto}
            aria-controls="menu-principal"
          >
            {aberto ? '✕' : '☰'}
          </button>
          <nav id="menu-principal" className={`menu${aberto ? ' aberto' : ''}`}>
            <NavLink to="/" end onClick={fechar}>Dashboard</NavLink>
            <NavLink to="/loja" onClick={fechar}>Loja</NavLink>
            <NavLink to="/carrinho" onClick={fechar}>
              Carrinho
              {quantidadeTotal > 0 && <span className="badge-carrinho">{quantidadeTotal}</span>}
            </NavLink>
            <NavLink to="/pedidos" end onClick={fechar}>{admin ? 'Pedidos' : 'Meus pedidos'}</NavLink>
            {admin && <NavLink to="/produtos" onClick={fechar}>Produtos</NavLink>}
            {admin && <NavLink to="/categorias" onClick={fechar}>Categorias</NavLink>}
            <span className="usuario">
              <span className="avatar" aria-hidden="true">{inicial}</span>
              <span className="usuario-texto">
                <strong>{usuario.nome}</strong>
                <small>{ROTULO_PERFIL[usuario.perfil] || usuario.perfil}</small>
              </span>
            </span>
            <button className="btn btn-secundario btn-pequeno" onClick={sair}>Sair</button>
          </nav>
        </div>
      </header>
      <main className="conteudo">
        <Outlet />
      </main>
    </>
  );
}
