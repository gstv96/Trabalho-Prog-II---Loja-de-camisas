// Cria os usuários iniciais com senha em hash. Rode: npm run seed
const bcrypt = require('bcryptjs');
const repo = require('./repositories/usuario.repository');
const { custoBcrypt } = require('./config');

const iniciais = [
  { nome: 'Administrador', email: 'admin@loja.com', senha: 'Admin@123', perfil: 'admin' },
  { nome: 'Cliente Teste', email: 'cliente@loja.com', senha: 'Cliente@123', perfil: 'comum' },
];

(async () => {
  for (const u of iniciais) {
    if (repo.buscarPorEmail(u.email)) {
      console.log(`Já existe: ${u.email}`);
      continue;
    }
    const senhaHash = await bcrypt.hash(u.senha, custoBcrypt);
    repo.criar({ nome: u.nome, email: u.email, senhaHash, perfil: u.perfil });
    console.log(`Criado: ${u.email} (${u.perfil})`);
  }
})();
