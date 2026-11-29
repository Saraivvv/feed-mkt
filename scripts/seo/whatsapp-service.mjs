const scenarios = [
  {
    name: "Visita técnica", request: "Visita técnica na quinta",
    incoming: "Oi! Vocês conseguem fazer uma visita técnica na quinta?",
    question: "Posso encaminhar seu pedido. Qual período funciona melhor?",
    choices: [
      { label: "De manhã", message: "De manhã seria melhor.", preference: "Quinta de manhã", missing: "Disponibilidade pela manhã", next: "Consultar a agenda de quinta de manhã", human: "Vou conferir a agenda da manhã e te mandar os horários disponíveis." },
      { label: "À tarde", message: "Prefiro à tarde.", preference: "Quinta à tarde", missing: "Disponibilidade à tarde", next: "Consultar a agenda de quinta à tarde", human: "Vou verificar os horários da tarde e volto com as opções para você escolher." }
    ]
  },
  {
    name: "Orçamento", request: "Orçamento de uniformes",
    incoming: "Preciso de um orçamento de camisetas para a equipe. Podem me ajudar?",
    question: "Claro. Quantas peças você precisa e como quer a estampa?",
    choices: [
      { label: "20 sem estampa", message: "São 20 camisetas lisas.", preference: "20 peças lisas", missing: "Grade de tamanhos", next: "Pedir os tamanhos antes de cotar", human: "Vou preparar a cotação das 20 peças. Quais tamanhos entram no pedido?" },
      { label: "50 com logo", message: "Quero 50 com o nosso logo.", preference: "50 peças com logo", missing: "Arte para avaliar a aplicação", next: "Pedir a arte antes de calcular o valor", human: "Recebi o pedido de 50 peças. Pode mandar o logo para eu avaliar a aplicação?" }
    ]
  },
  {
    name: "Troca", request: "Pedido de troca",
    incoming: "Comprei um produto e queria fazer uma troca. Como funciona?",
    question: "Me conta o motivo da troca para eu chamar quem pode resolver.",
    choices: [
      { label: "Outro tamanho", message: "Quero trocar por um tamanho maior.", preference: "Troca de tamanho", missing: "Modelo e tamanho desejado", next: "Verificar o item e consultar o estoque", human: "Vou conferir o estoque. Qual é o modelo e qual tamanho você procura?" },
      { label: "Veio com defeito", message: "A peça veio com defeito.", preference: "Avaliação de defeito", missing: "Descrição do problema na peça", next: "Examinar o relato e orientar a análise", human: "Vou acompanhar seu caso. Pode descrever o defeito para eu orientar a análise?" }
    ]
  }
];

export function whatsappPage(site, areaServed) {
  const slug = "automacao-whatsapp";
  const h1 = "Atendimento no WhatsApp com IA";
  const description = "Veja como a Feed monta a triagem no WhatsApp para PMEs. Teste três pedidos, veja o resumo chegar ao Feed Hub e entenda quando vale usar regras ou IA.";
  // Páginas irmãs e llms.txt já usam este texto para apontar ao serviço.
  const existingLabel = "Atendimento no WhatsApp que responde rápido sem parecer robô";
  return {
    slug, h1, description, type: "service", lastmod: "2026-11-29",
    title: "Atendimento no WhatsApp com IA para PMEs | Feed",
    relatedLabel: existingLabel, llmsLabel: existingLabel,
    stylesheet: "/automacao-whatsapp/servico.css",
    breadcrumbName: "Automação de WhatsApp com IA", faqId: true,
    faqs: [
      ["Posso manter o número de WhatsApp da empresa?", "A Feed avalia a conta do WhatsApp Business, a configuração do número e as integrações antes de confirmar a continuidade. Se a equipe precisa continuar atendendo pelo aplicativo, esse requisito entra no diagnóstico."],
      ["A IA pode marcar horários na minha agenda?", "Ela pode recolher o serviço, o dia e o período desejados. Para confirmar um horário, é preciso ter acesso autorizado à disponibilidade e definir quem pode reservar. Sem essa integração, a equipe recebe o pedido para conferir a agenda."],
      ["Quem controla o que o agente pode responder?", "A empresa aprova as fontes de informação, as respostas de referência e os motivos para chamar uma pessoa. Preço negociado, exceção de política e reclamação delicada ficam com um responsável. Esses limites são testados antes da entrada em operação."],
      ["Preciso ter um CRM para começar?", "É possível começar com um registro em planilha e uma pessoa responsável pelas conversas. No Feed Hub, o histórico e o resumo podem acompanhar a oportunidade no funil. O destino do registro é definido no escopo."],
      ["Quanto tempo leva a implantação?", "O prazo depende do estado das informações, das integrações e das exceções que precisam de teste. A Feed define as entregas, o treinamento e o prazo na proposta, antes do início."],
      ["Quanto custa a automação e quando entra a IA?", "O valor depende do atendimento e das integrações. Um fluxo de regras pode ser suficiente. Quando o agente de IA faz sentido, entra como item da proposta. A proposta também distingue entrega pontual e manutenção. Veja [como a Feed compõe o preço](/quanto-custa/)."],
      ["Como posso conversar sobre o meu atendimento?", "Você pode [agendar uma conversa com a Feed](/agendar/) para discutir o fluxo ou começar pelo [Diagnóstico do Gargalo gratuito](/diagnostico/). A Feed é de Ribeirão Preto (SP) e atende empresas de todo o Brasil de forma remota."]
    ],
    schemaNodes: [{
      "@context": "https://schema.org", "@type": "Service", "@id": site+"/"+slug+"/#service",
      name: "Automação de atendimento no WhatsApp para pequenas e médias empresas", headline: h1,
      serviceType: "Automação de atendimento no WhatsApp, com IA opcional", description,
      url: site+"/"+slug+"/", inLanguage: "pt-BR", provider: { "@id": site+"/#organization" },
      audience: { "@type": "BusinessAudience", name: "Donos e gestores de pequenas e médias empresas" },
      areaServed
    }]
  };
}

