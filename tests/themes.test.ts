import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GAME_H, GAME_W, newGame, stepGame } from "../src/components/art-space";
import { buildSpring, GARDEN, stageAt } from "../src/components/art-spring";
import { ART, heroMarkup } from "../src/components/hero";
import { SCENE_COLS, SCENE_ROWS } from "../src/components/scene";
import { rng } from "../src/components/svg";
import { DEFAULT_THEME, THEME_IDS, THEMES } from "../src/data/themes";

const css = readFileSync(join(import.meta.dir, "../src/styles.css"), "utf8");
const root = css.match(/:root \{([\s\S]*?)\n\}/)![1]!;
/** A theme's colours: its own over the defaults. */
const colours = (id: string) => {
  const own = css.match(new RegExp(`\\[data-theme="${id}"\\] \\{([\\s\\S]*?)\\n\\}`))?.[1] ?? "";
  return Object.fromEntries([...(root + own).matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1]!, m[2]!]));
};
const luminance = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i]!, 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

describe.each(THEME_IDS)("theme %s", (id) => {
  test("has colours that match themes.ts and are readable", () => {
    const c = colours(id);
    expect(c.bg).toBe(THEMES[id].bg);
    if (id !== DEFAULT_THEME) expect(css).toContain(`[data-theme="${id}"]`);
    for (const text of ["fg", "dim", "accent", "accent-2", "link", "ok", "err", "warn"]) expect(`${text} ${contrast(c[text]!, c.bg!) >= 4.5}`).toBe(`${text} true`);
  });

  test("draws a described picture using only colours that exist", () => {
    const out = heroMarkup(id).value;
    expect(out).toContain(ART[id].label);
    const tones = new Set([...out.matchAll(/class="t-([\w-]+)"/g)].map((m) => m[1]!));
    expect(tones.size).toBeGreaterThan(5);
    for (const t of tones) expect(css).toMatch(new RegExp(`\\.t-${t}(,| \\{)`));
  });
});

test("the space game plays itself: stays in view, scores, and brings new waves", () => {
  const g = newGame();
  const rand = rng(3);
  let waves = 0;
  let bombs = 0;
  for (let i = 0; i < 6000; i++) {
    const before = g.alive.filter(Boolean).length;
    const hadBomb = !!g.bomb;
    stepGame(g, rand);
    const now = g.alive.filter(Boolean).length;
    if (now > before) waves++;
    if (!hadBomb && g.bomb) bombs++;
    expect(g.x).toBeGreaterThanOrEqual(4);
    expect(g.x + 86).toBeLessThanOrEqual(GAME_W - 4);
    expect(g.y + 30).toBeLessThan(52); // above the shields
    expect(g.cannon).toBeGreaterThanOrEqual(5);
    expect(g.cannon).toBeLessThanOrEqual(GAME_W - 6);
    if (g.bomb) expect(g.bomb.y + 3).toBeLessThanOrEqual(GAME_H);
  }
  expect(waves).toBeGreaterThan(2);
  expect(bombs).toBeGreaterThan(10);
  expect(g.score).toBeGreaterThan(0);
});

test("the spring garden: every flower blooms, clear of the door and the trunks", () => {
  const s = buildSpring();
  expect(s.pixels).toHaveLength(SCENE_ROWS * 2);
  for (const row of s.pixels) expect(row).toHaveLength(SCENE_COLS);
  GARDEN.forEach((f, i) => {
    for (const x of [f.x - 2, f.x + 2]) expect(["door", "bark"]).not.toContain(s.pixels[27]![x >> 1] as string);
    const stages = Array.from({ length: 200 }, (_, t) => stageAt(i, t));
    expect(new Set(stages)).toEqual(new Set([0, 1, 2, 3]));
    expect(stages.at(-1)).toBe(3);
  });
});
