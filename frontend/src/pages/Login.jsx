import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import CampoSenha from '../components/CampoSenha.jsx';

export default function Login() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  async function entrar(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      await login(email.trim(), senha);
      navigate('/');
    } catch (err) {
      setErro(err.message);
      setSenha(''); // não deixa a senha errada na tela
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthLayout>
      <form className="auth-cartao" onSubmit={entrar}>
        <h1>Bem-vindo de volta</h1>
        <p className="suave">Entra com o e-mail e a senha que você cadastrou.</p>

        {erro && <div className="mensagem erro" role="alert">{erro}</div>}

        <label htmlFor="login-email">
          E-mail
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
            autoFocus
          />
        </label>
        <CampoSenha
          id="login-senha"
          rotulo="Senha"
          valor={senha}
          onMudar={setSenha}
          autoComplete="current-password"
          required
        />

        <button className="btn btn-grande" disabled={carregando}>
          {carregando ? 'Entrando...' : 'Entrar'}
        </button>

        <p className="auth-rodape">
          Ainda não tem conta? <Link to="/cadastro">Criar cadastro</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
