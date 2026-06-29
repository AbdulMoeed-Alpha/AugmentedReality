import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AuthUser } from '../../types/auth';

const AUTH_USER_KEY = '@augmented_reality/auth_user';

async function getUser(): Promise<AuthUser | null> {
  try {
    const raw = await AsyncStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

async function setUser(user: AuthUser): Promise<void> {
  try {
    await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } catch {
    // Continue even if local storage is temporarily unavailable.
  }
}

async function clearUser(): Promise<void> {
  try {
    await AsyncStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore storage failures on sign-out.
  }
}

export const authStorage = {
  getUser,
  setUser,
  clearUser,
};
