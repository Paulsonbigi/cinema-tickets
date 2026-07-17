import { TICKET_TYPES } from './constants.js';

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
