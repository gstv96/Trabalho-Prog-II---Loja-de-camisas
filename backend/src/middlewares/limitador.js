// Limites de tentativas guardados em memória (suficiente para uma instância só).
const { ErroHttp } = require('../erros');

function agora() {
  return Date.now();
}

// Limita quantas requisições cada IP pode fazer numa janela de tempo.
function limitarPorIp({ janelaMs, max, mensagem }) {
  const contadores = new Map(); // ip -> { n, expira }
  setInterval(() => {
    for (const [ip, c] of contadores) if (c.expira <= agora()) contadores.delete(ip);
  }, janelaMs).unref();

  return (req, res, next) => {
    const atual = contadores.get(req.ip);
    if (!atual || atual.expira <= agora()) {
      contadores.set(req.ip, { n: 1, expira: agora() + janelaMs });
      return next();
    }
    atual.n += 1;
    if (atual.n > max) {
      res.setHeader('Retry-After', Math.ceil((atual.expira - agora()) / 1000));
      return next(new ErroHttp(429, mensagem));
    }
    next();
  };
}

// Bloqueio temporário por conta: após N senhas erradas seguidas, o e-mail fica travado.
const MAX_FALHAS = 5;
const BLOQUEIO_MS = 15 * 60 * 1000;
const falhas = new Map(); // email -> { n, bloqueadoAte }

function minutosRestantes(email) {
  const f = falhas.get(email);
  return f && f.bloqueadoAte > agora() ? Math.ceil((f.bloqueadoAte - agora()) / 60000) : 0;
}

function registrarFalha(email) {
  const f = falhas.get(email) || { n: 0, bloqueadoAte: 0 };
  if (f.bloqueadoAte && f.bloqueadoAte <= agora()) f.n = 0; // bloqueio antigo já venceu
  f.n += 1;
  if (f.n >= MAX_FALHAS) f.bloqueadoAte = agora() + BLOQUEIO_MS;
  falhas.set(email, f);
}

const limparFalhas = (email) => falhas.delete(email);

module.exports = { limitarPorIp, minutosRestantes, registrarFalha, limparFalhas, MAX_FALHAS };
