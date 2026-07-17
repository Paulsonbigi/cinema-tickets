import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import PurchaseValidator from '../../src/pairtest/lib/PurchaseValidator.js';
import TicketTypeRequest from '../../src/pairtest/lib/TicketTypeRequest.js';
import InvalidPurchaseException from '../../src/pairtest/lib/InvalidPurchaseException.js';

const VALID_ACCOUNT_ID = 1;

describe('PurchaseValidator', () => {
  let validator;

  beforeEach(() => {
    validator = new PurchaseValidator();
  });

  const request = (type, noOfTickets) => new TicketTypeRequest(type, noOfTickets);

  const expectRejection = (accountId, requests, code, details) => {
    assert.throws(
      () => validator.validate(accountId, requests),
      (error) => {
        assert.ok(error instanceof InvalidPurchaseException);
        assert.equal(error.code, code);

        if (details) {
          assert.deepEqual(error.details, details);
        }

        return true;
      },
    );
  };

  describe('valid purchases', () => {
    it('returns the per-type counts for a valid mix of tickets', () => {
      const counts = validator.validate(VALID_ACCOUNT_ID, [
        request('ADULT', 2),
        request('CHILD', 2),
        request('INFANT', 2),
      ]);

      assert.deepEqual(counts, { INFANT: 2, CHILD: 2, ADULT: 2 });
    });

    it('accepts exactly the maximum number of tickets', () => {
      assert.doesNotThrow(() =>
        validator.validate(VALID_ACCOUNT_ID, [request('ADULT', 25)]),
      );
    });

    it('allows one infant per adult', () => {
      assert.doesNotThrow(() =>
        validator.validate(VALID_ACCOUNT_ID, [request('ADULT', 2), request('INFANT', 2)]),
      );
    });
  });

  describe('invalid purchases', () => {
    it('rejects a non-positive-integer account id', () => {
      expectRejection(0, [request('ADULT', 1)], 'ACCOUNT_ID_INVALID', { provided: 0 });
      expectRejection(-1, [request('ADULT', 1)], 'ACCOUNT_ID_INVALID', { provided: -1 });
      expectRejection(1.5, [request('ADULT', 1)], 'ACCOUNT_ID_INVALID', { provided: 1.5 });
    });

    it('rejects when no tickets are requested', () => {
      expectRejection(VALID_ACCOUNT_ID, [], 'NO_TICKETS_REQUESTED');
    });

    it('rejects requests that are not TicketTypeRequest instances', () => {
      expectRejection(
        VALID_ACCOUNT_ID,
        [{ type: 'ADULT', noOfTickets: 1 }],
        'INVALID_TICKET_REQUEST',
      );
    });

    it('rejects more than the maximum number of tickets', () => {
      expectRejection(
        VALID_ACCOUNT_ID,
        [request('ADULT', 26)],
        'TICKET_LIMIT_EXCEEDED',
        { requested: 26, maximum: 25 },
      );
    });

    it('rejects children without an adult', () => {
      expectRejection(VALID_ACCOUNT_ID, [request('CHILD', 1)], 'ADULT_SUPERVISION_REQUIRED');
    });

    it('rejects infants without an adult', () => {
      expectRejection(VALID_ACCOUNT_ID, [request('INFANT', 1)], 'ADULT_SUPERVISION_REQUIRED');
    });

    it('rejects more infants than adults', () => {
      expectRejection(
        VALID_ACCOUNT_ID,
        [request('ADULT', 1), request('INFANT', 2)],
        'INFANT_ACCOMPANIMENT_REQUIRED',
      );
    });

    it('prioritises ticket limit over adult supervision', () => {
      expectRejection(
        VALID_ACCOUNT_ID,
        [request('CHILD', 30)],
        'TICKET_LIMIT_EXCEEDED',
        { requested: 30, maximum: 25 },
      );
    });
  });
});
