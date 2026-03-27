import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = "white";

export const Colors = {
  light: {
    primary: "#EBB13A",
    text: "#3A260B",
    textDisabled: "97866E",
    background: "white",
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    primary: "#EBB13A",
    text: "#F9F5EF",
    textDisabled: "97866E",
    background: '#1A1105',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'FredokaRegular',
    medium: 'FredokaMedium',
    semiBold: 'FredokaSemiBold',
  },
  android: {
    sans: 'FredokaRegular',
    medium: 'FredokaMedium',
    semiBold: 'FredokaSemiBold',
  },
  web: {
    sans: "Fredoka, system-ui, sans-serif",
    medium: "Fredoka, system-ui, sans-serif",
    semiBold: "Fredoka, system-ui, sans-serif",
  },
  default: {
    sans: 'FredokaRegular',
    medium: 'FredokaMedium',
    semiBold: 'FredokaSemiBold',
  },
});


export const TextStyles = {
  title1: {
    fontFamily: Fonts?.semiBold,
    fontSize: 32,
    lineHeight: 38,
  },

  title2: {
    fontFamily: Fonts?.semiBold,
    fontSize: 28,
    lineHeight: 34,
  },

  title3: {
    fontFamily: Fonts?.medium,
    fontSize: 24,
    lineHeight: 30,
  },

  large: {
    fontFamily: Fonts?.medium,
    fontSize: 20,
    lineHeight: 26,
  },

  body: {
    fontFamily: Fonts?.sans,
    fontSize: 18,
    lineHeight: 24,
  },

  small: {
    fontFamily: Fonts?.sans,
    fontSize: 14,
    lineHeight: 24,
  },
};