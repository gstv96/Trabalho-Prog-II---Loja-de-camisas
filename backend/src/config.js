// Configuração central: lê o .env e recusa subir com segredo fraco.
require('dotenv').config();

const SEGREDOS_PROIBIDOS = ['troque-por-um-segredo-longo-e-aleatorio', 'secret', 'changeme'];

function validarConfig() {
  const segredo = process.env.JWT_SECRET || '';
  if (segredo.length < 32 || SEGREDOS_PROIBIDOS.includes(segredo)) {
    throw new Error(
      'JWT_SECRET ausente, curto (mínimo 32 caracteres) ou ainda é o valor de exemplo. ' +
        'Apague backend/.env e rode "npm run env" para gerar um segredo aleatório.'
    );
  }
}

module.exports = {
  validarConfig,
  producao: process.env.NODE_ENV === 'production',
  // Custo do bcrypt: cada +1 dobra o tempo de um ataque de força bruta.
  custoBcrypt: Number(process.env.BCRYPT_COST) || 12,
  origemPermitida: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
