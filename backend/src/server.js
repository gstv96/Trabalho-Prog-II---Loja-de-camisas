const { validarConfig } = require('./config');

try {
  validarConfig();
} catch (err) {
  console.error(`\nConfiguração insegura: ${err.message}\n`);
  process.exit(1);
}

const app = require('./app');

const porta = process.env.PORT || 3001;
app.listen(porta, () => console.log(`API rodando em http://localhost:${porta}`));
