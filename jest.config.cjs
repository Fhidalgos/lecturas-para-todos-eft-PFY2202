module.exports = {
  testEnvironment: 'jsdom',

  setupFilesAfterEnv: [
    '<rootDir>/src/test/setupTests.js',
  ],

  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },

  testMatch: [
    '**/src/**/*.test.js',
    '**/src/**/*.test.jsx',
  ],

  collectCoverageFrom: [
    'src/App.jsx',
    'src/pages/**/*.{js,jsx}',
    'src/components/**/*.{js,jsx}',
    'src/services/**/*.{js,jsx}',
    'src/store/**/*.{js,jsx}',
    'src/mocks/datosBiblioteca.js',
    '!src/**/*.test.{js,jsx}',
  ],

  coverageReporters: [
    'text',
    'html',
    'lcov',
  ],

  coverageThreshold: {
    global: {
      statements: 70,
      functions: 70,
      lines: 70,
    },
  },
}
