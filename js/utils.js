// Funções puras, testáveis no Node (tests/utils.test.mjs).
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

export const brl = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Só aceita https ou caminho local de imagem; bloqueia javascript:, data: etc. (OWASP XSS)
export function urlSegura(u) {
  const s = String(u ?? "").trim();
  if (/^https:\/\//i.test(s)) return s;
  if (/^\/?assets\/[\w\-./]+$/i.test(s) && !s.includes("..")) return s.startsWith("/") ? s : "/" + s;
  return "";
}

export function slugDaUrl(pathname, search) {
  const q = new URLSearchParams(search || "").get("cliente");
  if (q) return q.toLowerCase().replace(/[^a-z0-9-]/g, "");
  const partes = String(pathname || "/").split("/").filter(Boolean);
  const ultimo = partes[partes.length - 1] || "";
  if (!ultimo || ultimo.includes(".")) return "";
  return ultimo.toLowerCase().replace(/[^a-z0-9-]/g, "");
}

export function linkWhatsApp(numero, mensagem) {
  const n = String(numero ?? "").replace(/\D/g, "");
  if (n.length < 10 || n.length > 15) return "";
  return `https://wa.me/${n}?text=${encodeURIComponent(mensagem)}`;
}

export function mensagemItem(cliente, item) {
  const verbo = cliente.nicho === "comida" ? "quero pedir" : "quero agendar";
  return `Olá, ${cliente.nome}! Vi o site e ${verbo}: ${item.nome} (${brl(item.preco)}). Pode me passar mais informações?`;
}

export const NICHOS = {
  comida: { rotuloItens: "Cardápio", cta: "Pedir no WhatsApp", ctaItem: "Pedir este item", sub: "Escolha, toque no item e o pedido já vai montado para o WhatsApp." },
  servico: { rotuloItens: "Serviços", cta: "Agendar no WhatsApp", ctaItem: "Agendar este serviço", sub: "Escolha o serviço e agende direto no WhatsApp, sem ligação." },
  loja: { rotuloItens: "Catálogo", cta: "Chamar no WhatsApp", ctaItem: "Reservar este item", sub: "Veja o catálogo e reserve pelo WhatsApp." },
  academia: { rotuloItens: "Planos e aulas", cta: "Aula experimental no WhatsApp", ctaItem: "Quero este plano", sub: "Planos e horários sem letra miúda. Comece com uma aula experimental." },
};
