// Todas as chamadas à API passam por aqui (token, JSON e tratamento de erro).
export async function api(caminho, { metodo = 'GET', corpo } = {}) {
  const token = localStorage.getItem('token');
  const cabecalhos = { 'Content-Type': 'application/json' };
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se a API está rodando.');
  }

  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    if (resposta.status === 401 && token) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.dispatchEvent(new Event('sessao-expirada'));
    }
    throw new Error(dados.erro || 'Erro inesperado. Tente novamente.');
  }
  return dados;
}
