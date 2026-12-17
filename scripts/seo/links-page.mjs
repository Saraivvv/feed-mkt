// Página /links/ (bio do Instagram). Os links moram em data/links.json, com o passo a passo da troca semanal.
// Sai direto em dist/: fica fora do sitemap e do llms.txt porque é só navegação.
const SITE = "https://agenciafeed.com";
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Aceita /caminho/ ou a URL inteira do site. Link de fora volta como veio, sem UTM.
export function comUtm(url) {
  const u = new URL(url, SITE);
  if (u.origin !== SITE) return { href: u.href };
  u.searchParams.set("utm_source", "instagram");
  u.searchParams.set("utm_medium", "bio");
  u.searchParams.set("utm_campaign", "links");
  return { href: u.pathname + u.search + u.hash, caminho: u.pathname };
}

// Um destaque só: o primeiro da lista que já está publicado. Link interno quebrado derruba o build.
// Item com fixoNoTopo fica acima do destaque e não entra na troca semanal.
export function escolheLinks(links, noAr) {
  const prontos = links.map((l) => ({ ...l, ...comUtm(l.url) }));
  const publicado = (l) => !l.caminho || noAr(l.caminho);
  const fixos = prontos.filter((l) => l.fixoNoTopo).map((l) => ({ ...l, destaque: false }));
  const semana = prontos.filter((l) => !l.fixoNoTopo);
  const novo = semana.find((l) => l.destaque && publicado(l));
  if (!novo) throw new Error("data/links.json: nenhum item com destaque está no ar.");
  const resto = semana.filter((l) => !l.destaque || (l !== novo && l.manterNaLista && publicado(l)))
    .map((l) => l.destaque ? { ...l, destaque: false } : l);
  const quebrado = [...fixos, ...resto].find((l) => !publicado(l));
  if (quebrado) throw new Error(`data/links.json: ${quebrado.url} não existe no site.`);
  return [...fixos, { ...novo, id: "novo" }, ...resto];
}

const SETA = '<svg class="seta" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const WHATSAPP = '<svg class="zap" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

// O botão de clientes usa as cores da marca da Foajupe (carbono, dourado e marfim), como o card dela na home.
const FOAJUPE = '<img class="cliente" src="/assets/foajupe-logo.webp" width="680" height="173" alt="Foajupe" />';

function botao(l) {
  const [, mes, dia] = (l.data || "").split("-");
  const selo = l.destaque ? `<span class="selo">Novo no site${dia ? ` <time datetime="${esc(l.data)}">${dia}/${mes}</time>` : ""}</span>` : "";
  const detalhe = l.detalhe ? `<small>${esc(l.detalhe)}</small>` : "";
  return `<li class="${esc(l.id.split("-")[0])}"><a id="${esc(l.id)}" href="${esc(l.href)}">${l.id === "whatsapp" ? WHATSAPP : ""}<span class="txt">${selo}<b>${esc(l.titulo)}</b>${detalhe}</span>${l.id === "clientes" ? FOAJUPE : ""}${SETA}</a></li>`;
}

