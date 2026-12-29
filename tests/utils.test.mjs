import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { esc, urlSegura, slugDaUrl, linkWhatsApp, mensagemItem } from "../js/utils.js";

test("escapa HTML (anti-XSS)", () => {
  assert.equal(esc('<script>alert("x")</script>'), "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
});
test("urlSegura bloqueia javascript: e aceita https/assets", () => {
  assert.equal(urlSegura("javascript:alert(1)"), "");
  assert.equal(urlSegura("data:text/html,x"), "");
  assert.equal(urlSegura("assets/pizza.jpg"), "/assets/pizza.jpg");
  assert.equal(urlSegura("https://exemplo.com/foto.jpg"), "https://exemplo.com/foto.jpg");
  assert.equal(urlSegura("assets/../segredo"), "");
});
test("slug por caminho e por query", () => {
  assert.equal(slugDaUrl("/pizzaria-demo", ""), "pizzaria-demo");
  assert.equal(slugDaUrl("/", "?cliente=Barbearia-Demo"), "barbearia-demo");
  assert.equal(slugDaUrl("/", ""), "");
  assert.equal(slugDaUrl("/index.html", ""), "");
});
test("whatsapp monta link e mensagem por item", () => {
  const c = { nome: "Pizzaria X", nicho: "comida", whatsapp: "5571999999999" };
  const item = { nome: "Pizza Calabresa", preco: 44.9 };
  const link = linkWhatsApp(c.whatsapp, mensagemItem(c, item));
  assert.ok(link.startsWith("https://wa.me/5571999999999?text="));
  assert.ok(decodeURIComponent(link).includes("quero pedir: Pizza Calabresa"));
  assert.ok(decodeURIComponent(link).includes("44,90"));
  assert.equal(linkWhatsApp("123", "oi"), "");
});
test("demos válidos: 3 clientes, módulos e itens", async () => {
  const dados = JSON.parse(await readFile(new URL("../data/demo-clientes.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(dados).sort(), ["barbearia-demo", "petshop-demo", "pizzaria-demo"]);
  for (const c of Object.values(dados)) {
    assert.equal(c.demonstracao, true);
    assert.ok(c.itens.length >= 4 && c.categorias.length >= 2);
    assert.ok(c.modulos.itens && c.modulos.galeria && c.modulos.horario);
    for (const i of c.itens) assert.ok(urlSegura(i.imagem), i.nome);
  }
});
