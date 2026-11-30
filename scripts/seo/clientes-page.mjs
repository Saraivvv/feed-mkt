// Página /clientes/: o card da Foajupe é o mesmo da home (texto, estilo e player saem de lá no build),
// para a fala, a lista e as cores nunca divergirem. Se a home mudar o card de forma, o build avisa aqui.
const SITE = "https://agenciafeed.com";

function pega(texto, regex, nome) {
  const achado = texto.match(regex);
  if (!achado) throw new Error(`Página /clientes/: não achei ${nome} na home.`);
  return achado[0];
}

// As regras do card ficam uma por linha na home. Mantém cada uma dentro do @media em que estava.
export function cssDoCartao(home) {
  const saida = [];
  let media = "";
  for (const linha of home.split(/\r?\n/)) {
    if (/^\s*@media[^{]*\{\s*$/.test(linha)) media = linha.trim();
    else if (/^\}\s*$/.test(linha)) media = "";
    else if (/^\s*[.#:a-z][^{]*\.pv-[^{]*\{.*\}/.test(linha) || /^\s*\.pv-[^{]*\{.*\}/.test(linha)) saida.push(media ? `${media}${linha.trim()}}` : linha.trim());
  }
  if (saida.length < 60) throw new Error(`Página /clientes/: só ${saida.length} regras do card na home.`);
  return saida.join("\n");
}

export function clientesPage(home) {
  const cartao = pega(home, /<article class="pv-caso"[\s\S]*?<\/article>/, "o card da Foajupe")
    .replace(/<!--[\s\S]*?-->\s*/g, "").replace(" data-rv", "")
    .replace(/(src|href)="assets\//g, '$1="/assets/').replace(/<a href="#/g, '<a href="/#');
  const tocador = pega(home, /const ONDA = [\s\S]*?som\.addEventListener\('ended'[^\n]*/, "o player do depoimento");
  const seta = pega(home, /<symbol id="i-seta"[\s\S]*?<\/symbol>/, "a seta");
  const titulo = "Clientes da Feed";
  const descricao = "Conheça quem já roda com a Feed e ouça o depoimento do dono da Foajupe.";
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${titulo}</title>
    <meta name="description" content="${descricao}" />
    <link rel="canonical" href="${SITE}/clientes/" />
    <meta name="robots" content="noindex, follow" />
    <meta name="theme-color" content="#ffc24f" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Feed" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:url" content="${SITE}/clientes/" />
    <meta property="og:title" content="${titulo}" />
    <meta property="og:description" content="${descricao}" />
    <meta property="og:image" content="${SITE}/og-image.png" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preload" href="/diagnostico/assets/barlow-800.woff2" as="font" type="font/woff2" crossorigin />
    <script>document.documentElement.className='js'</script>
    <style>
${[500, 600, 700, 800].map((p) => `@font-face{font-family:Barlow;src:url(/diagnostico/assets/barlow-${p}.woff2) format("woff2");font-weight:${p};font-display:swap}`).join("\n")}
@font-face{font-family:Reserva;src:local("Arial Bold"),local("Roboto Bold"),local("Arial-BoldMT");font-weight:700 800;size-adjust:93%;ascent-override:107%;descent-override:21%;line-gap-override:0%}
:root{--tinta:#0A0A09;--branco:#F4F5F0;--papel:#ECE9E2;--laranja:#FFA300;--g:18px;--ease:cubic-bezier(.16,.84,.24,1);interpolate-size:allow-keywords}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--papel);color:var(--tinta);font:500 17px/1.5 Barlow,Reserva,Arial,sans-serif;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
img,svg{display:block;max-width:100%}
a{color:inherit}button{font:inherit;color:inherit}
h1,h2,h3,p,dl,dd{margin:0}
:focus-visible{outline:3px solid #0b3f8f;outline-offset:3px}
.sprite{position:absolute;width:0;height:0;overflow:hidden}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.wrap{max-width:1240px;margin:0 auto;padding:0 var(--g)}
.laranja{position:relative;isolation:isolate;background:radial-gradient(130% 80% at 50% 0%,#FFC24F 0%,#FFA300 36%,#FF8D00 70%,#EF7200 100%)}
.laranja::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#ffffff2b 1px,transparent 1px),linear-gradient(90deg,#ffffff2b 1px,transparent 1px);background-size:56px 56px;background-position:center -1px;opacity:.55;-webkit-mask-image:radial-gradient(120% 85% at 50% 30%,#000 30%,transparent 85%);mask-image:radial-gradient(120% 85% at 50% 30%,#000 30%,transparent 85%)}
.topo{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:14px}
.topo .marca{display:flex;align-items:center;min-height:48px;margin-left:-9px}
.topo img{width:98px;height:auto}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 24px;border-radius:99px;font:700 16px/1.1 Barlow,Reserva,Arial;text-decoration:none;text-align:center;transition:background-color .2s,translate .2s}
.btn:active{translate:0 1px}
.escuro{background:var(--tinta);color:var(--branco)}.escuro:hover{background:#2a2b26}
.linha{box-shadow:inset 0 0 0 1.5px currentColor}.linha:hover{background:#ffffff38}
.topo .btn{min-height:46px;padding:0 18px;font-size:15px}
.abre{padding:34px 0 150px}
.kicker{display:flex;align-items:center;gap:10px;font:700 12.5px/1.25 Barlow,Reserva,Arial;letter-spacing:.14em;text-transform:uppercase}
.kicker::before{content:"";width:20px;height:2px;background:currentColor}
h1,.fecho h2{font:800 clamp(38px,11vw,88px)/1.04 Barlow,Reserva,Arial;letter-spacing:-.04em;margin-top:14px;text-wrap:balance}
mark{display:inline-block;white-space:nowrap;border-radius:.14em;line-height:.85;padding:.025em .12em .2em;background:var(--tinta);color:var(--branco)}
.sub{margin-top:16px;max-width:28em;font-size:17.5px;line-height:1.42;text-wrap:pretty}
.caso{position:relative;margin-top:-110px;padding-bottom:56px}
.caso .pv-caso{margin-top:0}
.fecho{padding:52px 0 60px;text-align:center}
.fecho h2{font-size:clamp(34px,8.6vw,66px);margin:0}
.acoes{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:24px}
footer{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:0 22px;padding:10px 18px 14px;background:var(--papel);font-size:15px}
footer a{display:inline-flex;align-items:center;min-height:44px;min-width:44px;text-underline-offset:3px}
${cssDoCartao(home)}
@media(max-width:389px){.pv-frase{font-size:7vw}}
@media(min-width:1024px){:root{--g:48px}.abre{padding:56px 0 190px}.caso{margin-top:-130px;padding-bottom:100px}.fecho{padding:90px 0 100px}.sub{font-size:20px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important}}
    </style>
  </head>
  <body>
    <svg class="sprite" aria-hidden="true">${seta}</svg>
    <header class="laranja">
      <div class="wrap">
        <div class="topo"><a class="marca" href="/"><img src="/assets/logo-preta.svg" width="98" height="33" alt="Feed, ir para o site" /></a><a class="btn escuro" href="/agendar/">Agendar conversa</a></div>
        <div class="abre"><p class="kicker">Clientes</p><h1>Quem já <mark>roda com a Feed.</mark></h1><p class="sub">Marca, site, atendimento, vendas e redes sociais. Tudo montado e cuidado pela Feed.</p></div>
      </div>
    </header>
    <main>
      <section class="caso" aria-labelledby="foajupe"><div class="wrap"><h2 class="sr" id="foajupe">Foajupe</h2>
${cartao}
      </div></section>
      <section class="fecho laranja"><div class="wrap"><h2>Quer a sua <mark>operação assim?</mark></h2><div class="acoes"><a class="btn escuro" href="/diagnostico/">Fazer o Diagnóstico grátis</a><a class="btn linha" href="/agendar/">Agendar uma conversa</a></div></div></section>
    </main>
    <footer><a href="/">Feed</a><a href="/feed-hub/">Feed Hub</a><a href="/privacidade.html">Privacidade</a></footer>
    <script>
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ${tocador}
})();
    </script>
  </body>
</html>
`;
}
