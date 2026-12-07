const { producao } = require('../config');

// Cabeçalhos de proteção para toda resposta da API (equivalente enxuto ao pacote helmet).
function cabecalhosSeguros(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.setHeader('Cache-Control', 'no-store'); // respostas com dados pessoais não ficam em cache
  if (producao) res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
  next();
}

module.exports = { cabecalhosSeguros };
