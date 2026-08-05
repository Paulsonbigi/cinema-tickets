1. Open with the problem and constraints (30 seconds)

▎ "The task was a TicketService with a single public method, purchaseTickets(accountId, ...ticketRequests). There were fixed business rules — prices (Adult £25, Child £15, Infant £0), a max of 25 tickets per purchase, children and infants can't be bought without an adult, and infants sit on an adult's lap so they don't get a seat and each infant needs an accompanying adult. Two third-party services were provided that I wasn't allowed to change — a payment gateway and a seat reservation service — and I had to assume their inputs were always valid."

Naming the constraints first shows you designed to them rather than just coding.

2. Explain the shape: why you split it into classes

This is the heart of it. Your design separates three concerns:

- TicketService — the orchestrator. It doesn't contain business logic; it coordinates: validate → calculate → pay → reserve. Read TicketService.js:27-35 — it's five lines and reads like a sentence.
- PurchaseValidator — owns all the rules (account ID, adult supervision, infant accompaniment, max tickets).
- TicketCalculator — owns the arithmetic (counting by type, total cost, total seats).
- TicketTypeRequest — an immutable value object that validates itself at construction.
- constants.js / InvalidPurchaseException — configuration and structured errors.

▎ "I split validation, calculation, and orchestration because they change for different reasons — that's the Single Responsibility Principle. If prices change I touch constants.js; if a new rule appears I touch the validator; the orchestration never moves. It also makes each piece independently unit-testable."

3. Call out the specific senior-level decisions

These are the points that separate a mid from a senior. Pick 3–4:

Dependency injection. TicketService.js:15-25 — the constructor takes the payment service, seat service, calculator and validator as arguments, defaulting to real implementations.

▎ "This means in tests I inject stubs and assert the service calls makePayment and reserveSeat with the right values, without hitting real third-party code. Production uses the defaults, so callers see no extra complexity."

Immutability / defensive design. TicketTypeRequest.js uses private fields (#type), validates in the constructor, and calls Object.freeze(this). Constants use Object.freeze.

▎ "A request can never exist in an invalid state, and it can't be mutated after creation — that eliminates a whole class of bugs."

Fail-fast, ordered validation. In PurchaseValidator.validate (:13-24) I validate account and request shape first, then count, then apply business rules.

▎ "Cheap structural checks run before business rules so we reject garbage early, and the order is deliberate — you can't check adult supervision until you've counted the tickets."

Structured, typed errors. InvalidPurchaseException has a code, a human message, and a details object, with static factory methods.

▎ "Rather than throwing raw strings, each failure has a machine-readable code like ADULT_SUPERVISION_REQUIRED. In a real service that maps cleanly to an API error response and is easy to assert on in tests — the caller can branch on code, not parse English."

The infant business rule. Point to TicketCalculator.js:23 — infants don't add a seat — and PurchaseValidator.js:57-60 — infants can't exceed adults.

▎ "These two encode the 'infant sits on a lap' requirement: they're free, they don't reserve a seat, and there has to be a lap for each one."

4. Explain your testing strategy

▎ "Two layers. Unit tests with the built-in node:test runner — zero dependencies — cover each class in isolation, including edge cases like exactly 25 tickets versus 26, infants without adults, invalid account IDs. Then Cucumber feature tests written in Gherkin describe the behaviour in business language — 'Given a customer buys… Then payment of £X is taken' — which doubles as living documentation a non-engineer could read."

For the Civil Service specifically, that BDD/plain-English layer is worth emphasising — GDS values accessibility and documentation that non-technical stakeholders can follow.

5. Tie it to Civil Service / GDS values explicitly

Interviewers there map answers to the Civil Service Behaviours (https://www.gov.uk/government/publications/success-profiles). Weave these in:

- "Making Effective Decisions" — "I chose composition over a single large method because…"
- "Working Together / clarity" — structured errors and Gherkin tests so others can understand and maintain it.
- Simplicity — GDS's design principle "do less, do it well." "I deliberately didn't over-engineer — no framework, no DB, no premature abstraction. The third-party services are wrapped but not gold-plated."

6. Have answers ready for the obvious follow-ups

They will push. Prepare:

- "What if payment succeeds but seat reservation fails?" → "Right now they run sequentially with no transaction. In production I'd wrap them so a seat failure doesn't leave a charged customer — either a compensating refund, or reserve-then-pay, or a saga/outbox pattern. The task said assume the services always succeed, so I kept it simple but flagged the boundary." (This answer alone signals seniority.)
- "Why validate then calculate separately — isn't that two passes?" → "Yes, a minor cost for a max of 25 tickets. I traded a negligible performance hit for readability and separation. If this were hot-path at scale I'd measure first."
- "How would you add a new ticket type, e.g. Student?" → "Add it to TICKET_PRICES in constants.js; the counting and totals derive from that map automatically. The validator rules I'd extend explicitly. Roughly open for extension."
- "Why private fields and freeze?" → immutability + encapsulation, above.

The 20-second summary to open or close with

▎ "I treated it as a small domain service. One thin orchestrator delegating to a validator and a calculator, with immutable value objects and injected dependencies so it's fully testable. The rules and prices live in one config file, errors are structured and typed, and behaviour is covered by both unit and BDD tests. The guiding principle was to keep it as simple as the requirements allow while making each concern easy to change independently."

---
Two things I'd genuinely check before you walk in, because an interviewer might run it:

1. Your README says npm test:unit (missing run) at line 14 — should be npm run test:unit. Small, but worth fixing.
2. Be ready to explain the transaction/atomicity gap in point 6 unprompted — it's the most likely "gotcha," and raising it yourself is the strongest move you can make.

Want me to run the test suite so you can confidently say "all tests pass" and quote the numbers, or do a quick mock Q&A where I play the interviewer?