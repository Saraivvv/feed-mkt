import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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

// Métricas do site no Feed Hub: o coletor é o t.js do próprio Hub (sem cookie, sem storage, sem id pessoal).
// Só entra quando HUB_SITE_TAG existe no ambiente do build, a mesma tag que api/_hub.js já usa para os leads.
const tag = (process.env.HUB_SITE_TAG || '').trim();
const hub = (process.env.HUB_COLETA_ORIGEM || 'https://hub.agenciafeed.com').replace(/\/$/, '');
let coletor = 0;
if (/^fh_[0-9a-f]{24}$/i.test(tag)) {
  const marca = `<script defer src="${hub}/t.js" data-hub="${tag}"></script>`;
  const percorre = (dir) => {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const alvo = join(dir, item.name);
      if (item.isDirectory()) percorre(alvo);
      else if (item.name.endsWith('.html')) {
        const pagina = readFileSync(alvo, 'utf8');
        if (pagina.includes('data-hub=') || !pagina.includes('</head>')) continue;
        writeFileSync(alvo, pagina.replace('</head>', `  ${marca}\n</head>`));
        coletor += 1;
      }
    }
  };
  percorre(out);
}
console.log(`Site aprovado e diagnóstico Tuiê preparados em dist/; páginas e blog preservados. Coletor do Hub: ${coletor ? coletor + ' página(s)' : 'não injetado (sem HUB_SITE_TAG)'}.`);
