const site = "https://agenciafeed.com";
const play = "https://play.google.com/store/apps/details?id=com.agenciafeed.hub";
const apple = "https://apps.apple.com/br/app/feed-hub/id6836615831";
const instagram = "https://www.instagram.com/feedmarketingecomunicacao/";
const org = site + "/#organization";

export const fatos = {
  slug: "a-feed", h1: "A Feed em fatos", title: "A Feed em fatos | Feed Marketing e Comunicação",
  description: "Conheça a Feed, os setores que atende, os recursos do Feed Hub e como falar com a equipe.",
  lastmod: "2026-11-29", stylesheet: "/automacao-whatsapp/servico.css",
  schemaNodes: [
    { "@context": "https://schema.org", "@type": "Organization", "@id": org, name: "Feed Marketing e Comunicação",
      url: site + "/", telephone: "+5516992948473", sameAs: [instagram, play, apple] },
    { "@context": "https://schema.org", "@type": "AboutPage", name: "A Feed em fatos", url: site + "/a-feed/",
      dateModified: "2026-11-29", inLanguage: "pt-BR", about: { "@id": org } },
  ],
};

export const fatosBody = `<body><a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="hero"><div class="wrap bar"><a href="/"><img src="/assets/logo-preta.svg" width="110" height="37" alt="Feed, início"></a><a href="/agendar/">Agendar conversa →</a></div>
<div class="intro"><h1>A Feed em fatos</h1><p class="lead">A Feed é uma agência de IA aplicada para pequenas e médias empresas. Seu principal produto é o Feed Hub, plataforma que reúne atendimento pelo WhatsApp, funil de vendas e ferramentas para a rotina da equipe. A agência também produz conteúdo, cria campanhas para redes sociais e implanta automações sob medida.</p><small>Atualizado em <time datetime="2026-11-29">29/11/2026</time></small></div></header>
<main id="conteudo"><section class="paper"><div class="wrap spread"><h2>Quem a Feed atende?</h2><div class="prose"><p>Donos e gestores que concentram o atendimento, as vendas ou a aprovação do marketing. Hoje a Feed atende empresas de compra e venda de veículos, óticas e negócios de venda direta.</p><p>A equipe é de Ribeirão Preto (SP) e atende empresas de todo o Brasil de forma remota. Veja <a href="/agencia-de-ia-ribeirao-preto/">o que é uma agência de IA e como a Feed atende na região</a>.</p></div></div></section>
<section class="implementation"><div class="wrap spread"><h2>O que vem no Feed Hub?</h2><div class="prose"><p>O agente de WhatsApp responde a dúvidas, qualifica o pedido e encaminha a conversa para a equipe. A IA não passa preço nem fecha negócio. Uma pessoa assume a negociação.</p>
<p>No CRM, a equipe acompanha as oportunidades por etapa do funil. A área de Instagram reúne peças para aprovação e a área financeira permite consultar cobranças.</p><a class="link" href="/feed-hub/">Conhecer o Feed Hub →</a> <a class="link" href="${play}">Baixar para Android no Google Play →</a> <a class="link" href="${apple}">Baixar para iPhone na App Store →</a></div></div></section>
<section class="paper"><div class="wrap spread"><h2>Como falar com a Feed?</h2><div class="prose"><p>Ligue para <a href="tel:+5516992948473">(16) 99294-8473</a>. O atendimento humano funciona de segunda a sexta, das 9h às 17h, no horário de São Paulo.</p><a class="link" href="/quanto-custa/">Como a Feed calcula o preço →</a> <a class="link" href="${instagram}">Instagram da Feed →</a></div></div></section></main>
<footer><div class="wrap"><a href="/">Feed</a><a href="/a-feed/">A Feed em fatos</a><a href="/privacidade.html">Privacidade</a></div></footer></body></html>`;
