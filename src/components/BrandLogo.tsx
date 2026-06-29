import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

type BrandLogoProps = {
  size?: number;
};

function BrandLogo({ size = 220 }: BrandLogoProps) {
  return (
    <View style={[styles.container, { height: size, width: size }]}>
      <Image
        accessibilityLabel="Augmented Reality and NFC logo"
        resizeMode="contain"
        source={require('../assets/images/app-logo.png')}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    height: '100%',
    width: '100%',
  },
});

export default BrandLogo;
