import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AppRoute } from '../../App';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';
import { getInitials } from '../utils/validation';

type WelcomeScreenProps = {
  onSelect: (route: AppRoute) => void;
  onProfile?: () => void;
};

function WelcomeScreen({ onSelect, onProfile }: WelcomeScreenProps) {
  const { user } = useAuth();
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      duration: 650,
      easing: undefined,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [entrance]);

  const translateY = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [30, 0],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.ambientGlow} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {onProfile ? (
          <View style={styles.topBar}>
            <Pressable
              accessibilityLabel="Open profile"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onProfile}
              style={({ pressed }) => [
                styles.profileButton,
                pressed && styles.profileButtonPressed,
              ]}
            >
              {user?.profileImageUri ? (
                <Image
                  source={{ uri: user.profileImageUri }}
                  style={styles.profileImage}
                />
              ) : (
                <Text style={styles.profileInitials}>
                  {getInitials(user?.fullName ?? 'Abdul Moeed')}
                </Text>
              )}
            </Pressable>
          </View>
        ) : null}

        <Animated.View
          style={[
            styles.hero,
            { opacity: entrance, transform: [{ translateY }] },
          ]}
        >
          <BrandLogo size={124} />
          <Text style={styles.eyebrow}>WELCOME TO THE FUTURE</Text>
          <Text style={styles.title}>
            Explore beyond{'\n'}
            <Text style={styles.titleAccent}>what you can see.</Text>
          </Text>
          <Text style={styles.description}>
            Choose an experience to bridge physical spaces and digital
            information.
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.options,
            { opacity: entrance, transform: [{ translateY }] },
          ]}
        >
          <FeatureCard
            accent="AR"
            description="Step into spatial experiences designed to blend digital content with the world around you."
            label="Visual Experience"
            onPress={() => onSelect('augmented-reality')}
            title="Augmented Reality"
          />
          <FeatureCard
            accent="NFC"
            description="Tap into nearby tags to reveal text, links, IDs, and connected experiences in seconds."
            label="Smart Connection"
            onPress={() => onSelect('nfc')}
            title="NFC Reader"
          />
        </Animated.View>

        <Text style={styles.footer}>SEE MORE • CONNECT SMARTER</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

type FeatureCardProps = {
  accent: string;
  description: string;
  label: string;
  onPress: () => void;
  title: string;
};

function FeatureCard({
  accent,
  description,
  label,
  onPress,
  title,
}: FeatureCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.cardTop}>
        <View style={styles.cardIcon}>
          <Text style={styles.cardIconText}>{accent}</Text>
        </View>
        <Text style={styles.cardArrow}>↗</Text>
      </View>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardDescription}>{description}</Text>
      <View style={styles.cardRule} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  ambientGlow: {
    backgroundColor: colors.gold,
    borderRadius: 200,
    height: 260,
    opacity: 0.045,
    position: 'absolute',
    right: -150,
    top: 80,
    width: 260,
  },
  content: {
    padding: 24,
    paddingBottom: 36,
  },
  topBar: {
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  profileButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.gold,
    borderRadius: 22,
    borderWidth: 1.5,
    height: 44,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 44,
  },
  profileButtonPressed: {
    opacity: 0.78,
  },
  profileImage: {
    height: 44,
    width: 44,
  },
  profileInitials: {
    color: colors.gold,
    fontSize: 15,
    fontWeight: '900',
  },
  hero: {
    alignItems: 'flex-start',
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginTop: -4,
  },
  title: {
    color: colors.ivory,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.2,
    lineHeight: 44,
    marginTop: 12,
  },
  titleAccent: {
    color: colors.gold,
  },
  description: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
    marginTop: 14,
    maxWidth: 340,
  },
  options: {
    marginTop: 30,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
    padding: 20,
  },
  cardPressed: {
    borderColor: colors.gold,
    opacity: 0.84,
    transform: [{ scale: 0.985 }],
  },
  cardTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardIcon: {
    alignItems: 'center',
    backgroundColor: '#17160D',
    borderColor: '#4A4210',
    borderRadius: 14,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 58,
  },
  cardIconText: {
    color: colors.gold,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
  },
  cardArrow: {
    color: colors.ivory,
    fontSize: 22,
  },
  cardLabel: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 18,
    textTransform: 'uppercase',
  },
  cardTitle: {
    color: colors.ivory,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 5,
  },
  cardDescription: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  cardRule: {
    backgroundColor: colors.gold,
    height: 2,
    marginTop: 18,
    width: 42,
  },
  footer: {
    color: '#69675D',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 2.2,
    marginTop: 10,
    textAlign: 'center',
  },
});

export default WelcomeScreen;
