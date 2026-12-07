# GustLabel

Aplicação web com cadastro de clientes, login seguro (perfis Admin e Cliente), CRUD de categorias,
produtos e pedidos, dashboard com atualização automática, ordenação e filtros.
Trabalho Integrador de Programação II.

**Tecnologias:** React (Vite) · Node.js + Express · SQLite · JWT + bcrypt

## Pré-requisitos

- Node.js 20 ou superior (recomendado: versão LTS)

Não precisa instalar banco de dados: o SQLite é um arquivo (`database/loja.db`),
criado automaticamente na primeira execução a partir de `database/script.sql`.

## Como rodar

1. **Instalar as dependências:** `npm run instalar`
2. **Configurar o ambiente:** `npm run env` (cria `backend/.env` já com um `JWT_SECRET` aleatório).
   A API se recusa a iniciar se o segredo estiver ausente, curto (menos de 32 caracteres) ou igual ao exemplo.
3. **Criar os usuários iniciais:** `npm run seed`
4. **Iniciar a aplicação:** `npm run dev`

Abra http://localhost:5173 (a API roda em http://localhost:3001).

Para recomeçar do zero, apague `database/loja.db` e rode `npm run seed` de novo.

Já tinha um `database/loja.db` de antes? Não precisa apagar: na primeira execução a API adiciona a
coluna `cor` aos produtos e deduz a cor pelo nome (ex.: "Camisa Básica Preta" → Preta), e também a
coluna `icone` (todo mundo começa como camiseta). O Admin ajusta cor e ícone em **Produtos**.

## Cadastro de clientes

Na tela de login, **Criar cadastro** leva a `/cadastro` (nome, e-mail, senha e confirmação).
Quem se cadastra entra como **Cliente** e já cai na loja. O perfil nunca vem do formulário:
a API sempre cria a conta como `comum`, então ninguém consegue se cadastrar como admin.

Regras da senha (validadas no servidor e mostradas ao vivo na tela): 8 a 72 caracteres, ao menos
uma letra e um número, e fora de uma lista de senhas muito comuns.

## Cores das camisas

Cada produto tem um campo **cor** (Branca, Preta, Cinza, Azul, Vermelha, Verde, Amarela, Laranja,
Rosa, Roxa). A mesma informação pinta a camisa e aparece escrita no card, no carrinho, no
pagamento e nos pedidos, então imagem e texto sempre combinam. A loja também filtra por cor.
As cores ficam em `frontend/src/formatar.js` (código de cada cor) e `backend/src/services/produto.service.js`
(lista aceita pela API); para criar uma cor nova, edite os dois.

## Usuários de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Admin | admin@loja.com | Admin@123 |
| Cliente | cliente@loja.com | Cliente@123 |

## O que cada perfil faz

- **Admin:** gerencia categorias, produtos e pedidos (muda status, exclui), vê o dashboard completo.
- **Cliente (comum):** navega na loja, usa o carrinho, paga e acompanha apenas os próprios pedidos.

## Compra e pagamento fictício

Loja (cards de camisas com busca, categoria e ordenação) → Carrinho (quantidades, remover) →
Pagamento → Confirmação. O pagamento é **simulado**: nada é cobrado e os dados do cartão não são salvos.

| Forma | Resultado |
|---|---|
| Cartão válido | Pedido **pago** na hora |
| Cartão terminado em `0000` | Pagamento **recusado** (simulação), nenhum pedido é criado |
| PIX | Pedido **pago** na hora |
| Boleto | Pedido **pendente** até o Admin marcar como pago |

## Estrutura

```
backend/   API (rotas → controllers → services → repositories, middlewares de auth e perfil)
frontend/  Interface React (páginas, componentes, contexto de autenticação)
database/  script.sql (tabelas e dados iniciais do SQLite)
```

## Segurança

**Login e sessão**
- Senhas com hash bcrypt (custo 12, configurável por `BCRYPT_COST`); nunca ficam em texto puro.
- Sessão com JWT assinado (HS256, algoritmo fixado na verificação), expira em 2 h.
- A cada requisição a API confere no banco se a conta existe e está ativa e lê o perfil de lá:
  conta desativada ou perfil alterado vale na hora, sem esperar o token expirar.
- Ao abrir o app, o frontend confirma o usuário em `GET /api/auth/me`; o perfil exibido vem do servidor,
  não do que estiver salvo no navegador.
- Mesma mensagem para e-mail inexistente, conta inativa e senha errada, e o tempo de resposta também é
  igualado (hash falso), então não dá para descobrir quais e-mails têm conta.

**Contra força bruta**
- 5 senhas erradas seguidas travam aquele e-mail por 15 minutos (resposta 429).
- Limite por IP: 30 tentativas de login a cada 15 min e 10 cadastros por hora.
- Os limites ficam em memória: reiniciar a API zera. Servem para uma instância só; em produção com
  várias instâncias use um armazenamento compartilhado (ex.: Redis).

**Demais proteções**
- Consultas SQL parametrizadas; colunas de ordenação em lista permitida.
- Validação no servidor de tudo que o cliente envia (nome só com letras, e-mail, senha, cor, etc.).
- Cabeçalhos de segurança em toda resposta, corpo da requisição limitado a 20 KB, CORS restrito ao
  endereço do frontend e erros sem detalhes técnicos (JSON malformado vira mensagem amigável).
- Permissões validadas na API (rota direta sem permissão retorna 401/403); o React escapa o que exibe.
- Segredos em `backend/.env` (fora do repositório).

**Limitações conhecidas**
- O token fica no `localStorage` (o React escapa o conteúdo, o que reduz o risco de XSS). Em produção,
  o ideal é cookie `HttpOnly` + HTTPS.
- Não há recuperação de senha por e-mail nem verificação de e-mail no cadastro.
