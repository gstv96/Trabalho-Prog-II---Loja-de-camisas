const repo = require('../repositories/categoria.repository');
const { ErroHttp } = require('../erros');
const { paraId } = require('../utils');

function validarNome(nome) {
  const n = String(nome || '').trim();
  if (n.length < 2 || n.length > 80) {
    throw new ErroHttp(400, 'O nome da categoria deve ter entre 2 e 80 caracteres.');
  }
  return n;
}

const listar = (query) => repo.listar(query);

async function obter(id) {
  const categoria = await repo.buscarPorId(paraId(id));
  if (!categoria) throw new ErroHttp(404, 'Categoria não encontrada.');
  return categoria;
}

async function criar(body) {
  const nome = validarNome(body.nome);
  if (await repo.buscarPorNome(nome)) {
    throw new ErroHttp(409, 'Já existe uma categoria com esse nome.');
  }
  return obter(await repo.criar(nome));
}

async function atualizar(id, body) {
  const atual = await obter(id);
  const nome = validarNome(body.nome);
  const existente = await repo.buscarPorNome(nome);
  if (existente && existente.id !== atual.id) {
    throw new ErroHttp(409, 'Já existe uma categoria com esse nome.');
  }
  await repo.atualizar(atual.id, nome);
  return obter(atual.id);
}

async function remover(id) {
  const atual = await obter(id);
  if ((await repo.contarProdutos(atual.id)) > 0) {
    throw new ErroHttp(409, 'Não é possível excluir: existem produtos nesta categoria.');
  }
  await repo.remover(atual.id);
}

module.exports = { listar, obter, criar, atualizar, remover };
