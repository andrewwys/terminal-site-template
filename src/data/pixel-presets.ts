/**
 * The 8-bit pictures a site can use on About without drawing or uploading one
 * (`profile.photo.pixel` in site.config.json). Each is a 16×16 map: one character per pixel,
 * coloured by its palette.
 *
 * Every theme has its own picture, and `"theme"` picks the one for the site's theme. A new theme
 * needs one too: THEME_PICTURES is keyed by ThemeId, so the typecheck fails until it's added.
 */
import type { ThemeId } from "./themes";

export interface PixelArt {
  label: string;
  /** 16 rows of 16 characters. */
  map: readonly string[];
  /** The colour of each character in the map. */
  palette: Readonly<Record<string, string>>;
}

/** One picture for each theme. */
export const THEME_PICTURES: Record<ThemeId, PixelArt> = {
  winter: {
    label: "Winter (beanie and scarf)",
    map: [
      "f.f..........f..",
      ".....kkkkkk.....",
      "....kkkkkkkk..f.",
      "...kkkkkkkkkk...",
      "...KKKKKKKKKK...",
      "...hssssssssh...",
      "...ssssssssss...",
      "f..ssessssess...",
      "...ssssssssss...",
      "...ssssSSssss..f",
      "....ssmmmmss....",
      ".....ssssss.....",
      "...rrrrrrrrrr...",
      "..rrrrrrrrRRrr..",
      ".ooooooooRRoooo.",
      "oooooooooooooooo",
    ],
    palette: { ".": "#1d2433", f: "#cfe3ff", k: "#d94f4f", K: "#f2efe9", h: "#2b1d16", s: "#f1c27d", S: "#d9a066", e: "#1a1a1a", m: "#a0473a", r: "#f2efe9", R: "#c9c4bb", o: "#4a6fa5" },
  },
  spring: {
    label: "Spring (flower in the hair)",
    map: [
      "..p..........p..",
      ".....hhhhhh..pPp",
      "...hhhhhhhhhh.p.",
      "..hhhhhhhhhhhh..",
      "..hhsssssssshh..",
      "..hssssssssssh..",
      "p.sssessssesss..",
      "..ssssssssssss..",
      "..sssssSSsssss.p",
      "...sssmmmmsss...",
      "....ssssssss....",
      "......SssS......",
      "..lllllLLlllll..",
      ".llllllLLllllll.",
      "llllllllllllllll",
      "llllllllllllllll",
    ],
    palette: { ".": "#1b2a20", p: "#f4a6c0", P: "#ffd966", h: "#3b2a1e", s: "#f1c27d", S: "#d9a066", e: "#1a1a1a", m: "#c2556a", l: "#6fbf73", L: "#4e9a52" },
  },
  "space-invaders": {
    label: "Space Invaders (astronaut)",
    map: [
      "*.......*.....*.",
      ".....WWWWWW.....",
      "...WWWWWWWWWW...",
      "..WWWddddddWWW..",
      "..WWdssssssdWW..",
      "..WWsessssesWW..",
      "..WWssssssssWW..",
      "*.WWssmmmmssWW..",
      "..WWdssssssdWW..",
      "...WWddddddWW..*",
      "....WWWWWWWW....",
      ".....WWWWWW.....",
      "...WWWWaaWWWW...",
      "..WWWWWaaWWWWW..",
      ".WWWWWWWWWWWWWW.",
      "WWWWWWWWWWWWWWWW",
    ],
    palette: { ".": "#0a0a10", "*": "#9be564", W: "#e6e6ef", d: "#3a3f5c", s: "#f1c27d", e: "#1a1a1a", m: "#a0473a", a: "#9be564" },
  },
};

/** Pictures that belong to no theme. */
export const EXTRA_PICTURES = {
  robot: {
    label: "Robot",
    map: [
      "................",
      ".......aa.......",
      ".......AA.......",
      "...gggggggggg...",
      "...gGGGGGGGGg...",
      "...gGyyGGyyGg...",
      "...gGyyGGyyGg...",
      "...gGGGGGGGGg...",
      "...gGmGmGmGmg...",
      "...gGGGGGGGGg...",
      "...gggggggggg...",
      "......gggg......",
      "..bbbbbbbbbbbb..",
      ".bbbbyybbrrbbbb.",
      ".bbbbbbbbbbbbbb.",
      "bbbbbbbbbbbbbbbb",
    ],
    palette: { ".": "#1e2230", a: "#ff6b6b", A: "#9aa3b5", g: "#9aa3b5", G: "#c9d1e0", y: "#5ee0ff", m: "#4a5266", b: "#6c7a96", r: "#ffcf5c" },
  },
  cat: {
    label: "Cat",
    map: [
      "................",
      "..o..........o..",
      "..oo........oo..",
      "..oiooooooooio..",
      "..oooooooooooo..",
      "..oooooooooooo..",
      "..ooeeooooeeoo..",
      "..ooeEooooeEoo..",
      ".woooooooooooow.",
      "..oooooiiooooo..",
      "w.oowooiiooowo.w",
      "...oowwwwwwoo...",
      "....oooooooo....",
      "..cccccccccccc..",
      ".cccccccccccccc.",
      "cccccccccccccccc",
    ],
    palette: { ".": "#2a2130", o: "#f0a04b", i: "#f7b2c4", e: "#f5f0dc", E: "#1a1a1a", w: "#f5f0dc", c: "#7d5ba6" },
  },
  ghost: {
    label: "Ghost",
    map: [
      "................",
      ".....wwwwww.....",
      "...wwwwwwwwww...",
      "..wwwwwwwwwwww..",
      "..wwwwwwwwwwww..",
      ".wwwbbwwwwbbwww.",
      ".wwwbbwwwwbbwww.",
      ".wwwwwwwwwwwwww.",
      ".wwccwwwwwwccww.",
      ".wwwwwwoowwwwww.",
      ".wwwwwwoowwwwww.",
      ".wwwwwwwwwwwwww.",
      ".wwwwwwwwwwwwww.",
      ".wwwwwwwwwwwwww.",
      ".ww.www..www.ww.",
      ".w...w....w...w.",
    ],
    palette: { ".": "#1f1b2e", w: "#e9e6f5", b: "#2b2540", c: "#f7b2c4", o: "#2b2540" },
  },
} satisfies Record<string, PixelArt>;

export const PIXEL_PRESETS: Readonly<Record<string, PixelArt>> = { ...THEME_PICTURES, ...EXTRA_PICTURES };

/** This file's path. A site whose repo has it knows the 8-bit and real-life picture settings. */
export const PRESETS_FILE = "src/data/pixel-presets.ts";

/** The 16×16 SVG for a pixel map. */
export function pixelArtSvg(art: Pick<PixelArt, "map" | "palette">): string {
  const bg = art.palette["."] ?? "#000";
  const rects: string[] = [];
  art.map.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${art.palette[ch] ?? bg}"/>`);
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects.join("")}</svg>`;
}
