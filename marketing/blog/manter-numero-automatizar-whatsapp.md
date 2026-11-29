---
title: "Posso manter meu número ao automatizar o WhatsApp?"
slug: manter-numero-automatizar-whatsapp
seoTitle: "Posso manter meu número ao automatizar o WhatsApp? | Feed"
description: "Compare coexistência, migração e número novo. Veja o que conferir no WhatsApp Business e como ensaiar a mudança antes de envolver clientes."
date: 2026-11-28
publishAt: 2026-11-28
keyword: manter meu número ao automatizar o WhatsApp
category: Automação de atendimento
stage: Quero automatizar atendimento
contentType: Guia
featured: false
readerQuestion: "Meu cliente vai precisar salvar outro telefone?"
painPoint: "A equipe depende do aplicativo e quer preservar o contato divulgado."
businessOutcome: "Escolher o caminho de conexão e combinar um teste com a equipe."
heroSummary: "Você pode manter o número. Continuar atendendo também pelo aplicativo depende de a conexão oferecer coexistência para a sua conta."
cardLabel: "Número do WhatsApp"
cardTakeaway: "Decida onde a equipe vai responder antes de mudar o telefone divulgado."
difficulty: "Fácil"
ctaVariant: diagnostico-atendimento
readingPromise:
  - "Conferir o cadastro e o acesso à linha"
  - "Comparar três caminhos de conexão"
  - "Ensaiar um pedido do início à resposta humana"
status: published
---

Sim. Se o cliente já tem seu número salvo, há dois caminhos para preservar esse contato. Com a **coexistência**, a equipe continua respondendo conversas individuais no aplicativo WhatsApp Business e usa a plataforma no mesmo número. Com a **migração para uso exclusivo na plataforma**, o cliente mantém o contato, mas a equipe passa a responder em outra caixa de atendimento. Uma terceira opção é abrir o canal automatizado com outra linha. A escolha começa com uma pergunta para quem está no balcão hoje: amanhã, em qual tela você precisa conseguir responder? [Como funciona a coexistência na Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users).

## O que conferir antes de mexer na conta

- **Onde o número está hoje?** Abra o aplicativo que a equipe usa. Veja se é o WhatsApp Business, o WhatsApp pessoal ou se as conversas já chegam em um sistema de atendimento. O caminho de coexistência descrito pela Meta começa com uma conta existente no aplicativo Business.
- **Quem controla a linha?** Para registrar um telefone comercial, a Meta exige que ele pertença à empresa, tenha código de país e de área e possa receber uma ligação ou SMS. Se a linha fixa toca em uma central, confira com quem atende se a chamada de verificação chegará à pessoa certa.
- **Quem tem acesso ao cadastro?** Identifique quem administra a conta comercial, quem está com o aparelho e se um fornecedor anterior ainda gerencia a conexão. Para uma linha já vinculada à plataforma, abra a lista de números no Gerenciador do WhatsApp e confira a conta e o estado da conexão. [Requisitos e consulta do número na Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers).

## Coexistência quando o celular continua no balcão

Imagine alguém que recebe pedidos pelo computador durante o dia e precisa continuar a conversa pelo celular quando vai ao estoque. A coexistência atende a essa rotina. O fornecedor precisa oferecer o cadastro integrado da Meta para contas do aplicativo. A empresa precisa usar o WhatsApp Business na versão 2.24.17 ou superior. Durante a conexão, quem está com o aparelho confirma o vínculo e escolhe se autoriza compartilhar o histórico.

Combine com o fornecedor o que a equipe precisa reencontrar na nova caixa. A Meta informa que até seis meses de mensagens individuais podem ser sincronizados. Os grupos continuam no aplicativo e ficam fora dessa sincronização. Se alguém recebe encomendas em um grupo, defina quem continuará acompanhando aquele espaço. [Requisitos, histórico e limites da coexistência](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users).

## O que muda no aplicativo com a coexistência

Antes de conectar o número, confirme quem fará o cadastro. A Meta exige que o fornecedor da integração seja um **Solution Partner** ou **Tech Provider**. Confira com a equipe quais recursos ela usa no dia a dia.

