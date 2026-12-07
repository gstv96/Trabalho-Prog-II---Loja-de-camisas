// Erro com código HTTP, usado nas camadas de serviço.
class ErroHttp extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

module.exports = { ErroHttp };
