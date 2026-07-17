import TicketCalculator from './lib/TicketCalculator.js';
import PurchaseValidator from './lib/PurchaseValidator.js';
import TicketPaymentService from '../thirdparty/paymentgateway/TicketPaymentService.js';
import SeatReservationService from '../thirdparty/seatbooking/SeatReservationService.js';

export default class TicketService {
  #paymentService;

  #seatReservationService;

  #ticketCalculator;

  #purchaseValidator;

  constructor(
    paymentService = new TicketPaymentService(),
    seatReservationService = new SeatReservationService(),
    ticketCalculator = new TicketCalculator(),
    purchaseValidator = new PurchaseValidator(),
  ) {
    this.#paymentService = paymentService;
    this.#seatReservationService = seatReservationService;
    this.#ticketCalculator = ticketCalculator;
    this.#purchaseValidator = purchaseValidator;
  }

  purchaseTickets(accountId, ...ticketTypeRequests) {
    const counts = this.#purchaseValidator.validate(accountId, ticketTypeRequests);

    const totalAmount = this.#ticketCalculator.calculateTotalAmount(counts);
    const totalSeats = this.#ticketCalculator.calculateTotalSeats(counts);

    this.#paymentService.makePayment(accountId, totalAmount);
    this.#seatReservationService.reserveSeat(accountId, totalSeats);
  }
}
