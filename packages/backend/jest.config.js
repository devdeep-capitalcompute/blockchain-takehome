/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  // Default run: fast, mocked unit tests only (*.test.ts, excluding *.integration.test.ts).
  // The integration suite is opt-in via `npm run test:integration`.
  testMatch: ["**/test/**/*.test.ts"],
  testPathIgnorePatterns: ["/node_modules/", "\\.integration\\.test\\.ts$"],
};
