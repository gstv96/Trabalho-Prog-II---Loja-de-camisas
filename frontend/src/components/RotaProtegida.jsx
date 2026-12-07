import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

// Sem login → tela de login. Com perfis informados, só deixa passar esses perfis.
// (A proteção de verdade está na API; aqui é só para a navegação ficar coerente.)
export default function RotaProtegida({ perfis }) {
  const { usuario } = useAuth();

  if (!usuario) return <Navigate to="/login" replace />;
  if (perfis && !perfis.includes(usuario.perfil)) {
    return (
      <div className="cartao">
        <h2>Acesso negado</h2>
        <p>Você não tem permissão para acessar esta página.</p>
      </div>
    );
  }
  return <Outlet />;
}
