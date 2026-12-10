// Abstände, Radien und Größen nach iOS-Standard (in pt).

// 4-pt-Raster
export const spacing = {
  xxs: 2,
  xs: 4,
  s: 8,
  m: 12,
  l: 16, // Standard-Seitenrand (Layout Margin) auf dem iPhone
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  small: 8,
  medium: 10, // Grouped-Inset-Listen, Buttons
  large: 12,
  xlarge: 16,
  pill: 999,
} as const;

export const sizes = {
  minTouchTarget: 44, // Mindestgröße für antippbare Elemente (HIG)
  listRowMinHeight: 44,
  buttonHeight: 50, // großer Button (z. B. "Weiter")
  navBarHeight: 44,
  tabBarHeight: 49,
  tabBarIconSize: 28, // Symbolgröße in der Tab Bar
  floatingButton: 56, // runder Floating Button unten rechts
  avatar: 60, // Profilbild in der Profilzeile
  switchWidth: 51, // iOS-Schalter (UISwitch)
  switchHeight: 31,
  grabberWidth: 36, // Griff oben am Sheet
  grabberHeight: 5,
  stepperWidth: 94, // Plus/Minus-Regler (UIStepper)
  stepperHeight: 32,
  listIconSize: 29, // Icon-Kachel links in Listenzellen (wie in den iOS-Einstellungen)
  chipHeight: 34, // Auswahl-Kapsel (ChipGroup)
  separatorWidth: 0.5,
  segmentHeight: 32, // Segmented Control (UISegmentedControl)
  pageDot: 8, // Seitenpunkte (UIPageControl)
  hero: 112, // Kreis mit großem Emoji im Onboarding
  ring: 64, // Fortschrittsring (wie die Aktivitätsringe)
  ringStroke: 7,
  progressBar: 6, // Fortschrittsbalken (UIProgressView, etwas kräftiger)
} as const;
