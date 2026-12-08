import { faker } from '@faker-js/faker';

export interface TestAddress {
  fullName: string;
  mobileNum: number;
  zipCode: string;
  streetAddress: string;
  city: string;
  state: string;
  country: string;
}

export interface TestCard {
  fullName: string;
  cardNum: number;
  expMonth: number;
  expYear: number;
}

export function buildAddress(overrides: Partial<TestAddress> = {}): TestAddress {
  return {
    fullName: faker.person.fullName(),
    mobileNum: faker.number.int({ min: 6000000000, max: 9999999999 }),
    zipCode: faker.location.zipCode('#####'),
    streetAddress: faker.location.streetAddress(),
    city: faker.location.city(),
    state: faker.location.state({ abbreviated: true }),
    country: faker.location.country(),
    ...overrides,
  };
}

/**
 * A card for Juice Shop's fake payment step. 4111 1111 1111 1111 is the well-known
 * Visa test number; nothing is ever charged.
 */
export function buildCard(overrides: Partial<TestCard> = {}): TestCard {
  return {
    fullName: faker.person.fullName(),
    cardNum: 4111111111111111,
    expMonth: faker.number.int({ min: 1, max: 12 }),
    // The payment form only offers years 2080-2099.
    expYear: faker.number.int({ min: 2080, max: 2099 }),
    ...overrides,
  };
}
