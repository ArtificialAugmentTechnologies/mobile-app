import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { NotoSansDevanagari_400Regular } from '@expo-google-fonts/noto-sans-devanagari/400Regular';
import { NotoSansDevanagari_600SemiBold } from '@expo-google-fonts/noto-sans-devanagari/600SemiBold';
import { NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari/700Bold';
import { NotoSansTamil_400Regular } from '@expo-google-fonts/noto-sans-tamil/400Regular';
import { NotoSansTamil_600SemiBold } from '@expo-google-fonts/noto-sans-tamil/600SemiBold';
import { NotoSansTamil_700Bold } from '@expo-google-fonts/noto-sans-tamil/700Bold';
import { NotoSansTelugu_400Regular } from '@expo-google-fonts/noto-sans-telugu/400Regular';
import { NotoSansTelugu_600SemiBold } from '@expo-google-fonts/noto-sans-telugu/600SemiBold';
import { NotoSansTelugu_700Bold } from '@expo-google-fonts/noto-sans-telugu/700Bold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import type { FontWeight } from './tokens';

export const fontAssets = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  NotoSansDevanagari_400Regular,
  NotoSansDevanagari_600SemiBold,
  NotoSansDevanagari_700Bold,
  NotoSansTamil_400Regular,
  NotoSansTamil_600SemiBold,
  NotoSansTamil_700Bold,
  NotoSansTelugu_400Regular,
  NotoSansTelugu_600SemiBold,
  NotoSansTelugu_700Bold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
};
type FontFamily = keyof typeof fontAssets;

export type Script = 'latin' | 'tamil' | 'telugu' | 'devanagari';

/** Picks by content, not UI language, so a Tamil name reads correctly in an English screen. */
export function detectScript(text: string): Script {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'tamil';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'telugu';
  if (/[\u0900-\u097F]/.test(text)) return 'devanagari';
  return 'latin';
}

const indic = (
  regular: FontFamily,
  semibold: FontFamily,
  bold: FontFamily,
): Record<FontWeight, FontFamily> => ({
  regular,
  medium: regular,
  semibold,
  bold,
  extrabold: bold,
});

const latinBody: Record<FontWeight, FontFamily> = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_600SemiBold',
  extrabold: 'Inter_600SemiBold',
};

const indicFamilies = {
  tamil: indic('NotoSansTamil_400Regular', 'NotoSansTamil_600SemiBold', 'NotoSansTamil_700Bold'),
  telugu: indic(
    'NotoSansTelugu_400Regular',
    'NotoSansTelugu_600SemiBold',
    'NotoSansTelugu_700Bold',
  ),
  devanagari: indic(
    'NotoSansDevanagari_400Regular',
    'NotoSansDevanagari_600SemiBold',
    'NotoSansDevanagari_700Bold',
  ),
};

/** Android ignores `fontWeight` on custom fonts, so each weight is its own family. */
export function fontFamily(script: Script, weight: FontWeight, heading: boolean): FontFamily {
  if (script !== 'latin') return indicFamilies[script][weight];
  if (!heading) return latinBody[weight];
  return weight === 'extrabold' ? 'PlusJakartaSans_800ExtraBold' : 'PlusJakartaSans_700Bold';
}
