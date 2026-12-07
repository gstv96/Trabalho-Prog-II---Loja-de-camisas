const router = require('express').Router();
const controller = require('../controllers/dashboard.controller');
const { autenticar } = require('../middlewares/auth');

router.get('/', autenticar, controller.resumo);

module.exports = router;
