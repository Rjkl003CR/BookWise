jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: {
      View: (props) => React.createElement(View, props, props.children),
    },
    FadeIn: { duration: () => ({}) },
    useSharedValue: (initial) => {
      let current = initial;
      return {
        get value() {
          return current;
        },
        set value(next) {
          current = next;
        },
        get: () => current,
        set: (next) => {
          current = typeof next === 'function' ? next(current) : next;
        },
      };
    },
    useAnimatedStyle: (fn) => fn(),
    withSequence: (...values) => values[values.length - 1],
    withSpring: (value) => value,
  };
});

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
