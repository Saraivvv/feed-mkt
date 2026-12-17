import { enviarAoHub } from "./_hub.js";

// Isca "checklist do WhatsApp" (página /checklist-whatsapp/).
// Recebe { nome, empresa, cidade, whatsapp, aceite } e só libera o download
// depois que o contato foi salvo. Mesmo caminho dos outros formulários do site.
//
// REGRA DA CASA: este arquivo NÃO manda mensagem para ninguém. Ele só registra o
// contato. Quem decide se e quando fala com a pessoa é o Guilherme.

const ORIGEM = "Isca checklist WhatsApp";
const MATERIAL = "Checklist: 5 sinais de que você está perdendo pedido no WhatsApp";
const ARQUIVO = "/checklist-whatsapp/checklist-5-sinais-whatsapp.pdf";
// Texto do aceite exatamente como aparece na página. Mudou lá, muda aqui.
const ACEITE = "Aceito receber contato da Feed pelo WhatsApp informado acima.";
const RESPONSAVEL = "Guilherme";
const PROXIMO_PASSO = "Guilherme decide contato";

// Freio de mão em memória (reseta a cada cold start, não é compartilhado entre
// instâncias). Segura abuso casual; não é a única defesa.
const JANELA_MS = 10 * 60 * 1000;
const MAX_POR_IP = 15;
const porIp = new Map();
// Mesmo WhatsApp de novo dentro da janela: devolve o download sem criar ficha
// repetida (a pessoa recarregou a página ou perdeu o arquivo).
const jaEnviados = new Map();

function limpar(valor, limite) {
  if (typeof valor !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return valor.replace(/[\x00-\x1f\x7f]/g, " ").replace(/\s+/g, " ").trim().slice(0, limite);
}

function ipDe(req) {
  const fwd = (req.headers["x-forwarded-for"] || "").toString();
  if (fwd) return fwd.split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "";
}

function dentroDoLimite(ip) {
  if (!ip) return true;
  const agora = Date.now();
  const batidas = (porIp.get(ip) || []).filter((t) => agora - t < JANELA_MS);
  porIp.set(ip, batidas);
  return batidas.length < MAX_POR_IP;
}

function contarBatida(ip) {
  if (!ip) return;
  porIp.set(ip, [...(porIp.get(ip) || []), Date.now()]);
}

function formatarWhatsapp(d) {
  return d.length === 11
    ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
    : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
}

function agoraEmSaoPaulo() {
  return new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const data = req.body && typeof req.body === "object" ? req.body : {};

  // Campo-armadilha preenchido é robô: finge sucesso, não salva e não entrega o arquivo.
  if (limpar(data.site, 200)) {
    res.status(200).json({ ok: true });
    return;
  }

  const nome = limpar(data.nome, 100);
  const empresa = limpar(data.empresa, 120);
  const cidade = limpar(data.cidade, 80);
  let fone = (typeof data.whatsapp === "string" ? data.whatsapp : "").replace(/\D/g, "");
  if (fone.length > 11 && fone.startsWith("55")) fone = fone.slice(2);
  const pagina = limpar(data.pageUrl, 2048).split(/[?#]/)[0].slice(0, 500);

  if (nome.length < 2) { res.status(400).json({ error: "Escreva seu nome, por favor." }); return; }
  if (!empresa) { res.status(400).json({ error: "Escreva o nome da sua empresa, por favor." }); return; }
  if (!cidade) { res.status(400).json({ error: "Escreva a sua cidade, por favor." }); return; }
  if (fone.length < 10 || fone.length > 11) {
    res.status(400).json({ error: "Confira o WhatsApp: precisa do DDD e do número." });
    return;
  }
  // Sem aceite claro não existe contato: não salva e não libera.
  if (data.aceite !== true) {
    res.status(400).json({ error: "Marque a caixa aceitando o contato da Feed pelo WhatsApp." });
    return;
  }

  const agora = Date.now();
  for (const [chave, quando] of jaEnviados) if (agora - quando >= JANELA_MS) jaEnviados.delete(chave);
  if (jaEnviados.has(fone)) {
    res.status(200).json({ ok: true, download: ARQUIVO });
    return;
  }

  const ip = ipDe(req);
  if (!dentroDoLimite(ip)) {
    res.status(429).json({ error: "Muitas solicitações. Tente de novo daqui a pouco." });
    return;
  }

  const salvo = await enviarAoHub({
    nome,
    telefone: formatarWhatsapp(fone),
    origem: ORIGEM,
    respostas: {
      Empresa: empresa,
      Cidade: cidade,
      "Aceite de contato por WhatsApp": `Sim, em ${agoraEmSaoPaulo()} (horário de São Paulo). Texto aceito: "${ACEITE}"`,
      Material: MATERIAL,
      "Responsável": RESPONSAVEL,
      "Próximo passo": PROXIMO_PASSO,
      "Página": pagina,
    },
  });

  if (!salvo) {
    res.status(503).json({ error: "Não deu para enviar agora. Tente de novo em instantes, por favor.", leadSaved: false });
    return;
  }

  contarBatida(ip);
  jaEnviados.set(fone, agora);
  res.status(200).json({ ok: true, download: ARQUIVO });
}
