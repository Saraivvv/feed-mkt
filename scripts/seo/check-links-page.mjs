// node scripts/seo/check-links-page.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { comUtm, escolheLinks, linksPage } from "./links-page.mjs";

const UTM = "utm_source=instagram&utm_medium=bio&utm_campaign=links";
assert.equal(comUtm("/agendar/").href, `/agendar/?${UTM}`);
assert.equal(comUtm("https://agenciafeed.com/blog/?x=1#a").href, `/blog/?x=1&${UTM}#a`);
assert.equal(comUtm("https://wa.me/5516992948473").href, "https://wa.me/5516992948473");

const { links } = JSON.parse(readFileSync(new URL("../../data/links.json", import.meta.url), "utf8"));
const destaques = links.filter((l) => l.destaque);
// Com a página da semana no ar, é ela; sem ela, vale o destaque seguinte. Sempre um só.
const destaqueDe = (lista) => lista.find((l) => l.destaque).url;
assert.equal(destaqueDe(escolheLinks(links, () => true)), destaques[0].url);
if (destaques[1]) assert.equal(destaqueDe(escolheLinks(links, (c) => c !== destaques[0].url)), destaques[1].url);
assert.equal(escolheLinks(links, () => true).filter((l) => l.destaque).length, 1);
// Botão fixo do checklist (dono, dezembro de 2026): sempre o primeiro, acima do destaque da semana.
const topo = escolheLinks(links, () => true)[0];
assert.equal(topo.id, "checklist-whatsapp");
assert.equal(topo.titulo, "Checklist grátis: 5 sinais no WhatsApp");
assert.equal(topo.href, `/checklist-whatsapp/?${UTM}`);
assert.equal(escolheLinks(links, () => true)[1].id, "novo");
assert.throws(() => escolheLinks(links, (c) => c !== "/checklist-whatsapp/"), /checklist-whatsapp/);
assert.throws(() => escolheLinks(links, () => false), /destaque/);
assert.throws(() => escolheLinks(links, (c) => c !== "/agendar/"), /agendar/);

const html = linksPage(links, () => true);
for (const item of destaques.slice(1).filter((l) => l.manterNaLista)) {
  assert.equal(escolheLinks(links, () => true).find((l) => l.url === item.url)?.destaque, false);
}
assert.ok(!/feed hub, da feed/i.test(html), "o nome é só Feed Hub (dono, 30/11/2026)");
assert.equal(html.match(/<h1/g).length, 1);
assert.match(html, /content="noindex, follow"/);
for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) assert.ok(href.includes(UTM.replaceAll("&", "&amp;")), href);
for (const arquivo of ["sitemap.xml", "llms.txt"])
  assert.ok(!readFileSync(new URL(`../../public/${arquivo}`, import.meta.url), "utf8").includes("agenciafeed.com/links"), arquivo);
console.log("links: ok");
