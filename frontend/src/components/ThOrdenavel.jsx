// Cabeçalho de coluna clicável que ordena a tabela.
export default function ThOrdenavel({ campo, rotulo, ordenar, direcao, onOrdenar }) {
  const ativo = ordenar === campo;
  return (
    <th
      className="ordenavel"
      onClick={() => onOrdenar(campo)}
      aria-sort={ativo ? (direcao === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      {rotulo} {ativo ? (direcao === 'asc' ? '▲' : '▼') : ''}
    </th>
  );
}
