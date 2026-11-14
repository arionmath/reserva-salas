Sua revisão está muito boa. Os pontos levantados identificam problemas reais de especificação, principalmente inconsistências que poderiam levar a uma implementação aparentemente correta, mas incompatível com a regra de negócio.

Minha recomendação é consolidar tudo em uma nova versão da SPEC, eliminando as definições pendentes e transformando as decisões em requisitos verificáveis.

Abaixo está a versão que eu adotaria como SPEC-002 · Cancelar Reserva — pronta para implementação.

# SPEC-002 · Cancelar Reserva

- Situação: Em revisão
- Dono: Coordenação do curso

## 1. Objetivo

Permitir que professores e coordenadores cancelem reservas existentes, respeitando a antecedência mínima de 24 horas antes do início da reserva.

O cancelamento deverá:

- Alterar o status da reserva para `cancelada`.
- Registrar o motivo do cancelamento.
- Registrar a data e hora do cancelamento.
- Liberar imediatamente o horário e a sala para novas reservas.
- Preservar o registro da reserva cancelada para consulta e histórico.

## 2. Problema

Quando um professor precisa cancelar uma reserva, a ausência de um processo adequado pode gerar:

- Salas bloqueadas mesmo quando não serão utilizadas.
- Indisponibilidade de horários que poderiam ser utilizados por outros professores.
- Agenda desatualizada.
- Dificuldade para a coordenação identificar se uma reserva continua válida.
- Falta de histórico sobre o motivo e o momento do cancelamento.

O sistema precisa distinguir reservas ativas de canceladas, sem excluir registros históricos.

## 3. Usuários

- Professores.
- Coordenadores do curso.

Nesta versão, não haverá autenticação ou diferenciação de permissões. Qualquer pessoa com acesso à API poderá cancelar uma reserva.

## 4. Modelo de dados e status

### 4.1. Enum de status

Será utilizado um único padrão textual para os status:

| Status | Descrição |
| --- | --- |
| `ativa` | Reserva válida que bloqueia o horário e a sala. |
| `cancelada` | Reserva cancelada que não bloqueia mais o horário e a sala. |

Não serão utilizados códigos como `A` ou `C`.

### 4.2. Criação de reservas

Toda reserva criada deverá receber automaticamente:

json

```json
{
  "status": "ativa"
}
```

O campo `status` não deverá depender de informação enviada pelo cliente na criação.

Reservas preexistentes sem o campo `status` serão consideradas inválidas para esta versão. Não haverá conversão automática de registros antigos.

### 4.3. Campos do cancelamento

Uma reserva cancelada deverá conter:

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `status` | string | Sim | Valor `cancelada`. |
| `motivo` | string | Sim | Justificativa do cancelamento. |
| `canceladaEm` | string | Sim | Data e hora do cancelamento em ISO 8601. |

Não será registrado quem realizou o cancelamento, pois autenticação e identificação do usuário estão fora do escopo.

## 5. Regras de negócio

| ID | Regra |
| --- | --- |
| RN-01 | Toda reserva criada deverá possuir status `ativa`. |
| RN-02 | Somente reservas com status `ativa` poderão ser canceladas. |
| RN-03 | O motivo do cancelamento é obrigatório. |
| RN-04 | O motivo deve possuir entre 1 e 500 caracteres após remoção de espaços nas extremidades. |
| RN-05 | O motivo não poderá ser composto apenas por espaços em branco. |
| RN-06 | O cancelamento deverá ocorrer com antecedência mínima de 24 horas do início da reserva. |
| RN-07 | Exatamente 24 horas de antecedência será permitido. |
| RN-08 | Reservas cujo início seja igual ou anterior ao instante atual não poderão ser canceladas. |
| RN-09 | O cancelamento deverá atualizar o status para `cancelada`. |
| RN-10 | O cancelamento deverá registrar `motivo` e `canceladaEm`. |
| RN-11 | A reserva cancelada deverá permanecer disponível em `GET /reservas`. |
| RN-12 | Uma reserva cancelada não deverá bloquear novos agendamentos para o mesmo horário e sala. |
| RN-13 | Reservas canceladas não poderão ser canceladas novamente. |
| RN-14 | O cancelamento não deverá excluir o registro original. |

Observação sobre o motivo: o limite de 500 caracteres considera caracteres Unicode, não bytes. Quebras de linha são permitidas. O valor armazenado deverá ser o texto após remoção de espaços nas extremidades.

