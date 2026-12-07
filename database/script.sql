-- GustLabel (loja de camisas) - script de criação (SQLite)
-- O backend executa este arquivo automaticamente na primeira vez que sobe
-- (cria database/loja.db). Os usuários iniciais (admin e comum) são criados
-- por "npm run seed", porque a senha precisa ser gravada com hash (bcrypt).
-- Use em um banco novo: os INSERTs de exemplo no final não checam duplicidade.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS usuarios (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nome        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  senha_hash  TEXT NOT NULL,
  perfil      TEXT NOT NULL DEFAULT 'comum' CHECK (perfil IN ('admin', 'comum')),
  ativo       INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS categorias (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  nome  TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS produtos (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nome          TEXT NOT NULL,
  descricao     TEXT,
  preco         REAL NOT NULL CHECK (preco >= 0),
  estoque       INTEGER NOT NULL DEFAULT 0 CHECK (estoque >= 0),
  tamanho       TEXT NOT NULL,
  cor           TEXT NOT NULL DEFAULT 'Branca',
  icone         TEXT NOT NULL DEFAULT 'camiseta',
  categoria_id  INTEGER NOT NULL REFERENCES categorias(id)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id),
  data        TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status      TEXT NOT NULL DEFAULT 'pendente'
              CHECK (status IN ('pendente', 'pago', 'enviado', 'cancelado')),
  total       REAL NOT NULL DEFAULT 0,
  forma_pagamento TEXT CHECK (forma_pagamento IN ('cartao', 'pix', 'boleto'))
);

CREATE TABLE IF NOT EXISTS itens_pedido (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id       INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  produto_id      INTEGER NOT NULL REFERENCES produtos(id),
  quantidade      INTEGER NOT NULL CHECK (quantidade > 0),
  preco_unitario  REAL NOT NULL
);

-- Dados iniciais
INSERT INTO categorias (nome) VALUES ('Básica'), ('Estampada'), ('Esportiva');

INSERT INTO produtos (nome, descricao, preco, estoque, tamanho, cor, icone, categoria_id) VALUES
  ('Camisa Básica Branca',  'Algodão, corte reto.',     39.90, 25, 'M',  'Branca',  'camiseta',    1),
  ('Camisa Básica Preta',   'Algodão, corte reto.',     39.90, 30, 'G',  'Preta',   'camiseta',    1),
  ('Camisa Estampada Onda', 'Estampa exclusiva.',       59.90, 12, 'M',  'Azul',    'gola-v',      2),
  ('Camisa Estampada Retrô','Estampa anos 80.',         64.90,  8, 'P',  'Laranja', 'polo',        2),
  ('Camisa Dry Fit Azul',   'Tecido leve para treino.', 79.90, 15, 'G',  'Azul',    'regata',      3),
  ('Camisa Dry Fit Verde',  'Tecido leve para treino.', 79.90,  3, 'GG', 'Verde',   'manga-longa', 3);
