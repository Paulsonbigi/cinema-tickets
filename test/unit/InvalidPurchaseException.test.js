import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import InvalidPurchaseException from '../../src/pairtest/lib/InvalidPurchaseException.js';

describe('InvalidPurchaseException', () => {
  it('is an Error subclass with the expected name', () => {
    const error = InvalidPurchaseException.noTicketsRequested();
    assert.ok(error instanceof Error);
    assert.ok(error instanceof InvalidPurchaseException);
    assert.equal(error.name, 'InvalidPurchaseException');
  });

  it('builds an accountIdInvalid error with the offending value', () => {
    const error = InvalidPurchaseException.accountIdInvalid(0);
    assert.equal(error.code, 'ACCOUNT_ID_INVALID');
    assert.deepEqual(error.details, { provided: 0 });
    assert.match(error.message, /positive integer/i);
  });

  it('builds a noTicketsRequested error', () => {
    const error = InvalidPurchaseException.noTicketsRequested();
    assert.equal(error.code, 'NO_TICKETS_REQUESTED');
  });

  it('builds a ticketLimitExceeded error carrying the requested and maximum counts', () => {
    const error = InvalidPurchaseException.ticketLimitExceeded(30, 25);
    assert.equal(error.code, 'TICKET_LIMIT_EXCEEDED');
    assert.deepEqual(error.details, { requested: 30, maximum: 25 });
    assert.match(error.message, /25/);
  });

  it('builds an adultSupervisionRequired error', () => {
    const error = InvalidPurchaseException.adultSupervisionRequired();
    assert.equal(error.code, 'ADULT_SUPERVISION_REQUIRED');
  });

  it('builds an infantAccompanimentRequired error', () => {
    const error = InvalidPurchaseException.infantAccompanimentRequired();
    assert.equal(error.code, 'INFANT_ACCOMPANIMENT_REQUIRED');
  });

  it('builds an invalidTicketRequest error with a custom message', () => {
    const error = InvalidPurchaseException.invalidTicketRequest('bad request');
    assert.equal(error.code, 'INVALID_TICKET_REQUEST');
    assert.equal(error.message, 'bad request');
  });
});
