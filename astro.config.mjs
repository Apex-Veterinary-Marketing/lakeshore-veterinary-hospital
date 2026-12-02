// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteInfo } from './src/data/site.ts';

// The domain lives in exactly one place: src/data/site.ts's `url` field (the
// per-client config singleton). Astro needs it statically at config time to
// build canonical URLs, OG/Twitter tags, and the sitemap (see integrations
// below) — so it's imported here rather than duplicated as a separate env
// var or hard-coded string. Update site.ts, not this file, to change domains.
//
// Pre-launch previews: an optional SITE_URL build variable overrides the
// domain (e.g. the Cloudflare workers.dev address while DNS still points at
// the old site), so share images, canonicals and the sitemap resolve on the
// host actually serving the build. Preview builds are noindexed (BaseLayout)
// and disallowed in robots.txt. Remove SITE_URL from the host's build
// settings at launch.
const siteUrl = (process.env.SITE_URL || siteInfo.url || '').replace(/\/$/, '');

// /sitemap.xml — generated on every build, so it is always current: a new page
// or a newly published blog post is in it as soon as that build deploys (every
// push to main, plus the weekly scheduled-publish rebuild). Nothing to update
// by hand. @astrojs/sitemap lists every built route in sitemap-index.xml +
// sitemap-N.xml; this step merges them into one standard /sitemap.xml and drops
// any page that is noindex or only a redirect, reading the built HTML itself.
// `npm run check:links` fails the build if the sitemap and the pages disagree.
/** @type {import('astro').AstroIntegration} */
const singleSitemap = {
  name: 'single-sitemap-xml',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const out = fileURLToPath(dir);
      const parts = fs.readdirSync(out).filter((f) => /^sitemap-\d+\.xml$/.test(f)).sort();
      const all = parts.flatMap((f) => fs.readFileSync(path.join(out, f), 'utf8').match(/<url>[\s\S]*?<\/url>/g) || []);
      const indexable = all.filter((entry) => {
        const loc = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
        if (!loc) return false;
        const file = path.join(out, decodeURI(new URL(loc).pathname), 'index.html');
        if (!fs.existsSync(file)) return true;
        const html = fs.readFileSync(file, 'utf8');
        const noindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
        const redirect = /http-equiv="refresh"/i.test(html) && html.length < 2000;
        return !noindex && !redirect;
      });
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...indexable,
        '</urlset>',
        '',
      ].join('\n');
      fs.writeFileSync(path.join(out, 'sitemap.xml'), xml);
      logger.info(`sitemap.xml written (${indexable.length} URLs${all.length > indexable.length ? `, ${all.length - indexable.length} noindex/redirect page(s) left out` : ''})`);
    },
  },
};

export default defineConfig({
  site: siteUrl,
  // sitemap() lists every route; singleSitemap turns that into /sitemap.xml,
  // which robots.txt (src/pages/robots.txt.ts) points to.
  integrations: [sitemap(), singleSitemap],
  // Old lakeshorevetandpetlodge.com (Webflow) URLs that don't carry over 1:1.
  // These emit meta-refresh pages; public/_redirects serves the same as real 301s.
  redirects: {
    // Webflow published an empty page for every Staff Member and Staff Category
    // item (the templates were never designed); the people are on Meet Our Team.
    "/staff/bryli": "/meet-our-team",
    "/staff/ella": "/meet-our-team",
    "/staff/caitlin": "/meet-our-team",
    "/staff/renee": "/meet-our-team",
    "/staff/lauren": "/meet-our-team",
    "/staff/katie-landry": "/meet-our-team",
    "/staff/erica-fielding": "/meet-our-team",
    "/staff-categories/pet": "/meet-our-team",
    "/staff-categories/kennel-technicians": "/meet-our-team",
    "/staff-categories/receptionists": "/meet-our-team",
    "/staff-categories/veterinary-assistant": "/meet-our-team",
    "/staff-categories/veterinary-technicians": "/meet-our-team",
    // Former homepages, in the live sitemap until the client drafted them on
    // 2026-11-13 (now 404 on Webflow).
    // Webflow serves these two posts at double-hyphen slugs (kept via `slug:` in the
    // post frontmatter); the single-hyphen form, served by earlier clone builds, points there.
    "/blog-posts/january-5-winter-care-tips-to-keep-your-pets-safe-and-comfortable": "/blog-posts/january--5-winter-care-tips-to-keep-your-pets-safe-and-comfortable",
    "/blog-posts/january-common-pet-poisons-to-avoid-protect-your-pets": "/blog-posts/january--common-pet-poisons-to-avoid-protect-your-pets",
    // Drafted on Webflow (404 there) but still linked from the HomeVet page's own
    // nav; FHO is the first page under "Orthopedic Surgery" in the main menu.
    "/surgery/orthopedic-surgery": "/surgery/pet-fho-surgery-in-mandeville",
    "/old-home": "/",
    "/home-copy": "/",
    "/services/pay-with-cherry": "/pay-with-cherry",
    "/surgery/howd-we-do": "/howd-we-do",
    "/surgery/orhopedic-surgery": "/surgery/pet-fho-surgery-in-mandeville",
    "/pet-lodge": "/pet-boarding",
    "/old-home-2": "/",
  },
});
