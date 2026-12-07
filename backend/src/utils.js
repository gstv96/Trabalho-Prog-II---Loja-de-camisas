const { ErroHttp } = require('./erros');

// Converte um parâmetro de rota em id inteiro positivo.
function paraId(valor) {
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0) throw new ErroHttp(400, 'Identificador inválido.');
  return n;
}

// Monta o ORDER BY usando apenas colunas da lista permitida (evita SQL injection).
function ordem(ordenar, direcao, colunas, padrao, direcaoPadrao = 'asc') {
  const coluna = Object.hasOwn(colunas, ordenar) ? colunas[ordenar] : colunas[padrao];
  const dir = String(direcao || direcaoPadrao).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `ORDER BY ${coluna} ${dir}`;
}

// Encaminha erros de funções async para o tratador central.
const rota = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

module.exports = { paraId, ordem, rota };
