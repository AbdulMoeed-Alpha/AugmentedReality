import React, { useState } from 'react';

import AuthScaffold from '../../components/AuthScaffold';
import PrimaryButton from '../../components/form/PrimaryButton';
import TextField from '../../components/form/TextField';
import { authService } from '../../services/auth/AuthService';
import type { AuthScreenProps } from '../../navigation/types';
import { isValidEmail } from '../../utils/validation';

function ForgotPasswordScreen({
  navigation,
}: AuthScreenProps<'ForgotPassword'>) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) {
      setError('Email is required.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email (e.g. example@gmail.com).');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await authService.requestPasswordReset(email);
      navigation.navigate('EmailVerification', {
        email: email.trim().toLowerCase(),
        flow: 'reset',
      });
      // Clear the field so returning here starts fresh.
      setEmail('');
    } catch {
      setError('Could not send the code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold
      eyebrow="ACCOUNT RECOVERY"
      onBack={() => navigation.goBack()}
      subtitle="Enter the email linked to your account and we'll send you a verification code."
      title="Forgot password"
    >
      <TextField
        autoCapitalize="none"
        keyboardType="email-address"
        label="Email"
        error={error}
        onChangeText={setEmail}
        placeholder="example@gmail.com"
        value={email}
      />

      <PrimaryButton label="Send code" loading={loading} onPress={handleSend} />
    </AuthScaffold>
  );
}

export default ForgotPasswordScreen;
