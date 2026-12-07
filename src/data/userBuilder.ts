import { faker } from '@faker-js/faker';

export interface TestUser {
  email: string;
  password: string;
  securityAnswer: string;
}

/**
 * Builds a fresh, unique user for every call, so tests never collide
 * when they run in parallel. Pass overrides for negative tests.
 */
export function buildUser(overrides: Partial<TestUser> = {}): TestUser {
  return {
    email: faker.internet.email({ provider: 'test.local' }).toLowerCase(),
    password: faker.internet.password({ length: 12 }) + 'A1!',
    securityAnswer: faker.word.noun(),
    ...overrides,
  };
}