function demo(esc) {
  const transcripts = scenarios.map(s => `<details><summary>${esc(s.name)}</summary>
    <p><b>Pessoa</b> · ${esc(s.incoming)}</p><p><b>Agente de IA</b> · ${esc(s.question)}</p>
    ${s.choices.map(c => `<p><b>${esc(c.message)}</b> A equipe recebe o resumo e assume. “${esc(c.human)}”</p>`).join("")}</details>`).join("");
  return `<section class="night" id="fluxo" aria-labelledby="flow-title" tabindex="-1"><div class="wrap">
    <div class="demo-head"><div><p class="eyebrow">Demonstração interativa</p><h2 id="flow-title">Da mensagem à <mark>sua equipe.</mark></h2></div><small>Dados de demonstração</small></div>
    <div id="simulator" hidden>
      <fieldset class="scenarios"><legend>Escolha um pedido</legend>${scenarios.map((s,i)=>`<label><input type="radio" name="scenario" value="${i}" ${i===0?"checked":""}><span>${esc(s.name)}</span></label>`).join("")}</fieldset>
      <div class="workspace">
        <div class="device-wrap"><div class="phone"><div class="screen">
          <div class="app-head"><img src="/assets/feed-hub.svg" alt="Feed Hub" width="100" height="18"><span>Conversa</span></div>
          <span class="screen-label">Entrada · WhatsApp</span><h3 id="phone-title"></h3><div id="messages"></div>
        </div><img class="frame" src="/assets/fone.webp" width="760" height="1638" alt=""></div></div>
        <div class="desk">
          <ol class="progress" aria-label="Progresso"><li>01 · Mensagem</li><li>02 · Triagem</li><li>03 · Equipe</li></ol>
          <article class="record"><div class="record-head"><img src="/assets/feed-hub.svg" alt="Feed Hub" width="98" height="18"><span id="owner"></span></div>
            <h3 tabindex="-1" id="stage-title"></h3><p id="context"></p>
            <dl>${["Pedido","Preferência","Informação que falta","Próximo passo"].map((label,i)=>`<div><dt>${label}</dt><dd id="field-${i}"></dd></div>`).join("")}</dl>
            <fieldset id="choices" hidden><legend>Responda como cliente</legend><div></div></fieldset>
            <p id="human" hidden></p>
            <div class="demo-actions"><button id="advance" class="btn dark"></button><button id="back" hidden>Voltar uma etapa</button></div>
          </article>
        </div>
      </div><p class="sr" id="announcement" role="status" aria-atomic="true"></p>
    </div>
    <div class="transcription"><h3>O fluxo por escrito</h3><p>Abra um pedido para ler a pergunta da IA e as duas formas de encaminhar a conversa.</p>${transcripts}</div>
    <script type="application/json" id="scenario-data">${JSON.stringify(scenarios).replaceAll("<","\\u003c")}</script><script defer src="/automacao-whatsapp/fluxo.js"></script>
  </div></section>`;
}

