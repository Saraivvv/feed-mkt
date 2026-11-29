const requests = [
  {
    name: "Uniformes", message: "Preciso de camisetas para minha equipe.", question: "Quantas peças você precisa? Vão levar estampa?",
    initial: "Entrada", owner: "A definir", proposal: "Aguardando triagem", mid: "Cotação", progress: "Em preparação", actions: ["Encaminhar pedido", "Registrar proposta enviada"],
    paths: [
      {label:"20 peças lisas", message:"Quero 20 camisetas lisas.", owner:"Vendas de uniformes", next:"Conferir a grade de tamanhos", due:"Hoje até as 16h", end:"Proposta enviada", proposal:"Cotação de 20 peças lisas enviada", follow:"Conferir se os tamanhos atendem", reply:"Segue a cotação das 20 peças. Retomo hoje até as 16h para conferir os tamanhos."},
      {label:"50 com logo", message:"São 50, com o nosso logo.", owner:"Comercial de personalizados", next:"Avaliar a arte para calcular a aplicação", due:"Amanhã até as 11h", end:"Proposta enviada", proposal:"Cotação de 50 peças com aplicação enviada", follow:"Validar a aplicação com o comprador", reply:"Enviei a cotação com a aplicação do logo. Amanhã até as 11h conversamos sobre a arte."}
    ]
  },
  {
    name:"Visita técnica", message:"Podem visitar a empresa para avaliar o equipamento?", question:"Em que local e período podemos fazer a visita?",
    initial:"Solicitação", owner:"Atendimento", proposal:"Depende da vistoria", mid:"Consulta à agenda", progress:"Aguardando vistoria", actions:["Consultar agenda", "Confirmar visita"],
    paths:[
      {label:"Loja de manhã", message:"Na loja, na quinta de manhã.", owner:"Agenda de serviços", next:"Conferir disponibilidade da equipe na quinta", due:"Quarta até as 15h", end:"Agendada", proposal:"Preparar após a avaliação na loja", follow:"Confirmar o acesso à loja na véspera", reply:"Conferi a agenda e marquei na quinta às 9h. Na quarta até as 15h confirmo o acesso com você."},
      {label:"Galpão à tarde", message:"No galpão, na sexta à tarde.", owner:"Equipe de campo", next:"Conferir a rota e a janela de entrada", due:"Quinta até as 14h", end:"Agendada", proposal:"Preparar após a vistoria no galpão", follow:"Repassar os dados de entrada à portaria", reply:"A visita ficou marcada para sexta às 14h. Na quinta até as 14h retorno com os dados para a portaria."}
    ]
  },
  {
    name:"Proposta sem retorno", message:"Recebi a proposta para as embalagens.", question:"Conseguiu avaliar ou precisa de algum ajuste?",
    initial:"Proposta enviada", owner:"Vendas de embalagens", proposal:"Cotação original enviada", mid:"Retomada", progress:"Cotação original em análise", actions:["Registrar resposta", "Combinar retorno"],
    paths:[
      {label:"Aguardar decisão", message:"A diretoria só vai avaliar na sexta.", owner:"Vendas de embalagens", next:"Combinar contato após a reunião", due:"Sexta às 16h", end:"Em decisão", proposal:"Cotação original mantida", follow:"Ouvir a decisão da diretoria", reply:"Combinado. Na sexta às 16h volto para saber como foi a reunião."},
      {label:"Revisar medida", message:"A caixa precisa ser mais alta. Conseguem rever?", owner:"Comercial sob medida", next:"Pedir as dimensões atualizadas", due:"Amanhã até as 14h", end:"Em revisão", proposal:"Cotação original em revisão", follow:"Conferir as dimensões antes de refazer a cotação", reply:"Pode enviar as novas medidas? Amanhã até as 14h retorno para validar a revisão."}
    ]
  }
];

export function crmSimulator() {
  return `<section class="night" id="fluxo" aria-labelledby="crm-title"><div class="wrap">
    <div class="demo-head"><div><p class="eyebrow">Do WhatsApp ao comercial</p><h2 id="crm-title">Acompanhe <mark>uma oportunidade.</mark></h2></div></div>
    <div hidden data-crm-demo>
      <fieldset class="scenarios"><legend>Escolha o pedido</legend>${requests.map((r,i)=>`<label><input type="radio" name="crm-request" value="${i}" ${i===0?"checked":""}><span>${r.name}</span></label>`).join("")}</fieldset>
      <div class="workspace"><div class="device-wrap"><div class="phone"><div class="screen"><div class="app-head"><img src="/assets/feed-hub.svg" width="100" height="18" alt="Feed Hub"><span>Conversa</span></div><span class="screen-label">Entrada · WhatsApp</span><h3 data-crm-name></h3><div data-crm-chat></div></div><img class="frame" src="/assets/fone.webp" width="760" height="1638" alt=""></div></div>
      <div class="desk"><article class="record"><div class="record-head"><img src="/assets/feed-hub.svg" width="98" height="18" alt="Feed Hub"><span>Oportunidade</span></div>
      <h3 data-crm-stage tabindex="-1"></h3><div class="crm-board" aria-label="Etapas do funil">${[0,1,2].map(()=>`<div class="crm-lane"><strong></strong></div>`).join("")}<div class="crm-ticket" data-crm-ticket></div></div>
      <dl>${["Pedido","Responsável","Etapa do funil","Próximo passo","Prazo de retorno","Proposta"].map(n=>`<div><dt>${n}</dt><dd data-crm-field></dd></div>`).join("")}</dl>
      <fieldset id="choices" data-crm-choices><legend>Como o cliente responde?</legend><div></div></fieldset>
      <div class="demo-actions"><button type="button" class="btn dark" data-crm-next></button><button type="button" id="back" data-crm-back>Voltar</button></div></article></div></div>
      <p role="status" class="sr" aria-atomic="true" data-crm-status></p></div>
    <div class="transcription"><h3>O funil por escrito</h3><p>Abra um pedido para acompanhar os dois caminhos da conversa.</p>${requests.map(r=>`<details><summary>${r.name}</summary><p><b>${r.initial}.</b> “${r.message}” A equipe pergunta: “${r.question}”</p>${r.paths.map(p=>`<p><strong>${p.label}.</strong> “${p.message}” ${p.owner} assume o pedido. ${r.mid}: ${p.next.toLowerCase()}. Na etapa ${p.end.toLowerCase()}, a equipe responde: “${p.reply}” Próximo passo: ${p.follow.toLowerCase()}. Prazo de retorno: ${p.due.toLowerCase()}. Proposta: ${p.proposal.toLowerCase()}.</p>`).join("")}</details>`).join("")}</div>
    <script type="application/json" id="crm-requests">${JSON.stringify(requests)}</script><script type="module" src="/crm-para-whatsapp/simulador.js"></script></div></section>`;
}
