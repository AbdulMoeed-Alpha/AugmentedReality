import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import AugmentedRealityScreen from '../screens/AugmentedRealityScreen';
import NfcScreen from '../screens/NfcScreen';
import ObjectDetectionScreen from '../screens/ObjectDetectionScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import type { MainScreenProps, MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

function WelcomeRoute({ navigation }: MainScreenProps<'Welcome'>) {
  return (
    <WelcomeScreen
      onProfile={() => navigation.navigate('Profile')}
      onSelect={route =>
        navigation.navigate(
          route === 'augmented-reality' ? 'AugmentedReality' : 'Nfc',
        )
      }
    />
  );
}

function NfcRoute({ navigation }: MainScreenProps<'Nfc'>) {
  return <NfcScreen onBack={() => navigation.goBack()} />;
}

function AugmentedRealityRoute({
  navigation,
}: MainScreenProps<'AugmentedReality'>) {
  return (
    <AugmentedRealityScreen
      onBack={() => navigation.goBack()}
      onOpenObjectDetection={() => navigation.navigate('ObjectDetection')}
    />
  );
}

function ObjectDetectionRoute({
  navigation,
}: MainScreenProps<'ObjectDetection'>) {
  return <ObjectDetectionScreen onBack={() => navigation.goBack()} />;
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeRoute} />
      <Stack.Screen name="AugmentedReality" component={AugmentedRealityRoute} />
      <Stack.Screen name="ObjectDetection" component={ObjectDetectionRoute} />
      <Stack.Screen name="Nfc" component={NfcRoute} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

export default MainStack;
