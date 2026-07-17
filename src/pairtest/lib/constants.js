/** Ticket price in whole pounds, keyed by ticket type. Infants are free. */
export const TICKET_PRICES = Object.freeze({
  INFANT: 0,
  CHILD: 15,
  ADULT: 25,
});

export const TICKET_TYPES = Object.freeze(Object.keys(TICKET_PRICES));

/** Maximum number of tickets that may be purchased in a single request. */
export const MAX_TICKETS_PER_PURCHASE = 25;
