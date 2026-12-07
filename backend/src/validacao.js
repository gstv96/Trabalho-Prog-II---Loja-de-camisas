// Validações de cadastro/login no servidor (o frontend repete só para dar feedback rápido).
const { ErroHttp } = require('./erros');

const SENHAS_COMUNS = ['12345678', '123456789', '1234567890', 'senha123', 'password1', 'qwerty123', 'abc12345'];

function validarNome(valor) {
  const nome = String(valor ?? '').replace(/\s+/g, ' ').trim();
  if (nome.length < 2 || nome.length > 80) {
    throw new ErroHttp(400, 'O nome deve ter entre 2 e 80 caracteres.');
  }
  // Só letras (com acento), espaço, apóstrofo, ponto e hífen: barra HTML/scripts no nome.
  if (!/^[\p{L}\p{M}' .-]+$/u.test(nome)) {
    throw new ErroHttp(400, 'O nome contém caracteres inválidos. Use apenas letras.');
  }
  return nome;
}

function validarEmail(valor) {
  const email = String(valor ?? '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(email)) {
    throw new ErroHttp(400, 'Informe um e-mail válido.');
  }
  return email;
}

// bcrypt só considera os 72 primeiros bytes; por isso o limite máximo.
function validarSenha(valor) {
  if (typeof valor !== 'string') throw new ErroHttp(400, 'Informe uma senha.');
  if (valor.length < 8) throw new ErroHttp(400, 'A senha deve ter pelo menos 8 caracteres.');
  if (Buffer.byteLength(valor) > 72) throw new ErroHttp(400, 'A senha deve ter no máximo 72 caracteres.');
  if (!/\p{L}/u.test(valor) || !/\d/.test(valor)) {
    throw new ErroHttp(400, 'A senha deve ter pelo menos uma letra e um número.');
  }
  if (SENHAS_COMUNS.includes(valor.toLowerCase())) {
    throw new ErroHttp(400, 'Essa senha é muito comum. Escolha outra.');
  }
  return valor;
}

module.exports = { validarNome, validarEmail, validarSenha };
