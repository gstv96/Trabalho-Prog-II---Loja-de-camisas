const db = require('../db');

function totais() {
  return db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM produtos)   AS produtos,
              (SELECT COUNT(*) FROM categorias) AS categorias,
              (SELECT COUNT(*) FROM pedidos)    AS pedidos,
              (SELECT COUNT(*) FROM usuarios)   AS usuarios`
    )
    .get();
}

function pedidosPorStatus(usuarioId) {
  return db
    .prepare(
      `SELECT status, COUNT(*) AS quantidade
       FROM pedidos
       ${usuarioId ? 'WHERE usuario_id = ?' : ''}
       GROUP BY status`
    )
    .all(...(usuarioId ? [usuarioId] : []));
}

// Soma dos pedidos pagos ou enviados (cancelados e pendentes não contam).
function valorVendido(usuarioId) {
  return db
    .prepare(
      `SELECT ROUND(COALESCE(SUM(total), 0), 2) AS valor
       FROM pedidos
       WHERE status IN ('pago', 'enviado') ${usuarioId ? 'AND usuario_id = ?' : ''}`
    )
    .get(...(usuarioId ? [usuarioId] : [])).valor;
}

function estoqueBaixo() {
  return db
    .prepare(
      `SELECT id, nome, tamanho, estoque
       FROM produtos
       WHERE estoque <= 5
       ORDER BY estoque, nome
       LIMIT 5`
    )
    .all();
}

function produtosDisponiveis() {
  return db.prepare('SELECT COUNT(*) AS n FROM produtos WHERE estoque > 0').get().n;
}

module.exports = { totais, pedidosPorStatus, valorVendido, estoqueBaixo, produtosDisponiveis };
