import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AuthScaffold from '../../components/AuthScaffold';
import OtpInput from '../../components/form/OtpInput';
import PrimaryButton from '../../components/form/PrimaryButton';
import { authService } from '../../services/auth/AuthService';
import { colors } from '../../theme/colors';
import type { AuthScreenProps } from '../../navigation/types';

const OTP_LENGTH = 4;
const RESEND_SECONDS = 30;

function EmailVerificationScreen({
  navigation,
  route,
}: AuthScreenProps<'EmailVerification'>) {
  const { email, flow } = route.params;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (countdown <= 0) {
      return;
    }
    const timer = setTimeout(() => setCountdown(prev => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (code.length < OTP_LENGTH) {
      setError('Enter the full verification code.');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const valid = await authService.verifyOtp(code);
      if (!valid) {
        setError('That code is incorrect. Please try again.');
        return;
      }

      // Clear the entered code so returning here starts fresh.
      setCode('');
      if (flow === 'reset') {
        navigation.navigate('NewPassword', { email });
      } else {
        navigation.navigate('Login');
      }
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) {
      return;
    }
    await authService.requestPasswordReset(email);
    setCountdown(RESEND_SECONDS);
  };

  return (
    <AuthScaffold
      eyebrow="VERIFY EMAIL"
      onBack={() => navigation.goBack()}
      subtitle={`We sent a ${OTP_LENGTH}-digit code to ${email}. Enter it below to continue.`}
      title="Enter code"
    >
      <OtpInput length={OTP_LENGTH} onChange={setCode} value={code} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.hint}>
        Demo code: <Text style={styles.hintCode}>{authService.MOCK_OTP}</Text>
      </Text>

      <View style={styles.submit}>
        <PrimaryButton label="Verify" loading={loading} onPress={handleVerify} />
      </View>

      <View style={styles.resendRow}>
        {countdown > 0 ? (
          <Text style={styles.resendMuted}>
            Resend code in {countdown}s
          </Text>
        ) : (
          <Text style={styles.resend} onPress={handleResend}>
            Resend code
          </Text>
        )}
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 16,
    textAlign: 'center',
  },
  hint: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 16,
    textAlign: 'center',
  },
  hintCode: {
    color: colors.gold,
    fontWeight: '800',
  },
  submit: {
    marginTop: 24,
  },
  resendRow: {
    alignItems: 'center',
    marginTop: 20,
  },
  resendMuted: {
    color: colors.textMuted,
    fontSize: 13,
  },
  resend: {
    color: colors.gold,
    fontSize: 13,
    fontWeight: '800',
  },
});

export default EmailVerificationScreen;
