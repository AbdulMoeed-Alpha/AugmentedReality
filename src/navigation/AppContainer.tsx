import { NavigationContainer } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '../context/AuthContext';
import AnimatedSplashScreen from '../screens/AnimatedSplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import { onboardingStorage } from '../services/storage/OnboardingStorage';
import { colors } from '../theme/colors';
import AuthStack from './AuthStack';
import MainStack from './MainStack';

type OnboardingState = 'loading' | 'required' | 'completed';

function AppContainer() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [isSplashAnimationComplete, setIsSplashAnimationComplete] =
    useState(false);
  const [onboardingState, setOnboardingState] =
    useState<OnboardingState>('loading');

  useEffect(() => {
    onboardingStorage.hasCompleted().then(hasCompleted => {
      setOnboardingState(hasCompleted ? 'completed' : 'required');
    });
  }, []);

  const completeOnboarding = useCallback(async () => {
    await onboardingStorage.markCompleted();
    setOnboardingState('completed');
  }, []);

  const isBootstrapping =
    onboardingState === 'loading' || isAuthLoading;
  const isSplashVisible = !isSplashAnimationComplete || isBootstrapping;

  const renderContent = () => {
    if (isBootstrapping) {
      return null;
    }

    if (onboardingState === 'required') {
      return <OnboardingScreen onComplete={completeOnboarding} />;
    }

    // Decide which stack to show: authenticated users get the main app,
    // everyone else goes through the auth flow.
    return (
      <NavigationContainer>
        {user ? <MainStack /> : <AuthStack />}
      </NavigationContainer>
    );
  };

  return (
    <View style={styles.container}>
      {renderContent()}
      {isSplashVisible ? (
        <AnimatedSplashScreen
          onAnimationComplete={() => setIsSplashAnimationComplete(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

export default AppContainer;
