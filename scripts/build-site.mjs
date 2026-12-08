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
// C-370: a tag de métricas do Hub entra em toda página publicada, inclusive nos posts novos do blog.
const TAG = '<script defer src="https://hub.agenciafeed.com/t.js" data-hub="fh_e71ab0bbbca4d238e9901887"></script>';
let marcadas = 0;
for (const arquivo of readdirSync(out, { recursive: true }).filter((a) => a.endsWith('.html'))) {
  const pagina = readFileSync(join(out, arquivo), 'utf8');
  if (pagina.includes('data-hub=')) continue;
  if (!/<\/head>/i.test(pagina)) throw new Error(`Página sem </head>, ficaria sem métrica: ${arquivo}`);
  writeFileSync(join(out, arquivo), pagina.replace(/<\/head>/i, (fecha) => `  ${TAG}
${fecha}`));
  marcadas++;
}
console.log(`Tag do Hub em ${marcadas} páginas.`);
console.log('Site aprovado e diagnóstico Tuiê preparados em dist/; páginas e blog preservados.');
if (process.env.VERCEL_ENV === 'preview') {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [join(root, 'scripts/blog/build-blog.mjs'), '--preview-scheduled'], { stdio: 'inherit' });
}
