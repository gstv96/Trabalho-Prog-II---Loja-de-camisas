const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const repo = require('../repositories/usuario.repository');
const { ErroHttp } = require('../erros');
const { custoBcrypt } = require('../config');
const { validarNome, validarEmail, validarSenha } = require('../validacao');
const { minutosRestantes, registrarFalha, limparFalhas } = require('../middlewares/limitador');

// Hash "de mentira" comparado quando o e-mail não existe: login com e-mail inexistente
// leva o mesmo tempo que login com senha errada, então o tempo não revela quem tem conta.
const HASH_FALSO = bcrypt.hashSync('senha-falsa-para-igualar-o-tempo', custoBcrypt);

function gerarSessao(usuario) {
  const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  });
  return {
    token,
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil },
  };
}

async function login(body) {
  if (typeof body.email !== 'string' || typeof body.senha !== 'string' || !body.email || !body.senha) {
    throw new ErroHttp(400, 'Informe e-mail e senha.');
  }
  if (body.senha.length > 128) throw new ErroHttp(401, 'E-mail ou senha inválidos.');

  const email = body.email.trim().toLowerCase();

  const minutos = minutosRestantes(email);
  if (minutos > 0) {
    throw new ErroHttp(429, `Muitas tentativas incorretas. Tente novamente em ${minutos} minuto(s).`);
  }

  const usuario = repo.buscarPorEmail(email);
  const senhaOk = await bcrypt.compare(body.senha, usuario ? usuario.senha_hash : HASH_FALSO);

  // Mesma mensagem para e-mail inexistente, conta inativa e senha errada.
  if (!usuario || !usuario.ativo || !senhaOk) {
    registrarFalha(email);
    throw new ErroHttp(401, 'E-mail ou senha inválidos.');
  }

  limparFalhas(email);
  return gerarSessao(usuario);
}

// Cadastro público de clientes: o perfil é SEMPRE 'comum'. Nunca vem do corpo da requisição.
async function registrar(body) {
  const nome = validarNome(body.nome);
  const email = validarEmail(body.email);
  const senha = validarSenha(body.senha);
  if (body.confirmarSenha !== undefined && body.confirmarSenha !== senha) {
    throw new ErroHttp(400, 'A confirmação da senha não confere.');
  }
  if (repo.buscarPorEmail(email)) {
    throw new ErroHttp(409, 'Este e-mail já está cadastrado. Tente entrar.');
  }

  const senhaHash = await bcrypt.hash(senha, custoBcrypt);
  let id;
  try {
    id = repo.criar({ nome, email, senhaHash, perfil: 'comum' });
  } catch (err) {
    // Dois cadastros simultâneos com o mesmo e-mail: o UNIQUE do banco garante só um.
    if (String(err.code).startsWith('SQLITE_CONSTRAINT')) {
      throw new ErroHttp(409, 'Este e-mail já está cadastrado. Tente entrar.');
    }
    throw err;
  }
  return gerarSessao(repo.buscarPorId(id));
}

function perfil(usuarioId) {
  const usuario = repo.buscarPorId(usuarioId);
  if (!usuario) throw new ErroHttp(401, 'Sessão inválida. Faça login novamente.');
  return { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil };
}

module.exports = { login, registrar, perfil };
