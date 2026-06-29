/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn().mockResolvedValue('true'),
    setItem: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('react-native-nfc-manager', () => ({
  __esModule: true,
  default: {
    cancelTechnologyRequest: jest.fn().mockResolvedValue(undefined),
    getTag: jest.fn(),
    isEnabled: jest.fn().mockResolvedValue(true),
    isSupported: jest.fn().mockResolvedValue(true),
    requestTechnology: jest.fn(),
    start: jest.fn().mockResolvedValue(undefined),
  },
  Ndef: {
    TNF_MIME_MEDIA: 2,
    TNF_WELL_KNOWN: 1,
    RTD_TEXT: 'T',
    RTD_URI: 'U',
    isType: jest.fn(),
    text: { decodePayload: jest.fn() },
    uri: { decodePayload: jest.fn() },
    util: {
      bytesToString: jest.fn(),
    },
  },
  NfcTech: {
    Ndef: 'Ndef',
  },
}));

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
