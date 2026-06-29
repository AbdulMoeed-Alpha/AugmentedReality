import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from './src/context/AuthContext';
import AppContainer from './src/navigation/AppContainer';

// Kept for backwards compatibility with screens that select an experience.
export type AppRoute = 'welcome' | 'augmented-reality' | 'nfc';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar animated barStyle="light-content" backgroundColor="#000000" />
      <AuthProvider>
        <AppContainer />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
