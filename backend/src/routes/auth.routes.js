const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const { autenticar } = require('../middlewares/auth');
const { limitarPorIp } = require('../middlewares/limitador');

// Teto de tentativas por IP (além do bloqueio por e-mail feito no serviço de login).
const limiteLogin = limitarPorIp({
  janelaMs: 15 * 60 * 1000,
  max: 30,
  mensagem: 'Muitas tentativas de login. Aguarde alguns minutos.',
});
const limiteCadastro = limitarPorIp({
  janelaMs: 60 * 60 * 1000,
  max: 10,
  mensagem: 'Muitos cadastros feitos deste dispositivo. Tente novamente mais tarde.',
});

router.post('/login', limiteLogin, controller.login);
router.post('/registro', limiteCadastro, controller.registrar);
router.get('/me', autenticar, controller.perfil);

module.exports = router;
