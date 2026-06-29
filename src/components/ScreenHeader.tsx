import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type ScreenHeaderProps = {
  eyebrow: string;
  title: string;
  onBack: () => void;
};

function ScreenHeader({ eyebrow, title, onBack }: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Go back"
        accessibilityRole="button"
        hitSlop={12}
        onPress={onBack}
        style={({ pressed }) => [
          styles.backButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text style={styles.backIcon}>‹</Text>
      </Pressable>

      <View style={styles.titleGroup}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      </View>

      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 64,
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
  backIcon: {
    color: colors.ivory,
    fontSize: 34,
    fontWeight: '300',
    lineHeight: 35,
    marginLeft: -2,
    marginTop: -2,
  },
  titleGroup: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 12,
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.2,
  },
  title: {
    color: colors.ivory,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 3,
  },
  spacer: {
    width: 40,
  },
  buttonPressed: {
    opacity: 0.65,
  },
});

export default ScreenHeader;
