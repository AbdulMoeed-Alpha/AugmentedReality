/* eslint-env jest */

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn().mockResolvedValue({ didCancel: true }),
  launchCamera: jest.fn().mockResolvedValue({ didCancel: true }),
}));

jest.mock('react-native-vision-camera', () => {
  const React = require('react');
  const { View } = require('react-native');

  return {
    Camera: props => React.createElement(View, props),
    useCameraDevice: jest.fn(() => ({ id: 'mock-back-camera' })),
    useCameraPermission: jest.fn(() => ({
      hasPermission: true,
      requestPermission: jest.fn().mockResolvedValue(true),
    })),
    useFrameProcessor: jest.fn(callback => callback),
  };
});

jest.mock('react-native-vision-camera-object-detection', () => ({
  useObjectDetection: jest.fn(() => ({
    detectObjects: jest.fn(() => []),
  })),
}));

jest.mock('react-native-worklets-core', () => ({
  Worklets: {
    createRunOnJS: jest.fn(callback => callback),
  },
}));

jest.mock('react-native-screens', () => {
  const actual = jest.requireActual('react-native-screens');
  return {
    ...actual,
    enableScreens: jest.fn(),
  };
});
