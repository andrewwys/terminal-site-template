import { beforeEach, describe, expect, test } from "bun:test";
import { validateConfig } from "../scripts/lib/config";
import { applyUrlMeta, robotsTxt, sitemapXml, siteUrl } from "../scripts/lib/html-meta";
import { setSite } from "../src/data/site";
import { canSendMessage, contact } from "../src/pages/contact";
import { createPostsPage } from "../src/pages/posts";

const postsPage = createPostsPage("notes");
import { fixtureSite } from "./fixtures/site";

const page = `<!doctype html><html><head><title>x</title></head><body></body></html>`;

describe("site.url", () => {
  test("accepts an https address and rejects anything else", () => {
    const withUrl = (url: unknown) => {
      const c: any = fixtureSite().config;
      c.profile.photo = { pixel: "spring", alt: "Photo of Ada" };
      c.site.url = url;
      return () => validateConfig(c);
    };
    expect(withUrl("https://example.org/")).not.toThrow();
    expect(withUrl("https://example.org/blog")).not.toThrow();
    for (const bad of ["http://example.org/", "example.org", "https://example.org/?a=1", "https://example.org/#x", 42])
      expect(withUrl(bad)).toThrow("site.url");
  });

  test("adds canonical and og:url, robots.txt and a sitemap", async () => {
    const s = fixtureSite();
    s.config.site.url = "https://example.org";
    expect(siteUrl(s)).toBe("https://example.org/");
    const out = await applyUrlMeta(page, s);
    expect(out).toContain('<link rel="canonical" href="https://example.org/" />');
    expect(out).toContain('<meta property="og:url" content="https://example.org/" />');
    expect(robotsTxt(s)).toContain("Sitemap: https://example.org/sitemap.xml");
    expect(sitemapXml(s, "2026-12-17")).toContain("<loc>https://example.org/</loc><lastmod>2026-12-17</lastmod>");
  });

  test("without it, adds nothing but a plain robots.txt", async () => {
    const s = fixtureSite();
    const out = await applyUrlMeta(page, s);
    expect(out).not.toContain("canonical");
    expect(robotsTxt(s)).toBe("User-agent: *\nAllow: /\n");
    expect(sitemapXml(s)).toBeNull();
  });
});

describe("before a site has all its details", () => {
  beforeEach(() => setSite(fixtureSite()));

  test("the contact form is left out when it has nowhere to send", () => {
    expect(canSendMessage()).toBe(true);
    expect(contact.render().value).toContain("contact-form");
    const s = fixtureSite();
    s.config.profile.links = s.config.profile.links.filter((l) => l.id !== "email");
    s.config.profile.formspreeId = "";
    setSite(s);
    expect(canSendMessage()).toBe(false);
    const out = contact.render().value;
    expect(out).not.toContain("contact-form");
    expect(out).toContain("github.com/ada");
  });

  test("an empty Posts page talks to visitors, not to the site's owner", () => {
    const s = fixtureSite();
    s.posts = [];
    setSite(s);
    const out = postsPage.render().value;
    expect(out).toContain("No posts yet");
    expect(out).not.toContain("posts:import");
  });
});
