const { ErroHttp } = require('../erros');

// Tratador central de erros: devolve sempre { erro: "mensagem" }, sem detalhes técnicos.
function tratarErros(err, req, res, next) {
  if (err instanceof ErroHttp) {
    return res.status(err.status).json({ erro: err.message });
  }
  // Erros do leitor de JSON do Express (corpo malformado ou grande demais).
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'Os dados enviados não estão em um formato válido.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Os dados enviados são grandes demais.' });
  }
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor. Tente novamente mais tarde.' });
}

module.exports = { tratarErros };
