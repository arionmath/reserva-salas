# SPEC-002 · Cancelar Reserva

- **Situação:** Análise 
- **Dono:** coordenação do curso

## Problem
Professores cancelam a reserva

## Quem usa
Professores e coordenadores do curso

## Critérios de aceite
- **CA-1** · Com uma sala já reservada esta pode ser cancelada
- **CA-2** · Não é possível cancelar a reserva com pelo menos um dia de antecedência da data de agenda.
- **CA-3** · Ao ser cancelada o registro não pode se perder mas ele seria inativado possibilitando consulta por reservas canceladas.

## Fora de escopo
aprovação, notificação por e-mail, login.

## Riscos e perguntas
- Fuso horário: todas as datas em ISO 8601 com fuso (ex.: `-03:00`).
- Reserva que começa agora, neste minuto, é passado? (Decidido: só é passado se `inicio < agora`.)
