import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import AuthScaffold from '../../components/AuthScaffold';
import PrimaryButton from '../../components/form/PrimaryButton';
import TextField from '../../components/form/TextField';
import { authService } from '../../services/auth/AuthService';
import type { AuthScreenProps } from '../../navigation/types';
import { isStrongPassword } from '../../utils/validation';

function NewPasswordScreen({
  navigation,
  route,
}: AuthScreenProps<'NewPassword'>) {
  const { email } = route.params;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    const next: { password?: string; confirmPassword?: string } = {};

    if (!password) {
      next.password = 'Password is required.';
    } else if (!isStrongPassword(password)) {
      next.password = 'Use at least 8 characters with a letter and a number.';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) {
      return;
    }

    try {
      setLoading(true);
      await authService.resetPassword(email, password);
      setPassword('');
      setConfirmPassword('');
      setErrors({});
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold
      eyebrow="SECURE ACCOUNT"
      onBack={() => navigation.goBack()}
      subtitle="Choose a new password for your account."
      title="New password"
    >
      <TextField
        autoCapitalize="none"
        label="New password"
        error={errors.password}
        onChangeText={setPassword}
        placeholder="Create a new password"
        secureTextEntry
        secureToggle
        value={password}
      />
      <TextField
        autoCapitalize="none"
        label="Confirm password"
        error={errors.confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Re-enter your password"
        secureTextEntry
        secureToggle
        value={confirmPassword}
      />

      <View style={styles.submit}>
        <PrimaryButton
          label="Reset password"
          loading={loading}
          onPress={handleReset}
        />
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  submit: {
    marginTop: 16,
  },
});

export default NewPasswordScreen;