## 6. Especificação da API

### 6.1. Endpoint

`PATCH /cancelar/{id}`

Descrição: Cancela uma reserva existente.

Parâmetro de rota:

| Parâmetro | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | inteiro positivo | Sim | Identificador da reserva. |

Corpo da requisição:

json

```json
{
  "motivo": "Professor precisou alterar o planejamento da aula."
}
```

### 6.2. Validações

A API deverá verificar, nesta ordem:

1. Se o identificador possui formato válido.
2. Se o corpo da requisição contém JSON válido.
3. Se o campo `motivo` foi informado e atende às regras de tamanho e conteúdo.
4. Se a reserva existe.
5. Se a reserva possui status `ativa`.
6. Se o início da reserva permite o cancelamento, respeitando as 24 horas de antecedência.

Nenhuma alteração deverá ocorrer caso alguma validação falhe.

### 6.3. Resposta de sucesso

HTTP 200A resposta deverá conter o objeto completo da reserva atualizado, incluindo todos os campos originais (`id`, `sala`, `inicio`, `fim` e `responsavel`) e os campos de cancelamento.

Exemplo:

json

```json
{
  "id": 1,
  "sala": "lab-1",
  "inicio": "2026-11-16T14:00:00-03:00",
  "fim": "2026-11-16T16:00:00-03:00",
  "responsavel": "Professor A",
  "status": "cancelada",
  "motivo": "Professor precisou alterar o planejamento da aula.",
  "canceladaEm": "2026-11-14T10:00:00-03:00"
}
```

O campo `canceladaEm` deverá representar o instante efetivo do cancelamento em ISO 8601, podendo utilizar `Z` ou um offset explícito.

### 6.4. Formato padronizado de erros

Todas as respostas de erro deverão utilizar o seguinte formato:

json

```json
{
  "erro": "CODIGO_DO_ERRO",
  "mensagem": "Descrição do problema."
}
```

| HTTP | Código | Situação |
| --- | --- | --- |
| 400 | `ID_INVALIDO` | Identificador ausente, malformado, zero ou negativo. |
| 400 | `JSON_INVALIDO` | Corpo ausente ou JSON inválido. |
| 400 | `MOTIVO_INVALIDO` | Motivo ausente, vazio ou com mais de 500 caracteres. |
| 400 | `CONTENT_TYPE_INVALIDO` | Content-Type diferente de `application/json`. |
| 404 | `RESERVA_NAO_ENCONTRADA` | Reserva inexistente. |
| 409 | `RESERVA_NAO_ATIVA` | Reserva já cancelada ou com status diferente de `ativa`. |
| 422 | `CANCELAMENTO_FORA_DO_PRAZO` | Reserva com menos de 24 horas de antecedência ou já iniciada. |

## 7. Critérios de aceite

### CA-01 · Cancelamento realizado com sucesso

Dado uma reserva com `id: 1`, `status: "ativa"` e início previsto para daqui a pelo menos 24 horas.

Quando executar `PATCH /cancelar/1` com o corpo:

json

```json
{
  "motivo": "Professor precisou alterar o planejamento."
}
```

Considerando um horário atual fixo e injetado na aplicação.

Então:

- Devo receber HTTP 200.
- Devo receber o objeto completo da reserva.
- O status deverá ser `cancelada`.
- O campo `motivo` deverá conter o texto informado.
- O campo `canceladaEm` deverá conter uma data ISO 8601 válida.
- Os campos originais da reserva deverão ser preservados.

### CA-02 · Cancelamento fora do prazo

Dado uma reserva ativa com menos de 24 horas até o início.

Quando solicitar o cancelamento.

Então:

- Devo receber HTTP 422.
- O erro deverá utilizar o código `CANCELAMENTO_FORA_DO_PRAZO`.
- A reserva deverá permanecer inalterada.

### CA-03 · Limite exato de 24 horas

Dado uma reserva ativa cujo início ocorrerá exatamente 24 horas após o horário atual injetado.

Quando solicitar o cancelamento com motivo válido.

Então:

- Devo receber HTTP 200.
- A reserva deverá ser cancelada normalmente.

### CA-04 · Reserva iniciada ou encerrada

Dado uma reserva ativa cujo início seja igual ou anterior ao horário atual.

Quando solicitar o cancelamento.

Então:

- Devo receber HTTP 422.
- O código deverá ser `CANCELAMENTO_FORA_DO_PRAZO`.
- A reserva deverá permanecer inalterada.

