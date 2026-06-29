import type { AuthUser, SignupPayload } from '../../types/auth';
import { authStorage } from '../storage/AuthStorage';

// Mock auth service. Simulates network latency and a backend.
// Replace the bodies with real API calls when a backend is available.

const NETWORK_DELAY = 900;

// A fixed OTP accepted by the mock flow. Any 4-6 digit code is also accepted
// so the flow can be demoed without a real SMS/email provider.
const MOCK_OTP = '1234';

function delay<T>(value: T): Promise<T> {
  return new Promise(resolve => setTimeout(() => resolve(value), NETWORK_DELAY));
}

function toUser(payload: SignupPayload): AuthUser {
  return {
    fullName: payload.fullName.trim(),
    email: payload.email.trim().toLowerCase(),
    phoneNumber: payload.phoneNumber.trim(),
    profileImageUri: payload.profileImageUri,
  };
}

async function signup(payload: SignupPayload): Promise<AuthUser> {
  const user = toUser(payload);
  await delay(null);
  await authStorage.setUser(user);
  return user;
}

async function login(email: string, _password: string): Promise<AuthUser> {
  await delay(null);

  // If the signed-up user matches, return them; otherwise return a stub user.
  const existing = await authStorage.getUser();
  if (existing && existing.email === email.trim().toLowerCase()) {
    return existing;
  }

  const user: AuthUser = {
    fullName: email.split('@')[0],
    email: email.trim().toLowerCase(),
    phoneNumber: '',
    profileImageUri: null,
  };
  await authStorage.setUser(user);
  return user;
}

async function requestPasswordReset(_email: string): Promise<void> {
  await delay(null);
}

async function verifyOtp(code: string): Promise<boolean> {
  await delay(null);
  return code === MOCK_OTP || /^[0-9]{4,6}$/.test(code);
}

async function resetPassword(
  _email: string,
  _newPassword: string,
): Promise<void> {
  await delay(null);
}

async function logout(): Promise<void> {
  await authStorage.clearUser();
}

export const authService = {
  signup,
  login,
  requestPasswordReset,
  verifyOtp,
  resetPassword,
  logout,
  MOCK_OTP,
};
