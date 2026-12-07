const db = require('../db');
const { ordem } = require('../utils');

const COLUNAS = {
  id: 'p.id',
  nome: 'p.nome',
  preco: 'p.preco',
  estoque: 'p.estoque',
  tamanho: 'p.tamanho',
  cor: 'p.cor',
  categoria: 'c.nome',
};

const SELECT = `
  SELECT p.id, p.nome, p.descricao, p.preco, p.estoque, p.tamanho, p.cor, p.icone,
         p.categoria_id, c.nome AS categoria
  FROM produtos p
  JOIN categorias c ON c.id = p.categoria_id`;

function listar({ busca, categoriaId, cor, ordenar, direcao }) {
  const condicoes = [];
  const params = [];
  if (busca) {
    condicoes.push('(p.nome LIKE ? OR p.descricao LIKE ?)');
    params.push(`%${busca}%`, `%${busca}%`);
  }
  if (categoriaId) {
    condicoes.push('p.categoria_id = ?');
    params.push(categoriaId);
  }
  if (cor) {
    condicoes.push('p.cor = ?');
    params.push(cor);
  }
  const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
  return db
    .prepare(`${SELECT} ${where} ${ordem(ordenar, direcao, COLUNAS, 'nome')}`)
    .all(...params);
}

function buscarPorId(id) {
  return db.prepare(`${SELECT} WHERE p.id = ?`).get(id) || null;
}

function criar(p) {
  const res = db
    .prepare(
      `INSERT INTO produtos (nome, descricao, preco, estoque, tamanho, cor, icone, categoria_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(p.nome, p.descricao, p.preco, p.estoque, p.tamanho, p.cor, p.icone, p.categoriaId);
  return Number(res.lastInsertRowid);
}

function atualizar(id, p) {
  db.prepare(
    `UPDATE produtos
     SET nome = ?, descricao = ?, preco = ?, estoque = ?, tamanho = ?, cor = ?, icone = ?, categoria_id = ?
     WHERE id = ?`
  ).run(p.nome, p.descricao, p.preco, p.estoque, p.tamanho, p.cor, p.icone, p.categoriaId, id);
}

function remover(id) {
  db.prepare('DELETE FROM produtos WHERE id = ?').run(id);
}

function contarVendas(id) {
  return db.prepare('SELECT COUNT(*) AS n FROM itens_pedido WHERE produto_id = ?').get(id).n;
}

module.exports = { listar, buscarPorId, criar, atualizar, remover, contarVendas };
