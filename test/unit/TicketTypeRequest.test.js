import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import TicketTypeRequest from '../../src/pairtest/lib/TicketTypeRequest.js';

describe('TicketTypeRequest', () => {
  it('exposes the type and number of tickets via getters', () => {
    const request = new TicketTypeRequest('ADULT', 3);
    assert.equal(request.getTicketType(), 'ADULT');
    assert.equal(request.getNoOfTickets(), 3);
  });

  it('accepts each valid ticket type', () => {
    ['ADULT', 'CHILD', 'INFANT'].forEach((type) => {
      assert.doesNotThrow(() => new TicketTypeRequest(type, 1));
    });
  });

  it('rejects an unknown ticket type', () => {
    assert.throws(() => new TicketTypeRequest('SENIOR', 1), TypeError);
  });

  it('rejects a non-integer number of tickets', () => {
    assert.throws(() => new TicketTypeRequest('ADULT', 1.5), TypeError);
    assert.throws(() => new TicketTypeRequest('ADULT', '2'), TypeError);
  });

  it('rejects a zero or negative number of tickets', () => {
    assert.throws(() => new TicketTypeRequest('ADULT', 0), TypeError);
    assert.throws(() => new TicketTypeRequest('ADULT', -2), TypeError);
  });

  it('is immutable - frozen so it cannot be mutated after construction', () => {
    const request = new TicketTypeRequest('ADULT', 2);

    assert.ok(Object.isFrozen(request));
    assert.throws(() => {
      request.somethingElse = 'nope';
    }, TypeError);

    assert.equal(request.getTicketType(), 'ADULT');
    assert.equal(request.getNoOfTickets(), 2);
  });
});
