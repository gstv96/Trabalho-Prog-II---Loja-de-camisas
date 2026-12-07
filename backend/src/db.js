require('dotenv').config();
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const pastaBanco = path.join(__dirname, '..', '..', 'database');
const arquivo = process.env.DB_FILE || path.join(pastaBanco, 'loja.db');

const db = new Database(arquivo);
db.pragma('foreign_keys = ON'); // sem isso o SQLite ignora chaves estrangeiras

// Primeira execução: cria as tabelas e os dados iniciais a partir do script.sql.
const jaCriado = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'usuarios'")
  .get();
if (!jaCriado) {
  db.exec(fs.readFileSync(path.join(pastaBanco, 'script.sql'), 'utf8'));
}

// Bancos criados antes do pagamento ganham a coluna nova.
const colunasPedidos = db.prepare('PRAGMA table_info(pedidos)').all();
if (!colunasPedidos.some((c) => c.name === 'forma_pagamento')) {
  db.exec('ALTER TABLE pedidos ADD COLUMN forma_pagamento TEXT');
}

// Bancos criados antes da cor ganham a coluna nova. A cor inicial é deduzida do nome
// (ex.: "Camisa Básica Preta" -> Preta); o admin pode ajustar em Produtos.
const colunasProdutos = db.prepare('PRAGMA table_info(produtos)').all();
if (!colunasProdutos.some((c) => c.name === 'cor')) {
  db.exec("ALTER TABLE produtos ADD COLUMN cor TEXT NOT NULL DEFAULT 'Branca'");
  const palavras = [
    ['branc', 'Branca'], ['pret', 'Preta'], ['cinz', 'Cinza'], ['azul', 'Azul'],
    ['onda', 'Azul'], ['vermelh', 'Vermelha'], ['verde', 'Verde'], ['amarel', 'Amarela'],
    ['laranja', 'Laranja'], ['retr', 'Laranja'], ['rosa', 'Rosa'], ['roxa', 'Roxa'],
  ];
  const atualizar = db.prepare('UPDATE produtos SET cor = ? WHERE nome LIKE ?');
  for (const [palavra, cor] of palavras) atualizar.run(cor, `%${palavra}%`);
}

// Bancos criados antes da escolha de ícone ganham a coluna nova (todo mundo começa como camiseta).
if (!colunasProdutos.some((c) => c.name === 'icone')) {
  db.exec("ALTER TABLE produtos ADD COLUMN icone TEXT NOT NULL DEFAULT 'camiseta'");
}

module.exports = db;
