// Página /feed-hub/: o celular 3D conta um pedido do começo ao fim. Estilo em public/feed-hub/filme.css, animação em filme.js.
// Sem 3D, sem JavaScript ou com movimento reduzido, cada cena vira uma seção comum com a tela em imagem.
// O cabeçalho (título, descrição, dados estruturados) e as perguntas vêm de build-seo-pages.mjs.
export const feedHubHead = `<link rel="preload" href="/diagnostico/assets/barlow-800.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/diagnostico/assets/barlow-500.woff2" as="font" type="font/woff2" crossorigin />
    <script>
/* O filme só liga com WebGL2, por http e sem pedido de movimento reduzido. Nos outros casos a página é a mesma, em seções comuns. */
(function(d){d.classList.add('js');if(window.WebGL2RenderingContext&&location.protocol!=='file:'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.CSS&&CSS.supports('clip-path','circle(1px at 1px 1px)'))d.classList.add('cine')})(document.documentElement)
    </script>`;

export const feedHubBody = (page, esc, inline) => `
<body>
<svg class="sprite" aria-hidden="true">
  <symbol id="i-wa" viewBox="0 0 24 24"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 26"><path fill="#2FB6FF" d="M1.2.9 13.6 13 1.2 25.1c-.5-.3-.8-.9-.8-1.6V2.5c0-.7.3-1.3.8-1.6z"/><path fill="#31D07C" d="M17.8 8.8 13.6 13 1.2.9c.4-.2.9-.2 1.3.1l15.3 7.8z"/><path fill="#FF4A4A" d="M17.8 17.2 2.5 25c-.4.3-.9.3-1.3.1L13.6 13l4.2 4.2z"/><path fill="#FFC928" d="m22.6 14.3-4.8 2.9-4.2-4.2 4.2-4.2 4.8 2.7c1 .6 1 2.2 0 2.8z"/></symbol>
  <symbol id="i-maca" viewBox="0 0 24 24"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></symbol>
  <symbol id="i-seta" viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="2" d="M2 8h11M9 4l4 4-4 4"/></symbol>
</svg>

<main>
<!-- O FILME: um aparelho só, sete cenas, um pedido só (Lia Ventora, dados de demonstração) -->
<div class="filme" id="filme">
<div class="palco">

  <section class="cap c0 laranja" id="topo" aria-label="Abertura">
    <div class="fundo"><span class="grade"></span><span class="vinheta"></span></div>
    <header class="topo">
      <a class="marca" href="/" aria-label="Feed, ir para o site"><img src="/assets/logo-preta.svg" alt="Feed" width="98" height="33"></a>
      <a class="pilula" href="https://wa.me/5516992948473" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Falar no WhatsApp</a>
    </header>
    <div class="cap-in">
      <div class="cap-txt">
        <h1 data-in style="--d:.05s"><img class="assinatura" src="/assets/feed-hub.svg" alt="Feed Hub:" width="500" height="91"><span class="frase">Sua equipe atende, vende e aprova <mark>pelo celular.</mark></span></h1>
        <p class="sub" data-in style="--d:.16s">O app onde a equipe atende o WhatsApp, acompanha o funil, aprova posts e orçamentos e recebe aviso. Para Android e iPhone.</p>
        <div class="acoes" data-in style="--d:.26s">
          <a class="btn btn-preto" href="/diagnostico/">Quero o diagnóstico</a>
          <a class="btn btn-linha" href="/agendar/">Agendar uma conversa</a>
        </div>
      </div>
      <div class="vaga" data-nosnippet><div class="fone"><div class="tela"><noscript><img src="/assets/tela-atendimento.webp" width="1080" height="2430" alt="Feed Hub no celular, com dados de demonstração: a cliente pergunta no WhatsApp e o Agente responde"></noscript></div><noscript><img class="moldura" src="/assets/fone.webp" width="760" height="1638" alt=""></noscript></div></div>
    </div>
  </section>

  <section class="cap c1 preto e" aria-labelledby="c1-t">
    <div class="fundo"><span class="grade"></span></div>
    <div class="cap-in">
      <div class="cap-txt">
        <p class="trecho"><b>01</b><span>Atende o WhatsApp</span></p>
        <h2 id="c1-t">A cliente chama. O Agente responde <mark>na hora.</mark></h2>
        <p class="sub">Sábado, 22:47. O Agente de IA tira a dúvida e pergunta o que falta, sem fila. Veja o <a href="/automacao-whatsapp/">atendimento no WhatsApp</a>.</p>
        <small class="demo">Dados de demonstração</small>
      </div>
      <div class="vaga" data-nosnippet><div class="fone"><div class="tela"><noscript><img src="/assets/tela-atendimento.webp" width="1080" height="2430" loading="lazy" alt="Conversa de demonstração: a cliente Lia pergunta por cadernos e o Agente responde"></noscript></div><noscript><img class="moldura" src="/assets/fone.webp" width="760" height="1638" alt="" loading="lazy"></noscript></div></div>
    </div>
  </section>

  <section class="cap c2 papel" aria-labelledby="c2-t">
    <div class="fundo"><span class="grade"></span></div>
    <div class="cap-in">
      <div class="cap-txt">
        <p class="trecho"><b>02</b><span>Passa para a equipe</span></p>
        <h2 id="c2-t">Pediu gente? O resumo <mark>já está pronto.</mark></h2>
        <p class="sub">Quando a conversa pede gente, o Agente passa para a sua equipe com tudo anotado. Ninguém pergunta de novo.</p>
        <small class="demo">Dados de demonstração</small>
      </div>
      <div class="vaga" data-nosnippet><div class="fone"></div></div>
    </div>
  </section>

  <section class="cap c3 laranja e" aria-labelledby="c3-t">
    <div class="fundo"><span class="grade"></span><span class="vinheta"></span></div>
    <div class="cap-in">
      <div class="cap-txt">
        <p class="trecho"><b>03</b><span>Acompanha o funil</span></p>
        <h2 id="c3-t">A conversa vira <mark>oportunidade.</mark></h2>
        <p class="sub">Cada uma numa etapa do funil. Quem sumiu ganha acompanhamento automático, e a proposta sai em PDF, pelo celular. Veja o <a href="/crm-para-whatsapp/">CRM para WhatsApp</a>.</p>
        <small class="demo">Dados de demonstração</small>
      </div>
      <div class="vaga" data-nosnippet><div class="fone"><div class="tela"><noscript><img src="/assets/tela-funil.webp" width="1080" height="2430" loading="lazy" alt="Tela Funil do Feed Hub, com dados de demonstração"></noscript></div><noscript><img class="moldura" src="/assets/fone.webp" width="760" height="1638" alt="" loading="lazy"></noscript></div></div>
    </div>
  </section>

  <section class="cap c4 preto" aria-labelledby="c4-t">
    <div class="fundo"><span class="grade"></span></div>
    <div class="cap-in">
      <div class="cap-txt">
        <p class="trecho"><b>04</b><span>Aprova posts e orçamentos</span></p>
        <h2 id="c4-t">A peça chega. <mark>Você aprova.</mark></h2>
        <p class="sub">Posts e orçamentos chegam para aprovação, no celular. Aprovou, a Feed publica.</p>
        <small class="demo">Dados de demonstração</small>
      </div>
      <div class="vaga" data-nosnippet><div class="fone"><div class="tela"><noscript><img src="/assets/tela-aprovar.webp" width="1080" height="2430" loading="lazy" alt="Tela Aprovar do Feed Hub, com dados de demonstração"></noscript></div><noscript><img class="moldura" src="/assets/fone.webp" width="760" height="1638" alt="" loading="lazy"></noscript></div></div>
    </div>
  </section>

  <section class="cap c5 papel e" aria-labelledby="c5-t">
    <div class="fundo"><span class="grade"></span></div>
    <div class="cap-in">
      <div class="cap-txt">
        <p class="trecho"><b>05</b><span>Recebe aviso no celular</span></p>
        <h2 id="c5-t">Não precisa ficar olhando. <mark>O Hub avisa.</mark></h2>
        <p class="sub">Chegou cliente, tem post para aprovar ou um contato esfriou: o aviso chega na hora.</p>
        <small class="demo">Dados de demonstração</small>
      </div>
      <div class="vaga" data-nosnippet><div class="fone"><div class="tela"><noscript><img src="/assets/tela-bloqueio.webp" width="1080" height="2430" loading="lazy" alt="Tela de bloqueio do celular, onde chegam os avisos do Feed Hub"></noscript></div><noscript><img class="moldura" src="/assets/fone.webp" width="760" height="1638" alt="" loading="lazy"></noscript></div></div>
    </div>
  </section>

  <section class="cap c6 laranja" aria-labelledby="c6-t">
    <div class="fundo"><span class="grade"></span><span class="vinheta"></span></div>
    <div class="cap-in">
      <div class="cap-txt">
        <p class="trecho"><b>06</b><span>No navegador e no app</span></p>
        <h2 id="c6-t">E chega com <mark>a sua marca.</mark></h2>
        <p class="sub">Cada cliente recebe a plataforma com a própria marca, no navegador e no app.</p>
        <div class="acoes lojas">
          <a class="play" href="https://play.google.com/store/apps/details?id=com.agenciafeed.hub" target="_blank" rel="noopener" aria-label="Feed Hub no Google Play"><svg aria-hidden="true"><use href="#i-play"/></svg><span><small>Disponível no</small><b>Google Play</b></span></a>
          <a class="play" href="https://apps.apple.com/br/app/feed-hub/id6836615831" target="_blank" rel="noopener" aria-label="Feed Hub na App Store"><svg aria-hidden="true"><use href="#i-maca"/></svg><span><small>Baixar na</small><b>App Store</b></span></a>
        </div>
      </div>
      <div class="vaga" data-nosnippet><div class="fone"><div class="tela"><noscript><img src="/assets/tela-inicio.webp" width="1080" height="2430" loading="lazy" alt="Tela de Início do Feed Hub com a marca de demonstração Lume de Papel"></noscript></div><noscript><img class="moldura" src="/assets/fone.webp" width="760" height="1638" alt="" loading="lazy"></noscript></div></div>
    </div>
  </section>

  <div class="ator" aria-hidden="true"></div>
</div>
</div>

<!-- O QUE MAIS REÚNE, E PARA QUEM É -->
<section class="reune preto" id="plataforma" aria-labelledby="reune-t">
  <div class="fundo"><span class="grade"></span></div>
  <div class="wrap">
    <div class="reune-cab">
      <p class="kicker">A plataforma inteira</p>
      <h2 id="reune-t">Tem mais <mark>na plataforma.</mark></h2>
    </div>
    <ol class="rol">
      <li><b>CRM</b><span>Com funil de vendas.</span></li>
      <li><b>Instagram</b><span>Aprovação de posts e agendamento.</span></li>
      <li><b>Métricas do site</b><span>Mais as solicitações e o financeiro.</span></li>
      <li><b>Área de IA</b><span>Com Agentes que ajudam a equipe em tarefas do dia a dia. Veja <a href="/agentes-de-ia/">agentes de IA</a>.</span></li>
    </ol>
    <div class="quem">
      <h3>Para quem é</h3>
      <p>Para a equipe das empresas atendidas pela Feed. O Feed Hub acompanha o que a Feed instala: atendimento, funil de vendas e redes sociais.</p>
      <p>O acesso é para empresas clientes, com conta criada pela Feed.</p>
      <div class="acoes">
        <a class="link-seta" href="/clientes/">Quem já roda com a Feed<svg aria-hidden="true"><use href="#i-seta"/></svg></a>
        <a class="link-seta" href="/quanto-custa/">Quanto custa<svg aria-hidden="true"><use href="#i-seta"/></svg></a>
      </div>
    </div>
  </div>
</section>

<!-- PERGUNTAS -->
<section class="perguntas papel" id="perguntas" aria-labelledby="faq-t">
  <div class="wrap">
    <p class="kicker">Perguntas frequentes</p>
    <h2 id="faq-t">Antes de <mark>perguntar.</mark></h2>
    <div class="faq">
      ${page.faqs.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3><i></i></summary><p>${inline(a)}</p></details>`).join("")}
    </div>
  </div>
