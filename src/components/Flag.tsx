import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { P } from '@/theme';

// Circular SVG flags from the open-source `circle-flags` set, served via jsDelivr.
// They are already round by design; the wrapper just guarantees a clean crop.
const FLAG_BASE = 'https://cdn.jsdelivr.net/gh/HatScripts/circle-flags/flags';

export function Flag({ iso, size = 22 }: { iso: string; size?: number }) {
  const uri = `${FLAG_BASE}/${iso.toLowerCase()}.svg`;
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }]}>
      <Image
        source={{ uri }}
        style={{ width: size, height: size }}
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
  },
});
