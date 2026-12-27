/** The animated picture on Home. Each theme has its own (art-*.ts); this draws and runs it. */
import { site } from "../data/site";
import { DEFAULT_THEME, type ThemeId } from "../data/themes";
import { html, raw, type Raw } from "../lib/html";
import { prefersReducedMotion } from "../lib/motion";
import { space } from "./art-space";
import { spring } from "./art-spring";
import { winter } from "./art-winter";
import { VIEW_H, VIEW_W, type Art } from "./svg";

export const ART: Record<ThemeId, Art> = { winter, "space-invaders": space, spring };

const current = (): ThemeId => site().config.site.theme ?? DEFAULT_THEME;

export function heroMarkup(theme: ThemeId = current()): Raw {
  const art = ART[theme];
  return html`<figure class="hero" role="img" aria-label="${art.label}">
    <svg class="hero-art" viewBox="0 0 ${VIEW_W} ${VIEW_H}" aria-hidden="true">${raw(art.markup())}</svg>
  </figure>`;
}

/** Starts the animation. Returns a cleanup function. */
export function mountHero(root: HTMLElement, theme: ThemeId = current()): () => void {
  const svg = root.querySelector<SVGSVGElement>(".hero-art");
  if (!svg) return () => {};
  const still = prefersReducedMotion();
  const step = ART[theme].mount(svg, still);
  if (still) return () => {};

  let raf = 0;
  let last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (document.hidden || now - last < 110) return;
    last = now;
    step();
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}
