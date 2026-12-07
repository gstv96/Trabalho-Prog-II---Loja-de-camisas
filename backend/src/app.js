const express = require('express');
const cors = require('cors');
const { origemPermitida } = require('./config');
const { cabecalhosSeguros } = require('./middlewares/seguranca');
const { tratarErros } = require('./middlewares/erros');

const app = express();
app.disable('x-powered-by'); // não anuncia que é Express
app.use(cabecalhosSeguros);
app.use(cors({ origin: origemPermitida }));
app.use(express.json({ limit: '20kb' })); // corpo pequeno: nada aqui precisa de mais

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/categorias', require('./routes/categoria.routes'));
app.use('/api/produtos', require('./routes/produto.routes'));
app.use('/api/pedidos', require('./routes/pedido.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
app.use(tratarErros);

module.exports = app;
