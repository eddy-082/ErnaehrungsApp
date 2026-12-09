// iOS-Systemfarben nach Apples Human Interface Guidelines.
// Quelle: https://developer.apple.com/design/human-interface-guidelines/color
// Niemals eigene Hex-Werte im UI verwenden – immer diese Tokens über useTheme().

export type ColorTokens = {
  // Akzent- und Systemfarben
  tint: string; // Standard-Akzentfarbe der App (Buttons, Links, aktive Tabs)
  systemRed: string;
  systemOrange: string;
  systemYellow: string;
  systemGreen: string;
  systemMint: string;
  systemTeal: string;
  systemBlue: string;
  systemIndigo: string;
  systemPurple: string;
  systemPink: string;
  systemGray: string;

  // Text
  label: string;
  secondaryLabel: string;
  tertiaryLabel: string;
  quaternaryLabel: string;
  placeholderText: string;

  // Hintergründe (gruppierte Listen, Grouped Inset)
  systemGroupedBackground: string;
  secondarySystemGroupedBackground: string;
  tertiarySystemGroupedBackground: string;

  // Hintergründe (einfache Ansichten)
  systemBackground: string;
  secondarySystemBackground: string;

  // Füllfarben (z. B. Suchfeld, graue Buttons)
  systemFill: string;
  secondarySystemFill: string;
  tertiarySystemFill: string;

  // Trennlinien
  separator: string;
  opaqueSeparator: string;

  // Leisten (Tab Bar, Navigationsleiste): leicht durchscheinendes "Chrome"-Material
  barBackground: string;
  barBorder: string;
  // Nicht ausgewählte Tabs in der Tab Bar
  tabBarInactive: string;
  // Schatten unter schwebenden Elementen (Floating Button)
  shadow: string;
  // Abdunklung hinter einem Sheet
  overlay: string;
  // Griff oben am Sheet
  grabber: string;
};

export const lightColors: ColorTokens = {
  tint: '#007AFF', // = systemBlue (iOS-Standard)
  systemRed: '#FF3B30',
  systemOrange: '#FF9500',
  systemYellow: '#FFCC00',
  systemGreen: '#34C759',
  systemMint: '#00C7BE',
  systemTeal: '#30B0C7',
  systemBlue: '#007AFF',
  systemIndigo: '#5856D6',
  systemPurple: '#AF52DE',
  systemPink: '#FF2D55',
  systemGray: '#8E8E93',

  label: '#000000',
  secondaryLabel: 'rgba(60, 60, 67, 0.6)',
  tertiaryLabel: 'rgba(60, 60, 67, 0.3)',
  quaternaryLabel: 'rgba(60, 60, 67, 0.18)',
  placeholderText: 'rgba(60, 60, 67, 0.3)',

  systemGroupedBackground: '#F2F2F7',
  secondarySystemGroupedBackground: '#FFFFFF',
  tertiarySystemGroupedBackground: '#F2F2F7',

  systemBackground: '#FFFFFF',
  secondarySystemBackground: '#F2F2F7',

  systemFill: 'rgba(120, 120, 128, 0.2)',
  secondarySystemFill: 'rgba(120, 120, 128, 0.16)',
  tertiarySystemFill: 'rgba(118, 118, 128, 0.12)',

  separator: 'rgba(60, 60, 67, 0.29)',
  opaqueSeparator: '#C6C6C8',

  barBackground: 'rgba(249, 249, 249, 0.94)',
  barBorder: 'rgba(0, 0, 0, 0.3)',
  tabBarInactive: '#999999',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.4)',
  grabber: 'rgba(60, 60, 67, 0.3)',
};

export const darkColors: ColorTokens = {
  tint: '#0A84FF', // = systemBlue (iOS-Standard)
  systemRed: '#FF453A',
  systemOrange: '#FF9F0A',
  systemYellow: '#FFD60A',
  systemGreen: '#30D158',
  systemMint: '#63E6E2',
  systemTeal: '#40C8E0',
  systemBlue: '#0A84FF',
  systemIndigo: '#5E5CE6',
  systemPurple: '#BF5AF2',
  systemPink: '#FF375F',
  systemGray: '#8E8E93',

  label: '#FFFFFF',
  secondaryLabel: 'rgba(235, 235, 245, 0.6)',
  tertiaryLabel: 'rgba(235, 235, 245, 0.3)',
  quaternaryLabel: 'rgba(235, 235, 245, 0.16)',
  placeholderText: 'rgba(235, 235, 245, 0.3)',

  systemGroupedBackground: '#000000',
  secondarySystemGroupedBackground: '#1C1C1E',
  tertiarySystemGroupedBackground: '#2C2C2E',

  systemBackground: '#000000',
  secondarySystemBackground: '#1C1C1E',

  systemFill: 'rgba(120, 120, 128, 0.36)',
  secondarySystemFill: 'rgba(120, 120, 128, 0.32)',
  tertiarySystemFill: 'rgba(118, 118, 128, 0.24)',

  separator: 'rgba(84, 84, 88, 0.6)',
  opaqueSeparator: '#38383A',

  barBackground: 'rgba(22, 22, 22, 0.94)',
  barBorder: 'rgba(255, 255, 255, 0.15)',
  tabBarInactive: '#999999',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.6)',
  grabber: 'rgba(235, 235, 245, 0.3)',
};
