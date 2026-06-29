import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AuthScaffold from '../../components/AuthScaffold';
import AvatarPicker from '../../components/form/AvatarPicker';
import Checkbox from '../../components/form/Checkbox';
import PrimaryButton from '../../components/form/PrimaryButton';
import TextField from '../../components/form/TextField';
import { colors } from '../../theme/colors';
import type { AuthScreenProps } from '../../navigation/types';
import type { SignupPayload } from '../../types/auth';
import {
  isStrongPassword,
  isValidEmail,
  isValidPhone,
} from '../../utils/validation';

type Errors = Partial<Record<keyof SignupPayload, string>>;

function SignupScreen({ navigation }: AuthScreenProps<'Signup'>) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  // Clears the error for a single field as soon as the user edits it.
  const clearError = (field: keyof Errors) => {
    setErrors(prev => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setPhoneNumber('');
    setProfileImageUri(null);
    setAcceptedTerms(false);
    setErrors({});
  };

  const validate = (): boolean => {
    const next: Errors = {};

    if (!fullName.trim()) {
      next.fullName = 'Full name is required.';
    } else if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }

    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!isValidEmail(email)) {
      next.email = 'Enter a valid email (e.g. example@gmail.com).';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (!isStrongPassword(password)) {
      next.password = 'Use at least 8 characters with a letter and a number.';
    }

    if (!phoneNumber.trim()) {
      next.phoneNumber = 'Phone number is required.';
    } else if (!isValidPhone(phoneNumber)) {
      next.phoneNumber = 'Enter a valid phone number.';
    }

    if (!acceptedTerms) {
      next.acceptedTerms = 'You must accept the terms to continue.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSignup = () => {
    if (!validate()) {
      return;
    }

    const payload: SignupPayload = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      phoneNumber: phoneNumber.trim(),
      profileImageUri,
      acceptedTerms,
    };

    navigation.navigate('AuthWelcome', { payload });
    // Clear the form so returning to signup starts fresh.
    resetForm();
  };

  return (
    <AuthScaffold
      eyebrow="GET STARTED"
      onBack={() => navigation.goBack()}
      subtitle="Create your account to step into augmented experiences."
      title="Create account"
      footer={
        <Text style={styles.footerText}>
          Already have an account?{' '}
          <Text
            style={styles.footerLink}
            onPress={() => navigation.navigate('Login')}
          >
            Log in
          </Text>
        </Text>
      }
    >
      <AvatarPicker
        fullName={fullName}
        imageUri={profileImageUri}
        onChange={setProfileImageUri}
      />

      <View style={styles.form}>
        <TextField
          autoCapitalize="words"
          label="Full name"
          error={errors.fullName}
          onChangeText={text => {
            setFullName(text);
            clearError('fullName');
          }}
          placeholder="Abdul Moeed"
          value={fullName}
        />
        <TextField
          autoCapitalize="none"
          keyboardType="email-address"
          label="Email"
          error={errors.email}
          onChangeText={text => {
            setEmail(text);
            clearError('email');
          }}
          placeholder="example@gmail.com"
          value={email}
        />
        <TextField
          keyboardType="phone-pad"
          label="Phone number"
          error={errors.phoneNumber}
          onChangeText={text => {
            setPhoneNumber(text);
            clearError('phoneNumber');
          }}
          placeholder="+92 300 1234567"
          value={phoneNumber}
        />
        <TextField
          autoCapitalize="none"
          label="Password"
          error={errors.password}
          onChangeText={text => {
            setPassword(text);
            clearError('password');
          }}
          placeholder="Create a password"
          secureTextEntry
          secureToggle
          value={password}
        />

        <View style={styles.terms}>
          <Checkbox
            checked={acceptedTerms}
            error={!!errors.acceptedTerms}
            onToggle={() => {
              setAcceptedTerms(prev => !prev);
              clearError('acceptedTerms');
            }}
          >
            I agree to the{' '}
            <Text style={styles.link}>Terms &amp; Conditions</Text> and{' '}
            <Text style={styles.link}>Privacy Policy</Text>.
          </Checkbox>
        </View>
        {errors.acceptedTerms ? (
          <Text style={styles.termsError}>{errors.acceptedTerms}</Text>
        ) : null}

        <View style={styles.submit}>
          <PrimaryButton label="Create account" onPress={handleSignup} />
        </View>
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  form: {
    marginTop: 24,
  },
  terms: {
    marginTop: 4,
  },
  termsError: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 8,
  },
  link: {
    color: colors.gold,
    fontWeight: '700',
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

export default SignupScreen;
