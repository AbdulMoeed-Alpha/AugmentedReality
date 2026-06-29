import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';

type CheckboxProps = {
  checked: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  error?: boolean;
};

function Checkbox({ checked, onToggle, children, error }: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.row}
    >
      <View
        style={[
          styles.box,
          checked && styles.boxChecked,
          error && !checked && styles.boxError,
        ]}
      >
        {checked ? <Text style={styles.check}>✓</Text> : null}
      </View>
      <Text style={styles.label}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  box: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 6,
    borderWidth: 1.5,
    height: 22,
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 1,
    width: 22,
  },
  boxChecked: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  boxError: {
    borderColor: colors.danger,
  },
  check: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '900',
  },
  label: {
    color: colors.textMuted,
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
});

export default Checkbox;
