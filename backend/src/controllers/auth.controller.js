const service = require('../services/auth.service');
const { rota } = require('../utils');

exports.login = rota(async (req, res) => res.json(await service.login(req.body || {})));
exports.registrar = rota(async (req, res) =>
  res.status(201).json(await service.registrar(req.body || {}))
);
exports.perfil = rota(async (req, res) => res.json(service.perfil(req.usuario.id)));
