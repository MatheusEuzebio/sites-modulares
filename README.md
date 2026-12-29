# Vitrine São Marcos — sites para comércios locais

Um sistema só para todos os clientes: **template único** (HTML/CSS/JS puro, sem
build) + **um documento por cliente no Firestore**. Cliente novo = documento
novo, sem código novo. Endereço de cada site: `seudominio.com.br/nome-do-negocio`
(também funciona `?cliente=nome-do-negocio`).

Sem Firebase configurado, o site já funciona com os 3 clientes fictícios de
demonstração em `data/demo-clientes.json`: `/pizzaria-demo`, `/barbearia-demo`
e `/petshop-demo`.

## Módulos (ligar/desligar por cliente, campo `modulos`)

`hero`, `itens` (cardápio/catálogo/serviços/planos com foto e preço, abas por
categoria), `galeria`, `depoimentos`, `horario`, `endereco` (com rota),
`instagram`. Nichos `comida`, `servico`, `loja` e `academia` mudam rótulos e
chamada do WhatsApp; cor do cliente em `corPrimaria`/`corSecundaria`.
Cada item tem botão de WhatsApp com a mensagem já montada.

## Passo a passo para colocar no ar (só você faz as contas)

### 1. GitHub
1. Crie um repositório novo na sua conta (ex.: `sites-modulares`), público ou privado.
2. Suba esta pasta inteira para ele (pelo site do GitHub: *Add file > Upload
   files*, ou `git init`, `git add .`, `git commit`, `git push`).
3. Não use GitHub Pages para os sites de cliente: a regra oficial dele proíbe
   hospedar negócio comercial. O GitHub guarda o código; quem publica é o
   Cloudflare Pages (passo 3).

### 2. Firebase (plano Spark, gratuito)
1. Em console.firebase.google.com, crie um projeto (pode desativar o Analytics).
2. *Firestore Database > Criar banco de dados* (modo produção, região
   `southamerica-east1` se aparecer).
3. *Firestore > Regras*: apague o conteúdo e cole o arquivo `firestore.rules`
   deste repositório. Publique.
4. *Configurações do projeto > Seus apps > Web (`</>`)*: registre o app e copie
   o objeto `firebaseConfig`.
5. Cole esse objeto em `js/firebase-config.js` (substituindo o `null`) e suba
   de novo no GitHub. A `apiKey` web não é segredo; quem protege é a regra.
6. Importe as demonstrações: *Configurações > Contas de serviço > Gerar nova
   chave privada*, salve o arquivo **fora** do repositório e rode na sua máquina:
   `npm install` e depois
   `GOOGLE_APPLICATION_CREDENTIALS=caminho/da/chave.json npm run seed`.
   Alternativa sem script: criar os 3 documentos à mão no console, copiando os
   campos de `firebase/seed-clientes.json`.

### 3. Cloudflare Pages (gratuito)
1. Em dash.cloudflare.com > *Workers & Pages > Create > Pages > Connect to Git*,
   autorize o GitHub e escolha o repositório.
2. Build: deixe **build command vazio** e **output directory** como `/` (raiz).
3. *Save and Deploy*. Cada push no GitHub republica sozinho.
4. O arquivo `_redirects` já faz `/nome-do-negocio` abrir o template certo.
5. Domínio próprio: *Custom domains* no projeto Pages, quando quiser.

## Adicionar um cliente novo

1. No Firestore, coleção `clientes`, crie um documento com ID = slug
   (ex.: `pizzaria-do-ze`), copiando a estrutura de um demo.
2. Troque nome, slogan, nicho, cores, WhatsApp (só dígitos, com DDD e 55),
   endereço, horário, itens e fotos (URLs https ou arquivos em `assets/`).
3. `publicado: true` e `demonstracao: false`. Pronto: o site abre em
   `seudominio.com.br/pizzaria-do-ze`, sem mexer em código.
4. Para o dono editar o próprio site no futuro, preencha `donoUid` com o UID
   dele no Firebase Authentication; as regras já impedem editar o de outro.

## Preços aprovados (29/12/2026)

Serviço simples R$ 497 · Comida R$ 697 · Academia/studio R$ 697 · Loja/moda
R$ 897 · Premium R$ 1.197 · Combo com pack de 12 artes +R$ 150.
Mensalidade: Essencial R$ 49 · Ativa R$ 79 · Completa R$ 129.

## Testes

`npm test` roda os testes de utilidades e dos dados de demonstração (Node 20+,
sem instalar nada). Para ver local: `npm run dev` e abra
`http://localhost:8000/?cliente=pizzaria-demo`.

## Limites honestos

- Sem painel do dono ainda: atualização é feita editando o documento (entra na
  mensalidade). Painel só depois de clientes pagantes pedirem.
- Fotos no repositório ou URL pública; Cloud Storage do Firebase exige plano
  pago (Blaze) e não foi ativado.
- Spark gratuito: 50 mil leituras/dia no Firestore — folga para dezenas de
  sites de bairro; se um dia estourar, a conversa é migrar com aprovação.
- Depoimento só real e autorizado; preço/horário só confirmado pelo dono.
