// Port a section of a live Webflow page into Astro markup (Lakeshore replica).
//
//   node scripts/webflow-replica/port.mjs page.html "<start-class>" [--all] > fragment.astro
//
// Takes the children of the first element whose class list starts with
// <start-class> (e.g. "content") and prints them as Astro markup:
//   - scripts/styles, Webflow-only attributes and w-condition-invisible
//     elements (CMS conditions that are off) are dropped
//   - CDN images → /images/site/<file> (download them with the dl script)
//   - #w-node-* ids → .w-node-* classes (site-webflow.css uses classes)
//   - Webflow lightbox JSON → href + data-lightbox (WebflowInteractions.astro)
//   - absolute https://www.lakeshorevetandpetlodge.com links → root-relative
//   - tel: links and the displayed phone number → {tel} / {site.phoneNumber},
//     so every call link dials the tracking number from site.ts
//   - `{` `}` in text are escaped for Astro
// Sections marked with --stop=<class,class> are replaced by a comment so the
// page can render the shared component there instead.
import fs from "node:fs";
const { parse, renderSync, ELEMENT_NODE, TEXT_NODE } = await import(new URL("../../node_modules/ultrahtml/dist/index.js", import.meta.url).href);

const [, , file, start, ...rest] = process.argv;
const stops = (rest.find((a) => a.startsWith("--stop=")) || "--stop=").slice(7).split(",").filter(Boolean);
const doc = parse(fs.readFileSync(file, "utf8"));
const cls = (n) => n.attributes?.class || "";
// --outer-all: print every matching element itself (not just the first one's
// children) — used for pages whose navbar differs from the shared Header.
const outerAll = rest.includes("--outer-all");
const found = [];
(function find(n) { if (found.length && !outerAll) return; if (n.type === ELEMENT_NODE && (cls(n) === start || cls(n).startsWith(start + " "))) { found.push(n); return; } (n.children || []).forEach(find); })(doc);
if (!found.length) throw new Error(`no element with class "${start}"`);
const root = outerAll ? { type: 0, children: found } : found[0];

const PHONE_SHOWN = "(985) 626-5615";
const local = (u) => {
  const m = u.match(/^https:\/\/cdn\.prod\.website-files\.com\/[0-9a-f]+\/[0-9a-f]+_(.+)$/);
  return m ? `/images/site/${decodeURIComponent(m[1])}` : u;
};
let lightboxN = 0;
function clean(n) {
  if (!n.children) return;
  n.children = n.children.filter((c) => {
    if (c.type === TEXT_NODE) {
      c.value = c.value.replace(/\{/g, "&#123;").replace(/\}/g, "&#125;").split(PHONE_SHOWN).join("{site.phoneNumber}");
      return true;
    }
    if (c.type !== ELEMENT_NODE) return true;
    const a = c.attributes || {};
    if (/\bw-condition-invisible\b/.test(cls(c))) return false;
    if (["style", "noscript"].includes(c.name)) return false;
    if (c.name === "script") return false; // w-json handled by the parent lightbox below
    const s = stops.find((x) => cls(c) === x || cls(c).startsWith(x + " "));
    if (s) { c.name = "__stop"; c.attributes = { name: s }; c.children = []; return true; }
    for (const k of Object.keys(a)) if (/^(data-w-id|srcset|sizes|data-wf-[a-z-]+|data-w-[a-z-]+|data-turnstile-sitekey)$/.test(k)) delete a[k];
    if (a.id?.startsWith("w-node-")) { a.class = `${a.class ? a.class + " " : ""}${a.id}`; delete a.id; }
    if (a.src) a.src = local(a.src);
    if (a.href) {
      a.href = a.href.replace(/^https:\/\/www\.lakeshorevetandpetlodge\.com(?=\/|$)/, "") || "/";
      if (a.href.startsWith("tel:")) a.href = "__TEL__";
      // mailto: links are left alone — the live site has none to the practice
      // (its only one goes to the rescue it supports).
    }
    if (/\bw-lightbox\b/.test(cls(c))) {
      const json = (c.children || []).find((x) => x.name === "script");
      const raw = json && (json.children || []).map((t) => t.value).join("");
      const data = raw ? JSON.parse(raw) : { items: [] };
      if (data.items?.length) {
        a.href = local(data.items[0].url);
        a["data-lightbox"] = data.group || `lightbox-${++lightboxN}`;
      }
    }
    clean(c);
    return true;
  });
}
clean(root);
let out = (root.children || []).map((c) => renderSync(c)).join("");
out = out
  .replace(/<__stop name="([^"]+)"><\/__stop>/g, "\n<!-- SHARED:$1 -->\n")
  .replace(/href="__TEL__"/g, "href={tel}")
  .replace(/href="__MAILTO__"/g, "href={mailto}")
  // Astro treats void-element syntax strictly; normalise self-closing tags.
  .replace(/<(img|br|input|hr|meta|link)([^>]*?)\s*\/?>/g, "<$1$2 />");
process.stdout.write(out);
