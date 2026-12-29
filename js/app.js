import { esc, brl, urlSegura, slugDaUrl, linkWhatsApp, mensagemItem, NICHOS } from "./utils.js";


function definirMeta({ titulo, descricao, url, robots, imagem }) {
  document.title = titulo;
  const meta = (attr, chave, valor) => {
    let el = document.head.querySelector(`meta[${attr}="${chave}"]`);
    if (!el) { el = document.createElement("meta"); el.setAttribute(attr, chave); document.head.appendChild(el); }
    el.setAttribute("content", valor);
  };
  meta("name", "description", descricao);
  meta("name", "robots", robots);
  meta("property", "og:title", titulo);
  meta("property", "og:description", descricao);
  meta("property", "og:url", url);
  if (imagem) meta("property", "og:image", imagem);
  meta("name", "twitter:title", titulo);
  meta("name", "twitter:description", descricao);
  if (imagem) meta("name", "twitter:image", imagem);
  let canon = document.head.querySelector('link[rel="canonical"]');
  if (!canon) { canon = document.createElement("link"); canon.rel = "canonical"; document.head.appendChild(canon); }
  canon.href = url;
}

// Contato público da Vitrine: preencher quando definido (whatsapp só dígitos com DDD, instagram sem @).
const CONTATO_VITRINE = { whatsapp: "", instagram: "" };
const app = document.getElementById("app");
const slug = slugDaUrl(location.pathname, location.search);

async function carregarDemo() {
  const r = await fetch("/data/demo-clientes.json");
  if (!r.ok) throw new Error("demo");
  return r.json();
}

async function carregarDoFirestore(s) {
  // Só importa o SDK se houver configuração real; sem conta, usa a demonstração local.
  let config = null;
  try { config = (await import("./firebase-config.js")).firebaseConfig; } catch { config = null; }
  if (!config || !config.projectId) return null;
  const { initializeApp } = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js");
  const { getFirestore, doc, getDoc } = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js");
  const db = getFirestore(initializeApp(config));
  const snap = await getDoc(doc(db, "clientes", s));
  return snap.exists() ? { slug: s, ...snap.data() } : null;
}

function aplicarTema(c) {
  const cor = /^#[0-9a-f]{6}$/i.test(c.corPrimaria || "") ? c.corPrimaria : "#111827";
  const cor2 = /^#[0-9a-f]{6}$/i.test(c.corSecundaria || "") ? c.corSecundaria : "#374151";
  document.documentElement.style.setProperty("--primaria", cor);
  document.documentElement.style.setProperty("--secundaria", cor2);
  definirMeta({ titulo: c.nome + (c.demonstracao ? " (demonstração)" : "") + " — Vitrine São Marcos", descricao: (c.demonstracao ? "Demonstração fictícia da Vitrine São Marcos: " : "") + (c.slogan || c.nome), url: "https://vitrine-sao-marcos.pages.dev/" + (c.slug || slug), robots: c.demonstracao ? "noindex, nofollow" : "index, follow", imagem: c.heroImagem && c.heroImagem.startsWith("/") ? "https://vitrine-sao-marcos.pages.dev" + c.heroImagem : c.heroImagem });
}

function cardItem(c, item, nicho) {
  const img = urlSegura(item.imagem);
  const zap = linkWhatsApp(c.whatsapp, mensagemItem(c, item));
  return `<article class="card">
    ${img ? `<img src="${esc(img)}" alt="${esc(item.nome)}" loading="lazy">` : ""}
    <div class="card-corpo"><h3>${esc(item.nome)}</h3><p>${esc(item.descricao)}</p>
    <span class="preco">${brl(item.preco)}</span>
    ${zap ? `<a class="btn btn-zap" data-zap href="${esc(zap)}" target="_blank" rel="noopener">${esc(nicho.ctaItem)}</a>` : ""}
    </div></article>`;
}

