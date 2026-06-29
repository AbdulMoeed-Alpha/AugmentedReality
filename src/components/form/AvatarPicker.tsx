import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';

import { colors } from '../../theme/colors';
import { getInitials } from '../../utils/validation';

type AvatarPickerProps = {
  fullName: string;
  imageUri: string | null;
  onChange: (uri: string | null) => void;
};

function AvatarPicker({ fullName, imageUri, onChange }: AvatarPickerProps) {
  const initials = getInitials(fullName);

  const pickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 1,
    });

    if (result.didCancel || result.errorCode) {
      return;
    }

    const uri = result.assets?.[0]?.uri ?? null;
    if (uri) {
      onChange(uri);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Add profile picture"
        accessibilityRole="button"
        onPress={pickImage}
        style={styles.avatar}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : initials ? (
          <Text style={styles.initials}>{initials}</Text>
        ) : (
          <Text style={styles.placeholder}>＋</Text>
        )}
        <View style={styles.editBadge}>
          <Text style={styles.editIcon}>✎</Text>
        </View>
      </Pressable>
      <Text style={styles.caption}>
        {imageUri ? 'Change photo' : 'Add profile photo'}
      </Text>
    </View>
  );
}

const SIZE = 96;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.gold,
    borderRadius: SIZE / 2,
    borderWidth: 1.5,
    height: SIZE,
    justifyContent: 'center',
    overflow: 'visible',
    width: SIZE,
  },
  image: {
    borderRadius: SIZE / 2,
    height: SIZE,
    width: SIZE,
  },
  initials: {
    color: colors.gold,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 1,
  },
  placeholder: {
    color: colors.gold,
    fontSize: 34,
    fontWeight: '300',
  },
  editBadge: {
    alignItems: 'center',
    backgroundColor: colors.gold,
    borderColor: colors.background,
    borderRadius: 14,
    borderWidth: 2,
    bottom: -2,
    height: 28,
    justifyContent: 'center',
    position: 'absolute',
    right: -2,
    width: 28,
  },
  editIcon: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '900',
  },
  caption: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 10,
  },
});

export default AvatarPicker;
