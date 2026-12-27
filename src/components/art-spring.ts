/**
 * Spring blooming: cherry trees in blossom by the house, petals on the wind, butterflies, and a
 * garden whose flowers sprout, bud and bloom one after another.
 */
import { mountFalling } from "./falling";
import { blankScene, house, px, rect, SCENE_COLS, SCENE_ROWS, sprite, toPixels, type Pixels, type Scene, type Tone } from "./scene";
import { FINE, glyphsSvg, pixelsSvg, type Art } from "./svg";

const FLOOR = (SCENE_ROWS - 3) * 2 + 1;

/** A tree with a round crown: overlapping circles of blossom, lit from the top left. */
function blossomTree(p: Pixels, cx: number, cy: number, r: number, light: Tone, mid: Tone, dark: Tone): void {
  rect(p, cx - 1, cy, r > 5 ? 3 : 2, FLOOR - cy + 1, "bark");
  if (r > 5) {
    px(p, cx - 2, FLOOR, "bark");
    px(p, cx + 2, FLOOR, "bark");
  }
  const lobes = [[0, -0.35, 0.75], [-0.62, 0.05, 0.58], [0.62, 0.05, 0.58], [0, 0.2, 0.62]] as const;
  for (let y = cy - r * 2; y <= cy + r; y++)
    for (let x = cx - r * 2; x <= cx + r * 2; x++) {
      const inside = lobes.some(([lx, ly, lr]) => ((x - cx - lx * r) / 1.25) ** 2 + (y - cy - ly * r) ** 2 <= (lr * r) ** 2);
      if (!inside) continue;
      const shade = (x - cx) * 0.5 + (y - cy) + ((x * 7 + y * 13 + x * y) % 5) * 0.9;
      px(p, x, y, shade < -r * 0.35 ? light : shade > r * 0.75 ? dark : mid);
    }
}

const SUN = ["..S..S..", "S......S", "..SSSS..", ".SSSSSS.", ".SSSSSS.", "..SSSS..", "S......S", "..S..S.."] as const;
const CLOUD = ["...CCC....", ".CCCCCCC..", "CCCCCCCCCC"] as const;

export function buildSpring(): Scene {
  const scene = blankScene();
  const p = scene.pixels;
  sprite(p, SCENE_COLS - 10, 0, SUN, { S: "sun" });
  sprite(p, 25, 1, CLOUD, { C: "cloud" });
  sprite(p, 40, 4, CLOUD.slice(1), { C: "cloud" });

  // A low hill behind everything.
  for (let x = 0; x < SCENE_COLS; x++) {
    const h = Math.round(2.2 + Math.sin(x * 0.09 + 0.6) * 1.8);
    if (h > 0) rect(p, x, FLOOR - h + 1, 1, h, "hill");
  }
  blossomTree(p, 11, 13, 8, "blossom-light", "blossom", "blossom-dark");
  blossomTree(p, 32, 17, 6, "blossom-light", "blossom", "blossom-dark");
  blossomTree(p, 63, 21, 4, "leaf-light", "leaf", "leaf-dark");
  house(p, scene.glyphs, 44, FLOOR, 13, 12, "spring");

  for (let x = 0; x < SCENE_COLS; x++) {
    if ((x * 5 + (x >> 2)) % 7 < 2) px(p, x, FLOOR, "leaf-dark");
    rect(p, x, FLOOR + 1, 1, 2, (x * 3) % 7 < 2 ? "leaf-dark" : "leaf");
    rect(p, x, FLOOR + 3, 1, 2, "soil");
  }
  return scene;
}

// ── The garden ────────────────────────────────────────────────────────────────

/** Sprout, stem, bud, bloom. `P` is the petals' colour, `Y` the middle, `g` green. */
const STEM = ["..g..", "g.g..", "ggg.g", "..gg.", "..g.."];
const FLOWERS = {
  tulip: [["..g..", ".gg.."], STEM, [".PP..", ".PPP.", ".PPP.", ...STEM], ["P.P.P", "PPPPP", "PPPPP", ".PPP.", ...STEM]],
  daisy: [["..g..", "..gg."], STEM, ["..P..", ".PYP.", ...STEM], [".P.P.", "PPPPP", ".PYP.", "PPPPP", ".P.P.", ...STEM]],
  bell: [["..g..", "g.g.."], STEM, ["..P..", ".PgP.", ...STEM], ["..P..", ".PgP.", "P.g.P", ".PgP.", "P.g.P", ...STEM]],
} as const;

