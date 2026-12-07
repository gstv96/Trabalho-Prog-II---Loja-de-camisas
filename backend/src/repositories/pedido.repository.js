const db = require('../db');
const { ordem } = require('../utils');
const { ErroHttp } = require('../erros');

const COLUNAS = {
  id: 'pe.id',
  data: 'pe.data',
  total: 'pe.total',
  status: 'pe.status',
  cliente: 'u.nome',
};

// A data sai em formato ISO (UTC) para o navegador converter para o horário local.
const SELECT = `
  SELECT pe.id, pe.usuario_id, u.nome AS cliente,
         strftime('%Y-%m-%dT%H:%M:%SZ', pe.data) AS data,
         pe.status, pe.total, pe.forma_pagamento
  FROM pedidos pe
  JOIN usuarios u ON u.id = pe.usuario_id`;

function listar({ usuarioId, status, busca, ordenar, direcao }) {
  const condicoes = [];
  const params = [];
  if (usuarioId) {
    condicoes.push('pe.usuario_id = ?');
    params.push(usuarioId);
  }
  if (status) {
    condicoes.push('pe.status = ?');
    params.push(status);
  }
  if (busca) {
    condicoes.push('u.nome LIKE ?');
    params.push(`%${busca}%`);
  }
  const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
  return db
    .prepare(`${SELECT} ${where} ${ordem(ordenar, direcao, COLUNAS, 'data', 'desc')}`)
    .all(...params);
}

function buscarPorId(id) {
  return db.prepare(`${SELECT} WHERE pe.id = ?`).get(id) || null;
}

function listarItens(pedidoId) {
  return db
    .prepare(
      `SELECT i.id, i.produto_id, pr.nome AS produto, pr.tamanho, pr.cor, i.quantidade, i.preco_unitario
       FROM itens_pedido i
       JOIN produtos pr ON pr.id = i.produto_id
       WHERE i.pedido_id = ?
       ORDER BY i.id`
    )
    .all(pedidoId);
}

// Cria o pedido, os itens e baixa o estoque numa única transação:
// se qualquer passo lançar erro, nada é gravado.
const criar = db.transaction((usuarioId, itens, status, formaPagamento) => {
  let total = 0;
  const linhas = [];
  for (const item of itens) {
    const produto = db
      .prepare('SELECT id, nome, preco, estoque FROM produtos WHERE id = ?')
      .get(item.produto_id);
    if (!produto) throw new ErroHttp(400, `Produto ${item.produto_id} não encontrado.`);
    if (produto.estoque < item.quantidade) {
      throw new ErroHttp(
        409,
        `Estoque insuficiente para "${produto.nome}" (disponível: ${produto.estoque}).`
      );
    }
    total += produto.preco * item.quantidade;
    linhas.push({ ...item, preco: produto.preco });
  }

  const res = db
    .prepare('INSERT INTO pedidos (usuario_id, total, status, forma_pagamento) VALUES (?, ?, ?, ?)')
    .run(usuarioId, Math.round(total * 100) / 100, status, formaPagamento);
  const pedidoId = Number(res.lastInsertRowid);

  for (const l of linhas) {
    db.prepare(
      'INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)'
    ).run(pedidoId, l.produto_id, l.quantidade, l.preco);
    db.prepare('UPDATE produtos SET estoque = estoque - ? WHERE id = ?').run(
      l.quantidade,
      l.produto_id
    );
  }
  return pedidoId;
});

// Muda o status; ao cancelar, devolve os itens ao estoque (transação).
const atualizarStatus = db.transaction((id, novoStatus) => {
  const pedido = db.prepare('SELECT id, status FROM pedidos WHERE id = ?').get(id);
  if (!pedido) throw new ErroHttp(404, 'Pedido não encontrado.');
  if (pedido.status === 'cancelado') {
    throw new ErroHttp(409, 'Pedido cancelado não pode ser alterado.');
  }
  if (novoStatus === 'cancelado') {
    for (const item of listarItens(id)) {
      db.prepare('UPDATE produtos SET estoque = estoque + ? WHERE id = ?').run(
        item.quantidade,
        item.produto_id
      );
    }
  }
  db.prepare('UPDATE pedidos SET status = ? WHERE id = ?').run(novoStatus, id);
});

function remover(id) {
  db.prepare('DELETE FROM pedidos WHERE id = ?').run(id); // itens saem por ON DELETE CASCADE
}

module.exports = { listar, buscarPorId, listarItens, criar, atualizarStatus, remover };
