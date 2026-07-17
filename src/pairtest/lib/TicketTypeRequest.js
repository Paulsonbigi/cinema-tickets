import { TICKET_TYPES } from './constants.js';

/**
 * Immutable value object representing a request for some number of tickets of a
 * single type. It refuses to exist in an invalid state: an unknown type or a
 * non-positive ticket count throws at construction, and the instance is frozen
 * so it cannot be mutated afterwards.
 */
export default class TicketTypeRequest {
  #type;

  #noOfTickets;

  constructor(type, noOfTickets) {
    if (!TICKET_TYPES.includes(type)) {
      throw new TypeError(`type must be ${TICKET_TYPES.slice(0, -1).join(', ')}, or ${TICKET_TYPES.slice(-1)}`);
    }

    if (!Number.isInteger(noOfTickets) || noOfTickets <= 0) {
      throw new TypeError('noOfTickets must be a positive integer');
    }

    this.#type = type;
    this.#noOfTickets = noOfTickets;
    Object.freeze(this);
  }

  getNoOfTickets() {
    return this.#noOfTickets;
  }

  getTicketType() {
    return this.#type;
  }
}
