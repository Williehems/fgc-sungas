const nextJest = require('next/jest');

const createJestConfig = nextJest({
  dir: './',
});
/** @type {import('jest').Config} */
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/app/$1',
  },
  transform: {
    '^.+\\\\.(ts|tsx)$': 'ts-jest',
  },
};
module.exports = createJestConfig(customJestConfig);
