// Importa firebase/seed-clientes.json para a coleção "clientes" do Firestore.
// Uso (na sua máquina, depois de criar o projeto Firebase):
//   npm install
//   GOOGLE_APPLICATION_CREDENTIALS=./chave-servico.json npm run seed
// A chave de conta de serviço NUNCA vai para o GitHub (está no .gitignore).
import { readFile } from "node:fs/promises";
import admin from "firebase-admin";

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error("Defina GOOGLE_APPLICATION_CREDENTIALS apontando para a chave de conta de serviço (fora do Git).");
  process.exit(1);
}
admin.initializeApp({ credential: admin.credential.applicationDefault() });
const db = admin.firestore();
const dados = JSON.parse(await readFile(new URL("../firebase/seed-clientes.json", import.meta.url), "utf8"));
for (const [slug, cliente] of Object.entries(dados)) {
  await db.collection("clientes").doc(slug).set(cliente, { merge: true });
  console.log("importado:", slug);
}
console.log("Pronto. Abra /pizzaria-demo, /barbearia-demo e /petshop-demo para conferir.");
