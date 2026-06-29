import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ConfirmModal from '../../components/ConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import type { MainScreenProps } from '../../navigation/types';
import { getInitials } from '../../utils/validation';

const DUMMY_NAME = 'Abdul Moeed';

function ProfileScreen({ navigation }: MainScreenProps<'Profile'>) {
  const { user, logout, deleteAccount } = useAuth();
  const [modal, setModal] = useState<'logout' | 'delete' | null>(null);

  const name = user?.fullName?.trim() ? user.fullName : DUMMY_NAME;
  const email = user?.email ?? '';

  const handleLogout = async () => {
    setModal(null);
    // Clearing the user flips AppContainer to the auth stack (Login screen).
    await logout();
  };

  const handleDelete = async () => {
    setModal(null);
    await deleteAccount();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.glow} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.backButton} />
        </View>

        <View style={styles.avatarBlock}>
          <View style={styles.avatar}>
            {user?.profileImageUri ? (
              <Image
                source={{ uri: user.profileImageUri }}
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarInitials}>{getInitials(name)}</Text>
            )}
          </View>
          <Text style={styles.name}>{name}</Text>
          {email ? <Text style={styles.email}>{email}</Text> : null}
        </View>

        <View style={styles.fields}>
          <ReadOnlyField label="Full name" value={name} />
          <ReadOnlyField label="Email" value={email || '—'} />
          {user?.phoneNumber ? (
            <ReadOnlyField label="Phone number" value={user.phoneNumber} />
          ) : null}
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setModal('logout')}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => setModal('delete')}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.deleteText}>Delete account</Text>
          </Pressable>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={modal === 'logout'}
        title="Log out?"
        message="You'll need to sign in again to access your account."
        confirmLabel="Yes, log out"
        onConfirm={handleLogout}
        onCancel={() => setModal(null)}
      />

      <ConfirmModal
        visible={modal === 'delete'}
        title="Delete account?"
        message="This will permanently remove your account and cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setModal(null)}
      />
    </SafeAreaView>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldValueBox}>
        <Text style={styles.fieldValue}>{value}</Text>
      </View>
    </View>
  );
}

const AVATAR = 104;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  glow: {
    backgroundColor: colors.gold,
    borderRadius: 220,
    height: 300,
    opacity: 0.04,
    position: 'absolute',
    right: -180,
    top: 40,
    width: 300,
  },
  content: {
    padding: 24,
    paddingBottom: 36,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  headerTitle: {
    color: colors.ivory,
    fontSize: 18,
    fontWeight: '800',
  },
  avatarBlock: {
    alignItems: 'center',
    marginTop: 28,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.gold,
    borderRadius: AVATAR / 2,
    borderWidth: 2,
    height: AVATAR,
    justifyContent: 'center',
    width: AVATAR,
  },
  avatarImage: {
    borderRadius: AVATAR / 2,
    height: AVATAR,
    width: AVATAR,
  },
  avatarInitials: {
    color: colors.gold,
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 1,
  },
  name: {
    color: colors.ivory,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 16,
  },
  email: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 4,
  },
  fields: {
    marginTop: 32,
  },
  field: {
    marginBottom: 16,
  },
  fieldLabel: {
    color: colors.ivory,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  fieldValueBox: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    opacity: 0.85,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  fieldValue: {
    color: colors.textMuted,
    fontSize: 15,
  },
  actions: {
    marginTop: 24,
  },
  logoutButton: {
    alignItems: 'center',
    backgroundColor: colors.gold,
    borderRadius: 16,
    justifyContent: 'center',
    paddingVertical: 17,
  },
  logoutText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '900',
  },
  deleteButton: {
    alignItems: 'center',
    borderColor: colors.danger,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    marginTop: 14,
    paddingVertical: 16,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.78,
  },
});

export default ProfileScreen;
