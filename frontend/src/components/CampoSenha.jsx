import { useState } from 'react';

// Campo de senha com botão para mostrar/ocultar o texto digitado.
export default function CampoSenha({ rotulo, valor, onMudar, autoComplete, id, ...resto }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <label htmlFor={id}>
      {rotulo}
      <span className="campo-senha">
        <input
          id={id}
          type={visivel ? 'text' : 'password'}
          value={valor}
          onChange={(e) => onMudar(e.target.value)}
          autoComplete={autoComplete}
          {...resto}
        />
        <button
          type="button"
          className="mostrar-senha"
          onClick={() => setVisivel(!visivel)}
          aria-pressed={visivel}
        >
          {visivel ? 'Ocultar' : 'Mostrar'}
        </button>
      </span>
    </label>
  );
}
