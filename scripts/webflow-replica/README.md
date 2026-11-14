# Webflow replica tooling (Lakeshore Veterinary Hospital)

This site is an exact replica of the client's live Webflow build
(lakeshorevetandpetlodge.com, Webflow site 5fc2eb7d2a3ba613a720388b — a 2020
custom template, older than the agency's V2.5/V3.5). These scripts port live pages.

Styles: the live site serves ONE shared stylesheet. Its framework part (normalize +
`.w-*` widgets) is `public/css/webflow.css`, served unchanged; the site part
(everything from `:root{…}` on) becomes `src/styles/site-webflow.css`:

1. Download the live `*.shared.*.min.css` (linked in every page's `<head>`), split it at
   `:root{`, prettify the site part. The two OTF fonts it declares live in
   `public/fonts/` (`src/styles/fonts.css`).
2. `node scripts/webflow-replica/convert-css.mjs site.pretty.css site.conv.css extra-tokens.txt`
   — colors → tokens (the live site's own variables, mirrored in tokens.css; other
   literals → `--wf-<hex>`), easings → `--motion-*`, `#w-node-*` → `.w-node-*`,
   CDN images → `/images/site/<file>`.
3. Replace `src/styles/site-webflow.css` with the output, keeping its first-line comment.

Pages:

- `node scripts/webflow-replica/gen-page.mjs live.html src/pages/<route>.astro [--root=content]`
  writes a whole page: `.main-wrapper` ported (images local, tel/phone from site.ts,
  IX2 entrances as `data-ix`, Webflow forms mailed to site.email, title/description/OG
  from the live head), the location block as `<WfLocationSection />`, and line-broken
  spaces kept (`fix-ws.mjs` — Astro would otherwise drop them).
- `gen-nav.mjs live.html <scroll|inverted|static>` ports a page's own navbar(s) as a
  `slot="header"` fragment (live HomeVet and How'd We Do pages differ from Header.astro).
- `port.mjs` is the underlying porter (`--stop=class`, `--outer-all`); `clean.mjs` makes
  a downloaded page readable.
- `compare-harness.js` is the side-by-side layout diff used to verify pages in Chrome
  (capture on 127.0.0.1, carry the snapshots to the live site in the URL hash, diff there).
- `image-map.json` maps downloaded file names to their Webflow CDN URLs.

Hand-finished after generation: meet-our-team, gallery (CMS lists), homevet-services
(nav, contact modal, wrapper class), howd-we-do (nav, no footer), pay-with-cherry
(Cherry page widget), boarding-form, the diagnostic lab page (`navSlide="inverted"`) and
the `navSlide="static"` pages. CMS templates (doctors, blog posts, /blog) are hand-written.

Runtime: `NavRuntime.astro` (w-nav, dropdowns, HomeVet slide bar, w--current) and
`WebflowInteractions.astro` (entrances, sliders, lightbox, accordions, modals, the review
widget, Gravity Forms auto-height, mailto forms) replace webflow.js + IX2.
