import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import AuthWelcomeScreen from '../screens/auth/AuthWelcomeScreen';
import EmailVerificationScreen from '../screens/auth/EmailVerificationScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import NewPasswordScreen from '../screens/auth/NewPasswordScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen
        name="EmailVerification"
        component={EmailVerificationScreen}
      />
      <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
      <Stack.Screen
        name="AuthWelcome"
        component={AuthWelcomeScreen}
        options={{
          // Prevent going back from the post-signup welcome screen.
          gestureEnabled: false,
          headerBackVisible: false,
        }}
      />
    </Stack.Navigator>
  );
}

export default AuthStack;
