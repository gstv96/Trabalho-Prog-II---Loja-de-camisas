import { corHex } from '../formatar.js';

// Mistura uma cor hexadecimal com preto ou branco (fator de 0 a 1).
function misturar(hex, alvo, fator) {
  const n = parseInt(hex.slice(1), 16);
  const canais = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const [r, g, b] = canais.map((c) => Math.round(c + (alvo - c) * fator));
  return `rgb(${r}, ${g}, ${b})`;
}

const luminosidade = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

// Um desenho (contorno + detalhes) para cada modelo. Todos usam o mesmo quadro de 120x120.
const MODELOS = {
  camiseta: {
    corpo: 'M40 14 16 26 6 50l18 8 6-8v58h60V50l6 8 18-8-10-24-24-12c-4 8-12 12-20 12s-16-4-20-12z',
    detalhes: 'M40 14c4 10 12 14 20 14s16-4 20-14M8.5 45 26.5 53M111.5 45 93.5 53M32 102h56',
  },
  'manga-longa': {
    corpo: 'M40 14 14 28 6 96l16 4 10-40v54h56V60l10 40 16-4-8-68-26-14c-4 8-12 12-20 12s-16-4-20-12z',
    detalhes: 'M40 14c4 10 12 14 20 14s16-4 20-14M7.5 86 23 90M112.5 86 97 90M32 106h56',
  },
  regata: {
    corpo: 'M38 12c2 12 10 18 22 18s20-6 22-18l10 2v24c0 8-6 14-8 20v58H36V58c-2-6-8-12-8-20V14z',
    detalhes: 'M38 12c2 12 10 18 22 18s20-6 22-18M36 106h48',
  },
  polo: {
    corpo: 'M40 14 16 26 6 50l18 8 6-8v58h60V50l6 8 18-8-10-24-24-12c-4 8-12 12-20 12s-16-4-20-12z',
    // gola dobrada, abertura com botões e barra
    detalhes: 'M40 14 52 30l8-6 8 6 12-16M60 24v28M8.5 45 26.5 53M111.5 45 93.5 53M32 106h56',
    botoes: [[60, 36], [60, 46]],
  },
  'gola-v': {
    corpo: 'M40 14 16 26 6 50l18 8 6-8v58h60V50l6 8 18-8-10-24-24-12L60 42z',
    detalhes: 'M40 14 60 42 80 14M8.5 45 26.5 53M111.5 45 93.5 53M32 102h56',
  },
  cropped: {
    corpo: 'M40 14 16 26 6 50l18 8 6-8v26h60V50l6 8 18-8-10-24-24-12c-4 8-12 12-20 12s-16-4-20-12z',
    detalhes: 'M40 14c4 10 12 14 20 14s16-4 20-14M8.5 45 26.5 53M111.5 45 93.5 53M32 72h56',
  },
};

// Camiseta desenhada em SVG. O preenchimento é EXATAMENTE a cor do cadastro (a mesma que
// aparece por escrito embaixo, no card, no carrinho e no pedido). Só o contorno e os
// detalhes variam de tom, para a camisa branca não sumir e a preta continuar legível.
export default function CamisaIcone({ cor, icone = 'camiseta', tamanho = 96 }) {
  const base = corHex(cor);
  const modelo = MODELOS[icone] || MODELOS.camiseta;
  const escura = luminosidade(base) < 0.25;
  const contorno = escura ? misturar(base, 255, 0.3) : misturar(base, 0, 0.35);
  const detalhe = escura ? misturar(base, 255, 0.22) : misturar(base, 0, 0.2);

  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 120 120"
      role="img"
      aria-label={cor ? `Camisa ${cor.toLowerCase()}` : 'Camisa'}
    >
      <path d={modelo.corpo} fill={base} stroke={contorno} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={modelo.detalhes} fill="none" stroke={detalhe} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {modelo.botoes?.map(([x, y]) => (
        <circle key={y} cx={x} cy={y} r="2" fill={detalhe} />
      ))}
    </svg>
  );
}
