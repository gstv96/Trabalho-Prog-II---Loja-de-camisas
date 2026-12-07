import { createContext, useContext, useEffect, useState } from 'react';

const CarrinhoContext = createContext(null);

function lerCarrinho() {
  try {
    return JSON.parse(localStorage.getItem('carrinho_v2')) || [];
  } catch {
    return [];
  }
}

export function CarrinhoProvider({ children }) {
  const [itens, setItens] = useState(lerCarrinho);

  useEffect(() => {
    localStorage.setItem('carrinho_v2', JSON.stringify(itens));
  }, [itens]);

  function adicionar(produto, quantidade = 1) {
    setItens((atual) => {
      const existente = atual.find((i) => i.id === produto.id);
      const nova = Math.min((existente ? existente.quantidade : 0) + quantidade, produto.estoque);
      const linha = {
        id: produto.id,
        nome: produto.nome,
        tamanho: produto.tamanho,
        cor: produto.cor,
        icone: produto.icone,
        preco: produto.preco,
        estoque: produto.estoque,
        quantidade: nova,
      };
      return existente ? atual.map((i) => (i.id === produto.id ? linha : i)) : [...atual, linha];
    });
  }

  function alterar(id, quantidade) {
    setItens((atual) =>
      atual.map((i) =>
        i.id === id ? { ...i, quantidade: Math.max(1, Math.min(quantidade, i.estoque)) } : i
      )
    );
  }

  const remover = (id) => setItens((atual) => atual.filter((i) => i.id !== id));
  const limpar = () => setItens([]);

  const quantidadeTotal = itens.reduce((soma, i) => soma + i.quantidade, 0);
  const total = itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0);

  return (
    <CarrinhoContext.Provider
      value={{ itens, adicionar, alterar, remover, limpar, quantidadeTotal, total }}
    >
      {children}
    </CarrinhoContext.Provider>
  );
}

export const useCarrinho = () => useContext(CarrinhoContext);
