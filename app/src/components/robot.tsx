import { Image } from 'expo-image';
import { useReducedMotion } from 'react-native-reanimated';
import type { StyleProp, ImageStyle } from 'react-native';

// Mascottes 3D (modélisées avec Forma, rendues en lumière studio), en boucles WebP animées.
const SOURCES = {
  scout: require('../../assets/robots/scout.webp'),
  bolt: require('../../assets/robots/bolt.webp'),
  nap: require('../../assets/robots/nap.webp'),
};
const LABELS = { scout: 'Scout', bolt: 'Bolt', nap: 'Nap' };

export type RobotName = keyof typeof SOURCES;

export function Robot({ name, style }: { name: RobotName; style?: StyleProp<ImageStyle> }) {
  const reduce = useReducedMotion();
  return (
    <Image
      source={SOURCES[name]}
      autoplay={!reduce}
      contentFit="contain"
      style={style}
      accessible
      accessibilityLabel={LABELS[name]}
      accessibilityIgnoresInvertColors
    />
  );
}
