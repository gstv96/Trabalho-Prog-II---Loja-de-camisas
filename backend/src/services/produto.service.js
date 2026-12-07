const repo = require('../repositories/produto.repository');
const categoriaRepo = require('../repositories/categoria.repository');
const { ErroHttp } = require('../erros');
const { paraId } = require('../utils');

const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG', 'XG'];
// Lista única de cores aceitas (o frontend tem o mesmo conjunto, com o código de cada cor).
const CORES = ['Branca', 'Preta', 'Cinza', 'Azul', 'Vermelha', 'Verde', 'Amarela', 'Laranja', 'Rosa', 'Roxa'];
// Ícones de modelo aceitos (o frontend desenha cada um em CamisaIcone.jsx).
const ICONES = ['camiseta', 'manga-longa', 'regata', 'polo', 'gola-v', 'cropped'];
const vazio = (v) => v === undefined || v === null || v === '';

async function validar(b) {
  const nome = String(b.nome || '').trim();
  if (nome.length < 2 || nome.length > 120) {
    throw new ErroHttp(400, 'O nome do produto deve ter entre 2 e 120 caracteres.');
  }

  const preco = Number(b.preco);
  if (vazio(b.preco) || !Number.isFinite(preco) || preco < 0 || preco > 99999999) {
    throw new ErroHttp(400, 'Informe um preço válido (maior ou igual a zero).');
  }

  const estoque = Number(b.estoque);
  if (vazio(b.estoque) || !Number.isInteger(estoque) || estoque < 0) {
    throw new ErroHttp(400, 'O estoque deve ser um número inteiro maior ou igual a zero.');
  }

  const tamanho = String(b.tamanho || '').toUpperCase();
  if (!TAMANHOS.includes(tamanho)) {
    throw new ErroHttp(400, `Tamanho inválido. Use um destes: ${TAMANHOS.join(', ')}.`);
  }

  if (!CORES.includes(b.cor)) {
    throw new ErroHttp(400, `Cor inválida. Use uma destas: ${CORES.join(', ')}.`);
  }

  // Quem não manda ícone (ex.: chamada antiga da API) fica com a camiseta comum.
  const icone = vazio(b.icone) ? 'camiseta' : b.icone;
  if (!ICONES.includes(icone)) {
    throw new ErroHttp(400, `Ícone inválido. Use um destes: ${ICONES.join(', ')}.`);
  }

  const categoriaId = Number(b.categoria_id);
  if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
    throw new ErroHttp(400, 'Selecione uma categoria.');
  }
  if (!(await categoriaRepo.buscarPorId(categoriaId))) {
    throw new ErroHttp(400, 'A categoria selecionada não existe.');
  }

  return {
    nome,
    descricao: String(b.descricao || '').trim() || null,
    preco: Math.round(preco * 100) / 100,
    estoque,
    tamanho,
    cor: b.cor,
    icone,
    categoriaId,
  };
}

function listar(query) {
  const categoriaId = Number(query.categoria_id);
  return repo.listar({
    busca: query.busca,
    categoriaId: Number.isInteger(categoriaId) && categoriaId > 0 ? categoriaId : null,
    cor: CORES.includes(query.cor) ? query.cor : null,
    ordenar: query.ordenar,
    direcao: query.direcao,
  });
}

async function obter(id) {
  const produto = await repo.buscarPorId(paraId(id));
  if (!produto) throw new ErroHttp(404, 'Produto não encontrado.');
  return produto;
}

async function criar(body) {
  return obter(await repo.criar(await validar(body)));
}

async function atualizar(id, body) {
  const atual = await obter(id);
  await repo.atualizar(atual.id, await validar(body));
  return obter(atual.id);
}

async function remover(id) {
  const atual = await obter(id);
  if ((await repo.contarVendas(atual.id)) > 0) {
    throw new ErroHttp(409, 'Este produto já aparece em pedidos e não pode ser excluído.');
  }
  await repo.remover(atual.id);
}

module.exports = { listar, obter, criar, atualizar, remover };
