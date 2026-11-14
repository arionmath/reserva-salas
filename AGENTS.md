# reserva-salas · instruções para agentes de IA

Este arquivo é o contexto do projeto para qualquer agente (Claude Code, Copilot, Gemini CLI, Codex, Aider…).
Mantenha-o curto, verdadeiro e atualizado: contexto velho ensina o agente a errar.

## O que é
API HTTP para reservar salas da faculdade e acabar com o conflito de horário.
Especificações em `docs/specs/`. **Nenhum código sem SPEC; nenhum critério sem teste.**

## Stack e comandos
- Node.js 20+, JavaScript com ES modules. **Sem dependências externas.**
- Testes: `npm test` (usa `node:test`, nativo do Node).
- Um arquivo: `node --test test/reservas.test.js`; um teste: `node --test --test-name-pattern="CA-1" test/reservas.test.js`.
- Rodar: `npm start` e abrir http://localhost:3000/salas.
- Procurar segredo nos arquivos: `npm run segredos`.
- `npm run hooks:git` liga uma vez por clone; o pre-commit roda `npm test` + scanner de segredo. O CI roda os dois em PR e push na `main`.

## Estrutura
- `src/reservas.js`: regras de negócio, funções puras (recebem `agora` como parâmetro)
- `src/app.js`: camada HTTP, sem regra de negócio
- `src/salas.js`: dados das salas
- `test/`: um arquivo de teste por módulo; cada teste cita o critério (`CA-1: …`)
- `docs/specs/`: SPECs; `docs/licoes/`: lições aprendidas; `diario/`: diário de bordo do grupo

## Fluxo da equipe

Equipe pequena, com papéis rotativos: **autor(a)**, **revisor(a)** (nunca o autor), **dono(a) da SPEC** e **facilitador(a)**.

- Trabalhe em branch a partir da `main`; nunca direto na `main`. Use `spec/...`, `feat/...` ou `fix/...`.
- PR pequeno: **um CA ou uma correção**. Abra draft cedo, peça revisão de outro dev, faça squash merge e apague a branch.
- Commit e PR em português, com a SPEC ou o CA no título. Mostre o diff e explique as decisões.
- **Pronto** = SPEC aprovada + CA coberto por teste + `npm test` verde + CI verde + PR revisado.

### Feature ou CA
1. Confirme que a SPEC está aprovada e sem “Definições pendentes”.
2. Crie a branch, leia `AGENTS.md` + SPEC e proponha o plano antes de alterar arquivos. Se houver ambiguidade, pergunte antes de codar.
3. Escreva o teste do CA primeiro e mostre que ele **falha** no arquivo específico.
4. Implemente o mínimo; rode `npm test` inteiro.
5. Abra o draft PR ligando cada CA ao teste que o cobre. O revisor confere teste, escopo e regra fora de `app.js`.
6. CI verde + uma aprovação → squash merge.

### Bug
1. Crie a branch `fix/...`.
2. Escreva o teste de regressão e mostre o vermelho **antes** da correção.
3. Faça a correção mínima; rode `npm test` inteiro.
4. O PR explica reprodução, causa, teste novo e o que não mudou. Não refatore no mesmo PR.
5. Se o bug nasceu de ambiguidade, registre a lição em `docs/licoes/`.

### SPEC
1. Trabalhe em branch `spec/...` e altere só `docs/specs/`.
2. Outro dev critica com `/revisar-spec`; resolva ambiguidades e casos de borda.
3. O dono da SPEC aprova. Nenhum código entra no PR da SPEC.
4. SPEC com pendência não vira código.

### Fechamento
1. Rode `npm test`, `npm run segredos` e um smoke test com `npm start`.
2. Atualize `diario/DIARIO.md` com prompts, acertos e erros com evidência.
3. Erro recorrente vira lição em `docs/licoes/`; faça uma retro curta e atualize este arquivo se necessário.

## Nunca faça
- Fazer push direto na `main` ou abrir PR fora do fluxo acima.
- Alterar ou apagar um teste para ele passar. Se o teste parece errado, pare e pergunte.
- Instalar dependência sem pedir.
- Gravar segredo, senha ou chave em arquivo. Use variável de ambiente.
- Mexer em `.github/` ou `.claude/settings.json` sem pedir.
- Implementar o que está em "Fora de escopo" na SPEC.
- Deixar ambiguidade só na conversa: ela volta para a SPEC ou vira pergunta ao dono.
- Ficar mais de 30 minutos bloqueado sem pedir ajuda ao grupo.
