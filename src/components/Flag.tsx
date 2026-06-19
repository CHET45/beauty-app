import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { P } from '@/theme';

const FLAG_BASE = 'https://cdn.jsdelivr.net/gh/HatScripts/circle-flags/flags';

function countryEmoji(iso: string): string {
  return iso
    .toUpperCase()
    .split('')
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join('');
}

export function Flag({ iso, size = 22 }: { iso: string; size?: number }) {
  const uri = `${FLAG_BASE}/${iso.toLowerCase()}.svg`;
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.fallback, { fontSize: size * 0.78, lineHeight: size }]}>
        {countryEmoji(iso)}
      </Text>
      <Image
        source={{ uri }}
        style={[styles.image, { width: size, height: size }]}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={120}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: P.surfaceHover,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: { textAlign: 'center' },
  image: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
});
