const db = require('../db');
const { ordem } = require('../utils');

const COLUNAS = { id: 'id', nome: 'nome' };

function listar({ busca, ordenar, direcao }) {
  const params = [];
  let where = '';
  if (busca) {
    where = 'WHERE nome LIKE ?';
    params.push(`%${busca}%`);
  }
  return db
    .prepare(`SELECT id, nome FROM categorias ${where} ${ordem(ordenar, direcao, COLUNAS, 'nome')}`)
    .all(...params);
}

function buscarPorId(id) {
  return db.prepare('SELECT id, nome FROM categorias WHERE id = ?').get(id) || null;
}

function buscarPorNome(nome) {
  return db.prepare('SELECT id, nome FROM categorias WHERE nome = ?').get(nome) || null;
}

function criar(nome) {
  return Number(db.prepare('INSERT INTO categorias (nome) VALUES (?)').run(nome).lastInsertRowid);
}

function atualizar(id, nome) {
  db.prepare('UPDATE categorias SET nome = ? WHERE id = ?').run(nome, id);
}

function remover(id) {
  db.prepare('DELETE FROM categorias WHERE id = ?').run(id);
}

function contarProdutos(id) {
  return db.prepare('SELECT COUNT(*) AS n FROM produtos WHERE categoria_id = ?').get(id).n;
}

module.exports = { listar, buscarPorId, buscarPorNome, criar, atualizar, remover, contarProdutos };
