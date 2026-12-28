// Checks KEYWORD_MAP.md against public/*.html: one primary keyword per page, no keyword
// on two pages, and each live page carrying its keyword in the title, H1 and first 100 words.
// A missing H2 or image alt is reported as a note, because some pages have none to carry it.
import { readFileSync } from "node:fs";

const norm = (s) => s.toLowerCase().replace(/&amp;/g, "&").replace(/&#39;|&apos;|’/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
const text = (s) => s.replace(/<(script|style|noscript|template)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ");

const rows = readFileSync("KEYWORD_MAP.md", "utf8").split("\n")
  .filter((l) => l.startsWith("|") && !l.includes("---"))
  .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
  .filter((c) => c[0] !== "Primary keyword");

const errors = [];
const notes = [];
const keywords = new Map();
const pages = new Map();
for (const [keyword, page] of rows) {
  const k = norm(keyword);
  if (keywords.has(k)) errors.push(`"${keyword}" is the primary keyword of both ${keywords.get(k)} and ${page}`);
  if (pages.has(page)) errors.push(`${page} has two primary keywords: "${pages.get(page)}" and "${keyword}"`);
  keywords.set(k, page);
  pages.set(page, keyword);
}

for (const [keyword, page, , , status] of rows) {
  if (!status || !status.startsWith("Live")) continue;
  const raw = readFileSync(`public/${page}`, "utf8");
  const k = norm(keyword);
  const has = (s) => norm(s).includes(k);
  const all = (re) => [...raw.matchAll(re)].map((m) => text(m[1]));
  const title = all(/<title>([\s\S]*?)<\/title>/g);
  const h1 = all(/<h1[^>]*>([\s\S]*?)<\/h1>/g);
  const first = text(raw.slice(raw.indexOf("<h1"))).split(/\s+/).filter(Boolean).slice(0, 100).join(" ");
  if (title.length !== 1 || !has(title[0])) errors.push(`${page}: title lacks "${keyword}"`);
  if (h1.length !== 1 || !has(h1[0])) errors.push(`${page}: needs exactly one H1 containing "${keyword}"`);
  if (!has(first)) errors.push(`${page}: first 100 words lack "${keyword}"`);
  if (!all(/<h2[^>]*>([\s\S]*?)<\/h2>/g).some(has)) notes.push(`${page}: no H2 contains "${keyword}"`);
  if (![...raw.matchAll(/<img[^>]*alt="([^"]*)"/g)].some((m) => has(m[1]))) notes.push(`${page}: no image alt contains "${keyword}"`);
}

for (const n of notes) console.log(`note   ${n}`);
for (const e of errors) console.log(`ERROR  ${e}`);
console.log(`${rows.length} keywords, ${errors.length} errors, ${notes.length} notes`);
process.exit(errors.length ? 1 : 0);
