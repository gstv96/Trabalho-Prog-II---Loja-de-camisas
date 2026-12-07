const service = require('../services/categoria.service');
const { rota } = require('../utils');

exports.listar = rota(async (req, res) => res.json(await service.listar(req.query)));
exports.obter = rota(async (req, res) => res.json(await service.obter(req.params.id)));
exports.criar = rota(async (req, res) => res.status(201).json(await service.criar(req.body)));
exports.atualizar = rota(async (req, res) =>
  res.json(await service.atualizar(req.params.id, req.body))
);
exports.remover = rota(async (req, res) => {
  await service.remover(req.params.id);
  res.status(204).end();
});
