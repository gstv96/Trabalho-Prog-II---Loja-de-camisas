const repo = require('../repositories/pedido.repository');
const { ErroHttp } = require('../erros');
const { paraId } = require('../utils');

const STATUS = ['pendente', 'pago', 'enviado', 'cancelado'];
const METODOS = ['cartao', 'pix', 'boleto'];

// Pagamento FICTÍCIO: só valida o formato e simula a resposta. Nenhum dado do
// cartão é gravado ou registrado. Cartão terminado em 0000 simula recusa.
function processarPagamento(pagamento) {
  if (!pagamento) return { status: 'pendente', forma: null };

  const metodo = pagamento.metodo;
  if (!METODOS.includes(metodo)) throw new ErroHttp(400, 'Escolha uma forma de pagamento.');

  if (metodo === 'cartao') {
    const numero = String(pagamento.numero || '').replace(/\D/g, '');
    if (numero.length !== 16) throw new ErroHttp(400, 'Número do cartão inválido (16 dígitos).');
    if (String(pagamento.nome || '').trim().length < 3) {
      throw new ErroHttp(400, 'Informe o nome impresso no cartão.');
    }
    const validade = /^(\d{2})\/(\d{2})$/.exec(String(pagamento.validade || '').trim());
    if (!validade || Number(validade[1]) < 1 || Number(validade[1]) > 12) {
      throw new ErroHttp(400, 'Validade inválida. Use o formato MM/AA.');
    }
    const venceEm = new Date(2000 + Number(validade[2]), Number(validade[1]), 1);
    if (venceEm <= new Date()) throw new ErroHttp(400, 'Cartão vencido.');
    if (!/^\d{3,4}$/.test(String(pagamento.cvv || ''))) throw new ErroHttp(400, 'CVV inválido.');
    if (numero.endsWith('0000')) {
      throw new ErroHttp(402, 'Pagamento recusado pela operadora (simulação). Tente outro cartão.');
    }
    return { status: 'pago', forma: 'cartao' };
  }

  if (metodo === 'pix') return { status: 'pago', forma: 'pix' };
  return { status: 'pendente', forma: 'boleto' }; // boleto fica aguardando confirmação
}

function listar(usuario, query) {
  if (query.status && !STATUS.includes(query.status)) {
    throw new ErroHttp(400, 'Status inválido.');
  }
  const admin = usuario.perfil === 'admin';
  return repo.listar({
    usuarioId: admin ? null : usuario.id, // usuário comum só enxerga os próprios pedidos
    status: query.status,
    busca: admin ? query.busca : null,
    ordenar: query.ordenar,
    direcao: query.direcao,
  });
}

async function obter(usuario, id) {
  const pedido = await repo.buscarPorId(paraId(id));
  if (!pedido || (usuario.perfil !== 'admin' && pedido.usuario_id !== usuario.id)) {
    throw new ErroHttp(404, 'Pedido não encontrado.');
  }
  pedido.itens = await repo.listarItens(pedido.id);
  return pedido;
}

async function criar(usuario, body) {
  if (!Array.isArray(body.itens) || body.itens.length === 0) {
    throw new ErroHttp(400, 'Adicione ao menos um item ao pedido.');
  }

  // Junta itens repetidos do mesmo produto e valida cada um.
  const mapa = new Map();
  for (const item of body.itens) {
    const produtoId = Number(item.produto_id);
    const quantidade = Number(item.quantidade);
    if (
      !Number.isInteger(produtoId) || produtoId <= 0 ||
      !Number.isInteger(quantidade) || quantidade <= 0 || quantidade > 100
    ) {
      throw new ErroHttp(400, 'Item inválido: informe o produto e uma quantidade inteira de 1 a 100.');
    }
    mapa.set(produtoId, (mapa.get(produtoId) || 0) + quantidade);
  }
  const itens = [...mapa]
    .map(([produto_id, quantidade]) => ({ produto_id, quantidade }))
    .sort((a, b) => a.produto_id - b.produto_id); // ordem fixa evita deadlock

  const { status, forma } = processarPagamento(body.pagamento);
  const id = await repo.criar(usuario.id, itens, status, forma);
  return obter(usuario, id);
}

async function atualizarStatus(usuario, id, body) {
  const pedidoId = paraId(id);
  if (!STATUS.includes(body.status)) {
    throw new ErroHttp(400, `Status inválido. Use: ${STATUS.join(', ')}.`);
  }
  await repo.atualizarStatus(pedidoId, body.status);
  return obter(usuario, pedidoId);
}

async function remover(usuario, id) {
  const pedido = await obter(usuario, id);
  if (pedido.status !== 'cancelado') {
    throw new ErroHttp(409, 'Cancele o pedido antes de excluí-lo.');
  }
  await repo.remover(pedido.id);
}

module.exports = { listar, obter, criar, atualizarStatus, remover };
