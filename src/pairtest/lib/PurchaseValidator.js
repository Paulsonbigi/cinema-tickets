import TicketTypeRequest from './TicketTypeRequest.js';
import InvalidPurchaseException from './InvalidPurchaseException.js';
import TicketCalculator from './TicketCalculator.js';
import { MAX_TICKETS_PER_PURCHASE } from './constants.js';

export default class PurchaseValidator {
  #ticketCalculator;

  constructor(ticketCalculator = new TicketCalculator()) {
    this.#ticketCalculator = ticketCalculator;
  }

  validate(accountId, ticketTypeRequests) {
    this.#validateAccountId(accountId);
    this.#validateRequests(ticketTypeRequests);

    const counts = this.#ticketCalculator.countTicketsByType(ticketTypeRequests);

    this.#validateMaximumTickets(counts);
    this.#validateAdultSupervision(counts);
    this.#validateInfantAccompaniment(counts);

    return counts;
  }

  #validateAccountId(accountId) {
    if (!Number.isInteger(accountId) || accountId <= 0) {
      throw InvalidPurchaseException.accountIdInvalid(accountId);
    }
  }

  #validateRequests(ticketTypeRequests) {
    if (ticketTypeRequests.length === 0) {
      throw InvalidPurchaseException.noTicketsRequested();
    }

    ticketTypeRequests.forEach((request) => {
      if (!(request instanceof TicketTypeRequest)) {
        throw InvalidPurchaseException.invalidTicketRequest('Each request must be a TicketTypeRequest');
      }
    });
  }

  #validateMaximumTickets({ ADULT, CHILD, INFANT }) {
    const totalTickets = ADULT + CHILD + INFANT;
    if (totalTickets > MAX_TICKETS_PER_PURCHASE) {
      throw InvalidPurchaseException.ticketLimitExceeded(totalTickets, MAX_TICKETS_PER_PURCHASE);
    }
  }

  #validateAdultSupervision({ ADULT, CHILD, INFANT }) {
    if ((CHILD > 0 || INFANT > 0) && ADULT === 0) {
      throw InvalidPurchaseException.adultSupervisionRequired();
    }
  }

  #validateInfantAccompaniment({ ADULT, INFANT }) {
    if (INFANT > ADULT) {
      throw InvalidPurchaseException.infantAccompanimentRequired();
    }
  }
}
