const router = require('express').Router();
const controller = require('../controllers/categoria.controller');
const { autenticar, exigirPerfil } = require('../middlewares/auth');

router.use(autenticar);
router.get('/', controller.listar);
router.get('/:id', controller.obter);
router.post('/', exigirPerfil('admin'), controller.criar);
router.put('/:id', exigirPerfil('admin'), controller.atualizar);
router.delete('/:id', exigirPerfil('admin'), controller.remover);

module.exports = router;
