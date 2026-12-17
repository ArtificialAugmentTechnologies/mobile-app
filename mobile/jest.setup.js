/* global jest */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
require('react-native-reanimated').setUpTests();
// Jest runs Worklets' web build, which has no UI runtime, so use Gesture Handler's web no-op too.
jest.mock(
  'react-native-gesture-handler/lib/module/handlers/gestures/installUIRuntimeBindings',
  () =>
    require('react-native-gesture-handler/lib/module/handlers/gestures/installUIRuntimeBindings.web'),
);
