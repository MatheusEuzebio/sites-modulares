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

function renderErro() {
  app.innerHTML = `<main class="home"><div class="erro"><h1>Esse endereço não existe</h1>
  <p>Confira o nome do negócio no link ou volte para as lojas.</p>
  <a class="btn btn-zap" href="/">Ver as lojas</a></div></main>`;
}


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

(async () => { if (location.pathname === '/orcamento') { renderOrcamentoPagina(); return; } if (location.pathname === '/admin') { renderAdminPagina(); return; }
  try {
    if (!slug) { renderHome(await Promise.race([carregarLojas(), new Promise((res) => setTimeout(async () => res(Object.values(await carregarDemo())), 5000))])); return; }
    let cliente = null;
    try { cliente = await carregarDoFirestore(slug); } catch { cliente = null; }
    if (!cliente) cliente = (await carregarDemo())[slug] || null;
    if (!cliente || cliente.publicado === false) { renderErro(); return; }
    renderCliente(cliente);
  } catch { renderErro(); }
})();

// filtroCategoriasVitrine
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const cats = { 'Todas': null, 'Comida': 'Comida', 'Beleza': 'Beleza', 'Pet': 'Pet', 'Loja': 'Loja', 'Academia e servi\u00e7os': 'Academia e servi\u00e7os' }; const rotulo = b.textContent.trim(); if (!(rotulo in cats)) return; const alvo = cats[rotulo]; document.querySelectorAll('article').forEach((a) => { a.style.display = (!alvo || a.textContent.includes(alvo)) ? '' : 'none'; }); });

