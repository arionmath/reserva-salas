// Testes das regras de reserva. Cada teste cita o critério de aceite (CA) da SPEC que ele prova.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarReserva } from '../src/reservas.js';

const AGORA = new Date('2026-12-01T08:00:00-03:00');
const pedido = (extra = {}) => ({
  sala: 'lab-1',
  inicio: '2026-12-01T14:00:00-03:00',
  fim: '2026-12-01T16:00:00-03:00',
  responsavel: 'prof.ana',
  ...extra,
});

test('CA-1: sala livre é reservada', () => {
  const r = criarReserva([], pedido(), AGORA);
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-1');
  assert.equal(r.reserva.responsavel, 'prof.ana');
});

test('campo obrigatório ausente devolve 400 dizendo qual falta', () => {
  const r = criarReserva([], pedido({ responsavel: '' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /responsavel/);
});

test('sala inexistente devolve 404', () => {
  const r = criarReserva([], pedido({ sala: 'sala-que-nao-existe' }), AGORA);
  assert.equal(r.status, 404);
});

test('fim antes do início devolve 400', () => {
  const r = criarReserva([], pedido({ fim: '2026-12-01T13:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
});

test('CA-3: reserva que começa no passado devolve 400', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T07:00:00-03:00', fim: '2026-12-01T09:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 400);
  assert.match(r.erro, /passado/);
});

test('CA-3: reserva que começa exatamente agora é aceita', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T08:00:00-03:00', fim: '2026-12-01T10:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});

test('CA-2: conflito de horário na mesma sala devolve 409; encostado e outra sala não conflitam', () => {
  const existentes = [
    {
      id: 1,
      sala: 'lab-1',
      inicio: new Date('2026-12-01T14:00:00-03:00').toISOString(),
      fim: new Date('2026-12-01T16:00:00-03:00').toISOString(),
      responsavel: 'prof.ana',
    },
  ];
  const outro = { responsavel: 'prof.bruno' };

  const sobreposto = criarReserva(
    existentes,
    pedido({ ...outro, inicio: '2026-12-01T15:00:00-03:00', fim: '2026-12-01T17:00:00-03:00' }),
    AGORA,
  );
  assert.equal(sobreposto.status, 409);
  assert.match(sobreposto.erro, /conflito/i);

  const contido = criarReserva(
    existentes,
    pedido({ ...outro, inicio: '2026-12-01T14:30:00-03:00', fim: '2026-12-01T15:30:00-03:00' }),
    AGORA,
  );
  assert.equal(contido.status, 409);

  const encostado = criarReserva(
    existentes,
    pedido({ ...outro, inicio: '2026-12-01T16:00:00-03:00', fim: '2026-12-01T18:00:00-03:00' }),
    AGORA,
  );
  assert.equal(encostado.status, 201);

  const outraSala = criarReserva(
    existentes,
    pedido({ ...outro, sala: 'lab-2', inicio: '2026-12-01T15:00:00-03:00', fim: '2026-12-01T17:00:00-03:00' }),
    AGORA,
  );
  assert.equal(outraSala.status, 201);
});
