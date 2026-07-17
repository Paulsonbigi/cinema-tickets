import { describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';

import TicketService from '../../src/pairtest/TicketService.js';
import TicketTypeRequest from '../../src/pairtest/lib/TicketTypeRequest.js';
import InvalidPurchaseException from '../../src/pairtest/lib/InvalidPurchaseException.js';

const VALID_ACCOUNT_ID = 1;

describe('TicketService.purchaseTickets', () => {
  let paymentService;
  let seatReservationService;
  let ticketService;

  beforeEach(() => {
    paymentService = {
      makePayment: mock.fn(),
    };

    seatReservationService = {
      reserveSeat: mock.fn(),
    };

    ticketService = new TicketService(
      paymentService,
      seatReservationService,
    );
  });

  const paymentCalls = () => paymentService.makePayment.mock.calls;
  const reservationCalls = () => seatReservationService.reserveSeat.mock.calls;

  describe('valid purchases', () => {
    it('charges the customer before reserving seats', () => {
      const callOrder = [];

      paymentService.makePayment = mock.fn(() => {
        callOrder.push('payment');
      });

      seatReservationService.reserveSeat = mock.fn(() => {
        callOrder.push('reservation');
      });

      ticketService.purchaseTickets(
        VALID_ACCOUNT_ID,
        new TicketTypeRequest('ADULT', 2),
        new TicketTypeRequest('CHILD', 1),
      );

      assert.deepEqual(callOrder, ['payment', 'reservation']);
    });

    it('charges and reserves a seat for a single adult', () => {
      ticketService.purchaseTickets(
        VALID_ACCOUNT_ID,
        new TicketTypeRequest('ADULT', 1),
      );

      assert.equal(paymentCalls().length, 1);
      assert.deepEqual(paymentCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        25,
      ]);

      assert.equal(reservationCalls().length, 1);
      assert.deepEqual(reservationCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        1,
      ]);
    });

    it('calculates the correct amount for a mix of adult and child tickets', () => {
      ticketService.purchaseTickets(
        VALID_ACCOUNT_ID,
        new TicketTypeRequest('ADULT', 2),
        new TicketTypeRequest('CHILD', 3),
      );

      assert.equal(paymentCalls().length, 1);
      assert.deepEqual(paymentCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        95,
      ]);

      assert.equal(reservationCalls().length, 1);
      assert.deepEqual(reservationCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        5,
      ]);
    });

    it('does not charge for infants and does not allocate them a seat', () => {
      ticketService.purchaseTickets(
        VALID_ACCOUNT_ID,
        new TicketTypeRequest('ADULT', 2),
        new TicketTypeRequest('INFANT', 2),
      );

      assert.equal(paymentCalls().length, 1);
      assert.deepEqual(paymentCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        50,
      ]);

      assert.equal(reservationCalls().length, 1);
      assert.deepEqual(reservationCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        2,
      ]);
    });

    it('combines multiple requests of the same type', () => {
      ticketService.purchaseTickets(
        VALID_ACCOUNT_ID,
        new TicketTypeRequest('ADULT', 1),
        new TicketTypeRequest('ADULT', 2),
        new TicketTypeRequest('CHILD', 1),
      );

      assert.equal(paymentCalls().length, 1);
      assert.deepEqual(paymentCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        90,
      ]);

      assert.equal(reservationCalls().length, 1);
      assert.deepEqual(reservationCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        4,
      ]);
    });

    it('allows exactly the maximum number of tickets', () => {
      ticketService.purchaseTickets(
        VALID_ACCOUNT_ID,
        new TicketTypeRequest('ADULT', 25),
      );

      assert.equal(paymentCalls().length, 1);
      assert.deepEqual(paymentCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        625,
      ]);

      assert.equal(reservationCalls().length, 1);
      assert.deepEqual(reservationCalls()[0].arguments, [
        VALID_ACCOUNT_ID,
        25,
      ]);
    });

    it('calls both external services exactly once for a successful purchase', () => {
      ticketService.purchaseTickets(
        VALID_ACCOUNT_ID,
        new TicketTypeRequest('ADULT', 1),
      );

      assert.equal(paymentCalls().length, 1);
      assert.equal(reservationCalls().length, 1);
    });
  });

  describe('invalid purchases', () => {
    const expectRejection = (fn, code) => {
      assert.throws(fn, (error) => {
        assert.ok(error instanceof InvalidPurchaseException);
        assert.equal(error.code, code);
        return true;
      });

      assert.equal(paymentCalls().length, 0);
      assert.equal(reservationCalls().length, 0);
    };

    it('rejects a non-integer account id', () => {
      expectRejection(
        () => ticketService.purchaseTickets(
          1.5,
          new TicketTypeRequest('ADULT', 1),
        ),
        'ACCOUNT_ID_INVALID',
      );
    });

    it('rejects an account id of zero', () => {
      expectRejection(
        () => ticketService.purchaseTickets(
          0,
          new TicketTypeRequest('ADULT', 1),
        ),
        'ACCOUNT_ID_INVALID',
      );
    });

    it('rejects a negative account id', () => {
      expectRejection(
        () => ticketService.purchaseTickets(
          -1,
          new TicketTypeRequest('ADULT', 1),
        ),
        'ACCOUNT_ID_INVALID',
      );
    });

    it('rejects when no ticket requests are provided', () => {
      expectRejection(
        () => ticketService.purchaseTickets(VALID_ACCOUNT_ID),
        'NO_TICKETS_REQUESTED',
      );
    });

    it('rejects requests that are not TicketTypeRequest instances', () => {
      expectRejection(
        () =>
          ticketService.purchaseTickets(
            VALID_ACCOUNT_ID,
            { type: 'ADULT', noOfTickets: 1 },
          ),
        'INVALID_TICKET_REQUEST',
      );
    });

    it('rejects more than the maximum number of tickets', () => {
      expectRejection(
        () =>
          ticketService.purchaseTickets(
            VALID_ACCOUNT_ID,
            new TicketTypeRequest('ADULT', 26),
          ),
        'TICKET_LIMIT_EXCEEDED',
      );
    });

    it('rejects more than the maximum when spread across ticket types', () => {
      expectRejection(
        () =>
          ticketService.purchaseTickets(
            VALID_ACCOUNT_ID,
            new TicketTypeRequest('ADULT', 20),
            new TicketTypeRequest('CHILD', 6),
          ),
        'TICKET_LIMIT_EXCEEDED',
      );
    });

    it('rejects a child ticket without an adult', () => {
      expectRejection(
        () =>
          ticketService.purchaseTickets(
            VALID_ACCOUNT_ID,
            new TicketTypeRequest('CHILD', 1),
          ),
        'ADULT_SUPERVISION_REQUIRED',
      );
    });

    it('rejects an infant ticket without an adult', () => {
      expectRejection(
        () =>
          ticketService.purchaseTickets(
            VALID_ACCOUNT_ID,
            new TicketTypeRequest('INFANT', 1),
          ),
        'ADULT_SUPERVISION_REQUIRED',
      );
    });

    it('rejects more infants than adults', () => {
      expectRejection(
        () =>
          ticketService.purchaseTickets(
            VALID_ACCOUNT_ID,
            new TicketTypeRequest('ADULT', 1),
            new TicketTypeRequest('INFANT', 2),
          ),
        'INFANT_ACCOMPANIMENT_REQUIRED',
      );
    });
  });
});