// estiloVitrineHome
if (location.pathname === '/' || location.pathname.endsWith('/index.html')) { const st = document.createElement('style'); st.textContent = 'body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fffaf0;color:#17352b}main,#app{max-width:1120px;margin:0 auto;padding:28px 20px 56px;box-sizing:border-box}header{display:flex;align-items:center;gap:14px;flex-wrap:wrap}header img{width:72px;height:72px;object-fit:contain}h1{font-size:clamp(34px,6vw,58px);line-height:1.05;margin:28px 0 12px}h2{margin-top:44px}p{line-height:1.6;max-width:760px}article{display:inline-block;vertical-align:top;width:calc(33.333% - 18px);margin:8px;background:#fff;border:1px solid #eadfc8;border-radius:18px;padding:14px;box-sizing:border-box;box-shadow:0 8px 24px rgba(60,40,0,.08)}article img{width:100%;height:210px;object-fit:cover;border-radius:14px}article h3{margin:14px 0 6px}a,button{display:inline-block;margin:6px 6px 6px 0;padding:11px 18px;border-radius:999px;background:#146b4a;color:#fff;text-decoration:none;border:0;font-weight:700;cursor:pointer;font-size:15px}a:hover,button:hover{background:#0e5439}label{display:inline-block;margin:6px;padding:10px 14px;background:#fff;border:1px solid #eadfc8;border-radius:999px;cursor:pointer}@media(max-width:820px){article{width:calc(50% - 18px)}}@media(max-width:560px){article{width:calc(100% - 16px)}}'; document.head.appendChild(st); }
// rotasVitrine
function elV(tag,texto){const e=document.createElement(tag);if(texto!=null)e.textContent=texto;return e;}
function paginaBase(titulo){document.title=titulo+' — Vitrine São Marcos';const st=elV('style');st.textContent='body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fffaf0;color:#17352b}main{max-width:860px;margin:0 auto;padding:28px 20px 56px}header{display:flex;align-items:center;gap:14px}header img{width:64px;height:64px;object-fit:contain}h1{font-size:clamp(30px,5vw,46px)}label{display:block;margin:14px 0 6px;font-weight:700}input,select,textarea{width:100%;padding:12px;border:1px solid #d8c9a8;border-radius:12px;box-sizing:border-box;font-size:16px;background:#fff}input[type=checkbox]{width:auto}button,a.botao{display:inline-block;margin:14px 8px 0 0;padding:13px 22px;border-radius:999px;background:#146b4a;color:#fff;border:0;font-weight:700;cursor:pointer;text-decoration:none;font-size:16px}.cartao{background:#fff;border:1px solid #eadfc8;border-radius:18px;padding:20px;margin:20px 0}.item{display:inline-block;margin:6px;padding:10px 14px;background:#fff;border:1px solid #eadfc8;border-radius:999px}.item label{display:inline;margin:0 0 0 6px}';document.head.appendChild(st);const app=document.querySelector('#app')||document.body;app.innerHTML='';const main=elV('main');const header=elV('header');const voltar=elV('a');voltar.href='/';const img=elV('img');img.src='/assets/logo-vitrine-sao-marcos.webp';img.alt='Logo da Vitrine São Marcos';voltar.appendChild(img);header.appendChild(voltar);header.appendChild(elV('strong','Vitrine São Marcos'));main.appendChild(header);main.appendChild(elV('h1',titulo));app.appendChild(main);return main;}
function campo(main,rotulo,id,tipo,valor){main.appendChild(Object.assign(elV('label',rotulo),{htmlFor:id}));const i=elV('input');i.id=id;i.type=tipo||'text';i.value=valor||'';main.appendChild(i);return i;}
function renderOrcamentoPagina(){const main=paginaBase('Monte seu orçamento');const loja=new URLSearchParams(location.search).get('loja')||'';main.appendChild(elV('p',loja?('Orçamento para a loja: '+loja+'. Marque o que você precisa; a proposta é montada conforme o seu pedido e o valor é passado na conversa.'):'Marque o que o seu negócio precisa. A proposta é montada conforme o seu pedido e o valor é passado na conversa, sem tabela fixa.'));const itens=['Site de uma página','Cardápio com fotos','Catálogo de produtos','Serviços e preços','Planos e horários','Galeria de fotos','Botão de WhatsApp','Anúncio na Vitrine','Artes para Instagram'];const caixas=[];itens.forEach((nome,idx)=>{const span=elV('span');span.className='item';const c=elV('input');c.type='checkbox';c.id='orc-'+idx;c.value=nome;const l=elV('label',nome);l.htmlFor=c.id;span.appendChild(c);span.appendChild(l);main.appendChild(span);caixas.push(c);});main.appendChild(elV('label','Mensagem pronta'));const msg=elV('textarea');msg.rows=8;msg.readOnly=true;main.appendChild(msg);const aviso=elV('p');function atualizar(){const sel=caixas.filter(c=>c.checked).map(c=>c.value);msg.value='Olá, Vitrine São Marcos! Quero um orçamento '+(loja?('para a loja '+loja):'para anunciar minha loja')+'. Preciso de: '+(sel.length?sel.join(', '):'Site para o meu comércio')+'. Pode me passar a proposta conforme esse pedido?';}caixas.forEach(c=>c.addEventListener('change',atualizar));atualizar();const btn=elV('button','Copiar mensagem e pedir orçamento');btn.addEventListener('click',async()=>{atualizar();try{await navigator.clipboard.writeText(msg.value);aviso.textContent='Mensagem copiada! Cole no WhatsApp ou Instagram da Vitrine São Marcos.';}catch(e){msg.select();aviso.textContent='Mensagem pronta acima: copie e cole no WhatsApp ou Instagram da Vitrine São Marcos.';}const contato=(typeof CONTATO_VITRINE!=='undefined')?CONTATO_VITRINE:{};if(contato.whatsapp)window.open('https://wa.me/'+contato.whatsapp+'?text='+encodeURIComponent(msg.value),'_blank');else if(contato.instagram)window.open('https://instagram.com/'+contato.instagram,'_blank');});main.appendChild(btn);main.appendChild(aviso);const voltar=elV('a','Voltar para a Vitrine');voltar.href='/';voltar.className='botao';main.appendChild(voltar);}
function slugificarV(txt){return txt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);}
async function renderAdminPagina(){const main=paginaBase('Painel da minha loja');const status=elV('p','Carregando painel...');main.appendChild(status);let fb;try{const mod=await import('./firebase-config.js');const config=mod.firebaseConfig||mod.default||mod.config;const appMod=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');const authMod=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');const fsMod=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');const app=appMod.initializeApp(config);fb={auth:authMod.getAuth(app),db:fsMod.getFirestore(app),authMod,fsMod};}catch(e){status.textContent='Não foi possível carregar o painel agora. Tente de novo em instantes.';return;}
const area=elV('div');main.appendChild(area);
function telaLogin(){area.innerHTML='';status.textContent='Entre com e-mail e senha ou cadastre sua loja. Loja nova entra como não publicada, até aprovação da Vitrine.';const c1=elV('div');c1.className='cartao';c1.appendChild(elV('h2','Entrar'));const email=campo(c1,'E-mail','login-email','email');const senha=campo(c1,'Senha','login-senha','password');const b=elV('button','Entrar');b.addEventListener('click',async()=>{try{await fb.authMod.signInWithEmailAndPassword(fb.auth,email.value.trim(),senha.value);}catch(e){status.textContent='Não foi possível entrar. Confira e-mail e senha.';}});c1.appendChild(b);area.appendChild(c1);const c2=elV('div');c2.className='cartao';c2.appendChild(elV('h2','Cadastrar minha loja'));const nome=campo(c2,'Nome da loja','cad-nome');const slug=campo(c2,'Endereço da loja (slug, ex.: minha-loja)','cad-slug');c2.appendChild(elV('label','Categoria principal'));const nicho=elV('select');nicho.id='cad-nicho';[['comida','Comida'],['servico','Beleza e serviços'],['loja','Loja / pet'],['academia','Academia']].forEach(([v,t])=>{const o=elV('option',t);o.value=v;nicho.appendChild(o);});c2.appendChild(nicho);const email2=campo(c2,'E-mail','cad-email','email');const senha2=campo(c2,'Senha (mínimo 6 caracteres)','cad-senha','password');const b2=elV('button','Criar conta e cadastrar loja');b2.addEventListener('click',async()=>{const s=slugificarV(slug.value||nome.value);if(!nome.value.trim()||!s){status.textContent='Informe o nome da loja.';return;}try{const cred=await fb.authMod.createUserWithEmailAndPassword(fb.auth,email2.value.trim(),senha2.value);await criarLoja(cred.user,s,nome.value.trim(),nicho.value);}catch(e){status.textContent='Não foi possível cadastrar: '+(e.code==='auth/email-already-in-use'?'este e-mail já tem conta, tente entrar.':'confira os dados e tente de novo.');}});c2.appendChild(b2);area.appendChild(c2);}
async function criarLoja(user,slug,nome,nicho){const dados={nome,slug,nicho,categoria:'',chamada:'',foto:'',logo:'',cores:{primaria:'#146b4a',secundaria:'#f5b301'},horarios:'',endereco:'',whatsapp:'',instagram:'',itens:[],modulos:{cardapio:true,catalogo:true,servicos:true,galeria:true,whatsapp:true,planos:true},donoUid:user.uid,publicado:false,criadoEm:new Date().toISOString()};await fb.fsMod.setDoc(fb.fsMod.doc(fb.db,'clientes',slug),dados);status.textContent='Loja cadastrada e aguardando aprovação para aparecer na Vitrine.';telaEditar(user,slug,dados);}
function telaSemLoja(user){area.innerHTML='';status.textContent='Você entrou, mas ainda não tem loja cadastrada.';const c=elV('div');c.className='cartao';const nome=campo(c,'Nome da loja','nova-nome');const slug=campo(c,'Endereço da loja (slug)','nova-slug');c.appendChild(elV('label','Categoria principal'));const nicho=elV('select');[['comida','Comida'],['servico','Beleza e serviços'],['loja','Loja / pet'],['academia','Academia']].forEach(([v,t])=>{const o=elV('option',t);o.value=v;nicho.appendChild(o);});c.appendChild(nicho);const b=elV('button','Cadastrar minha loja');b.addEventListener('click',async()=>{try{await criarLoja(user,slugificarV(slug.value||nome.value),nome.value.trim(),nicho.value);}catch(e){status.textContent='Não foi possível cadastrar. Esse endereço pode já estar em uso.';}});c.appendChild(b);area.appendChild(c);botaoSair();}
function botaoSair(){const b=elV('button','Sair');b.addEventListener('click',()=>fb.authMod.signOut(fb.auth));area.appendChild(b);}
function telaEditar(user,slug,d){area.innerHTML='';status.textContent=d.publicado?'Sua loja está publicada na Vitrine.':'Sua loja está aguardando aprovação para aparecer na Vitrine. Você já pode editar tudo.';const c=elV('div');c.className='cartao';c.appendChild(elV('h2','Editar minha loja'));c.appendChild(elV('p','Endereço: /'+slug));const nome=campo(c,'Nome','ed-nome','text',d.nome);c.appendChild(elV('label','Categoria principal'));const nicho=elV('select');[['comida','Comida'],['servico','Beleza e serviços'],['loja','Loja / pet'],['academia','Academia']].forEach(([v,t])=>{const o=elV('option',t);o.value=v;if(d.nicho===v)o.selected=true;nicho.appendChild(o);});c.appendChild(nicho);const categoria=campo(c,'Categoria (texto exibido)','ed-categoria','text',d.categoria);const chamada=campo(c,'Chamada curta','ed-chamada','text',d.chamada);const foto=campo(c,'Foto principal (URL)','ed-foto','url',d.foto);const logo=campo(c,'Logo (URL)','ed-logo','url',d.logo);const cor1=campo(c,'Cor principal','ed-cor1','color',(d.cores&&d.cores.primaria)||'#146b4a');const cor2=campo(c,'Cor secundária','ed-cor2','color',(d.cores&&d.cores.secundaria)||'#f5b301');const horarios=campo(c,'Horários','ed-horarios','text',d.horarios);const endereco=campo(c,'Endereço','ed-endereco','text',d.endereco);const whats=campo(c,'WhatsApp (só números, com DDD)','ed-whats','tel',d.whatsapp);const insta=campo(c,'Instagram (@ ou URL)','ed-insta','text',d.instagram);c.appendChild(elV('h3','Módulos'));const mods={};['cardapio','catalogo','servicos','galeria','whatsapp','planos'].forEach(m=>{const span=elV('span');span.className='item';const cb=elV('input');cb.type='checkbox';cb.id='mod-'+m;cb.checked=!d.modulos||d.modulos[m]!==false;const l=elV('label',m);l.htmlFor=cb.id;span.appendChild(cb);span.appendChild(l);c.appendChild(span);mods[m]=cb;});c.appendChild(elV('label','Itens do cardápio/catálogo/serviços (JSON: nome, preco, categoria, foto)'));const itens=elV('textarea');itens.rows=10;itens.value=JSON.stringify(d.itens||[],null,2);c.appendChild(itens);const b=elV('button','Salvar alterações');b.addEventListener('click',async()=>{let lista;try{lista=JSON.parse(itens.value||'[]');if(!Array.isArray(lista))throw 0;}catch(e){status.textContent='Itens inválidos: confira o JSON.';return;}const modulos={};Object.keys(mods).forEach(m=>modulos[m]=mods[m].checked);try{await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db,'clientes',slug),{nome:nome.value.trim(),nicho:nicho.value,categoria:categoria.value.trim(),chamada:chamada.value.trim(),foto:foto.value.trim(),logo:logo.value.trim(),cores:{primaria:cor1.value,secundaria:cor2.value},horarios:horarios.value.trim(),endereco:endereco.value.trim(),whatsapp:whats.value.replace(/\D/g,'').slice(0,15),instagram:insta.value.trim(),itens:lista,modulos,donoUid:user.uid,publicado:!!d.publicado});status.textContent='Alterações salvas!';}catch(e){status.textContent='Não foi possível salvar. Tente de novo.';}});c.appendChild(b);area.appendChild(c);botaoSair();}
fb.authMod.onAuthStateChanged(fb.auth,async(user)=>{if(!user){telaLogin();return;}status.textContent='Carregando sua loja...';try{const q=fb.fsMod.query(fb.fsMod.collection(fb.db,'clientes'),fb.fsMod.where('donoUid','==',user.uid));const snap=await fb.fsMod.getDocs(q);if(snap.empty)telaSemLoja(user);else{const docSnap=snap.docs[0];telaEditar(user,docSnap.id,docSnap.data());}}catch(e){status.textContent='Não foi possível carregar sua loja agora.';}});}
if(location.pathname==='/'){document.addEventListener('click',(e)=>{const b=e.target.closest('button');if(!b||b.textContent.trim()!=='Pedir orçamento')return;const art=b.closest('article');if(!art)return;e.preventDefault();e.stopPropagation();const link=art.querySelector('a[href]');let slug='';try{slug=new URL(link.href).pathname.replace(/^\//,'');}catch(err){}location.href='/orcamento'+(slug?('?loja='+encodeURIComponent(slug)):'');},true);let tentativas=0;const timer=setInterval(()=>{tentativas++;document.querySelectorAll('a[href*="#orcamento"]').forEach(a=>a.href='/orcamento');const titulos=[...document.querySelectorAll('h2')];const orc=titulos.find(h=>h.textContent.trim()==='Monte seu orçamento');if(orc){const secao=orc.closest('section');if(secao&&secao.querySelector('input[type=checkbox]'))secao.style.display='none';else{orc.style.display='none';let n=orc.nextElementSibling;while(n&&n.tagName!=='FOOTER'){const prox=n.nextElementSibling;if(n.querySelector&&n.querySelector('article'))break;n.style.display='none';n=prox;}}if(!document.querySelector('#botao-orcamento-final')){const grande=elV('a','Fazer um orçamento');grande.id='botao-orcamento-final';grande.href='/orcamento';grande.className='botao';grande.style.cssText='display:block;text-align:center;font-size:22px;padding:20px;margin:44px 8px;background:#146b4a;color:#fff;border-radius:999px;text-decoration:none;font-weight:800';(secao||orc).parentNode.insertBefore(grande,secao||orc);}clearInterval(timer);}if(tentativas>40)clearInterval(timer);},300);}
