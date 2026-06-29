import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { SignupPayload } from '../types/auth';

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  EmailVerification: { email: string; flow: 'signup' | 'reset' };
  NewPassword: { email: string };
  AuthWelcome: { payload: SignupPayload };
};

export type MainStackParamList = {
  Welcome: undefined;
  AugmentedReality: undefined;
  ObjectDetection: undefined;
  Nfc: undefined;
  Profile: undefined;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainScreenProps<T extends keyof MainStackParamList> =
  NativeStackScreenProps<MainStackParamList, T>;
