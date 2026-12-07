import { useId } from 'react';

// Logo da GustLabel, no estilo de selo de brechó / etiqueta de roupa antiga:
// borda com pontilhado de costura, texto em arco e uma camiseta no meio.
// O mesmo desenho existe como arquivo solto em public/logo-gustlabel.svg.
export function Selo({
  tamanho = 180,
  tinta = '#231f1a',
  fundo = '#f4ead5',
  destaque = '#e9b949',
  acento = '#c0412b',
}) {
  // ids únicos, para o selo poder aparecer mais de uma vez na mesma página
  const base = useId().replace(/:/g, '');
  const idTopo = `arco-topo-${base}`;
  const idBase = `arco-base-${base}`;

  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 200 200" role="img" aria-label="GustLabel, camisas, desde 2026">
  <circle cx="100" cy="100" r="96" fill={fundo} stroke={tinta} strokeWidth="4" />
  <circle cx="100" cy="100" r="88" fill="none" stroke={tinta} strokeWidth="1.6" strokeDasharray="5 4" />
  <circle cx="100" cy="100" r="62" fill={destaque} stroke={tinta} strokeWidth="3" />
  <path id={idTopo} d="M34 100A66 66 0 0 1 166 100" fill="none" />
  <path id={idBase} d="M18 100A82 82 0 0 0 182 100" fill="none" />
  <text fontFamily="'Alfa Slab One', Rockwell, 'Courier New', serif" fontSize="25" letterSpacing="1.5" textAnchor="middle" fill={tinta}>
    <textPath href={`#${idTopo}`} startOffset="50%">GUSTLABEL</textPath>
  </text>
  <text fontFamily="'Alfa Slab One', Rockwell, 'Courier New', serif" fontSize="12.5" letterSpacing="2.2" textAnchor="middle" fill={tinta}>
    <textPath href={`#${idBase}`} startOffset="50%">CAMISAS · EST. 2026</textPath>
  </text>
  <circle cx="24" cy="100" r="3.5" fill={acento} />
  <circle cx="176" cy="100" r="3.5" fill={acento} />
  <g transform="translate(100 103) scale(.8) translate(-60 -62)">
    <path d="M40 14 16 26 6 50l18 8 6-8v58h60V50l6 8 18-8-10-24-24-12c-4 8-12 12-20 12s-16-4-20-12z" fill={fundo} stroke={tinta} strokeWidth="3.5" strokeLinejoin="round" />
    <text x="60" y="76" fontFamily="'Alfa Slab One', Rockwell, 'Courier New', serif" fontSize="36" textAnchor="middle" fill={acento}>G</text>
  </g>
    </svg>
  );
}

// Versão pequena para o topo do site: etiqueta costurada com um G + o nome.
export function Marca() {
  return (
    <span className="marca">
      <svg className="marca-etiqueta" width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
        <rect x="1" y="1" width="28" height="22" rx="3" fill="#e9b949" stroke="#231f1a" strokeWidth="1.5" />
        <rect x="4" y="4" width="22" height="16" rx="1.5" fill="none" stroke="#231f1a" strokeWidth="1" strokeDasharray="2 1.6" />
        <text x="15" y="18" textAnchor="middle" fontFamily="'Alfa Slab One', Rockwell, serif" fontSize="15" fill="#231f1a">G</text>
      </svg>
      <span className="marca-nome">GustLabel</span>
    </span>
  );
}
