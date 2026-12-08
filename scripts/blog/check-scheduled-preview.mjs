// Rode após o build de prévia: node scripts/blog/check-scheduled-preview.mjs <slug>
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "cheerio";

const slug = process.argv[2];
assert.match(slug ?? "", /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const path = `blog/${slug}/index.html`;
assert.equal(existsSync(`public/${path}`), false, "Prévia apareceu na pasta pública");
for (const root of ["public", "dist"]) {
  for (const file of ["sitemap.xml", "llms.txt", "blog/index.html"]) {
    assert.ok(!readFileSync(`${root}/${file}`, "utf8").includes(`/blog/${slug}/`), `Prévia em ${root}/${file}`);
  }
}
const $ = load(readFileSync(`dist/${path}`, "utf8"));
assert.equal($("h1").length, 1);
assert.equal($('meta[name="robots"]').attr("content"), "noindex, nofollow");
assert.equal($('link[rel="canonical"]').attr("href"), `https://agenciafeed.com/blog/${slug}/`);
console.log(`Prévia isolada e canonical conferidos para ${slug}.`);