### CA-05 · Consulta de reservas canceladas

Dado uma reserva anteriormente cancelada.

Quando consultar `GET /reservas`.

Então:

- A reserva deverá continuar na listagem.
- Todos os campos originais deverão permanecer disponíveis.
- O status deverá ser `cancelada`.
- Os campos `motivo` e `canceladaEm` deverão estar presentes.

### CA-06 · Reserva inexistente

Dado um identificador válido sem reserva correspondente.

Quando solicitar o cancelamento.

Então:

- Devo receber HTTP 404.
- O código deverá ser `RESERVA_NAO_ENCONTRADA`.

### CA-07 · Reserva já cancelada

Dado uma reserva com status `cancelada`.

Quando solicitar novamente seu cancelamento.

Então:

- Devo receber HTTP 409.
- O código deverá ser `RESERVA_NAO_ATIVA`.
- O motivo e a data do cancelamento original deverão permanecer inalterados.

### CA-08 · Motivo inválido

Dado uma reserva ativa dentro do prazo permitido.

Quando solicitar o cancelamento com motivo ausente, vazio, composto apenas por espaços ou superior a 500 caracteres.

Então:

- Devo receber HTTP 400.
- O código deverá ser `MOTIVO_INVALIDO`.
- A reserva deverá permanecer inalterada.

### CA-09 · Liberação de horário após cancelamento

Dado uma reserva ativa na sala `lab-1`, das 14h às 16h.

E que o cancelamento foi realizado com sucesso.

Quando solicitar uma nova reserva na sala `lab-1`, das 15h às 17h.

Então:

- Devo receber HTTP 201.
- A nova reserva deverá ser criada com status `ativa`.
- A reserva anteriormente cancelada deverá continuar registrada.
- A reserva cancelada não deverá ser considerada no cálculo de conflitos de horário.

### CA-10 · Identificador inválido

Dado um identificador malformado, zero ou negativo.

Quando solicitar o cancelamento.

Então:

- Devo receber HTTP 400.
- O código deverá ser `ID_INVALIDO`.

### CA-11 · JSON inválido ou corpo ausente

Dado uma requisição sem corpo ou contendo JSON inválido.

Quando solicitar o cancelamento.

Então:

- Devo receber HTTP 400.
- O código deverá ser `JSON_INVALIDO`.
- A reserva deverá permanecer inalterada.

### CA-12 · Content-Type incorreto

Dado uma requisição com Content-Type diferente de `application/json`.

Quando solicitar o cancelamento.

Então:

- Devo receber HTTP 400.
- O código deverá ser `CONTENT_TYPE_INVALIDO`.

### CA-13 · Duas solicitações simultâneas

Dado uma reserva ativa e dentro do prazo permitido.

Quando duas solicitações de cancelamento forem executadas para a mesma reserva.

Então:

- Uma solicitação deverá receber HTTP 200.
- A outra deverá receber HTTP 409.
- O motivo e a data do cancelamento deverão corresponder à solicitação vencedora.

### CA-14 · Reserva cancelada não gera conflito

Dado que existe uma reserva cancelada em determinada sala e horário.

Quando consultar a disponibilidade ou solicitar outra reserva para um horário que se sobreponha ao da reserva cancelada.

Então:

- A reserva cancelada não deverá gerar conflito.
- O horário deverá ser considerado disponível, desde que não existam outras reservas ativas conflitantes.

## 8. Requisitos técnicos

### 8.1. Relógio injetado

Todas as operações que dependem do horário atual deverão utilizar a mesma referência de tempo injetada na aplicação.

A implementação deverá utilizar o mecanismo de injeção de `agora` já adotado pelo projeto em `criarApp`/`criarReserva`.

Não deverá utilizar chamadas diretas a `new Date()` para determinar o horário atual dentro da regra de negócio.

Isso garante testes determinísticos, principalmente nos limites de exatamente 24 horas.

### 8.2. Datas

- Utilizar ISO 8601.
- Preservar o fuso horário dos dados originais da reserva.
- Comparar instantes absolutos.
- Aceitar datas com `Z` ou offset explícito.
- Registrar `canceladaEm` utilizando o mesmo instante de referência injetado.

### 8.3. Liberação de horários

O mecanismo de validação de conflitos do `criarReserva` deverá considerar exclusivamente reservas com:

json

```json
{
  "status": "ativa"
}
```

Reservas com status `cancelada` deverão ser ignoradas na verificação de conflitos.

