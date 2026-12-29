/**
 * The site's themes: `site.theme` in site.config.json. Each has its own colours (styles.css,
 * `[data-theme="…"]`), its own animated scene on Home (src/components/art-*.ts) and its own 8-bit
 * picture for About (THEME_PICTURES in src/data/pixel-presets.ts; the typecheck asks for it).
 */
export const THEMES = {
  winter: { label: "Winter", bg: "#141413", boot: "snow machine online" },
  "space-invaders": { label: "Space Invaders", bg: "#0a0a10", boot: "shields up, cannon loaded" },
  spring: { label: "Spring blooming", bg: "#141a16", boot: "garden watered" },
} as const;

export type ThemeId = keyof typeof THEMES;
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
export const DEFAULT_THEME: ThemeId = "winter";

/** This file's path. A site whose repo has it knows `site.theme`; older ones fail their build on it. */
export const THEMES_FILE = "src/data/themes.ts";
