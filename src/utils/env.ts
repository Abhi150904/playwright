/**
 * Central place for environment config. Values come from .env (see .env.example),
 * so the same tests can run against local, CI or a staging copy of Juice Shop.
 */
export const env = {
  baseURL: process.env.BASE_URL || 'http://localhost:3000',
  flakeCondition: process.env.FLAKE_CONDITION || 'baseline',
};
