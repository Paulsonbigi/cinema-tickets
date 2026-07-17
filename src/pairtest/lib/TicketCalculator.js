import { TICKET_PRICES, TICKET_TYPES } from './constants.js';

export default class TicketCalculator {
  countTicketsByType(ticketTypeRequests) {
    const counts = Object.fromEntries(TICKET_TYPES.map((type) => [type, 0]));

    ticketTypeRequests.forEach((request) => {
      counts[request.getTicketType()] += request.getNoOfTickets();
    });

    return counts;
  }

  calculateTotalAmount({ ADULT, CHILD, INFANT }) {
    return (
      ADULT * TICKET_PRICES.ADULT
      + CHILD * TICKET_PRICES.CHILD
      + INFANT * TICKET_PRICES.INFANT
    );
  }

  /** Infants do not get a seat (they sit on an Adult's lap). */
  calculateTotalSeats({ ADULT, CHILD }) {
    return ADULT + CHILD;
  }
}
