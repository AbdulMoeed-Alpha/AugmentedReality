import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';

import BrandLogo from '../components/BrandLogo';
import { colors } from '../theme/colors';

type AnimatedSplashScreenProps = {
  onAnimationComplete: () => void;
};

function AnimatedSplashScreen({
  onAnimationComplete,
}: AnimatedSplashScreenProps) {
  const entrance = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const rotation = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );

    pulseAnimation.start();

    const rotationAnimation = Animated.loop(
      Animated.timing(rotation, {
        duration: 1500,
        easing: Easing.linear,
        toValue: 1,
        useNativeDriver: true,
      }),
    );

    rotationAnimation.start();

    Animated.sequence([
      Animated.timing(entrance, {
        duration: 500,
        easing: Easing.out(Easing.cubic),
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.delay(2100),
      Animated.timing(exit, {
        duration: 400,
        easing: Easing.inOut(Easing.cubic),
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        onAnimationComplete();
      }
    });

    // Keep the loader spinning continuously; only stop it when the splash
    // unmounts (i.e. when the screen actually hides).
    return () => {
      pulseAnimation.stop();
      rotationAnimation.stop();
    };
  }, [entrance, exit, onAnimationComplete, pulse, rotation]);

  const logoScale = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0.84, 1],
  });
  const logoTranslate = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });
  const pulseScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.12],
  });
  const loaderRotation = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: exit }]}>
      <Animated.View
        style={[
          styles.brandBlock,
          {
            opacity: entrance,
            transform: [{ scale: logoScale }, { translateY: logoTranslate }],
          },
        ]}
      >
        <BrandLogo size={235} />
        <View style={styles.copy}>
          <Text style={styles.brand}>
            AUGMENTED <Text style={styles.brandGold}>REALITY</Text>
          </Text>
          <View style={styles.taglineRow}>
            <View style={styles.line} />
            <Text style={styles.tagline}>SEE MORE. CONNECT SMARTER.</Text>
            <View style={styles.line} />
          </View>
        </View>
      </Animated.View>

      <Animated.View style={[styles.loaderBlock, { opacity: entrance }]}>
        <View style={styles.loader}>
          <Animated.View
            style={[
              styles.loaderSegments,
              {
                transform: [{ rotate: loaderRotation }, { scale: pulseScale }],
              },
            ]}
          >
            <View style={[styles.segment, styles.segmentTop]} />
            <View style={[styles.segment, styles.segmentRight]} />
            <View style={[styles.segment, styles.segmentBottom]} />
            <View style={[styles.segment, styles.segmentLeft]} />
          </Animated.View>
          <View style={styles.loaderDot} />
        </View>
        <Text style={styles.loading}>LOADING...</Text>
      </Animated.View>

      <Image
        resizeMode="cover"
        source={require('../assets/images/splash-wave.png')}
        style={styles.wave}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    backgroundColor: colors.background,
    zIndex: 100,
  },
  brandBlock: {
    alignItems: 'center',
    position: 'absolute',
    top: '22%',
  },
  copy: {
    alignItems: 'center',
    marginTop: -10,
  },
  brand: {
    color: colors.ivory,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 3.4,
  },
  brandGold: {
    color: colors.gold,
  },
  taglineRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 12,
  },
  line: {
    backgroundColor: colors.gold,
    height: 1,
    width: 32,
  },
  tagline: {
    color: colors.ivory,
    fontSize: 7.5,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginHorizontal: 10,
  },
  loaderBlock: {
    alignItems: 'center',
    position: 'absolute',
    top: '65%',
    zIndex: 2,
  },
  loader: {
    alignItems: 'center',
    height: 62,
    justifyContent: 'center',
    width: 62,
  },
  loaderSegments: {
    height: 60,
    position: 'absolute',
    width: 60,
  },
  segment: {
    borderColor: colors.ivory,
    height: 18,
    position: 'absolute',
    width: 18,
  },
  segmentTop: {
    borderLeftWidth: 2,
    borderTopLeftRadius: 18,
    borderTopWidth: 2,
    left: 3,
    top: 3,
  },
  segmentRight: {
    borderRightWidth: 2,
    borderTopRightRadius: 18,
    borderTopWidth: 2,
    right: 3,
    top: 3,
  },
  segmentBottom: {
    borderBottomLeftRadius: 18,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    bottom: 3,
    left: 3,
  },
  segmentLeft: {
    borderBottomRightRadius: 18,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    bottom: 3,
    right: 3,
  },
  loaderDot: {
    backgroundColor: colors.gold,
    borderRadius: 9,
    height: 18,
    width: 18,
  },
  loading: {
    color: colors.ivory,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 3,
    marginTop: 14,
  },
  wave: {
    bottom: -8,
    height: '25%',
    left: 0,
    position: 'absolute',
    width: '100%',
  },
});

export default AnimatedSplashScreen;