</section>

<!-- FECHO -->
<section class="final laranja" id="comecar" aria-labelledby="final-t">
  <div class="fundo"><span class="grade"></span><span class="vinheta"></span></div>
  <div class="wrap">
    <p class="kicker centro">Como começar</p>
    <h2 id="final-t">Quer saber onde a sua <mark>empresa trava?</mark></h2>
    <p class="sub">Comece pelo Diagnóstico do Gargalo. Você conversa com o Tuiê, vê o resultado antes de deixar contato e depois conversa com o Guilherme sobre o seu caso.</p>
    <div class="acoes">
      <a class="btn btn-preto" href="/diagnostico/">Quero o diagnóstico</a>
      <a class="btn btn-linha" href="/agendar/">Agendar uma conversa</a>
    </div>
    <div class="acoes lojas">
      <a class="play" href="https://play.google.com/store/apps/details?id=com.agenciafeed.hub" target="_blank" rel="noopener" aria-label="Feed Hub no Google Play"><svg aria-hidden="true"><use href="#i-play"/></svg><span><small>Disponível no</small><b>Google Play</b></span></a>
      <a class="play" href="https://apps.apple.com/br/app/feed-hub/id6836615831" target="_blank" rel="noopener" aria-label="Feed Hub na App Store"><svg aria-hidden="true"><use href="#i-maca"/></svg><span><small>Baixar na</small><b>App Store</b></span></a>
    </div>
    <p class="mini">O Feed Hub acompanha o que a Feed instala na sua empresa. Preço e escopo saem numa proposta.</p>
  </div>
