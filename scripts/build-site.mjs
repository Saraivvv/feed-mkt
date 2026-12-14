import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { linksPage } from './seo/links-page.mjs';
import { clientesPage } from './seo/clientes-page.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
// O único diretório removido é o build deste checkout.
if (dirname(out) !== root || basename(out) !== 'dist') throw new Error('Destino de build inválido');
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out);
cpSync(join(root, 'public'), out, { recursive: true });

const site = join(root, 'conceitos/d-site-feed');
const chat = join(root, 'conceitos/f-diagnostico-chat');
cpSync(join(site, 'assets'), join(out, 'assets'), { recursive: true });
let html = readFileSync(join(site, 'index.html'), 'utf8');
// As maquetes abriam do disco. Em produção, links internos ficam no mesmo domínio.
html = html.replace(/(<a\b[^>]*\bhref=")https:\/\/agenciafeed\.com(\/[^\"]*)"/g, '$1$2"')
  .replace('href="../f-diagnostico-chat/index.html"', 'href="/diagnostico/"')
  .replaceAll('href="https://agenciafeed.com/favicon.svg"', 'href="/favicon.svg"');
writeFileSync(join(out, 'index.html'), html);
mkdirSync(join(out, 'diagnostico'), { recursive: true });
cpSync(join(chat, 'assets'), join(out, 'diagnostico/assets'), { recursive: true });
cpSync(join(chat, 'index.html'), join(out, 'diagnostico/index.html'));
mkdirSync(join(out, 'clientes'));
writeFileSync(join(out, 'clientes/index.html'), clientesPage(html));
// Links da bio do Instagram: só entra o destaque cuja página já existe neste build.
const noAr = (caminho) => existsSync(join(out, caminho, 'index.html'));
const { links } = JSON.parse(readFileSync(join(root, 'data/links.json'), 'utf8'));
mkdirSync(join(out, 'links'));
writeFileSync(join(out, 'links/index.html'), linksPage(links, noAr));
// C-370: a tag de métricas do Hub + PostHog entram em toda página publicada, inclusive nos posts novos do blog.
const TAG = '<script defer src="https://hub.agenciafeed.com/t.js" data-hub="fh_e71ab0bbbca4d238e9901887"></script>';
const PH_KEY = (process.env.VITE_POSTHOG_KEY ?? 'phc_wGYqWNyTTKJhq3q6fMbyXjdJJvbcMUPAq7zAGL7otix6').trim();
const PH_HOST_BRUTO = (process.env.VITE_POSTHOG_HOST ?? 'https://us.i.posthog.com').trim().replace(/\/+$/, '');
const PH_HOST = /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/[^\s"'<>]*)?$/i.test(PH_HOST_BRUTO)
  ? PH_HOST_BRUTO
  : 'https://us.i.posthog.com';
const PH_ATIVO = Boolean(PH_KEY && PH_KEY.toLowerCase() !== 'off');
const TAG_PH = '<script defer src="/ph.js"></script>';

writeFileSync(
  join(out, 'ph.js'),
  PH_ATIVO
    ? `(function (d, w) {
  w.feedTrack = function (evento, props) {
    if (w.posthog && typeof w.posthog.capture === "function") {
      w.posthog.capture(evento, props || {});
    }
  };
  if (/^(localhost|127\\.0\\.0\\.1)$/i.test(w.location.hostname)) return;
  if (w.posthog && (w.posthog.__loaded || (w.posthog._i && w.posthog._i.length))) return;
  var key = ${JSON.stringify(PH_KEY)};
  var host = ${JSON.stringify(PH_HOST)};
  (function (t, e) {
    var o, n, p, r;
    if (e.__SV) return;
    w.posthog = e;
    e._i = [];
    e.init = function (i, s, a) {
      function g(target, method) {
        var parts = method.split(".");
        if (parts.length === 2) { target = target[parts[0]]; method = parts[1]; }
        target[method] = function () { target.push([method].concat(Array.prototype.slice.call(arguments, 0))); };
      }
      p = t.createElement("script");
      p.type = "text/javascript";
      p.crossOrigin = "anonymous";
      p.async = true;
      p.src = s.api_host.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js";
      r = t.getElementsByTagName("script")[0];
      if (r && r.parentNode) r.parentNode.insertBefore(p, r);
      else t.head.appendChild(p);
      var u = e;
      if (a !== undefined) u = e[a] = [];
      else a = "posthog";
      u.people = u.people || [];
      o = "init capture identify alias register register_once register_for_session unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group setPersonProperties".split(" ");
      for (n = 0; n < o.length; n++) g(u, o[n]);
      e._i.push([i, s, a]);
    };
    e.__SV = 1;
  })(d, w.posthog || []);
  w.posthog.init(key, {
    api_host: host,
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: true,
    capture_exceptions: true,
    session_recording: { maskAllInputs: true }
  });
  w.posthog.register({ app: "site" });
  d.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/^(https?:\\/\\/)?(wa\\.me|api\\.whatsapp\\.com)\\b/i.test(href)) {
      w.feedTrack("whatsapp_clicado", {
        pagina: w.location.pathname,
        texto: (a.textContent || "").trim().slice(0, 60)
      });
    }
  });
})(document, window);
`
    : '/* PostHog desativado */\nwindow.feedTrack = window.feedTrack || function () {};\n',
);

let marcadas = 0;
let marcadasPh = 0;
for (const arquivo of readdirSync(out, { recursive: true }).filter((a) => a.endsWith('.html'))) {
  let pagina = readFileSync(join(out, arquivo), 'utf8');
  const faltaHub = !pagina.includes('data-hub=');
  const faltaPh = PH_ATIVO && !pagina.includes('src="/ph.js"');
  if (!faltaHub && !faltaPh) continue;
  if (!/<\/head>/i.test(pagina)) throw new Error(`Página sem </head>, ficaria sem métrica: ${arquivo}`);
  const tags = [faltaHub ? TAG : null, faltaPh ? TAG_PH : null].filter(Boolean).join('\n  ');
  pagina = pagina.replace(/<\/head>/i, (fecha) => `  ${tags}\n${fecha}`);
  writeFileSync(join(out, arquivo), pagina);
  if (faltaHub) marcadas++;
  if (faltaPh) marcadasPh++;
}
console.log(`Tag do Hub em ${marcadas} páginas; PostHog em ${marcadasPh} páginas.`);
console.log('Site aprovado e diagnóstico Tuiê preparados em dist/; páginas e blog preservados.');
if (process.env.VERCEL_ENV === 'preview') {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [join(root, 'scripts/blog/build-blog.mjs'), '--preview-scheduled'], { stdio: 'inherit' });
}