type Flower = { kind: keyof typeof FLOWERS; tone: Tone; x: number; y: number };
/** `x` is the stem and `y` the foot, in fine pixels. Kept clear of the trunks and the door. */
export const GARDEN: Flower[] = (
  [
    [4, 61, "tulip", "tulip-red"],
    [12, 63, "daisy", "daisy"],
    [31, 62, "bell", "bell"],
    [38, 61, "tulip", "tulip-gold"],
    [45, 63, "daisy", "daisy"],
    [52, 61, "tulip", "tulip-red"],
    [58, 63, "bell", "bell"],
    [72, 62, "tulip", "tulip-gold"],
    [78, 63, "daisy", "daisy"],
    [85, 61, "tulip", "tulip-red"],
    [92, 63, "bell", "bell"],
    [116, 62, "daisy", "daisy"],
    [121, 63, "tulip", "tulip-red"],
    [132, 62, "tulip", "tulip-gold"],
  ] as const
).map(([x, y, kind, tone]) => ({ x, y, kind, tone }));

const BLOOM = 3;

/** How far flower `i` is at frame `t`: they open one after another, and start again after a long bloom. */
export function stageAt(i: number, t: number): number {
  const age = t - ((i * 5) % GARDEN.length) * 5;
  if (age < 0) return 0;
  const phase = age % (420 + i * 23);
  return phase < 12 ? 0 : phase < 26 ? 1 : phase < 40 ? 2 : BLOOM;
}

function gardenSvg(stages: number[]): string {
  return GARDEN.map((f, i) => {
    const map = FLOWERS[f.kind][stages[i]!]!;
    return `<g transform="translate(${(f.x - 2) * FINE} ${(f.y - map.length) * FINE})">${pixelsSvg(toPixels(map, { P: f.tone, Y: "pollen", g: "stem" }), FINE)}</g>`;
  }).join("");
}

const WINGS = [
  ["WW...WW", "WWW.WWW", ".WWBWW.", ".WWBWW.", "WW.B.WW"],
  [".W...W.", ".WW.WW.", "..WBW..", "..WBW..", ".W.B.W."],
];
const butterfly = (n: number, tone: Tone) =>
  `<g class="hero-butterfly hero-butterfly-${n}">${WINGS.map((w, i) => `<g data-wings="${i}"${i ? ' display="none"' : ""}>${pixelsSvg(toPixels(w, { W: tone, B: "bark" }), 3)}</g>`).join("")}</g>`;

export const spring: Art = {
  label: "Pixel art: cherry trees in blossom beside a house, petals drifting on the wind, butterflies, and a garden of flowers coming into bloom",
  markup() {
    const scene = buildSpring();
    return (
      `<g shape-rendering="crispEdges">${pixelsSvg(scene.pixels)}</g>` +
      `<g class="hero-glyphs">${glyphsSvg(scene.glyphs)}</g>` +
      `<g data-part="garden" shape-rendering="crispEdges">${gardenSvg(GARDEN.map(() => BLOOM))}</g>` +
      `<g shape-rendering="crispEdges">${butterfly(1, "tulip-gold")}${butterfly(2, "bell")}</g>`
    );
  },
  mount(svg, still) {
    const garden = svg.querySelector('[data-part="garden"]')!;
    const wings = [...svg.querySelectorAll("[data-wings]")];
    const petals = mountFalling(svg.querySelector(".hero-glyphs")!, buildSpring(), {
      count: 26,
      speed: { min: 0.06, spread: 0.14 },
      wind: 0.12,
      behind: true,
      chars: [
        { ch: "•", tone: "blossom" },
        { ch: "'", tone: "blossom-light" },
        { ch: "*", tone: "blossom-light" },
        { ch: "·", tone: "blossom-dark" },
      ],
    });
    let t = 0;
    let shown = "";
    const grow = () => {
      const stages = GARDEN.map((_, i) => stageAt(i, t));
      if (stages.join() === shown) return;
      shown = stages.join();
      garden.innerHTML = gardenSvg(stages);
    };
    if (!still) grow(); // the still picture stays in full bloom
    return () => {
      t++;
      petals();
      grow();
      if (t % 3 === 0) for (const w of wings) w.toggleAttribute("display", false), w.getAttribute("data-wings") === String((t / 3) % 2) || w.setAttribute("display", "none");
    };
  },
};
