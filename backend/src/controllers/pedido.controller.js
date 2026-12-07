const service = require('../services/pedido.service');
const { rota } = require('../utils');

exports.listar = rota(async (req, res) => res.json(await service.listar(req.usuario, req.query)));
exports.obter = rota(async (req, res) => res.json(await service.obter(req.usuario, req.params.id)));
exports.criar = rota(async (req, res) =>
  res.status(201).json(await service.criar(req.usuario, req.body))
);
exports.atualizarStatus = rota(async (req, res) =>
  res.json(await service.atualizarStatus(req.usuario, req.params.id, req.body))
);
exports.remover = rota(async (req, res) => {
  await service.remover(req.usuario, req.params.id);
  res.status(204).end();
});
