import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '../../components/form/PrimaryButton';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import type { AuthScreenProps } from '../../navigation/types';
import { getInitials } from '../../utils/validation';

function AuthWelcomeScreen({ route }: AuthScreenProps<'AuthWelcome'>) {
  const { payload } = route.params;
  const { signup } = useAuth();
  const [loading, setLoading] = useState(false);
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      duration: 600,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [entrance]);

  const firstName = payload.fullName.trim().split(/\s+/)[0];

  const handleContinue = async () => {
    setLoading(true);
    // Committing the user flips AppContainer to the main stack. The auth
    // stack (including this screen) is unmounted, so there is no back path.
    await signup(payload);
  };

  const translateY = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.glow} />
      <Animated.View
        style={[
          styles.content,
          { opacity: entrance, transform: [{ translateY }] },
        ]}
      >
        <View style={styles.avatar}>
          {payload.profileImageUri ? (
            <Image
              source={{ uri: payload.profileImageUri }}
              style={styles.avatarImage}
            />
          ) : (
            <Text style={styles.avatarInitials}>
              {getInitials(payload.fullName)}
            </Text>
          )}
        </View>

        <Text style={styles.eyebrow}>ACCOUNT CREATED</Text>
        <Text style={styles.title}>Welcome,{'\n'}{firstName}!</Text>
        <Text style={styles.subtitle}>
          Your account is ready. Step into augmented experiences and start
          exploring beyond what you can see.
        </Text>
      </Animated.View>

      <View style={styles.footer}>
        <PrimaryButton
          label="Enter experience"
          loading={loading}
          onPress={handleContinue}
        />
      </View>
    </SafeAreaView>
  );
}

const SIZE = 110;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
  },
  glow: {
    backgroundColor: colors.gold,
    borderRadius: 220,
    height: 320,
    opacity: 0.05,
    position: 'absolute',
    right: -160,
    top: 60,
    width: 320,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.gold,
    borderRadius: SIZE / 2,
    borderWidth: 2,
    height: SIZE,
    justifyContent: 'center',
    marginBottom: 32,
    width: SIZE,
  },
  avatarImage: {
    borderRadius: SIZE / 2,
    height: SIZE,
    width: SIZE,
  },
  avatarInitials: {
    color: colors.gold,
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 1,
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2.6,
  },
  title: {
    color: colors.ivory,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 44,
    marginTop: 14,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
    marginTop: 16,
    textAlign: 'center',
  },
  footer: {
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
});

export default AuthWelcomeScreen;
