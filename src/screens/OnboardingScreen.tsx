import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BrandLogo from '../components/BrandLogo';
import { colors } from '../theme/colors';

type OnboardingScreenProps = {
  onComplete: () => Promise<void>;
};

type OnboardingPage = {
  accent: string;
  description: string;
  eyebrow: string;
  title: string;
  visual: 'ar' | 'nfc' | 'combined';
};

const pages: OnboardingPage[] = [
  {
    accent: 'meets the eye.',
    description:
      'Place digital experiences into the physical world and discover a more immersive way to interact with your surroundings.',
    eyebrow: 'AUGMENTED REALITY',
    title: 'See more than',
    visual: 'ar',
  },
  {
    accent: 'a simple tap.',
    description:
      'Read nearby NFC tags to reveal useful text, links, identifiers, and smart actions in just a few seconds.',
    eyebrow: 'NEAR FIELD CONNECTION',
    title: 'Connect with',
    visual: 'nfc',
  },
  {
    accent: 'and go beyond.',
    description:
      'Augmented reality brings information to life while NFC connects you to it—together in one intelligent experience.',
    eyebrow: 'ONE CONNECTED EXPERIENCE',
    title: 'Explore, connect,',
    visual: 'combined',
  },
];

function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const entrance = useRef(new Animated.Value(1)).current;
  const page = pages[pageIndex];
  const isLastPage = pageIndex === pages.length - 1;

  const animateToPage = useCallback(
    (nextIndex: number) => {
      Animated.timing(entrance, {
        duration: 180,
        easing: Easing.in(Easing.quad),
        toValue: 0,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) {
          return;
        }

        setPageIndex(nextIndex);
        entrance.setValue(0);
        Animated.timing(entrance, {
          duration: 360,
          easing: Easing.out(Easing.cubic),
          toValue: 1,
          useNativeDriver: true,
        }).start();
      });
    },
    [entrance],
  );

  useEffect(() => {
    entrance.setValue(0);
    Animated.timing(entrance, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [entrance]);

  const continueOnboarding = useCallback(async () => {
    if (!isLastPage) {
      animateToPage(pageIndex + 1);
      return;
    }

    setIsCompleting(true);
    await onComplete();
  }, [animateToPage, isLastPage, onComplete, pageIndex]);

  const goBack = useCallback(() => {
    if (pageIndex > 0) {
      animateToPage(pageIndex - 1);
    }
  }, [animateToPage, pageIndex]);

  const translateY = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.glow} />

      <View style={styles.topBar}>
        {pageIndex > 0 ? (
          <Pressable
            accessibilityLabel="Previous onboarding screen"
            accessibilityRole="button"
            hitSlop={12}
            onPress={goBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        <Text style={styles.stepText}>
          0{pageIndex + 1} / 0{pages.length}
        </Text>
      </View>

      <Animated.View
        style={[
          styles.page,
          { opacity: entrance, transform: [{ translateY }] },
        ]}
      >
        <View style={styles.visualContainer}>
          <OnboardingVisual type={page.visual} />
        </View>

        <View style={styles.copy}>
          <Text style={styles.eyebrow}>{page.eyebrow}</Text>
          <Text style={styles.title}>
            {page.title}
            {'\n'}
            <Text style={styles.titleAccent}>{page.accent}</Text>
          </Text>
          <Text style={styles.description}>{page.description}</Text>
        </View>
      </Animated.View>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {pages.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === pageIndex && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={isCompleting}
          onPress={continueOnboarding}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
            isCompleting && styles.buttonDisabled,
          ]}
        >
          <Text style={styles.primaryButtonText}>
            {isLastPage ? 'Enter experience' : 'Continue'}
          </Text>
          <Text style={styles.primaryButtonArrow}>→</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function OnboardingVisual({ type }: { type: OnboardingPage['visual'] }) {
  if (type === 'combined') {
    return (
      <View style={styles.combinedVisual}>
        <View style={styles.combinedRing} />
        <BrandLogo size={210} />
      </View>
    );
  }

  if (type === 'nfc') {
    return (
      <View style={styles.nfcVisual}>
        <View style={[styles.signalArc, styles.signalArcLarge]} />
        <View style={[styles.signalArc, styles.signalArcMedium]} />
        <View style={styles.nfcCore}>
          <Text style={styles.nfcText}>NFC</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.arVisual}>
      <View style={[styles.orbit, styles.orbitOne]} />
      <View style={[styles.orbit, styles.orbitTwo]} />
      <View style={styles.arCube}>
        <View style={styles.arCubeCore} />
      </View>
      <Text style={styles.arLabel}>AR</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  glow: {
    backgroundColor: colors.gold,
    borderRadius: 220,
    height: 300,
    opacity: 0.04,
    position: 'absolute',
    right: -180,
    top: 120,
    width: 300,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  backButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  backPlaceholder: {
    height: 40,
    width: 40,
  },
  backIcon: {
    color: colors.ivory,
    fontSize: 34,
    fontWeight: '300',
    lineHeight: 35,
    marginLeft: -2,
    marginTop: -2,
  },
  stepText: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  page: {
    flex: 1,
  },
  visualContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 280,
  },
  copy: {
    paddingBottom: 20,
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.4,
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
    fontSize: 14,
    lineHeight: 22,
    marginTop: 16,
    maxWidth: 350,
  },
  footer: {
    paddingBottom: 12,
  },
  pagination: {
    flexDirection: 'row',
    marginBottom: 22,
  },
  paginationDot: {
    backgroundColor: '#3B392F',
    borderRadius: 3,
    height: 5,
    marginRight: 8,
    width: 20,
  },
  paginationDotActive: {
    backgroundColor: colors.gold,
    width: 42,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.gold,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 17,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '900',
  },
  primaryButtonArrow: {
    color: colors.background,
    fontSize: 19,
    marginLeft: 10,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  pressed: {
    opacity: 0.76,
    transform: [{ scale: 0.985 }],
  },
  arVisual: {
    alignItems: 'center',
    height: 230,
    justifyContent: 'center',
    width: 260,
  },
  orbit: {
    borderColor: '#5B5214',
    borderRadius: 110,
    borderWidth: 1,
    position: 'absolute',
  },
  orbitOne: {
    height: 205,
    transform: [{ rotate: '20deg' }],
    width: 125,
  },
  orbitTwo: {
    height: 125,
    transform: [{ rotate: '-20deg' }],
    width: 205,
  },
  arCube: {
    alignItems: 'center',
    borderColor: colors.gold,
    borderRadius: 24,
    borderWidth: 2,
    height: 108,
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
    width: 108,
  },
  arCubeCore: {
    backgroundColor: colors.ivory,
    height: 28,
    transform: [{ rotate: '45deg' }],
    width: 28,
  },
  arLabel: {
    color: colors.gold,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 3,
    marginTop: 30,
  },
  nfcVisual: {
    alignItems: 'center',
    height: 230,
    justifyContent: 'center',
    width: 260,
  },
  signalArc: {
    borderColor: colors.gold,
    borderRadius: 120,
    borderWidth: 2,
    position: 'absolute',
  },
  signalArcLarge: {
    height: 210,
    opacity: 0.35,
    width: 210,
  },
  signalArcMedium: {
    height: 154,
    opacity: 0.65,
    width: 154,
  },
  nfcCore: {
    alignItems: 'center',
    backgroundColor: '#17160D',
    borderColor: colors.ivory,
    borderRadius: 48,
    borderWidth: 2,
    height: 96,
    justifyContent: 'center',
    width: 96,
  },
  nfcText: {
    color: colors.ivory,
    fontSize: 19,
    fontWeight: '900',
  },
  combinedVisual: {
    alignItems: 'center',
    height: 250,
    justifyContent: 'center',
    width: 280,
  },
  combinedRing: {
    borderColor: '#4A4210',
    borderRadius: 125,
    borderWidth: 1,
    height: 250,
    position: 'absolute',
    width: 250,
  },
});

export default OnboardingScreen;
