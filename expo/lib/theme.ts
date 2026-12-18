import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#0a1f44",
    card: "#f7f0dc",
    cardForeground: "#0a1f44",
    primary: "#0b2a5b",
    primaryForeground: "#ffffff",
    secondary: "#f1e6c8",
    secondaryForeground: "#0b2a5b",
    muted: "#f4efe2",
    mutedForeground: "#4f5d78",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#e6dfcc",
    input: "#f4efe2",
  },
  dark: {
    background: "#071a3a",
    foreground: "#f6efdc",
    card: "#0f2a57",
    cardForeground: "#f6efdc",
    primary: "#d9b55f",
    primaryForeground: "#071a3a",
    secondary: "#17356a",
    secondaryForeground: "#f6efdc",
    muted: "#17356a",
    mutedForeground: "#b4bfd6",
    destructive: "#ff6b5e",
    destructiveForeground: "#071a3a",
    border: "#24406f",
    input: "#17356a",
  },
} as const;

// One typeface per voice: figures and titles in the serif, everything else in the sans.
export const fonts = {
  serif: "LibreBaskerville_700Bold",
  sans: "IBMPlexSans_400Regular",
  sansMedium: "IBMPlexSans_500Medium",
  sansSemibold: "IBMPlexSans_600SemiBold",
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
