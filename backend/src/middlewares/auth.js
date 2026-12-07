const jwt = require('jsonwebtoken');
const usuarioRepo = require('../repositories/usuario.repository');

// Exige um token válido: Authorization: Bearer <token>
// O perfil vem do BANCO a cada requisição (não do token): se o admin desativar uma
// conta ou mudar um perfil, vale na hora, sem esperar o token expirar.
function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Faça login para continuar.' });
  }
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const usuario = usuarioRepo.buscarPorId(id);
    if (!usuario || !usuario.ativo) throw new Error('usuário inativo');
    req.usuario = { id: usuario.id, perfil: usuario.perfil };
    next();
  } catch {
    return res.status(401).json({ erro: 'Sessão expirada ou inválida. Faça login novamente.' });
  }
}

// Restringe a rota a um ou mais perfis. Use sempre depois de autenticar.
function exigirPerfil(...perfis) {
  return (req, res, next) => {
    if (!perfis.includes(req.usuario.perfil)) {
      return res.status(403).json({ erro: 'Você não tem permissão para acessar este recurso.' });
    }
    next();
  };
}

module.exports = { autenticar, exigirPerfil };
