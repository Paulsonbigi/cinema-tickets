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
