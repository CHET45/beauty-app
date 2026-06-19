import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { P } from '@/theme';

// Use the saved photo when available and a neutral profile glyph otherwise.
export function SpecialistAvatar({
  name,
  photoUrl,
  size = 44,
}: {
  name: string;
  photoUrl?: string | null;
  size?: number;
}) {
  const radius = size / 2;

  if (photoUrl) {
    return (
      <Image
        source={{ uri: photoUrl }}
        style={[styles.image, { width: size, height: size, borderRadius: radius }]}
        accessibilityLabel={name}
      />
    );
  }

  return (
    <View style={[styles.placeholder, { width: size, height: size, borderRadius: radius }]}>
      <MaterialCommunityIcons name="account-outline" size={size * 0.52} color={P.gold} />
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
  },
  placeholder: {
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(126,82,38,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
