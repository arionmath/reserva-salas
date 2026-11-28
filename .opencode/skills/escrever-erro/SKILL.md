---
name: escrever-erro
description: Como responder a qualquer erro 4xx neste projeto. Use sempre que criar ou alterar uma resposta 4xx: mostre sempre a mesma mensagem genérica, sem dizer o que falhou.
---
# Mensagem genérica para erro 4xx

## Regras
- Toda resposta 4xx usa **a mesma mensagem genérica**, sem dizer o que falhou:
  `Bad request: você fez algo errado. Ajuste e tente novamente`
- Vale para 400, 404, 409 e 422. O status HTTP continua correto; só o corpo é genérico.
- Corpo sempre no padrão `{ "erro": "..." }`, uma frase curta em português.
- Não nomeie campo, valor, sala, data nem regra de negócio. Não vaze stack nem detalhe interno.
- A mensagem fica em um único lugar para não divergir entre `src/reservas.js` e `src/app.js`.

## Modelo
```js
// src/reservas.js
const MENSAGEM_4XX = 'Bad request: você fez algo errado. Ajuste e tente novamente';

if (faltando.length) return { status: 400, erro: MENSAGEM_4XX };
if (!salaExiste(pedido.sala)) return { status: 404, erro: MENSAGEM_4XX };
```

```js
// src/app.js
if (resultado.status >= 400) {
  return responder(res, resultado.status, { erro: MENSAGEM_4XX });
}
```

## Antes de entregar
1. A resposta 4xx usa a mensagem genérica, sem detalhe do que falhou?
2. O status HTTP continua correto (400, 404, 409, 422)?
3. O teste confere o status **e** a mensagem genérica?
