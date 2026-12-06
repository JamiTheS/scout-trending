import { Platform, useColorScheme } from 'react-native';

// Jetons du design system « Radar » (pastel, rond, style iPhone).
const light = {
  ground: '#F4F2F7',
  surface: '#FFFFFF',
  ink: '#1D1B22',
  inkMuted: '#64606E',
  line: '#E6E3EC',
  up: '#0B6640',
  mint: '#D4F4E2',
  lavender: '#E7E1FC',
  peach: '#FFE3D3',
  sky: '#D9ECFF',
  butter: '#FFF1C4',
  rose: '#FDDDE8',
  inverse: '#1D1B22',
  onInverse: '#FFFFFF',
};

const dark: typeof light = {
  ground: '#121015',
  surface: '#1F1C24',
  ink: '#F4F2F7',
  inkMuted: '#A9A4B3',
  line: '#2E2A35',
  up: '#7FE0AC',
  mint: '#1E3A2C',
  lavender: '#2D2747',
  peach: '#3F2A20',
  sky: '#1E3047',
  butter: '#3B3420',
  rose: '#43242F',
  inverse: '#F4F2F7',
  onInverse: '#1D1B22',
};

export type Palette = typeof light;

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const pastels: (keyof Palette)[] = ['mint', 'peach', 'sky', 'lavender', 'butter', 'rose'];

/** Couleur pastel stable pour un identifiant de repo. */
export function pastelFor(id: string, p: Palette): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return p[pastels[Math.abs(h) % pastels.length]];
}

export const font = {
  rounded: Platform.select({ ios: 'ui-rounded', default: undefined }),
};

export const space = { s1: 4, s2: 8, s3: 12, s4: 16, s5: 28 } as const;
export const radius = { sm: 10, md: 16, lg: 26, pill: 999 } as const;

export const type = {
  largeTitle: { fontFamily: font.rounded, fontSize: 34, lineHeight: 41, fontWeight: '800' as const, letterSpacing: -0.4 },
  title: { fontFamily: font.rounded, fontSize: 22, lineHeight: 28, fontWeight: '800' as const },
  number: { fontFamily: font.rounded, fontSize: 15, fontWeight: '800' as const, fontVariant: ['tabular-nums' as const] },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const },
  body: { fontSize: 17, lineHeight: 24 },
  subhead: { fontSize: 15, lineHeight: 20 },
  footnote: { fontSize: 13, lineHeight: 18 },
};