export function whatsappBody(page, esc, inline) {
  return `
  <body><a class="skip" href="#conteudo">Pular para o conteúdo</a>
  <header class="hero"><div class="wrap bar"><a href="/" aria-label="Feed, página inicial"><img src="/assets/logo-preta.svg" width="110" height="37" alt="Feed"></a>
    <nav aria-label="Nesta página"><a href="#fluxo">Demonstração</a><a href="#implantacao">Implantação</a><a href="#perguntas">Dúvidas</a></nav></div>
    <div class="intro" id="conteudo" tabindex="-1"><p class="eyebrow">Automação de atendimento para PMEs</p>
    <h1>Atendimento no WhatsApp <mark>com IA</mark></h1>
    <p>A Feed monta a primeira resposta, a triagem e a passagem para uma pessoa. Sua equipe recebe no Feed Hub o pedido, o que já foi combinado e o que falta resolver.</p>
    <div class="actions"><a class="btn dark" href="#fluxo">Testar o fluxo <span aria-hidden="true">↓</span></a><a class="btn outline" href="/agendar/">Agendar uma conversa</a></div></div></header>
  <main>${demo(esc)}
  <section class="paper"><div class="wrap spread"><div><p class="eyebrow">Onde vale usar</p><h2>Quando o WhatsApp vira a fila da empresa.</h2></div>
    <div class="prose"><p>O sinal costuma aparecer na troca de turno. A pessoa já explicou o que precisa, mas quem pega o celular precisa ler tudo de novo. Ou o pedido chega fora do horário e fica sem responsável no dia seguinte.</p>
    <p>Se perguntas repetidas ocupam o time ou orçamentos esfriam enquanto alguém procura a informação, comece por um desses pedidos. Com poucas mensagens e um time que acompanha bem cada retorno, organizar a rotina pode bastar.</p>
    <a class="link" href="/blog/automacao-whatsapp-pequena-empresa/">Quando vale automatizar o WhatsApp de uma pequena empresa →</a></div></div></section>
  <section class="paper divided"><div class="wrap spread"><div><p class="eyebrow">Escolha do fluxo</p><h2>Regra, chatbot ou agente de IA?</h2></div>
    <div class="prose"><p>Uma regra define o que deve acontecer. Um chatbot pode executar essas regras por meio de um menu. O agente de IA ajuda quando o cliente escreve o pedido com as próprias palavras.</p>
    <dl class="compare"><div><dt>Regra fixa</dt><dd>Para horário, endereço ou aviso de recebimento. A empresa aprova a resposta que será usada em cada situação.</dd></div>
    <div><dt>Chatbot com menu</dt><dd>Quando existem poucos caminhos previsíveis, como vendas e suporte. A opção escolhida define a pergunta seguinte ou a fila de destino.</dd></div>
    <div><dt>Agente de IA</dt><dd>Para reconhecer pedidos que chegam de formas diferentes, buscar uma orientação aprovada e perguntar o que falta. Se houver dúvida ou exceção, encaminha o contexto.</dd></div></dl>
    <p><strong>A decisão humana continua explícita.</strong> A equipe confirma disponibilidade, aprova descontos, negocia propostas e conduz reclamações delicadas. O agente registra a preferência sem transformar um pedido em compromisso.</p>
    <a class="link" href="/blog/agente-ia-whatsapp-vale-a-pena/">Como decidir entre chatbot e agente de IA no WhatsApp →</a></div></div></section>
  <section id="implantacao" class="implementation"><div class="wrap spread"><div><p class="eyebrow">Implantação</p><h2>Do primeiro pedido ao atendimento no ar.</h2></div><ol class="rollout">
    <li><h3>Mapear um pedido que se repete</h3><p>Escolhemos com a equipe o volume que merece atenção, a pergunta que destrava o atendimento e quem assume depois.</p></li>
    <li><h3>Escrever respostas e limites</h3><p>A empresa revisa oferta, horários, política comercial e frases de encaminhamento. Um caso fora dessas regras vai para uma pessoa.</p></li>
    <li><h3>Conectar e ensaiar</h3><p>Definimos onde registrar o resumo e avaliamos agenda, CRM ou planilha. Testamos pedidos completos, respostas incompletas e exceções com quem vai atender.</p></li>
    <li><h3>Entregar para a equipe</h3><p>O time pratica a tomada da conversa e sabe quem ajusta uma regra. Prazo, integrações, treinamento e eventual manutenção ficam descritos na proposta.</p></li>
    </ol></div></section>
  <section class="paper"><div class="wrap spread"><div><p class="eyebrow">Primeira semana</p><h2>O que medir no atendimento?</h2></div><div class="prose">
    <p>Antes de ligar o fluxo, registre uma semana da rotina atual. Use o mesmo critério na primeira semana de operação e separe horário comercial de mensagens recebidas com a loja fechada.</p>
    <ul><li><strong>Entrada e espera.</strong> Conte conversas novas e anote o intervalo até a primeira resposta útil. Nos pedidos transferidos, acompanhe também a espera até alguém assumir.</li>
    <li><strong>Qualidade da passagem.</strong> Revise conversas em que o atendente precisou perguntar de novo. Identifique qual campo faltou e se a pergunta da triagem estava clara.</li>
    <li><strong>Próximo passo.</strong> Separe pedido recebido, orçamento enviado e horário confirmado. Confira quantas conversas terminaram sem responsável ou retorno combinado.</li></ul>
    <p>Se a resposta inicial ficou mais rápida e a fila humana cresceu, reveja quem recebe cada pedido antes de ampliar a automação.</p>
    <a class="link" href="/blog/como-medir-perda-vendas-demora-atendimento/">Como medir perdas de vendas por demora no atendimento →</a></div></div></section>
  <aside class="case"><div class="wrap spread"><div><p class="eyebrow">Caso Foajupe</p><h2>WhatsApp e vendas no mesmo fluxo.</h2></div><div class="prose"><p>Para a Foajupe, a Feed montou o agente de IA no WhatsApp e o funil de vendas com CRM no Feed Hub. O caso público apresenta as entregas e o depoimento do dono, em áudio e texto.</p>
    <a class="link" href="/crm-para-whatsapp/">Ver o CRM para WhatsApp do pedido à proposta →</a> <a class="link" href="/cases/foajupe/">Conhecer o caso Foajupe →</a> <a class="link" href="/feed-hub/">Ver como funciona o Feed Hub →</a></div></div></aside>
  <section class="paper"><div class="wrap prose answer-section"><h2>Quanto custa um bot para WhatsApp Business?</h2>
    <p>O custo de um bot para WhatsApp Business depende do que ele precisa resolver. Um menu para direcionar pedidos tem um escopo diferente de uma triagem que interpreta dúvidas e consulta informações da empresa. A Feed avalia o atendimento no diagnóstico e apresenta uma proposta com as entregas e a manutenção previstas.</p>
    <ol><li>Defina quais pedidos o bot recebe.</li><li>Identifique quando uma pessoa deve responder.</li><li>Confira se a proposta inclui manutenção.</li></ol>
    <p><a href="/quanto-custa/">Confira como a Feed compõe o preço</a> e <a href="/agendar/">agende o diagnóstico</a>.</p>
  </div></section>
  <section class="paper"><div class="wrap prose answer-section"><h2>Como fazer um chatbot no WhatsApp Business?</h2>
    <p>Para fazer um chatbot no WhatsApp Business, desenhe primeiro o caminho de uma conversa frequente. Se o cliente pede orçamento, decida quais informações reunir, como reconhecer um pedido incompleto e para quem encaminhá-lo. Na implantação, teste também mensagens que fogem do roteiro e facilite o acesso a uma pessoa.</p>
    <ol><li>Escreva a pergunta de abertura.</li><li>Prepare um caminho para respostas inesperadas.</li><li>Confirme quem assume cada tipo de pedido.</li></ol>
    <p>Veja também <a href="/blog/agente-ia-whatsapp-vale-a-pena/">como ativar e testar um agente de IA no WhatsApp</a>.</p>
  </div></section>
  <section class="paper" id="perguntas"><div class="wrap spread" id="faq"><div><p class="eyebrow">Antes de contratar</p><h2>Perguntas frequentes.</h2></div><div class="faq">${page.faqs.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${inline(a)}</p></details>`).join("")}</div></div></section>
  <section class="closing"><div class="wrap spread"><h2>Qual pedido mais trava o seu atendimento?</h2><div class="prose"><p>Traga um exemplo para a conversa. A Feed avalia onde uma regra resolve, onde a IA ajuda e em que ponto a sua equipe precisa assumir.</p>
    <div class="actions"><a class="btn dark" href="/agendar/">Agendar uma conversa</a><a class="btn outline" href="/diagnostico/">Fazer diagnóstico grátis</a></div></div></div></section></main>
  <footer><div class="wrap"><a href="/" aria-label="Feed, página inicial"><img src="/assets/logo-preta.svg" width="90" height="30" alt="Feed"></a><p><a href="/agencia-de-ia-ribeirao-preto/">Agência de IA em Ribeirão Preto</a> · Atendimento remoto em todo o Brasil.</p><a href="/a-feed/">A Feed em fatos</a> · <a href="/privacidade.html">Privacidade</a></div></footer>
  </body></html>
`;
}
