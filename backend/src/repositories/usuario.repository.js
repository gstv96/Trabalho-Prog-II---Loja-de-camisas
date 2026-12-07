const db = require('../db');

// Camada de acesso a dados: só SQL aqui, sempre parametrizado (?).
function buscarPorEmail(email) {
  return (
    db
      .prepare('SELECT id, nome, email, senha_hash, perfil, ativo FROM usuarios WHERE email = ?')
      .get(email) || null
  );
}

function buscarPorId(id) {
  return (
    db.prepare('SELECT id, nome, email, perfil, ativo FROM usuarios WHERE id = ?').get(id) || null
  );
}

function criar({ nome, email, senhaHash, perfil }) {
  const res = db
    .prepare('INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES (?, ?, ?, ?)')
    .run(nome, email, senhaHash, perfil);
  return Number(res.lastInsertRowid);
}

module.exports = { buscarPorEmail, buscarPorId, criar };
