/** Winter: snow falling on pine trees and a cosy house, with Santa's sleigh crossing the sky. */
import { mountFalling } from "./falling";
import { buildScene, buildSleigh } from "./scene";
import { glyphsSvg, pixelsSvg, type Art } from "./svg";

export const winter: Art = {
  label: "Pixel art: snow falling on pine trees, a cosy house, and Santa flying his sleigh and reindeer across the sky",
  markup() {
    const scene = buildScene();
    return (
      `<g shape-rendering="crispEdges">${pixelsSvg(scene.pixels)}</g>` +
      // Drawn at about a third of the size, so it reads as far away in the sky.
      `<g class="hero-sleigh" shape-rendering="crispEdges"><g transform="translate(0 16) scale(0.35)">${pixelsSvg(buildSleigh())}</g></g>` +
      `<g class="hero-glyphs">${glyphsSvg(scene.glyphs)}</g>`
    );
  },
  mount: (svg) =>
    // Only the glyph layer changes per frame; the sleigh's CSS flight keeps running.
    mountFalling(svg.querySelector(".hero-glyphs")!, buildScene(), {
      count: 34,
      speed: { min: 0.12, spread: 0.3 },
      chars: [
        { ch: "*", tone: "flake" },
        { ch: "*", tone: "flake" },
        { ch: "·", tone: "flake-dim" },
        { ch: "+", tone: "flake-dim" },
        { ch: "•", tone: "flake" },
      ],
    }),
};
