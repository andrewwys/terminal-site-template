import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { ConfigError, migrateConfig, REPO_PATTERN, validateConfig } from "../../src/data/config-rules";
import { isPreset, MATCH_THEME, MY_DRAWING, photoSettings, PIXEL_UPLOAD, REAL_UPLOAD } from "../../src/data/photo";
import { DEFAULT_THEME } from "../../src/data/themes";
import type { Profile, SiteConfig } from "../../src/data/types";

export { ConfigError, migrateConfig, SCHEMA_VERSION, validateConfig } from "../../src/data/config-rules";

export const ROOT = join(import.meta.dir, "../..");
export const CONFIG_FILE = join(ROOT, "site.config.json");

/** Largest real-life photo the build will inline. Pictures become data: URLs in the bundle. */
export const MAX_PHOTO_BYTES = REAL_UPLOAD.maxBytes;
/** Largest 8-bit picture file. */
export const MAX_PIXEL_BYTES = PIXEL_UPLOAD.maxBytes;

const PHOTO_TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

/** Reads the photo file and returns it as a data: URL, so the bundle needs no separate asset. */
export function photoDataUrl(src: string, root = ROOT, field = "profile.photo.src", max = MAX_PHOTO_BYTES): string {
  const file = resolve(root, src);
  if (!file.startsWith(resolve(root) + sep)) throw new ConfigError([`${field} must stay inside the repo`]);
  if (!existsSync(file)) throw new ConfigError([`${field}: no file at ${src}`]);
  const size = statSync(file).size;
  if (size > max)
    throw new ConfigError([`${field}: ${src} is ${Math.round(size / 1024)} KB; the limit is ${max / 1024} KB (${max === MAX_PHOTO_BYTES ? "resize it to about 440×440" : "an 8-bit picture can be tiny, e.g. 64×64"})`]);
  const type = PHOTO_TYPES[extname(file).toLowerCase()]!;
  return `data:${type};base64,${readFileSync(file).toString("base64")}`;
}

/**
 * profile.photo in the current form, ready for the bundle: "theme" becomes the site's theme, and
 * picture files become data: URLs.
 */
export function inlinePhoto(config: SiteConfig, root = ROOT): Profile["photo"] {
  const legacy = config.profile.photo.src !== undefined;
  const s = photoSettings(config.profile.photo);
  const pixel =
    s.pixel === MATCH_THEME ? (config.site.theme ?? DEFAULT_THEME) : s.pixel === MY_DRAWING || isPreset(s.pixel) ? s.pixel : photoDataUrl(s.pixel, root, "profile.photo.pixel", MAX_PIXEL_BYTES);
  return {
    pixel,
    ...(s.real ? { real: photoDataUrl(s.real, root, legacy ? "profile.photo.src" : "profile.photo.real") } : {}),
    alt: s.alt,
  };
}

/**
 * Loads site.config.json, upgrades and checks it, and inlines the photo. Throws ConfigError on any problem.
 * Without `site.repo`, a build on GitHub Actions uses the repository it runs in (`ciRepo`), so a
 * site made from the template opens its own repo in the Studio without any setup.
 */
export function loadConfig(file = CONFIG_FILE, root = ROOT, ciRepo = process.env.GITHUB_REPOSITORY): SiteConfig {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(file, "utf8"));
  } catch (err) {
    throw new ConfigError([err instanceof SyntaxError ? `is not valid JSON: ${err.message}` : `can't be read: ${String(err)}`]);
  }
  const config = validateConfig(migrateConfig(parsed));
  const profile: Profile = { ...config.profile, photo: inlinePhoto(config, root) };
  const site = !config.site.repo && ciRepo && REPO_PATTERN.test(ciRepo) ? { ...config.site, repo: ciRepo } : config.site;
  return { ...config, site, profile };
}