function renderCliente(c) {
  aplicarTema(c);
  const nicho = NICHOS[c.nicho] || NICHOS.servico;
  const m = c.modulos || {};
  const zapGeral = linkWhatsApp(c.whatsapp, `Olá, ${c.nome}! Vi o site e quero mais informações.`);
  const hero = urlSegura(c.heroImagem);
  const categorias = (c.categorias && c.categorias.length ? c.categorias : [...new Set((c.itens || []).map(i => i.categoria || "Itens"))]);
  const insta = String(c.instagram || "").replace(/[^a-zA-Z0-9._]/g, "");
  const maps = /^https:\/\/(www\.)?google\.com\/maps/i.test(c.mapsUrl || "") ? c.mapsUrl : "";

  app.innerHTML = `
  <header class="topbar"><div class="topbar-in">
    <span class="logo" aria-hidden="true">${esc((c.nome || "S").trim()[0])}</span>
    <b>${esc(c.nome)}<small>${esc(c.endereco?.split("—")[1]?.trim() || "")}</small></b>
    <nav class="topnav" aria-label="Seções">
      ${m.itens ? `<a href="#itens">${esc(nicho.rotuloItens)}</a>` : ""}
      ${m.galeria ? `<a href="#galeria">Fotos</a>` : ""}
      ${m.horario ? `<a href="#horario">Horário</a>` : ""}
      ${zapGeral ? `<a href="${esc(zapGeral)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
    </nav></div></header>
  <main id="conteudo" style="padding:0;max-width:none">
  ${m.hero !== false ? `<section class="hero" style="padding:0">
    ${hero ? `<img class="fundo" src="${esc(hero)}" alt="${esc(c.heroAlt || c.nome)}">` : ""}
    <div class="hero-in">
      ${c.demonstracao ? `<span class="demo-badge">Demonstração — negócio fictício</span>` : ""}
      <h1>${esc(c.nome)}</h1><p>${esc(c.slogan)}</p>
      <div class="hero-acoes">
        ${zapGeral ? `<a class="btn btn-zap" data-zap href="${esc(zapGeral)}" target="_blank" rel="noopener">${esc(nicho.cta)}</a>` : ""}
        ${m.itens ? `<a class="btn btn-claro" href="#itens">Ver ${esc(nicho.rotuloItens.toLowerCase())}</a>` : ""}
      </div>
      ${(c.selos || []).length ? `<div class="selos">${c.selos.map(s => `<span class="selo">${esc(s)}</span>`).join("")}</div>` : ""}
    </div></section>` : ""}
  <div style="max-width:1120px;margin:auto;padding:8px 18px 20px">
  ${m.itens ? `<section id="itens"><h2>${esc(nicho.rotuloItens)}</h2><p class="sub">${esc(nicho.sub)}${c.demonstracao ? " Preços fictícios de demonstração." : ""}</p>
    <div class="abas" role="tablist">${categorias.map((cat, i) => `<button class="aba" role="tab" data-cat="${esc(cat)}" aria-selected="${i === 0}">${esc(cat)}</button>`).join("")}</div>
    <div class="grade" id="grade-itens"></div></section>` : ""}
  ${m.galeria && (c.galeria || []).length ? `<section id="galeria"><h2>Fotos</h2><p class="sub">${c.demonstracao ? "Fotos ilustrativas. No site real entram as fotos do próprio negócio." : "Um pouco do nosso espaço e do nosso trabalho."}</p>
    <div class="galeria">${c.galeria.map(g => { const u = urlSegura(g.imagem); return u ? `<figure><img src="${esc(u)}" alt="${esc(g.legenda)}" loading="lazy"><figcaption>${esc(g.legenda)}</figcaption></figure>` : ""; }).join("")}</div></section>` : ""}
  ${m.depoimentos && (c.depoimentos || []).length ? `<section><h2>Quem conhece, recomenda</h2><div class="grade">
    ${c.depoimentos.map(d => `<blockquote class="depo"><p>“${esc(d.texto)}”</p><small>${esc(d.nome)}</small></blockquote>`).join("")}</div></section>` : ""}
  ${(m.horario || m.endereco) ? `<section id="horario"><h2>Horário e endereço</h2><div class="duas">
    ${m.horario ? `<div class="painel"><h3>Funcionamento</h3>${(c.horario || []).map(h => `<div class="linha-horario"><span>${esc(h.dia)}</span><b>${esc(h.hora)}</b></div>`).join("")}</div>` : ""}
    ${m.endereco ? `<div class="painel"><h3>Onde estamos</h3><p style="margin:0 0 18px;line-height:1.55">${esc(c.endereco)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
      ${maps ? `<a class="btn btn-contorno" href="${esc(maps)}" target="_blank" rel="noopener">Traçar rota</a>` : ""}
      ${m.instagram && insta ? `<a class="btn btn-contorno" href="https://instagram.com/${esc(insta)}" target="_blank" rel="noopener">@${esc(insta)}</a>` : ""}
      </div></div>` : ""}
  </div></section>` : ""}
  </div></main>
  <footer><div class="footer-in"><div><b>${esc(c.nome)}</b><small>${esc(c.endereco)}</small>
  ${c.demonstracao ? `<small>Site de demonstração com negócio, preços e endereço fictícios.</small>` : ""}</div>
  ${zapGeral ? `<a class="btn btn-zap" data-zap href="${esc(zapGeral)}" target="_blank" rel="noopener">${esc(nicho.cta)}</a>` : ""}</div></footer>
  ${zapGeral ? `<a class="btn btn-zap zap-fixo" data-zap href="${esc(zapGeral)}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">WhatsApp</a>` : ""}`;

  const grade = document.getElementById("grade-itens");
  function mostrar(cat) {
    const itens = (c.itens || []).filter(i => (i.categoria || "Itens") === cat);
    grade.innerHTML = itens.length ? itens.map(i => cardItem(c, i, nicho)).join("")
      : `<div class="vazio">Nada nesta categoria por enquanto. Chame no WhatsApp que a gente ajuda.</div>`;
    ligarPulso();
  }
  if (grade) {
    mostrar(categorias[0]);
    document.querySelectorAll(".aba").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll(".aba").forEach(x => x.setAttribute("aria-selected", "false"));
      b.setAttribute("aria-selected", "true"); mostrar(b.dataset.cat);
    }));
  }
  ligarPulso();
}

function ligarPulso() {
  document.querySelectorAll("[data-zap]").forEach(a => {
    if (a.dataset.ligado) return; a.dataset.ligado = "1";
    a.addEventListener("click", () => { a.classList.remove("pulse"); void a.offsetWidth; a.classList.add("pulse"); });
  });
}

function renderHome(demos) {
  definirMeta({ titulo: "Vitrine São Marcos — Sites para comércios locais de São Marcos, Salvador", descricao: "A Vitrine São Marcos cria sites de uma página para comércios de São Marcos e bairros vizinhos de Salvador (BA): cardápio ou serviços, fotos, endereço e contato direto no WhatsApp. Veja as demonstrações.", url: "https://vitrine-sao-marcos.pages.dev/", robots: "index, follow", imagem: "https://vitrine-sao-marcos.pages.dev/assets/logo-vitrine-sao-marcos.webp" });
  app.innerHTML = `<main class="home" id="conteudo">
    <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><img src="/assets/logo-vitrine-sao-marcos.webp" alt="Logo da Vitrine São Marcos" width="72" height="72" style="width:72px;height:72px;object-fit:cover;border-radius:16px"><span class="demo-badge">Vitrine São Marcos · Demonstrações</span></div>
    <h1>Site de uma página para o comércio do bairro</h1>
    <p class="lead">A Vitrine São Marcos cria o site do seu comércio: cardápio ou serviços com foto e preço, horário, rota e pedido direto no WhatsApp. Um sistema só: cada cliente é um documento no banco, com módulos ligados conforme o negócio.</p>
    <section><h2>Veja os exemplos</h2><div class="grade">
    ${Object.values(demos).map(c => `<a class="card demo-card" href="/${esc(c.slug)}">
      <img src="${esc(urlSegura(c.heroImagem))}" alt="${esc(c.heroAlt || c.nome)}">
      <div class="card-corpo"><h3>${esc(c.nome)}</h3><p>${esc(c.slogan)}</p><span class="preco">Abrir demonstração →</span></div></a>`).join("")}
    </div></section>
    <section><h2>Preço justo por tipo de negócio</h2><div class="precos">
      ${[["Serviço simples", "R$ 497", "Barbearia, salão, pet shop, lavanderia"], ["Comida", "R$ 697", "Cardápio com foto e pedido no WhatsApp"], ["Academia e studio", "R$ 697", "Planos, horários e aula experimental"], ["Loja e moda", "R$ 897", "Catálogo e reserva no WhatsApp"]]
        .map(([t, p, d]) => `<div class="painel"><h3>${t}</h3><p class="preco">${p}</p><p style="color:var(--suave)">${d}</p></div>`).join("")}
    </div><p class="sub" style="margin-top:16px">Mensalidade de manutenção a partir de R$ 49/mês. Demonstrações com negócios fictícios. Vitrine São Marcos.</p></section>
  </main>`;
}

function renderErro() {
  app.innerHTML = `<main class="home"><div class="erro"><h1>Esse endereço não existe</h1>
  <p>Confira o nome do negócio no link ou volte para as lojas.</p>
  <a class="btn btn-zap" href="/">Ver as lojas</a></div></main>`;
}

(async () => {
  try {
    if (!slug) { renderHome(await Promise.race([carregarLojas(), new Promise((res) => setTimeout(async () => res(Object.values(await carregarDemo())), 5000))])); return; }
    let cliente = null;
    try { cliente = await carregarDoFirestore(slug); } catch { cliente = null; }
    if (!cliente) cliente = (await carregarDemo())[slug] || null;
    if (!cliente || cliente.publicado === false) { renderErro(); return; }
    renderCliente(cliente);
  } catch { renderErro(); }
})();
function categoriaDe(c) {
  const t = ((c.nicho || "") + " " + (c.nome || "")).toLowerCase();
  if (t.includes("pet")) return "pet";
  if (t.includes("barbearia") || t.includes("beleza") || t.includes("salao") || t.includes("salão")) return "beleza";
  if (t.includes("academia") || t.includes("fitness")) return "academia";
  if (t.includes("comida") || t.includes("pizza") || t.includes("lanche") || t.includes("restaurante")) return "comida";
  if (t.includes("loja")) return "loja";
  return "academia";
}
const ROTULO_CATEGORIA = { comida: "Comida", beleza: "Beleza", pet: "Pet", loja: "Loja", academia: "Academia e serviços" };
async function carregarLojas() {
  try {
    const { firebaseConfig } = await import("./firebase-config.js");
    if (firebaseConfig) {
      const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js");
      const { getFirestore, getDocs, collection, query, where } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
      const db = getFirestore(initializeApp(firebaseConfig));
      const snap = await Promise.race([getDocs(query(collection(db, "clientes"), where("publicado", "==", true))), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 4000))]);
      const lojas = snap.docs.map((d) => ({ slug: d.id, ...d.data() }));
      if (lojas.length) return lojas;
    }
  } catch (e) { console.warn("Firestore indisponível, usando exemplos locais.", e); }
  const demos = await carregarDemo();
  return Object.values(demos).filter((c) => c.publicado !== false);
}
function renderHome(lojas) {
  definirMeta({ titulo: "Vitrine São Marcos — Sites para comércios locais de São Marcos, Salvador", descricao: "A Vitrine São Marcos reúne os comércios de São Marcos, em Salvador (BA), e cria sites de uma página para lojas do bairro. Conheça as lojas e monte seu orçamento conforme o que o seu negócio precisa.", url: "https://vitrine-sao-marcos.pages.dev/", robots: "index, follow", imagem: "https://vitrine-sao-marcos.pages.dev/assets/logo-vitrine-sao-marcos.webp" });
  const itens = ["Site de uma página", "Cardápio com fotos", "Catálogo de produtos", "Serviços e preços", "Planos e horários", "Galeria de fotos", "Botão de WhatsApp", "Anúncio na Vitrine", "Artes para Instagram"];
  const categorias = [["todas", "Todas"], ["comida", "Comida"], ["beleza", "Beleza"], ["pet", "Pet"], ["loja", "Loja"], ["academia", "Academia e serviços"]];
  app.innerHTML = `
    <header style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:20px 0 8px">
      <img src="/assets/logo-vitrine-sao-marcos.webp" alt="Logo da Vitrine São Marcos" width="72" height="72" style="width:72px;height:72px;object-fit:cover;border-radius:16px">
      <div><strong style="font-size:1.35rem">Vitrine São Marcos</strong><br><span>São Marcos, Salvador - BA</span></div>
    </header>
    <section>
      <span class="demo-badge">Lojas do bairro</span>
      <h1>Os comércios de São Marcos, numa vitrine só</h1>
      <p class="lead">Conheça as lojas cadastradas na Vitrine São Marcos e, se você tem um comércio no bairro, anuncie aqui com um site de uma página feito para o seu negócio: cardápio ou serviços, fotos, endereço e contato direto.</p>
      <p style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primario" href="#orcamento">Quero anunciar minha loja</a><a class="btn" href="#lojas">Ver as lojas</a></p>
    </section>
    <section id="lojas">
      <h2>Lojas na Vitrine</h2>
      <p style="display:flex;gap:8px;flex-wrap:wrap">${categorias.map(([id, rotulo]) => `<button type="button" class="btn" data-categoria="${id}">${rotulo}</button>`).join("")}</p>
      <div class="cards">
        ${lojas.map((c) => {
          const cat = categoriaDe(c);
          return `<article class="card" data-loja-categoria="${cat}">
            ${c.heroImagem ? `<img src="${esc(c.heroImagem)}" alt="${esc(c.heroAlt || c.nome)}" loading="lazy">` : ""}
            <div class="card-corpo">
              <span class="demo-badge">${ROTULO_CATEGORIA[cat]}${c.demonstracao ? " · exemplo fictício" : ""}</span>
              <h3>${esc(c.nome)}</h3>
              <p>${esc(c.slogan || "")}</p>
              <p style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-primario" href="/${esc(c.slug)}">Conhecer ${esc(c.nome)}</a><button type="button" class="btn" data-orcamento-loja="${esc(c.nome)}">Pedir orçamento</button></p>
            </div>
          </article>`;
        }).join("")}
      </div>
      <p class="sub" id="sem-lojas" hidden>Nenhuma loja nesta categoria ainda. A sua pode ser a primeira.</p>
    </section>
    <section id="orcamento">
      <h2>Monte seu orçamento</h2>
      <p class="lead">Marque o que o seu negócio precisa. A proposta é montada conforme o seu pedido e o valor é passado na conversa, sem tabela fixa.</p>
      <div style="display:grid;gap:10px;margin:16px 0">
        ${itens.map((item) => `<label style="display:flex;gap:10px;align-items:center;font-size:1.05rem"><input type="checkbox" name="orcamento-item" value="${item}" style="width:20px;height:20px"> ${item}</label>`).join("")}
      </div>
      <p><button type="button" class="btn btn-primario" id="btn-orcamento">Pedir orçamento</button></p>
      <p class="sub" id="orcamento-aviso" aria-live="polite"></p>
      <p class="sub">Exemplos fictícios marcados nos cards. Vitrine São Marcos — São Marcos, Salvador (BA).</p>
    </section>`;
  let lojaEscolhida = "";
  const aviso = document.getElementById("orcamento-aviso");
  app.querySelectorAll("[data-categoria]").forEach((botao) => botao.addEventListener("click", () => {
    const cat = botao.dataset.categoria; let visiveis = 0;
    app.querySelectorAll("[data-loja-categoria]").forEach((card) => { const mostrar = cat === "todas" || card.dataset.lojaCategoria === cat; card.hidden = !mostrar; if (mostrar) visiveis++; });
    document.getElementById("sem-lojas").hidden = visiveis > 0;
  }));
  app.querySelectorAll("[data-orcamento-loja]").forEach((botao) => botao.addEventListener("click", () => {
    lojaEscolhida = botao.dataset.orcamentoLoja;
    aviso.textContent = "Loja escolhida: " + lojaEscolhida + ". Marque o que você precisa e toque em Pedir orçamento.";
    document.getElementById("orcamento").scrollIntoView({ behavior: "smooth" });
  }));
  document.getElementById("btn-orcamento").addEventListener("click", async () => {
    const escolhidos = [...app.querySelectorAll('input[name="orcamento-item"]:checked')].map((i) => i.value);
    const lista = escolhidos.length ? escolhidos.map((i) => "- " + i).join("\n") : "- Site para o meu comércio";
    const mensagem = "Olá, Vitrine São Marcos! Quero fazer um orçamento" + (lojaEscolhida ? " para a loja " + lojaEscolhida : " para anunciar minha loja") + ". O que eu preciso:\n" + lista + "\nPodem me passar a proposta conforme esse pedido?";
    if (CONTATO_VITRINE.whatsapp) { window.open("https://wa.me/" + CONTATO_VITRINE.whatsapp + "?text=" + encodeURIComponent(mensagem), "_blank"); return; }
    if (CONTATO_VITRINE.instagram) { try { await navigator.clipboard.writeText(mensagem); } catch (e) {} window.open("https://instagram.com/" + CONTATO_VITRINE.instagram, "_blank"); aviso.textContent = "Mensagem copiada! Cole no direct do Instagram da Vitrine São Marcos."; return; }
    try { await navigator.clipboard.writeText(mensagem); aviso.textContent = "Mensagem copiada! Cole no WhatsApp ou no Instagram da Vitrine São Marcos para pedir sua proposta."; }
    catch (e) { aviso.textContent = mensagem; }
  });
}

iniciar();
