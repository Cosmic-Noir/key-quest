const frontendRoot = '<rootDir>/app/javascript/key-quest/src';

module.exports = {
  roots: [frontendRoot],
  setupFilesAfterEnv: [`${frontendRoot}/setupTests.ts`],
  testMatch: [
    `${frontendRoot}/**/__tests__/**/*.{js,jsx,ts,tsx}`,
    `${frontendRoot}/**/*.{spec,test}.{js,jsx,ts,tsx}`
  ],
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx|mjs|cjs|ts|tsx)$': 'babel-jest',
    '^.+\\.(png|jpg|jpeg|gif|svg|mp3|wav|woff|woff2)$': '<rootDir>/test/fileTransform.js'
  },
  transformIgnorePatterns: [
    '[/\\\\]node_modules[/\\\\].+\\.(js|jsx|mjs|cjs|ts|tsx)$',
    '^.+\\.module\\.(css|sass|scss)$'
  ],
  moduleDirectories: ['node_modules', frontendRoot],
  moduleNameMapper: {
    '^react-native$': 'react-native-web',
    '^.+\\.module\\.(css|sass|scss)$': 'identity-obj-proxy',
    '^.+\\.(css|sass|scss)$': '<rootDir>/test/styleMock.js'
  },
  moduleFileExtensions: ['web.js', 'js', 'web.ts', 'ts', 'web.tsx', 'tsx', 'json', 'web.jsx', 'jsx', 'node'],
  resetMocks: true
};
