export type NfcAvailability =
  | 'checking'
  | 'ready'
  | 'disabled'
  | 'unsupported'
  | 'error';

export type NfcRecord = {
  type: string;
  value: string;
};

export type ScannedNfcTag = {
  id?: string;
  technology: string[];
  records: NfcRecord[];
};
