import { useState } from 'react';

// Controla qual coluna está ordenando a tabela e em que direção.
export function useOrdenacao(campoInicial, direcaoInicial = 'asc') {
  const [ordenar, setOrdenar] = useState(campoInicial);
  const [direcao, setDirecao] = useState(direcaoInicial);

  function alternar(campo) {
    if (campo === ordenar) {
      setDirecao((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrdenar(campo);
      setDirecao('asc');
    }
  }

  return { ordenar, direcao, alternar };
}
