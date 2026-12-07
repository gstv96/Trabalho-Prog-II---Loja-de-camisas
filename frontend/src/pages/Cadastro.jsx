import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import CampoSenha from '../components/CampoSenha.jsx';

// Regras de senha (a API valida as mesmas; aqui só mostramos o progresso enquanto digita).
const REGRAS_SENHA = [
  { texto: 'Pelo menos 8 caracteres', ok: (s) => s.length >= 8 },
  { texto: 'Pelo menos uma letra', ok: (s) => /\p{L}/u.test(s) },
  { texto: 'Pelo menos um número', ok: (s) => /\d/.test(s) },
];

export default function Cadastro() {
  const { usuario, cadastrar } = useAuth();
  const navigate = useNavigate();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  const senhaValida = REGRAS_SENHA.every((r) => r.ok(senha));
  const confirmaDiferente = confirmar !== '' && confirmar !== senha;

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    if (!senhaValida) return setErro('A senha ainda não atende às regras abaixo do campo.');
    if (senha !== confirmar) return setErro('A confirmação da senha não confere.');

    setCarregando(true);
    try {
      await cadastrar({ nome, email: email.trim(), senha, confirmarSenha: confirmar });
      navigate('/loja');
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthLayout>
      <form className="auth-cartao" onSubmit={enviar}>
        <h1>Faz seu cadastro</h1>
        <p className="suave">É rapidinho, e depois você já cai direto na loja.</p>

        {erro && <div className="mensagem erro" role="alert">{erro}</div>}

        <label htmlFor="cad-nome">
          Nome completo
          <input
            id="cad-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            autoFocus
          />
        </label>
        <label htmlFor="cad-email">
          E-mail
          <input
            id="cad-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>

        <div className="grupo-senha">
          <CampoSenha
            id="cad-senha"
            rotulo="Senha"
            valor={senha}
            onMudar={setSenha}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            aria-describedby="regras-senha"
          />
          <ul id="regras-senha" className="regras-senha" aria-live="polite">
            {REGRAS_SENHA.map((r) => (
              <li key={r.texto} className={r.ok(senha) ? 'cumprida' : ''}>
                <span aria-hidden="true">{r.ok(senha) ? '✓' : '○'}</span> {r.texto}
              </li>
            ))}
          </ul>
        </div>

        <CampoSenha
          id="cad-confirmar"
          rotulo="Confirmar senha"
          valor={confirmar}
          onMudar={setConfirmar}
          autoComplete="new-password"
          required
          aria-invalid={confirmaDiferente}
        />
        {confirmaDiferente && <p className="erro-campo">As senhas não são iguais.</p>}

        <button className="btn btn-grande" disabled={carregando}>
          {carregando ? 'Criando conta...' : 'Criar conta'}
        </button>

        <p className="auth-rodape">
          Já tem conta? <Link to="/login">Entrar</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
