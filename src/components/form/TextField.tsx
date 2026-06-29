import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { colors } from '../../theme/colors';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  secureToggle?: boolean;
};

function TextField({
  label,
  error,
  secureToggle,
  secureTextEntry,
  style,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secureTextEntry ?? false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputWrapperFocused,
          !!error && styles.inputWrapperError,
        ]}
      >
        <TextInput
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureToggle ? hidden : secureTextEntry}
          {...inputProps}
          onBlur={e => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          onFocus={e => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          style={[styles.input, style]}
        />
        {secureToggle ? (
          <Pressable
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            accessibilityRole="button"
            hitSlop={10}
            onPress={() => setHidden(prev => !prev)}
            style={styles.toggle}
          >
            <Text style={styles.toggleText}>{hidden ? 'Show' : 'Hide'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    color: colors.ivory,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  inputWrapper: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  inputWrapperFocused: {
    borderColor: colors.gold,
  },
  inputWrapperError: {
    borderColor: colors.danger,
  },
  input: {
    color: colors.ivory,
    flex: 1,
    fontSize: 15,
    paddingVertical: 14,
  },
  toggle: {
    paddingLeft: 12,
  },
  toggleText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '700',
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 6,
  },
});

export default TextField;
