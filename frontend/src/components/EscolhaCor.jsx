import { CORES, NOMES_CORES } from '../formatar.js';

// Grupo de amostras de cor (radio buttons estilizados, funcionam com teclado).
// Com "permitirTodas", a primeira opção limpa o filtro (valor vazio).
export default function EscolhaCor({ legenda, valor, onMudar, permitirTodas = false, nome = 'cor' }) {
  return (
    <fieldset className="escolha-cor">
      <legend>{legenda}</legend>
      <div className="amostras">
        {permitirTodas && (
          <label className="amostra-todas">
            <input type="radio" name={nome} checked={valor === ''} onChange={() => onMudar('')} className="so-leitor" />
            <span>Todas</span>
          </label>
        )}
        {NOMES_CORES.map((c) => (
          <label className="amostra" key={c} title={c}>
            <input type="radio" name={nome} checked={valor === c} onChange={() => onMudar(c)} className="so-leitor" />
            <span className="amostra-cor" style={{ background: CORES[c] }} />
            <span className="so-leitor">{c}</span>
          </label>
        ))}
      </div>
      {valor && <p className="suave pequeno cor-escolhida">Cor selecionada: <strong>{valor}</strong></p>}
    </fieldset>
  );
}
