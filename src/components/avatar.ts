import { PALETTE, PIXEL_MAP } from "../assets/portrait";
import { MY_DRAWING } from "../data/photo";
import { PIXEL_PRESETS, pixelArtSvg } from "../data/pixel-presets";
import { DEFAULT_THEME } from "../data/themes";
import { html, raw, type Raw } from "../lib/html";

export { PALETTE, PIXEL_MAP };

/** The drawing in src/assets/portrait.ts. */
export const pixelAvatarSvg = (): string => pixelArtSvg({ map: PIXEL_MAP, palette: PALETTE });

/** The 8-bit picture: a preset, the drawing in portrait.ts, or an image (a data: URL). */
export function pixelPicture(pixel: string): Raw {
  if (pixel.startsWith("data:")) return html`<img class="pixel-img" src="${pixel}" alt="" decoding="async" />`;
  if (pixel === MY_DRAWING) return raw(pixelAvatarSvg());
  return raw(pixelArtSvg(PIXEL_PRESETS[pixel] ?? PIXEL_PRESETS[DEFAULT_THEME]!));
}

/**
 * The About picture. With a real-life photo: the 8-bit picture, which turns into the photo on
 * hover, focus/selection or tap. Without one: just the 8-bit picture, with no hint to hover.
 */
export function avatarMarkup(photo: { pixel: string; real?: string; alt: string }): Raw {
  if (!photo.real)
    return html`<figure class="avatar-still" role="img" aria-label="${photo.alt}">
      <span class="avatar-frame"><span class="avatar-pixel">${pixelPicture(photo.pixel)}</span></span>
    </figure>`;
  return html`<button type="button" class="avatar" data-nav aria-pressed="false"
      aria-label="Profile picture: 8-bit version. Hover, select or press Enter to show the real photo.">
    <span class="avatar-frame">
      <span class="avatar-pixel">${pixelPicture(photo.pixel)}</span>
      <img class="avatar-real" src="${photo.real}" alt="${photo.alt}" loading="lazy" decoding="async" />
    </span>
    <span class="avatar-caption"><span class="when-pixel">8-bit mode · hover or select</span><span class="when-real">real-life mode</span></span>
  </button>`;
}

export function mountAvatar(root: HTMLElement): void {
  const btn = root.querySelector<HTMLButtonElement>("button.avatar");
  btn?.addEventListener("click", () => {
    btn.setAttribute("aria-pressed", String(btn.getAttribute("aria-pressed") !== "true"));
  });
}
