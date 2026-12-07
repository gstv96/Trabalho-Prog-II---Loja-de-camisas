const repo = require('../repositories/dashboard.repository');

async function resumo(usuario) {
  if (usuario.perfil === 'admin') {
    const [totais, porStatus, valorVendido, estoqueBaixo] = await Promise.all([
      repo.totais(),
      repo.pedidosPorStatus(),
      repo.valorVendido(),
      repo.estoqueBaixo(),
    ]);
    return { perfil: 'admin', ...totais, valorVendido, pedidosPorStatus: porStatus, estoqueBaixo };
  }

  const [porStatus, totalGasto, produtosDisponiveis] = await Promise.all([
    repo.pedidosPorStatus(usuario.id),
    repo.valorVendido(usuario.id),
    repo.produtosDisponiveis(),
  ]);
  return {
    perfil: 'comum',
    meusPedidos: porStatus.reduce((soma, s) => soma + s.quantidade, 0),
    totalGasto,
    produtosDisponiveis,
    pedidosPorStatus: porStatus,
  };
}

module.exports = { resumo };