export function linksPage(links, noAr) {
  const titulo = "Links da Feed";
  const descricao = "A página da semana, agenda, WhatsApp, Feed Hub e blog da Feed.";
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${titulo}</title>
    <meta name="description" content="${descricao}" />
    <link rel="canonical" href="${SITE}/links/" />
    <meta name="robots" content="noindex, follow" />
    <meta name="theme-color" content="#ffc24f" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Feed" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:url" content="${SITE}/links/" />
    <meta property="og:title" content="${titulo}" />
    <meta property="og:description" content="${descricao}" />
    <meta property="og:image" content="${SITE}/og-image.png" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preload" href="/diagnostico/assets/barlow-800.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/diagnostico/assets/barlow-700.woff2" as="font" type="font/woff2" crossorigin />
    <style>
@font-face{font-family:Barlow;src:url(/diagnostico/assets/barlow-700.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:Barlow;src:url(/diagnostico/assets/barlow-800.woff2) format("woff2");font-weight:800;font-display:swap}
@font-face{font-family:Reserva;src:local("Arial Bold"),local("Roboto Bold"),local("Arial-BoldMT");font-weight:700 800;size-adjust:93%;ascent-override:107%;descent-override:21%;line-gap-override:0%}
:root{--ink:#0a0a09;--paper:#f4f5f0;--orange:#ffa300;font:700 17px/1.3 Barlow,Reserva,Arial,sans-serif;color:var(--ink)}
*,*::before,*::after{box-sizing:border-box}
html{background:#ef7200}
body,h1,p,ul{margin:0}
body{position:relative;isolation:isolate;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;background:radial-gradient(130% 80% at 50% 0%,#ffc24f 0%,#ffa300 36%,#ff8d00 70%,#ef7200 100%);-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
body::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#ffffff29 1px,transparent 1px),linear-gradient(90deg,#ffffff29 1px,transparent 1px);background-size:56px 56px;background-position:center -1px;opacity:.6;-webkit-mask-image:radial-gradient(120% 85% at 50% 30%,#000 30%,transparent 85%);mask-image:radial-gradient(120% 85% at 50% 30%,#000 30%,transparent 85%)}
a{color:inherit;text-decoration:none}
:focus-visible{outline:3px solid #0b3f8f;outline-offset:3px}
main{flex:1;width:min(1130px,100% - 36px);margin:0 auto;padding:14px 0 20px}
.logo{display:flex;width:max-content;min-height:48px;align-items:center;margin:0 auto}
.logo img{display:block;width:104px;height:auto}
.frase{text-align:center;margin:12px 0 20px}
.kicker{font-size:11.5px;letter-spacing:.11em;line-height:1.25;text-transform:uppercase}
h1{font-size:clamp(27px,8.8vw,40px);font-weight:800;line-height:1.06;letter-spacing:-.04em;text-wrap:balance;margin-top:10px}
mark{display:inline-block;white-space:nowrap;border-radius:.14em;line-height:.85;padding:.025em .12em .2em;background:var(--ink);color:var(--paper)}
ul{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:9px}
li{grid-column:span 2;min-width:0}
li.app{grid-column:span 1}
li a{display:flex;align-items:center;gap:13px;height:100%;min-height:62px;padding:11px 18px;border-radius:18px;background:var(--paper);box-shadow:0 12px 22px -18px #3c1400cc}
.txt{flex:1;min-width:0;display:block}
li b{display:block;font-size:18px;line-height:1.18;letter-spacing:-.015em;text-wrap:balance}
small{display:block;font-size:14px;line-height:1.3;color:#4c4e45;margin-top:2px;text-wrap:balance}
.seta{flex:none;width:22px;height:22px}
.zap{flex:none;width:26px;height:26px;color:#128c4b}
li.novo a{min-height:128px;padding:18px;border-radius:22px;background:radial-gradient(90% 90% at 100% 0%,#ff8c0052,transparent 70%),var(--ink);color:var(--paper);align-items:flex-end;box-shadow:0 20px 34px -20px #3c1400}
li.novo b{font-size:clamp(22px,6.1vw,26px);font-weight:800;line-height:1.1;letter-spacing:-.03em;margin-top:12px}
li.novo .seta{box-sizing:content-box;padding:11px;border-radius:50%;background:var(--orange);color:var(--ink)}
.selo{display:inline-flex;gap:8px;padding:5px 11px;border-radius:99px;background:var(--orange);color:var(--ink);font-size:13px;line-height:1.2}
li.clientes a{--fo:#C5A052;--l:linear-gradient(var(--fo),var(--fo));position:relative;min-height:88px;padding:18px 20px;background:radial-gradient(80% 120% at 100% 0%,#c5a05238,transparent 70%),#0C0E10;color:#F3EFE7}
li.clientes a::before{content:"";position:absolute;inset:8px;pointer-events:none;opacity:.75;background:var(--l) 0 0/14px 1px,var(--l) 0 0/1px 14px,var(--l) 100% 0/14px 1px,var(--l) 100% 0/1px 14px,var(--l) 0 100%/14px 1px,var(--l) 0 100%/1px 14px,var(--l) 100% 100%/14px 1px,var(--l) 100% 100%/1px 14px;background-repeat:no-repeat}
li.clientes small{color:#f3efe7b8}
li.clientes .seta{color:var(--fo)}
.cliente{flex:none;width:clamp(96px,30vw,132px);height:auto}
li.app a{padding:11px 14px;gap:6px;background:transparent;box-shadow:inset 0 0 0 1.5px var(--ink)}
li.app small{color:inherit}
@media(max-width:619px){li.app .seta{display:none}li.app a{text-align:center}}
footer{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;column-gap:18px;padding:0 18px 12px;font-size:14px;text-align:center}
footer a{display:inline-flex;align-items:center;min-height:44px;min-width:44px;text-decoration:underline;text-underline-offset:3px}
@media(hover:hover){li a:hover{background-color:#fff}li.novo a:hover{background-color:#22231f}li.clientes a:hover{background-color:#1a1c1e}li.app a:hover{background-color:#ffffff40}li a:hover .seta{transform:translateX(3px)}}
li a:active{transform:scale(.985)}
@media(prefers-reduced-motion:no-preference){li a,.seta{transition:background-color .15s,transform .15s}}
@media(min-width:620px) and (max-width:959px){main{max-width:560px;padding-top:34px}h1{font-size:46px}.frase{margin:18px 0 28px}}
@media(min-width:960px){
 main{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,480px);grid-template-rows:auto 1fr;column-gap:clamp(40px,6vw,90px);padding:30px 0}
 .logo{grid-column:1/-1;margin:0 0 0 -12px}.logo img{width:118px}
 .frase{align-self:center;text-align:left;margin:0}
 .kicker{font-size:13px}h1{font-size:clamp(36px,3.85vw,56px);margin-top:16px}
 nav{align-self:center}
}
    </style>
  </head>
  <body>
    <main>
      <a class="logo" id="inicio" href="${esc(comUtm("/").href)}"><img src="/assets/logo-preta.svg" width="104" height="35" alt="Feed, ir para o site" /></a>
      <div class="frase"><p class="kicker">Agência de IA para pequenas e médias empresas</p><h1>A Feed ajuda sua empresa a <mark>vender e operar melhor.</mark></h1></div>
      <nav aria-label="Links da Feed">
        <ul>
          ${escolheLinks(links, noAr).map(botao).join("\n          ")}
        </ul>
      </nav>
    </main>
    <footer><span>Ribeirão Preto (SP) e todo o Brasil, à distância</span><a href="${esc(comUtm("/privacidade.html").href)}">Privacidade</a></footer>
  </body>
</html>
`;
}
