import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../theme/colors';

type AuthScaffoldProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

function AuthScaffold({
  eyebrow,
  title,
  subtitle,
  onBack,
  children,
  footer,
}: AuthScaffoldProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.glow} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {onBack ? (
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              hitSlop={12}
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
          ) : null}

          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

          <View style={styles.body}>{children}</View>
        </ScrollView>

        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  glow: {
    backgroundColor: colors.gold,
    borderRadius: 220,
    height: 300,
    opacity: 0.04,
    position: 'absolute',
    right: -180,
    top: 60,
    width: 300,
  },
  content: {
    padding: 24,
    paddingBottom: 32,
  },
  backButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    marginBottom: 20,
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
  eyebrow: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.4,
  },
  title: {
    color: colors.ivory,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 38,
    marginTop: 10,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
    maxWidth: 340,
  },
  body: {
    marginTop: 28,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 10,
    paddingTop: 8,
  },
  pressed: {
    opacity: 0.65,
  },
});

export default AuthScaffold;
