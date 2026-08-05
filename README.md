# Cinema Tickets

## Requirements

- Node.js `>=20.9.0`

## Getting started

```bash
# Install dependencies (dev dependencies for the feature/BDD tests)
npm install

# Run the unit tests (node:test)
npm test:unit

# Run the feature tests (Cucumber BDD)
npm run test:feature

# Run everything
npm run test:all
```

## Tests

- **Unit tests** — `test/unit/**`, run with the built-in `node:test` runner. No
  third-party dependencies.
- **Feature tests** — `test/feature/**`, Gherkin scenarios driven by Cucumber,
  with `sinon` stubs for the payment/seat services and `chai` assertions.

### Running a single unit suite

`npm test` runs the enumerated unit suites. To run just one file, point
`node --test` at it:

```bash
node --test test/unit/PurchaseValidator.test.js
```

### Running a single feature scenario

`--name` takes a regular expression matched against the scenario name:

```bash
npm run test:feature -- --name "total equals 25"
```

# Business Rules 

- There are 3 types of tickets i.e. Infant, Child, and Adult. 

- The ticket prices are based on the type of ticket (see table below). 

- The ticket purchaser declares how many and what type of tickets they want to buy. 

- Multiple tickets can be purchased at any given time. 

- Only a maximum of 25 tickets that can be purchased at a time. 

- Infants do not pay for a ticket and are not allocated a seat. They will be sitting on an Adult's lap. 

- Child and Infant tickets cannot be purchased without purchasing an Adult ticket. 
|   Ticket Type    |     Price   | 

| ---------------- | ----------- | 

|    INFANT        |    £0       | 

|    CHILD         |    £15     | 

|    ADULT         |    £25      | 

- There is an existing `TicketPaymentService` responsible for taking payments. 

- There is an existing `SeatReservationService` responsible for reserving seats. 

## Constraints 

- The TicketService interface CANNOT be modified.  

- The code in the thirdparty.* packages CANNOT be modified. 

- The `TicketTypeRequest` SHOULD be an immutable object.  

## Assumptions 

You can assume: 

- All accounts with an id greater than zero are valid. They also have sufficient funds to pay for any no of tickets. 

- The `TicketPaymentService` implementation is an external provider with no defects. You do not need to worry about how the actual payment happens. 

- The payment will always go through once a payment request has been made to the `TicketPaymentService`. 

- The `SeatReservationService` implementation is an external provider with no defects. You do not need to worry about how the seat reservation algorithm works. 

- The seat will always be reserved once a reservation request has been made to the `SeatReservationService`. 