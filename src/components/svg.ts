/** Draws the scenes' grids as SVG with fixed coordinates, so the art never depends on font metrics. */
import { esc } from "../lib/html";
import { SCENE_COLS, SCENE_ROWS, type Grid, type Pixels } from "./scene";

/** Cell size in SVG units: two square 10×10 pixels per cell. */
export const CW = 10;
export const CH = 20;
export const VIEW_W = SCENE_COLS * CW;
export const VIEW_H = SCENE_ROWS * CH;
/** Size of a "fine" pixel, for sprites with more detail than the 10×10 ones. */
export const FINE = 5;

/** One theme's picture. `mount` starts it: it draws a frame at once and returns what advances it. */
export interface Art {
  /** Describes the picture for screen readers. */
  label: string;
  /** The SVG's contents, as a still picture. */
  markup(): string;
  mount(svg: SVGSVGElement, still: boolean): () => void;
}

/** Small deterministic PRNG, so the still frame is always the same. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Solid layer as one rect per horizontal run of a colour. */
export function pixelsSvg(pixels: Pixels, size = CW): string {
  let out = "";
  pixels.forEach((row, py) => {
    let x = 0;
    while (x < row.length) {
      const tone = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === tone) end++;
      if (tone) out += `<rect class="t-${tone}" x="${x * size}" y="${py * size}" width="${(end - x) * size}" height="${size}"/>`;
      x = end;
    }
  });
  return out;
}

/** Every glyph is placed at its own cell centre, so font metrics can't skew rows. */
export function glyphsSvg(grid: Grid): string {
  let out = "";
  grid.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (!cell.tone || cell.ch === " ") return;
      out += `<text class="t-${cell.tone}" x="${x * CW + CW / 2}" y="${y * CH + CH / 2}">${esc(cell.ch)}</text>`;
    });
  });
  return out;
}
