/**
 * `profile.photo` in site.config.json: the picture on the About page.
 *
 *  - `pixel`: the 8-bit picture, always shown. `"theme"` (the default) uses the picture made for
 *    the site's theme, a preset id one of the others (src/data/pixel-presets.ts), `"portrait"` the
 *    drawing in src/assets/portrait.ts, and a path an image file in the repo.
 *  - `real`: optional real-life photo. With one, the 8-bit picture turns into it on hover, focus or
 *    tap. Without one, the 8-bit picture is shown on its own.
 *  - `alt`: what the picture shows, for screen readers.
 *
 * Older configs have `{ src, alt }` instead: `src` is the real photo, and the 8-bit picture is the
 * drawing in src/assets/portrait.ts. They keep working unchanged.
 */
import { PIXEL_PRESETS } from "./pixel-presets";

/** `pixel` value: the picture made for the site's theme. */
export const MATCH_THEME = "theme";
/** `pixel` value: the 16×16 drawing in PORTRAIT_FILE. */
export const MY_DRAWING = "portrait";
export const PORTRAIT_FILE = "src/assets/portrait.ts";

export interface UploadRule {
  /** File extensions it takes, lowercase, without the dot. */
  exts: readonly string[];
  maxBytes: number;
  /** For people: the formats and the size limit. */
  label: string;
  /** Where an upload is saved, before its extension. */
  saveAs: string;
}

/** Your own 8-bit picture. It's shown with sharp pixels, so a small square image is best. */
export const PIXEL_UPLOAD: UploadRule = { exts: ["png", "gif", "webp", "svg"], maxBytes: 128 * 1024, label: "PNG, GIF, WebP or SVG, up to 128 KB", saveAs: "src/assets/photo-8bit" };
/** The real-life photo. It's inlined into the site, so keep it small: about 440×440 is plenty. */
export const REAL_UPLOAD: UploadRule = { exts: ["jpg", "jpeg", "png", "webp"], maxBytes: 512 * 1024, label: "JPG, PNG or WebP, up to 512 KB", saveAs: "src/assets/photo" };

const SAFE_PATH = String.raw`^(?!\/)(?!.*\.\.)[A-Za-z0-9._/-]+`;
export const PIXEL_FILE = new RegExp(`${SAFE_PATH}\\.(png|gif|webp|svg)$`, "i");
/** SVG is still taken here: older configs point at the template's SVG placeholder. */
export const REAL_FILE = new RegExp(`${SAFE_PATH}\\.(jpe?g|png|webp|svg)$`, "i");

export const isPreset = (v: string): boolean => Object.hasOwn(PIXEL_PRESETS, v);
/** Every `pixel` value that isn't a file path. */
export const PIXEL_CHOICES = [MATCH_THEME, ...Object.keys(PIXEL_PRESETS), MY_DRAWING];

/** profile.photo as written in site.config.json, in either form. */
export interface PhotoConfig {
  pixel?: string;
  real?: string;
  /** Older form: the real photo, with the drawing in src/assets/portrait.ts as the 8-bit picture. */
  src?: string;
  alt: string;
}

export interface PhotoSettings {
  pixel: string;
  real?: string;
  alt: string;
}

/** The settings in the current form, with the default filled in. */
export function photoSettings(p: PhotoConfig): PhotoSettings {
  if (p.src !== undefined) return { pixel: MY_DRAWING, real: p.src, alt: p.alt };
  return { pixel: p.pixel ?? MATCH_THEME, ...(p.real ? { real: p.real } : {}), alt: p.alt };
}

/** Why a file can't be uploaded as this kind of picture, or null if it can. */
export function uploadProblem(rule: UploadRule, name: string, size: number): string | null {
  const ext = name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
  if (!rule.exts.includes(ext)) return `${name} isn't one of the formats this takes (${rule.label})`;
  if (size > rule.maxBytes) return `${name} is ${Math.ceil(size / 1024)} KB; the limit is ${rule.maxBytes / 1024} KB`;
  if (size === 0) return `${name} is empty`;
  return null;
}

/** Where an upload is saved: the rule's name, with the file's own extension. */
export const uploadPath = (rule: UploadRule, name: string): string => `${rule.saveAs}.${(name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "").replace("jpeg", "jpg")}`;
