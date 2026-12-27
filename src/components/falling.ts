/** Characters that fall through a scene: snowflakes in winter, petals in spring. */
import { groundRow, occupied, SCENE_COLS, type Grid, type Scene, type Tone } from "./scene";
import { glyphsSvg, rng } from "./svg";

export interface FallOptions {
  count: number;
  chars: readonly { ch: string; tone: Tone }[];
  /** Rows per frame: from `min`, up to `min + spread`. */
  speed: { min: number; spread: number };
  /** Columns per frame that the wind adds. */
  wind?: number;
  /** Drift behind things instead of stopping on them. */
  behind?: boolean;
}

interface Bit {
  x: number;
  y: number;
  speed: number;
  phase: number;
  ch: string;
  tone: Tone;
}

/** Animates the falling layer into `layer`, over the scene's own glyphs. Returns the step function. */
export function mountFalling(layer: Element, scene: Scene, o: FallOptions): () => void {
  const rand = rng(7);
  const floor = groundRow();
  const wind = o.wind ?? 0;
  const make = (anywhere: boolean): Bit => {
    const c = o.chars[Math.floor(rand() * o.chars.length)]!;
    return {
      x: rand() * SCENE_COLS,
      y: anywhere ? rand() * (floor - 1) : -rand() * 3,
      speed: o.speed.min + rand() * o.speed.spread,
      phase: rand() * Math.PI * 2,
      ...c,
    };
  };
  const bits = Array.from({ length: o.count }, () => make(true));
  let t = 0;
  const cellOf = (b: Bit) => ({
    x: (((Math.round(b.x + t * wind + Math.sin(t * 0.15 + b.phase) * 1.2) % SCENE_COLS) + SCENE_COLS) % SCENE_COLS),
    y: Math.round(b.y),
  });

  const frame = () => {
    const grid: Grid = scene.glyphs.map((row) => row.slice());
    for (const b of bits) {
      const { x, y } = cellOf(b);
      const cell = grid[y]?.[x];
      if (cell && cell.tone === null && !occupied(scene, x, y)) grid[y]![x] = { ch: b.ch, tone: b.tone };
    }
    layer.innerHTML = glyphsSvg(grid);
  };
  frame();
  return () => {
    t++;
    bits.forEach((b, i) => {
      b.y += b.speed;
      const { x, y } = cellOf(b);
      const landed = !o.behind && b.y > 1 && scene.glyphs[y]?.[x]?.tone !== "star" && occupied(scene, x, y);
      if (b.y >= floor || landed) bits[i] = make(false);
    });
    frame();
  };
}
