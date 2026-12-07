// Cria backend/.env a partir do exemplo, já com um JWT_SECRET aleatório (npm run env).
const fs = require('fs');
const crypto = require('crypto');

const destino = 'backend/.env';
if (fs.existsSync(destino)) {
  console.log('backend/.env já existe (nada foi alterado).');
  process.exit(0);
}

const segredo = crypto.randomBytes(48).toString('hex');
const conteudo = fs
  .readFileSync('backend/.env.example', 'utf8')
  .replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${segredo}`);
fs.writeFileSync(destino, conteudo);
console.log('Criado backend/.env com um JWT_SECRET aleatório.');