- **Conversas individuais.** Mensagens temporárias, visualização única e localização em tempo real ficam desativadas. As listas de transmissão deixam de funcionar. As existentes ficam disponíveis apenas para leitura.
- **Ferramentas do balcão.** Ligações de voz e vídeo, catálogo, mensagens de saudação e ausência, respostas rápidas e etiquetas continuam disponíveis no aplicativo. Esses recursos ficam fora da integração com a plataforma.
- **Aparelhos da equipe.** A conexão desvincula os aparelhos adicionais. Depois, a equipe pode vincular novamente os compatíveis. A Meta exclui o WhatsApp para Windows e para Wear OS. Continue usando o celular principal: cerca de 14 dias de inatividade podem desconectar a integração.
- **Histórico.** A empresa escolhe se quer compartilhar as conversas anteriores. Com a autorização, o fornecedor tem até 24 horas após a conexão para sincronizar o histórico.

Consulte a [documentação da Meta sobre coexistência, aparelhos e sincronização](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users).

## Migração quando toda a equipe vai atender pela plataforma

Este caminho faz sentido quando o telefone já está em embalagens, placas e cartões e a empresa decidiu concentrar as respostas em uma única caixa. O procedimento de registro convencional da Meta exige liberar primeiro o número que já está em uso no WhatsApp, com exclusão da conta anterior. Essa etapa é diferente da autorização de coexistência no aplicativo. Antes de autorizar qualquer exclusão, combine como guardar o que precisa ser consultado e quem assume os pedidos em andamento. [Registro convencional de um número comercial](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers).

Liste os pedidos que ainda aguardam resposta. Para cada um, registre o combinado, o prazo e a pessoa que vai retornar. No dia da mudança, a equipe consegue retomar um orçamento mesmo que o histórico de que precisava só estivesse no aparelho antigo. Se a linha já está na plataforma e a troca é de fornecedor ou conta comercial, identifique as contas de origem e destino antes de decidir o procedimento. A Meta documenta uma migração própria entre contas empresariais. [Migração de número entre contas na Meta](https://developers.facebook.com/docs/whatsapp/business-management-api/guides/).

## Número novo quando a prioridade é testar em separado

Uma loja pode reservar outra linha para pedidos de uma campanha e manter o telefone habitual para quem já compra. A linha nova precisa cumprir os requisitos de registro. Para começar a receber e enviar pela plataforma, confira se o número aparece como conectado. A diferença para o cliente é concreta: uma pessoa que escreve para o contato antigo continua chegando ao canal antigo. Defina quem acompanha cada fila antes de divulgar o novo contato. [Cadastro e estado da conexão na Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers).

## Como ensaiar sem envolver clientes

Faça o primeiro ensaio com a equipe. A Meta disponibiliza um número comercial de teste no fluxo inicial da plataforma. Ele ajuda a ensaiar a conversa. A confirmação de que a linha principal é elegível para o caminho escolhido depende do cadastro daquela linha. [Número de teste da Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers).

Peça a uma pessoa da equipe que simule um pedido de orçamento e a outra que assuma o atendimento. A primeira envia o pedido e acrescenta um detalhe depois. A segunda procura as duas mensagens na caixa combinada, responde e anota o próximo passo. Confiram em qual tela chegou cada mensagem e se o retorno apareceu uma vez só no telefone de teste. Repitam com um pedido que exige falar com uma pessoa desde o início.

Se a operação depende do aplicativo, incluam uma resposta enviada pelo celular. Se alguém precisar procurar a conversa em várias telas, interrompam o ensaio e ajustem quem responde e onde. Só depois combinem uma janela para a mudança, uma pessoa para acompanhar as primeiras conversas e um canal de apoio para o time.

## Como isso entra no Feed Hub

No Feed Hub, a equipe acompanha as conversas do WhatsApp na caixa de atendimento da empresa. Antes de mudar o atendimento, confirme com a Feed se você poderá continuar usando o aplicativo com o mesmo número e quais conversas anteriores ficarão disponíveis. Peça uma demonstração com a pessoa que atende seus clientes.

Experimente a [triagem de um pedido pelo WhatsApp](/automacao-whatsapp/) e veja [como acompanhar a oportunidade no CRM para WhatsApp](/crm-para-whatsapp/). Na passagem para o comercial, a equipe confere o pedido, prepara a proposta e responde ao cliente.

Se ainda está decidindo quais conversas automatizar, veja [quando vale a pena usar um agente de IA no WhatsApp e como testar durante uma semana](/blog/agente-ia-whatsapp-vale-a-pena/).
