import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AuthScaffold from '../../components/AuthScaffold';
import BrandLogo from '../../components/BrandLogo';
import PrimaryButton from '../../components/form/PrimaryButton';
import TextField from '../../components/form/TextField';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import type { AuthScreenProps } from '../../navigation/types';
import { isValidEmail } from '../../utils/validation';

function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!isValidEmail(email)) {
      next.email = 'Enter a valid email (e.g. example@gmail.com).';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      return;
    }

    try {
      setSubmitError('');
      setLoading(true);
      // Clear the fields; on success the AppContainer switches to the main
      // stack automatically.
      setEmail('');
      setPassword('');
      setErrors({});
      await login(email, password);
    } catch {
      setSubmitError('Unable to log in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold
      eyebrow="WELCOME BACK"
      subtitle="Log in to continue your augmented experience."
      title="Sign in"
      footer={
        <Text style={styles.footerText}>
          Don't have an account?{' '}
          <Text
            style={styles.footerLink}
            onPress={() => navigation.navigate('Signup')}
          >
            Create an account
          </Text>
        </Text>
      }
    >
      <View style={styles.logo}>
        <BrandLogo size={96} />
      </View>

      <TextField
        autoCapitalize="none"
        keyboardType="email-address"
        label="Email"
        error={errors.email}
        onChangeText={setEmail}
        placeholder="example@gmail.com"
        value={email}
      />
      <TextField
        autoCapitalize="none"
        label="Password"
        error={errors.password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        secureTextEntry
        secureToggle
        value={password}
      />

      <Text
        style={styles.forgot}
        onPress={() => navigation.navigate('ForgotPassword')}
      >
        Forgot password?
      </Text>

      {submitError ? <Text style={styles.error}>{submitError}</Text> : null}

      <View style={styles.submit}>
        <PrimaryButton
          label="Sign in"
          loading={loading}
          onPress={handleLogin}
        />
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  logo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  forgot: {
    alignSelf: 'flex-end',
    color: colors.gold,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 16,
    textAlign: 'center',
  },
  submit: {
    marginTop: 24,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
  },
  footerLink: {
    color: colors.gold,
    fontWeight: '800',
  },
});

export default LoginScreen;
