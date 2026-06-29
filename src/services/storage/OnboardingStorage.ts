import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_COMPLETED_KEY = '@augmented_reality/onboarding_completed';

async function hasCompleted() {
  try {
    return (await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY)) === 'true';
  } catch {
    return false;
  }
}

async function markCompleted() {
  try {
    await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
  } catch {
    // Continue even if local storage is temporarily unavailable.
  }
}

export const onboardingStorage = {
  hasCompleted,
  markCompleted,
};