### 8.4. Concorrência

A operação deverá garantir que somente uma solicitação consiga alterar uma reserva ativa para cancelada.

Em caso de duas solicitações concorrentes:

- A primeira operação efetivada deverá retornar 200.
- A segunda deverá retornar 409.

Não será exigida implementação de infraestrutura adicional de concorrência ou persistência transacional nesta versão.

### 8.5. Persistência

Os dados continuarão armazenados em memória.

Após reiniciar o servidor, as informações retornarão ao estado inicial definido pela aplicação.

## 9. Fora de escopo

- Persistência entre reinicializações.
- Reativação de reservas canceladas.
- Exclusão definitiva de reservas.
- Cancelamento em massa.
- Alteração de horário ou sala.
- Aprovação de cancelamento.
- Notificações por e-mail.
- Autenticação e autorização.
- Identificação de quem realizou o cancelamento (`canceladaPor`).
- Filtros específicos de reservas canceladas, como `GET /reservas?status=cancelada`.

A listagem `GET /reservas` continuará retornando todas as reservas, independentemente do status.

## 10. Cenários mínimos de testes

| Cenário | Resultado |
| --- | --- |
| Criar reserva | Status `ativa` |
| Cancelar com 48 horas | 200 |
| Cancelar com exatamente 24 horas | 200 |
| Cancelar com 23h59min | 422 |
| Cancelar com 1 hora | 422 |
| Cancelar quando começa exatamente agora | 422 |
| Cancelar reserva já iniciada | 422 |
| Cancelar reserva encerrada | 422 |
| Cancelar reserva inexistente | 404 |
| Cancelar reserva já cancelada | 409 |
| Motivo ausente | 400 |
| Motivo vazio | 400 |
| Motivo com espaços | 400 |
| Motivo com 500 caracteres | Permitido |
| Motivo com 501 caracteres | 400 |
| Motivo com Unicode | Permitido |
| Motivo com quebras de linha | Permitido |
| Identificador inválido | 400 |
| JSON inválido | 400 |
| Corpo ausente | 400 |
| Content-Type incorreto | 400 |
| Consultar reserva cancelada | Todos os campos preservados |
| Nova reserva no horário cancelado | 201 |
| Nova reserva com sobreposição parcial | 201 |
| Nova reserva com outra reserva ativa conflitante | 409 |
| Duas solicitações simultâneas | Uma 200 e outra 409 |

## 11. Definição de conclusão (Definition of Done)

A SPEC será considerada implementada quando:

- [ ]Todas as reservas novas receberem status `ativa`.
- [ ]O cancelamento respeitar a antecedência mínima de 24 horas.
- [ ]Os erros retornarem os códigos HTTP e corpos padronizados.
- [ ]A resposta de sucesso retornar a reserva completa.
- [ ]O cancelamento preservar o histórico.
- [ ]O cancelamento liberar o horário para novas reservas.
- [ ]Os testes utilizarem o relógio injetado.
- [ ]Os testes de concorrência garantirem apenas um cancelamento efetivo.
- [ ]Todos os cenários mínimos de testes forem aprovados.

## Avaliação final

Com essas alterações, os bloqueios apontados ficam resolvidos:

| Problema identificado | Decisão adotada |
| --- | --- |
| Enum contraditório | Padronizado em `ativa` / `cancelada`. |
| Reserva nasce sem status | Criação obrigatoriamente define `ativa`. |
| Resposta incompleta | Retorna objeto completo. |
| Horário não liberado | `criarReserva` ignora canceladas. |
| Relógio não determinístico | Utiliza `agora` injetado. |
| Erros sem contrato | Todos possuem formato padronizado. |
| Limite do motivo indefinido | Definido em 500 caracteres. |
| Reserva iniciada exatamente agora | Cancelamento proibido. |
| Concorrência ambígua | Uma resposta 200 e outra 409. |
| Rastreabilidade ambígua | Motivo e data, sem identificação do usuário. |
| Filtro de canceladas indefinido | Listagem retorna todas as reservas. |
| Liberação de horário ausente | Critérios CA-09 e CA-14. |

Minha avaliação: 9,5/10 como especificação funcional.

Um cuidado antes de aprovar: confirme que o mecanismo de injeção de horário realmente é compartilhado entre `criarApp` e `criarReserva`, e que o formato atual dos identificadores é compatível com inteiro positivo. Esses são pontos de integração com o código existente, não decisões que precisam permanecer pendentes na SPEC.