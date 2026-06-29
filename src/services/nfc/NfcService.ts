import NfcManager, {
  Ndef,
  NfcTech,
  type NdefRecord,
  type TagEvent,
} from 'react-native-nfc-manager';

import type {
  NfcAvailability,
  NfcRecord,
  ScannedNfcTag,
} from '../../types/nfc';

let hasStarted = false;

function bytesToHex(bytes: number[]) {
  return bytes
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join(' ')
    .toUpperCase();
}

function recordType(record: NdefRecord) {
  return typeof record.type === 'string'
    ? record.type
    : Ndef.util.bytesToString(record.type);
}

function decodeRecord(record: NdefRecord): NfcRecord {
  const payload = Uint8Array.from(record.payload);

  if (Ndef.isType(record, Ndef.TNF_WELL_KNOWN, Ndef.RTD_TEXT)) {
    return { type: 'Text', value: Ndef.text.decodePayload(payload) };
  }

  if (Ndef.isType(record, Ndef.TNF_WELL_KNOWN, Ndef.RTD_URI)) {
    return { type: 'URI', value: Ndef.uri.decodePayload(payload) };
  }

  const type = recordType(record);
  const value =
    record.tnf === Ndef.TNF_MIME_MEDIA
      ? Ndef.util.bytesToString(record.payload)
      : bytesToHex(record.payload);

  return {
    type: type || 'Unknown record',
    value: value || 'Empty payload',
  };
}

function normalizeTag(tag: TagEvent): ScannedNfcTag {
  return {
    id: tag.id,
    technology: tag.techTypes ?? (tag.type ? [tag.type] : []),
    records: (tag.ndefMessage ?? []).map(decodeRecord),
  };
}

async function start() {
  if (!hasStarted) {
    await NfcManager.start();
    hasStarted = true;
  }
}

async function getAvailability(): Promise<NfcAvailability> {
  try {
    const supported = await NfcManager.isSupported();

    if (!supported) {
      return 'unsupported';
    }

    await start();
    return (await NfcManager.isEnabled()) ? 'ready' : 'disabled';
  } catch {
    return 'error';
  }
}

async function scanNdefTag(): Promise<ScannedNfcTag> {
  await start();
  await NfcManager.requestTechnology(NfcTech.Ndef, {
    alertMessage: 'Hold your device near an NFC tag',
  });

  const tag = await NfcManager.getTag();

  if (!tag) {
    throw new Error('No NFC tag data was received.');
  }

  return normalizeTag(tag);
}

async function cancelScan() {
  await NfcManager.cancelTechnologyRequest({ throwOnError: false });
}

async function openSettings() {
  await NfcManager.goToNfcSetting();
}

export const nfcService = {
  cancelScan,
  getAvailability,
  openSettings,
  scanNdefTag,
};
