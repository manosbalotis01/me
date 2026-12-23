// Builds the Greek pages from the English HTML and the strings in i18n.js.
//   node scripts/build-el.mjs
// Run it after editing index.html, privacy/index.html or i18n.js, and commit
// the result. Never edit el/ or sitemap.xml by hand.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { i18n } from "../assets/js/modules/i18n.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://manosbalotis.com";
const PAGES = [
  { source: "index.html", path: "/" },
  { source: "privacy/index.html", path: "/privacy/" },
];

// Comments and script/style blocks are matched whole so they are left alone.
const TOKEN = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<\/?[a-zA-Z](?:"[^"]*"|'[^']*'|[^>"'])*>/g;

const escapeText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttr = (s) => escapeText(s).replace(/"/g, "&quot;");

function t(key) {
  const value = i18n[key]?.el;
  if (value == null) throw new Error(`Missing Greek string: ${key}`);
  return value;
}

const getAttr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const hasAttr = (tag, name) => new RegExp(`\\s${name}(?=[\\s=/>])`).test(tag);

function setAttr(tag, name, value) {
  const attr = ` ${name}="${escapeAttr(value)}"`;
  const existing = new RegExp(`\\s${name}="[^"]*"`);
  if (existing.test(tag)) return tag.replace(existing, () => attr);
  return tag.replace(/\s*\/?>$/, (end) => attr + end);
}

// Root-absolute asset paths, and internal page links that stay in Greek.
function localiseUrl(url) {
  const asset = url.match(/^(?:\.\.\/|\/)?(assets\/.*)$/);
  if (asset) return `/${asset[1]}`;
  if (url === "/" || url.startsWith("/#")) return `/el${url}`;
  if (url === "/privacy/") return "/el/privacy/";
  return url;
}

// Mirrors applyLang() in i18n.js, plus the things only a static page needs.
function translateTag(tag, page) {
  const name = tag.match(/^<([a-zA-Z0-9]+)/)[1].toLowerCase();
  const id = getAttr(tag, "id");

  if (name === "html") return setAttr(tag, "lang", "el");

  // The language link points back to the English page (never localised).
  if (hasAttr(tag, "data-lang-link")) {
    tag = setAttr(tag, "href", page.path);
    tag = setAttr(tag, "hreflang", "en");
    return setAttr(tag, "aria-label", `EN: ${t("aria_lang_to_en")}`);
  }

  for (const [data, attr] of [
    ["data-i18n-aria", "aria-label"],
    ["data-i18n-alt", "alt"],
    ["data-i18n-placeholder", "placeholder"],
    ["data-i18n-content", "content"],
  ]) {
    const key = getAttr(tag, data);
    if (key) tag = setAttr(tag, attr, t(key));
  }

  if (id === "heroTitle") tag = setAttr(tag, "aria-label", t("hero_h1").replace(/<br\s*\/?>/gi, " "));
  if (id === "menuToggle") tag = setAttr(tag, "aria-label", t("aria_menu_open"));
  if (id === "themeToggle") tag = setAttr(tag, "aria-label", `${t("theme_light")}: ${t("aria_theme_to_dark")}`);
  if (id === "themeToggleDesktop") tag = setAttr(tag, "aria-label", t("aria_theme_to_dark"));

  // Canonical and og:url point at the Greek page; hreflang links stay as they are.
  if (getAttr(tag, "rel") === "canonical") return setAttr(tag, "href", `${SITE}/el${page.path}`);
  if (getAttr(tag, "property") === "og:url") return setAttr(tag, "content", `${SITE}/el${page.path}`);
  if (getAttr(tag, "rel") === "alternate") return tag;

  for (const attr of ["href", "src"]) {
    const url = getAttr(tag, attr);
    if (url) tag = setAttr(tag, attr, localiseUrl(url));
  }
  return tag;
}

function build(html, page) {
  const tokens = [...html.matchAll(TOKEN)];
  let out = "";
  let pos = 0;
  let inLangLink = false;

  for (let i = 0; i < tokens.length; i++) {
    const [token] = tokens[i];
    const start = tokens[i].index;
    if (start < pos) continue; // inside an element whose content was replaced
    out += html.slice(pos, start);
    pos = start + token.length;

    if (/^<(!--|\/|script[\s>]|style[\s>])/i.test(token)) {
      if (token === "</a>") inLangLink = false;
      // A script block still needs its src rewritten.
      out += /^<script/i.test(token) ? token.replace(/^<script[^>]*>/i, (open) => translateTag(open, page)) : token;
      continue;
    }

    out += translateTag(token, page);
    if (hasAttr(token, "data-lang-link")) inLangLink = true;

    const key = getAttr(token, "data-i18n");
    const isLangLabel = inLangLink && getAttr(token, "class") === "label";
    if (!key && !isLangLabel) continue;

    // Find the matching close tag and replace everything in between.
    const name = token.match(/^<([a-zA-Z0-9]+)/)[1];
    const same = new RegExp(`^<(/?)${name}[\\s/>]`, "i");
    let depth = 1;
    let j = i + 1;
    for (; j < tokens.length; j++) {
      const m = tokens[j][0].match(same);
      if (m) depth += m[1] ? -1 : 1;
      if (depth === 0) break;
    }
    if (depth !== 0) throw new Error(`Unclosed <${name}> (${key})`);

    out += isLangLabel ? "EN" : hasAttr(token, "data-i18n-html") ? t(key) : escapeText(t(key));
    pos = tokens[j].index;
  }

  out += html.slice(pos);
  return out.replace(
    /^<!doctype html>\n/i,
    `<!doctype html>\n<!-- Generated by scripts/build-el.mjs from /${page.source}. Do not edit. -->\n`
  );
}

for (const page of PAGES) {
  const out = join(ROOT, "el", page.source);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, build(readFileSync(join(ROOT, page.source), "utf8"), page));
  console.log(`el/${page.source}`);
}

const alternates = (path) =>
  [["el", `/el${path}`], ["en", path], ["x-default", path]]
    .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE}${href}" />`)
    .join("\n");

const urls = PAGES.flatMap(({ path }) =>
  [path, `/el${path}`].map((loc) => `  <url>\n    <loc>${SITE}${loc}</loc>\n${alternates(path)}\n  </url>`)
);

writeFileSync(
  join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`
);
console.log("sitemap.xml");