</section>
</main>

<footer class="rodape" aria-label="Rodapé Feed">
  <div class="wrap">
    <div>
      <img class="logo" src="/assets/logo-branca.png" alt="Feed" width="112" height="37" loading="lazy">
      <p style="margin-top:18px">Feed Marketing e Comunicação • CNPJ 53.877.987/0001-93</p>
      <address>Ribeirão Preto e região, interior de São Paulo. Atendimento remoto em todo o Brasil.</address>
      <nav class="rodape-links" aria-label="Contato"><a href="tel:+5516992948473">(16) 99294-8473</a><a href="https://wa.me/5516992948473" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:emailmkt@agenciafeed.com">emailmkt@agenciafeed.com</a><a href="/a-feed/">A Feed em fatos</a></nav>
      <small>© 2026 FEED MKT. Todos os direitos reservados.</small>
    </div>
    <nav class="rodape-seo" aria-label="Continue por aqui">
      <a href="/automacao-whatsapp/">Automação de WhatsApp</a>
      <a href="/crm-para-whatsapp/">CRM para WhatsApp</a>
      <a href="/agentes-de-ia/">Agentes de IA</a>
      <a href="/clientes/">Clientes</a>
      <a href="/quanto-custa/">Quanto custa</a>
      <a href="/agendar/">Agendar</a>
      <a href="/ia-para-pequenas-empresas/">IA para PMEs</a>
      <a href="/blog/">Blog</a>
      <a href="/blog/crm-ia-pequena-empresa/">CRM com IA na pequena empresa</a>
      <a href="/blog/follow-up-automatico-sem-parecer-robo/">Follow-up sem parecer robô</a>
    </nav>
  </div>
</footer>

<script>
/* sem o filme (movimento reduzido, sem WebGL ou o 3D falhou): as telas voltam como imagem dentro da moldura */
window.semFilme=function(){var d=document.documentElement;d.classList.remove('cine');document.querySelectorAll('.fone noscript').forEach(function(n){n.outerHTML=n.textContent});document.querySelectorAll('.cap').forEach(function(c){c.style.cssText=''})};
if(!document.documentElement.classList.contains('cine'))semFilme();
</script>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
<script src="/feed-hub/filme.js" defer onerror="semFilme()"></script>
</body>
</html>
`;
