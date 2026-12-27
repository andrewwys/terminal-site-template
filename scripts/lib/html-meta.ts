import { tabsMarkup } from "../../src/data/nav";
import { DEFAULT_THEME, THEMES } from "../../src/data/themes";
import type { SiteContent } from "../../src/data/types";

/**
 * The parts of index.html that come from site.config.json. They must be in the HTML itself,
 * not only set by script, because search engines and link previews (LinkedIn, Slack, …) read
 * the page without running it. app.ts sets the visible ones again at runtime for `bun run dev`.
 */
export function pageMeta(content: SiteContent) {
  const { site, profile } = content.config;
  const theme = site.theme ?? DEFAULT_THEME;
  const title = `${profile.name} — ${profile.title}`;
  return {
    title: { selector: "title", text: title },
    description: { selector: 'meta[name="description"]', attr: site.description },
    ogTitle: { selector: 'meta[property="og:title"]', attr: title },
    ogDescription: { selector: 'meta[property="og:description"]', attr: site.shareDescription ?? site.description },
    siteName: { selector: "#site-name", text: site.name },
    statusTitle: { selector: "#status-title", text: profile.title },
    theme: { selector: "html", name: "data-theme", attr: theme }, // in the HTML, so the page never shows in other colours first
    themeColor: { selector: 'meta[name="theme-color"]', attr: THEMES[theme].bg },
    tabs: { selector: "#tabs", html: tabsMarkup(content) },
  } as const;
}

/** Fills the title, meta tags, title bar and tabs from the site content. Throws if any of them is missing. */
export async function applyPageMeta(html: string, content: SiteContent): Promise<string> {
  const found = new Set<string>();
  let rewriter = new HTMLRewriter();
  const specs = Object.entries(pageMeta(content));
  for (const [key, spec] of specs) {
    rewriter = rewriter.on(spec.selector, {
      element(el) {
        found.add(key);
        if ("attr" in spec) el.setAttribute("name" in spec ? spec.name : "content", spec.attr);
        else if ("html" in spec) el.setInnerContent(spec.html, { html: true }); // built from escaped parts
        else el.setInnerContent(spec.text); // text is HTML-escaped by setInnerContent
      },
    });
  }
  const out = await rewriter.transform(new Response(html)).text();
  const missing = specs
    .filter(([key]) => !found.has(key))
    .map(([, spec]) => spec.selector);
  if (missing.length) throw new Error(`index.html is missing: ${missing.join(", ")}`);
  return out;
}

/** The site's address with a trailing slash, or null when `site.url` isn't set. */
export function siteUrl(content: SiteContent): string | null {
  const url = content.config.site.url;
  return url ? (url.endsWith("/") ? url : `${url}/`) : null;
}

/**
 * Adds `<link rel="canonical">` and `og:url` when the config sets `site.url`, so search engines
 * and link previews use one address (e.g. not both andrewwy.com and www.andrewwy.com).
 */
export async function applyUrlMeta(html: string, content: SiteContent): Promise<string> {
  const url = siteUrl(content);
  const escaped = url?.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  let done = false;
  const out = await new HTMLRewriter()
    .on('link[rel="canonical"], meta[property="og:url"]', { element: (el) => void el.remove() })
    .on("head", {
      element(el) {
        done = true;
        if (escaped)
          el.append(`  <link rel="canonical" href="${escaped}" />\n    <meta property="og:url" content="${escaped}" />\n  `, { html: true });
      },
    })
    .transform(new Response(html))
    .text();
  if (!done) throw new Error("index.html is missing: head");
  return out;
}

/** robots.txt, pointing at the sitemap when the site's address is known. */
export function robotsTxt(content: SiteContent): string {
  const url = siteUrl(content);
  return `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}sitemap.xml\n` : ""}`;
}

/** sitemap.xml with the home page, or null without `site.url`. Pages are #/ routes, which search engines treat as one page. */
export function sitemapXml(content: SiteContent, lastmod = new Date().toISOString().slice(0, 10)): string | null {
  const url = siteUrl(content);
  if (!url) return null;
  const loc = url.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>
</urlset>
`;
}

/** Directives a browser ignores in a <meta> policy; they only work as a response header. */
const HEADER_ONLY_DIRECTIVES = ["frame-ancestors", "report-uri", "report-to", "sandbox"];

/** The header's Content-Security-Policy without the directives that a <meta> tag can't carry. */
export function metaCsp(headerPolicy: string): string {
  return headerPolicy
    .split(";")
    .map((d) => d.trim())
    .filter((d) => d && !HEADER_ONLY_DIRECTIVES.includes(d.split(/\s+/)[0]!.toLowerCase()))
    .join("; ");
}

/**
 * Puts the Content-Security-Policy into the page itself, as the first thing after the charset.
 * Hosts that can't send response headers (GitHub Pages) then still get the policy; on hosts that
 * do send it (Azure Static Web Apps) the page simply has the same policy twice.
 */
export async function applyCspMeta(html: string, headerPolicy: string): Promise<string> {
  const policy = metaCsp(headerPolicy);
  if (!policy) throw new Error("the Content-Security-Policy is empty");
  let done = false;
  const out = await new HTMLRewriter()
    .on('meta[http-equiv="Content-Security-Policy" i]', { element: (el) => void el.remove() })
    .on("meta[charset]", {
      element(el) {
        if (done) return;
        done = true;
        const escaped = policy.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
        el.after(`\n    <meta http-equiv="Content-Security-Policy" content="${escaped}" />`, { html: true });
      },
    })
    .transform(new Response(html))
    .text();
  if (!done) throw new Error("index.html is missing: meta[charset]");
  return out;
}
