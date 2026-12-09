// Each name has a `.theme-<name>` rule in themes.css. A dark theme also gets
// `.scheme-dark`, which switches code blocks to the dark Shiki colors.
export const themes = {
  papel: { label: "Papel", dark: false },
  rising: { label: "Rising", dark: false },
  nube: { label: "Nube", dark: false },
  indigo: { label: "Índigo", dark: false },
  herbario: { label: "Herbario", dark: false },
  arcilla: { label: "Arcilla", dark: false },
  carbon: { label: "Carbón", dark: true },
  noche: { label: "Noche", dark: true },
  bosque: { label: "Bosque", dark: true },
} as const satisfies Record<string, { label: string; dark: boolean }>;

export type Theme = keyof typeof themes;

export const themeClass = (theme: Theme) => `theme-${theme}${themes[theme].dark ? " scheme-dark" : ""}`;
