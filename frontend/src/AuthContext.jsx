import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

function lerUsuario() {
  try {
    return JSON.parse(localStorage.getItem('usuario'));
  } catch {
    return null;
  }
}

function guardarSessao(dados) {
  localStorage.setItem('token', dados.token);
  localStorage.setItem('usuario', JSON.stringify(dados.usuario));
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(lerUsuario);

  // A API avisa quando o token expira; aí voltamos para o login.
  useEffect(() => {
    const aoExpirar = () => setUsuario(null);
    window.addEventListener('sessao-expirada', aoExpirar);
    return () => window.removeEventListener('sessao-expirada', aoExpirar);
  }, []);

  // Ao abrir o app, confirma na API quem é o usuário. Assim o perfil mostrado na tela
  // vem do servidor e não do que estiver salvo no navegador (que a pessoa pode editar).
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api('/auth/me')
      .then((atual) => {
        localStorage.setItem('usuario', JSON.stringify(atual));
        setUsuario(atual);
      })
      .catch(() => {}); // 401 já é tratado em api.js; falha de rede mantém a sessão
  }, []);

  async function login(email, senha) {
    const dados = await api('/auth/login', { metodo: 'POST', corpo: { email, senha } });
    guardarSessao(dados);
    setUsuario(dados.usuario);
  }

  // Cadastro de cliente: a API cria a conta (sempre perfil "comum") e já devolve a sessão.
  async function cadastrar(campos) {
    const dados = await api('/auth/registro', { metodo: 'POST', corpo: campos });
    guardarSessao(dados);
    setUsuario(dados.usuario);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, cadastrar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
