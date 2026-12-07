const service = require('../services/dashboard.service');
const { rota } = require('../utils');

exports.resumo = rota(async (req, res) => res.json(await service.resumo(req.usuario)));
