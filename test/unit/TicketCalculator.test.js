import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import TicketCalculator from '../../src/pairtest/lib/TicketCalculator.js';
import TicketTypeRequest from '../../src/pairtest/lib/TicketTypeRequest.js';

describe('TicketCalculator', () => {
  let calculator;

  beforeEach(() => {
    calculator = new TicketCalculator();
  });

  describe('countTicketsByType', () => {
    it('returns zero counts for an empty request list', () => {
      assert.deepEqual(
        calculator.countTicketsByType([]),
        { ADULT: 0, CHILD: 0, INFANT: 0 },
      );
    });

    it('aggregates counts and sums repeated ticket types', () => {
      const counts = calculator.countTicketsByType([
        new TicketTypeRequest('ADULT', 1),
        new TicketTypeRequest('ADULT', 2),
        new TicketTypeRequest('CHILD', 3),
        new TicketTypeRequest('INFANT', 1),
      ]);

      assert.deepEqual(counts, {
        ADULT: 3,
        CHILD: 3,
        INFANT: 1,
      });
    });

    it('aggregates multiple requests for every ticket type', () => {
      const counts = calculator.countTicketsByType([
        new TicketTypeRequest('ADULT', 2),
        new TicketTypeRequest('ADULT', 1),
        new TicketTypeRequest('CHILD', 2),
        new TicketTypeRequest('CHILD', 1),
        new TicketTypeRequest('INFANT', 3),
        new TicketTypeRequest('INFANT', 2),
      ]);

      assert.deepEqual(counts, {
        ADULT: 3,
        CHILD: 3,
        INFANT: 5,
      });
    });
  });

  describe('calculateTotalAmount', () => {
    it('charges £25 per adult and £15 per child', () => {
      assert.equal(
        calculator.calculateTotalAmount({
          ADULT: 2,
          CHILD: 3,
          INFANT: 0,
        }),
        95,
      );
    });

    it('does not charge for infants', () => {
      assert.equal(
        calculator.calculateTotalAmount({
          ADULT: 1,
          CHILD: 0,
          INFANT: 4,
        }),
        25,
      );
    });

    it('returns zero when no tickets are purchased', () => {
      assert.equal(
        calculator.calculateTotalAmount({
          ADULT: 0,
          CHILD: 0,
          INFANT: 0,
        }),
        0,
      );
    });
  });

  describe('calculateTotalSeats', () => {
    it('reserves a seat for adults and children', () => {
      assert.equal(
        calculator.calculateTotalSeats({
          ADULT: 2,
          CHILD: 3,
          INFANT: 0,
        }),
        5,
      );
    });

    it('does not reserve a seat for infants', () => {
      assert.equal(
        calculator.calculateTotalSeats({
          ADULT: 2,
          CHILD: 0,
          INFANT: 2,
        }),
        2,
      );
    });

    it('returns zero seats when only infants are requested', () => {
      assert.equal(
        calculator.calculateTotalSeats({
          ADULT: 0,
          CHILD: 0,
          INFANT: 5,
        }),
        0,
      );
    });
  });
});
