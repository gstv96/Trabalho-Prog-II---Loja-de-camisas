export const moeda = (v) =>
  Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const dataHora = (v) => new Date(v).toLocaleString('pt-BR');

export const STATUS = ['pendente', 'pago', 'enviado', 'cancelado'];
export const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG', 'XG'];

export const NOMES_PAGAMENTO = { cartao: 'Cartão de crédito', pix: 'PIX', boleto: 'Boleto' };

// Fonte única das cores: o nome aparece no texto e o código pinta a camisa.
// A lista de nomes é a mesma aceita pela API (backend/src/services/produto.service.js).
export const CORES = {
  Branca: '#f8f8f6',
  Preta: '#1c1c1e',
  Cinza: '#9ca3af',
  Azul: '#2563eb',
  Vermelha: '#dc2626',
  Verde: '#16a34a',
  Amarela: '#facc15',
  Laranja: '#f97316',
  Rosa: '#ec4899',
  Roxa: '#7c3aed',
};

export const NOMES_CORES = Object.keys(CORES);
export const corHex = (nome) => CORES[nome] || '#c4c8d4';

// Modelos de camisa que o admin pode escolher no cadastro. A chave é o que vai pro banco;
// o desenho de cada um está em components/CamisaIcone.jsx. Mesma lista do backend.
export const ICONES = {
  camiseta: 'Camiseta',
  'manga-longa': 'Manga longa',
  regata: 'Regata',
  polo: 'Polo',
  'gola-v': 'Gola V',
  cropped: 'Cropped',
};
export const CHAVES_ICONES = Object.keys(ICONES);

export const ROTULO_PERFIL = { admin: 'Administrador', comum: 'Cliente' };
