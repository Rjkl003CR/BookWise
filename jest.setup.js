jest.mock('expo-symbols', () => ({
  SymbolView: () => null,
}));

jest.mock('expo-image', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Image: (props) =>
      React.createElement(View, {
        accessibilityLabel: props.accessibilityLabel,
      }),
  };
});

jest.mock('@react-native-async-storage/async-storage', () => {
  const storage = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key) => storage[key] ?? null),
      setItem: jest.fn(async (key, value) => {
        storage[key] = value;
      }),
      removeItem: jest.fn(async (key) => {
        delete storage[key];
      }),
      clear: jest.fn(async () => {
        Object.keys(storage).forEach((key) => delete storage[key]);
      }),
    },
  };
});
