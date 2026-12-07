const router = require('express').Router();
const controller = require('../controllers/pedido.controller');
const { autenticar, exigirPerfil } = require('../middlewares/auth');

router.use(autenticar);
router.get('/', controller.listar);
router.post('/', controller.criar);
router.get('/:id', controller.obter);
router.put('/:id/status', exigirPerfil('admin'), controller.atualizarStatus);
router.delete('/:id', exigirPerfil('admin'), controller.remover);

module.exports = router;
