// Fuja das P2 e Fuja das P3 dentro do Fuja do Nabo (aluno/fuja-do-nabo/).
//
// Os dois nasceram como sites próprios (github.com/ChapaPrisma/fuja-das-p2 e fuja-das-p3): provas antigas
// transcritas e resolvidas questão por questão, com o Raio-X de cada matéria (o que cai, quanto vale, padrões,
// armadilhas, banco de questões, simulado) e, na P3, o Guia da P3. Este script traz tudo para o site do Grêmio
// sem reescrever o conteúdo à mão:
//
//   - cada matéria vira aluno/fuja-do-nabo/p2/<matéria>/ e aluno/fuja-do-nabo/p3/<matéria>/, com os PDFs (pdf/)
//     copiados como estão. A página ganha o cabeçalho, a trilha, o rodapé, as cores e as fontes do site;
//   - o CSS das páginas originais é escopado (.fp--p3, .fp--p2 para o Raio-X da P2, .fp--p2l para a lista de
//     provas da P2, .fp para a barra de seções e os documentos, que são comuns), perde as cores da chapa e vai
//     para assets/css/fuja-provas-gerado.css. As cores e os ajustes ficam em assets/css/fuja-provas.css (à mão);
//   - o código das páginas, igual em todas as matérias, vai para assets/js/fuja-provas/ (p3.js, p2.js,
//     notacao.js), com o contato do site (config.js) no lugar do Instagram da chapa;
//   - o catálogo (as abas da página do Fuja do Nabo e a aba da página inicial) vai para
//     assets/js/dados/fuja-provas.js.
//
// Uso: node ferramentas/fuja-provas.mjs [--p2=pasta] [--p3=pasta]
//   Sem as pastas, clona (ou atualiza) os dois repositórios em ferramentas/.cache/.
//   Rode de novo quando os sites originais mudarem (prova nova, correção de gabarito) ou quando o contato do
//   site mudar em config.js. Se o código das páginas originais mudar num ponto que este script troca, ele para
//   e diz qual troca não encontrou: ajuste a lista TROCAS_P3 ou TROCAS_P2.

import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { site } from "../assets/js/config.js";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const DESTINO = join(RAIZ, "aluno/fuja-do-nabo");
const R = "../../../../";   // da página de uma matéria até a raiz do site
const REPOS = { p2: "https://github.com/ChapaPrisma/fuja-das-p2.git", p3: "https://github.com/ChapaPrisma/fuja-das-p3.git" };
const EMAIL = site.contato?.email;
if (!EMAIL) throw new Error("config.js não tem site.contato.email");

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
function fonte(qual) {
  if (args[qual]) return args[qual];
  const pasta = join(RAIZ, "ferramentas/.cache", `fuja-das-${qual}`);
  if (existsSync(join(pasta, ".git"))) execFileSync("git", ["-C", pasta, "pull", "-q", "--ff-only"], { stdio: "inherit" });
  else execFileSync("git", ["clone", "-q", "--depth", "1", REPOS[qual], pasta], { stdio: "inherit" });
  return pasta;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };
const textoDe = (h) => String(h ?? "").replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ENT[e]).replace(/\s+/g, " ").trim();
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function pega(re, h, oque) { const m = h.match(re); if (!m) throw new Error(`Não achei ${oque}`); return m; }
const ler = (f) => readFileSync(f, "utf8");

/* ---------------- página inicial de cada site: contador, textos e a lista de matérias ---------------- */

function lerInicio(pasta) {
  const h = ler(join(pasta, "index.html"));
  const contador = [...pega(/<div class="contador">([\s\S]*?)<\/div>/, h, "o contador")[1].matchAll(/<span><b>([\s\S]*?)<\/b>([\s\S]*?)<\/span>/g)]
    .map(([, n, rotulo]) => ({ n: textoDe(n), rotulo: textoDe(rotulo) }));
  const lead = textoDe(pega(/<p class="lead">([\s\S]*?)<\/p>/, h, "a abertura")[1]);
  const intro = textoDe(pega(/<section id="materias">[\s\S]*?<p>([\s\S]*?)<\/p>/, h, "a introdução das matérias")[1]);
  const passos = [...h.matchAll(/<div class="passo"><span class="n">([\s\S]*?)<\/span><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><\/div>/g)]
    .map(([, quando, titulo, texto]) => ({ quando: textoDe(quando), titulo: textoDe(titulo), texto: textoDe(texto) }));
  const leitura = [...h.matchAll(/<div class="leg"><span class="k (\w)">([\s\S]*?)<\/span><b>([\s\S]*?)<\/b>([\s\S]*?)<\/div>/g)]
    .map(([, tipo, rotulo, titulo, texto]) => ({ tipo, rotulo: textoDe(rotulo), titulo: textoDe(titulo), texto: textoDe(texto) }));
  const faltam = [...(h.match(/<section id="falta">[\s\S]*?<ul>([\s\S]*?)<\/ul>/)?.[1] || "").matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, t]) => textoDe(t));
  // as matérias, na ordem e nos grupos (semestre, área) da página
  const materias = [];
  let semestre = null, area = null;
  for (const m of h.matchAll(/<h3 class="semestre" id="sem(\d+)">|<div class="area"><h3>([\s\S]*?)<\/h3>|<a class="mat" href="([^"]+)">([\s\S]*?)<\/a>/g)) {
    if (m[1]) { semestre = +m[1]; continue; }
    if (m[2] != null) { area = textoDe(m[2]); continue; }
    const c = m[4];
    materias.push({
      pasta: m[3].replace(/index\.html$/, "").replace(/\/$/, ""),
      codigo: textoDe(c.match(/<span class="cod">([\s\S]*?)<\/span>/)?.[1]),
      nome: textoDe(c.match(/<h4>([\s\S]*?)<\/h4>/)?.[1]),
      numeros: textoDe(c.match(/<div class="num">([\s\S]*?)<\/div>/)?.[1]),
      selos: [...c.matchAll(/<span class="chip[^"]*"( style="[^"]*")?>([\s\S]*?)<\/span>/g)].map(([, estilo, t]) => ({ texto: textoDe(t), aviso: !!estilo })),
      semestre, area,
    });
  }
  if (!materias.length) throw new Error(`Nenhuma matéria em ${pasta}`);
  return { contador, lead, intro, passos, leitura, faltam, materias };
}

/* ---------------- CSS: escopo, nada da identidade da chapa ---------------- */

// lê o CSS em regras, grupos (@media, @supports) e blocos crus (@keyframes)
function partes(css) {
  const nos = []; let i = 0;
  while (i < css.length) {
    if (/\s/.test(css[i])) { i++; continue; }
    if (css.startsWith("/*", i)) { i = css.indexOf("*/", i + 2) + 2; continue; }
    const abre = css.indexOf("{", i);
    if (abre < 0) break;
    const cab = css.slice(i, abre).trim();
    let prof = 1, j = abre + 1;
    while (j < css.length && prof) { if (css[j] === "{") prof++; else if (css[j] === "}") prof--; j++; }
    const dentro = css.slice(abre + 1, j - 1);
    if (/^@(media|supports)/.test(cab)) nos.push({ tipo: "grupo", cab, filhos: partes(dentro) });
    else if (cab.startsWith("@")) nos.push({ tipo: "cru", cab, dentro });
    else nos.push({ tipo: "regra", sel: cab, dentro });
    i = j;
  }
  return nos;
}
function separa(txt, sep) {   // separa por `sep` fora de parênteses e aspas
  const out = []; let prof = 0, aspas = null, ini = 0;
  for (let k = 0; k < txt.length; k++) {
    const c = txt[k];
    if (aspas) { if (c === aspas) aspas = null; continue; }
    if (c === '"' || c === "'") aspas = c;
    else if (c === "(" || c === "[") prof++;
    else if (c === ")" || c === "]") prof--;
    else if (c === sep && !prof) { out.push(txt.slice(ini, k)); ini = k + 1; }
  }
  out.push(txt.slice(ini));
  return out.map((s) => s.trim()).filter(Boolean);
}
// O que só existia no topo, no rodapé e na página inicial dos sites originais (o site do Grêmio tem os seus),
// o modo escuro e o tema "caderno" ficam de fora.
const MORTO = [/\.(tema|band|hero|faixa|volta|previa-aviso|cta-hero|cta|atalhos-sem|mat|semestre|topo|contador|passos?|legenda|leg|erro|falta|area|grade|eyebrow|mt)(?![\w-])/,
  /\.k\.[a-z]/, /(^|[\s>+~])footer(?![\w-])/, /^body::before/, /^html\b/, /data-theme/];
// A barra de seções e a lista de documentos são iguais na P2 e na P3: ficam as da P3, comuns a todas (.fp).
const COMUM = /nav\.toc|\.toc-|\.docs(?![\w-])|\.ar(?![\w-])|\.ar-[lrd](?![\w-])/;
const ANIMACOES = /\b(pop|quica|entra|ponteiro)\b/g;

function declaracao(prop, valor) {
  if (prop.startsWith("--")) return null;                                        // as variáveis vêm de fuja-provas.css
  if (prop === "text-transform" && /uppercase/.test(valor)) return null;         // rótulos em texto normal
  if (prop === "letter-spacing" && /em\b/.test(valor)) return null;
  if (prop === "font-weight" && valor === "500") valor = "600";                  // a Nunito do site não tem o 500
  if (prop === "font") valor = valor.replace(/^500\b/, "600");
  valor = valor
    .replace(/var\(--laranja\)/g, prop === "color" ? "var(--fp-acento-texto)" : prop === "accent-color" ? "var(--azul)" : prop.startsWith("outline") ? "var(--tinta)" : "var(--fp-acento)")
    .replace(/#C2410C/gi, "var(--fp-acento-texto)")
    .replace(/#0F2347/gi, "var(--tinta)")
    .replace(/var\(--amarelo\)/g, "var(--sol)")
    .replace(/var\(--lilas\)/g, "var(--fp-lilas)")
    .replace(/rgba\(15,\s*35,\s*71,/g, "rgba(18, 23, 53,")
    .replace(/rgba\(255,\s*107,\s*61,/g, "rgba(255, 216, 77,");
  if (prop === "animation" || prop === "animation-name") valor = valor.replace(ANIMACOES, "fp-$1");
  return `${prop}:${valor}`;
}
function prefixar(sel, escopo) {
  if (sel === ":root" || sel === "body") return escopo;
  if (sel === "*") return `${escopo} *`;
  return `${escopo} ${sel}`;
}
function emitir(nos, escopo, ehP3) {
  let out = "";
  for (const no of nos) {
    if (no.tipo === "grupo") {
      if (/prefers-color-scheme/.test(no.cab)) continue;
      const dentro = emitir(no.filhos, escopo, ehP3);
      if (dentro.trim()) out += `${no.cab}{\n${dentro}}\n`;
    } else if (no.tipo === "cru") {
      if (ehP3 && /^@keyframes/.test(no.cab)) out += `${no.cab.replace(/@keyframes\s+(\w+)/, "@keyframes fp-$1")}{${no.dentro}}\n`;
    } else {
      const sels = separa(no.sel, ",").filter((s) => !MORTO.some((re) => re.test(s)))
        .flatMap((s) => (COMUM.test(s) ? (ehP3 ? [prefixar(s, ".fp")] : []) : [prefixar(s, escopo)]));
      const ds = separa(no.dentro.replace(/\/\*[\s\S]*?\*\//g, ""), ";").map((d) => { const p = d.indexOf(":"); return declaracao(d.slice(0, p).trim(), d.slice(p + 1).trim()); }).filter(Boolean);
      if (sels.length && ds.length) out += `${sels.join(",")}{${ds.join(";")}}\n`;
    }
  }
  return out;
}

/* ---------------- código das páginas: um arquivo só, com as trocas ---------------- */

const mailtoJS = (prova) => `<a href="mailto:${EMAIL}?subject=' + encodeURIComponent('Fuja das ${prova}: ' + T.materia) + '">${EMAIL}</a>`;
const TROCAS_P3 = [
  [`Avise a Prisma em <a href="https://instagram.com/prisma.poli" target="_blank" rel="noopener">@prisma.poli</a>.</p>\` +`,
    `Escreva para <a href="mailto:${EMAIL}?subject=\${encodeURIComponent('Fuja das P3: ' + T.materia)}">${EMAIL}</a>.</p>\` +`],
  [`out.setAuthor('Fuja das P3 · Chapa Prisma');`, `out.setAuthor('Fuja das P3 · ${site.nome}');`],
  [`laranja = rgb(1, .42, .24), azul = rgb(.06, .14, .28), cinza = rgb(.36, .39, .47);`,
    `laranja = rgb(.133, .18, .518), azul = rgb(.071, .09, .208), cinza = rgb(.29, .314, .439); /* cores do Grêmio: "laranja" é o azul da logo e "azul" é a tinta (tokens.css) */`],
  [`'Feito por alunos da Chapa Prisma. Não é gabarito oficial. Encontrou algum problema? Avise em @prisma.poli.'`,
    `'Feito por alunos. Não é gabarito oficial. Encontrou algum problema? Escreva para ${EMAIL}.'`],
  [`capa.drawText('chapaprisma.github.io/fuja-das-p3', {`, `capa.drawText(ok(bold, (location.host + location.pathname).replace(/index\\.html$/, '')), {`],
  [`const lim = 90;`, `const lim = box.closest('nav').getBoundingClientRect().bottom + 40; /* abaixo do cabeçalho fixo do site e desta barra */`],
];
const TROCAS_P2 = [
  [`document.title = 'Raio-X ' + T.materia;`, ``],
  [`av.push('<b>Achou um erro?</b> Avise em @prisma.poli.');`, `av.push('<b>Achou um erro?</b> Escreva para ${mailtoJS("P2")}.');`],
  [` Os links diretos entram quando o guia de teoria da Prisma estiver no ar.`, ` Os links diretos entram quando o guia de teoria estiver no ar.`],
  [`document.getElementById('rodape').innerHTML = \`<b>Fuja das P2</b> · uma iniciativa da chapa <b>Prisma</b> · Grêmio Politécnico · @prisma.poli<br>Transcrição`,
    `document.getElementById('fpCreditos').innerHTML = \`Transcrição`],
  [`:'pendente'}.\`;`, `:'pendente'}.<br>Material feito por alunos. Não é gabarito oficial.\`;`],
];
function trocar(codigo, trocas, nome) {
  for (const [de, para] of trocas) {
    const n = codigo.split(de).length - 1;
    if (n !== 1) throw new Error(`${nome}: esperava achar 1 vez, achei ${n}: ${de.slice(0, 80)}`);
    codigo = codigo.replace(de, () => para);
  }
  return codigo;
}
const unico = (conjunto, nome) => { if (conjunto.size !== 1) throw new Error(`O código de ${nome} não é igual em todas as matérias (${conjunto.size} versões).`); return [...conjunto][0]; };
const AVISO_GERADO = (origem) => `// GERADO por ferramentas/fuja-provas.mjs a partir de ${origem}: não edite aqui.\n// Mude no site original (ou nas trocas do script) e rode o script de novo.\n`;

/* ---------------- a página de cada matéria ---------------- */

function casca({ titulo, descricao, classe, topo, barra = "", principal, creditos, scripts = "" }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descricao)}">
  <meta name="theme-color" content="#fbfbfe">
  <link rel="icon" href="${R}assets/img/marca/favicon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=Nunito:ital,wght@0,400;0,600;0,700;0,800;1,400&display=swap">
  <link rel="stylesheet" href="${R}assets/css/tokens.css">
  <link rel="stylesheet" href="${R}assets/css/base.css">
  <link rel="stylesheet" href="${R}assets/css/componentes.css">
  <link rel="stylesheet" href="${R}assets/css/fuja-provas-gerado.css">
  <link rel="stylesheet" href="${R}assets/css/fuja-provas.css">
  <script type="module" src="${R}assets/js/site.js"></script>
</head>
<body data-area="aluno">
  <!-- Página gerada por ferramentas/fuja-provas.mjs a partir do site original. Para mudar o conteúdo, mude lá e rode o script. -->
  <a class="pular" href="#conteudo">Pular para o conteúdo</a>
  <div data-componente="cabecalho"></div>
  <div class="fp ${classe}">
${topo}
${barra}
<main id="conteudo" class="wrap">${principal}</main>
${creditos}
  </div>
  <div data-componente="rodape"></div>
${scripts}
</body>
</html>
`;
}

function topo({ qual, m, outra, sub, comDocs }) {
  const P = qual.toUpperCase();
  const onde = [m.semestre ? `${m.semestre}º semestre` : "", m.area || ""].filter(Boolean).join(" · ");
  return `<header class="wrap fp-topo">
  <nav class="trilha" aria-label="Você está em"><ol><li><a href="${R}">Início</a></li><li><a href="${R}aluno/">Área do aluno</a></li><li><a href="../../">Fuja do Nabo</a></li><li><a href="../../#fuja-${qual}">Fuja das ${P}</a></li><li aria-current="page">${esc(m.nome)}</li></ol></nav>
  <p class="fp-selo"><b>Fuja das ${P}</b>${onde ? `<span>${esc(onde)}</span>` : ""}</p>
  <h1 id="titulo">${esc(m.nome)}</h1>
  ${sub}
  ${outra ? `<p class="fp-outra"><a href="../../${outra}/${m.id}/">Ver também a Fuja das ${outra.toUpperCase()} de ${esc(m.nome)}</a></p>` : ""}
  ${comDocs ? `<div class="docs" id="docs"></div>` : ""}
</header>`;
}

function scriptsDepoisDos(h) {
  const i = h.indexOf('<script id="dados"');
  return [...h.slice(i).matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
}

/* ---------------- tudo junto ---------------- */

const pastas = { p2: fonte("p2"), p3: fonte("p3") };
const inicio = { p2: lerInicio(pastas.p2), p3: lerInicio(pastas.p3) };

// Uma lista só de matérias, na ordem da P3 (que tem semestre e área); a P2 entra pela sigla.
const chave = (codigo) => codigo.split("/")[0].trim();
const materias = inicio.p3.materias.map((m) => ({ id: m.pasta, nome: m.nome, codigo: m.codigo, semestre: m.semestre, area: m.area, p3: { fonte: m.pasta, numeros: m.numeros, selos: m.selos } }));
for (const m of inicio.p2.materias) {
  let u = materias.find((x) => chave(x.codigo) === chave(m.codigo));
  if (!u) { u = { id: m.pasta, nome: m.nome, codigo: m.codigo, semestre: null, area: null }; materias.push(u); }
  u.p2 = { fonte: m.pasta, numeros: m.numeros, selos: m.selos };
}

const codigos = { p3: new Set(), notacao: new Set(), p2: new Set() };
const css = { p3: new Set(), p2: new Set(), p2l: new Set() };

for (const qual of ["p2", "p3"]) {
  const base = join(DESTINO, qual);
  mkdirSync(base, { recursive: true });
  // matérias que saíram do site original saem daqui também
  const ids = new Set(materias.filter((m) => m[qual]).map((m) => m.id));
  for (const d of readdirSync(base, { withFileTypes: true })) if (d.isDirectory() && !ids.has(d.name)) rmSync(join(base, d.name), { recursive: true, force: true });

  for (const m of materias.filter((x) => x[qual])) {
    const origem = join(pastas[qual], m[qual].fonte);
    const h = ler(join(origem, "index.html"));
    const saida = join(base, m.id);
    rmSync(join(saida, "pdf"), { recursive: true, force: true });
    mkdirSync(saida, { recursive: true });
    if (existsSync(join(origem, "pdf"))) cpSync(join(origem, "pdf"), join(saida, "pdf"), { recursive: true });

    const estilos = [...h.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((x) => x[1]).join("\n");
    const outra = qual === "p3" ? (m.p2 ? "p2" : null) : (m.p3 ? "p3" : null);
    const principal = pega(/<main class="wrap">([\s\S]*?)<\/main>/, h, `o conteúdo de ${qual}/${m.id}`)[1];
    const dados = h.match(/<script id="dados" type="application\/json">([\s\S]*?)<\/script>/)?.[1];
    const titulo = `${m.nome} · Fuja das ${qual.toUpperCase()} | ${site.nomeCompleto}`;
    let pagina;

    if (qual === "p3") {
      css.p3.add(estilos);
      const [principalJS, notacao] = [scriptsDepoisDos(h).find((s) => s.includes("JSON.parse(document.getElementById('dados')")), scriptsDepoisDos(h).find((s) => s.includes("notação matemática"))];
      codigos.p3.add(principalJS); codigos.notacao.add(notacao);
      const barra = pega(/<nav class="toc"[\s\S]*?<\/nav>/, h, `a barra de ${m.id}`)[0];
      if (!barra.includes('<a class="toc-home" href="../"')) throw new Error(`A barra de ${m.id} mudou`);
      const rodape = pega(/<footer[^>]*>([\s\S]*?)<\/footer>/, h, `o rodapé de ${m.id}`)[1];
      pagina = casca({
        titulo, classe: "fp--p3",
        descricao: h.match(/<meta name="description" content="([^"]*)">/)?.[1] || `P3 de ${m.nome} transcritas e resolvidas.`,
        topo: topo({ qual, m, outra, sub: `<div class="sub" id="sub"></div>`, comDocs: true }),
        barra: barra.replace('<a class="toc-home" href="../"', '<a class="toc-home" href="../../#fuja-p3"'),
        principal,
        creditos: `<p class="wrap fp-creditos">${rodape.split("<br>").slice(1).join("<br>")}</p>`,
        scripts: `<script id="dados" type="application/json">${dados}</script>
<script src="${R}assets/js/fuja-provas/p3.js"></script>
<script src="${R}assets/js/fuja-provas/notacao.js"></script>`,
      });
    } else if (h.includes('id="heat"')) {
      // P2 com Raio-X
      css.p2.add(estilos);
      codigos.p2.add(scriptsDepoisDos(h)[0]);
      const links = [...pega(/<nav class="toc"[\s\S]*?<\/nav>/, h, `a barra de ${m.id}`)[0].matchAll(/<a href="(#[\w-]+)">([\s\S]*?)<\/a>/g)]
        .map(([, href, t]) => (href === "#simulado" ? `<a href="${href}" class="toc-sim"><span class="ic" aria-hidden="true"></span>${t}</a>` : `<a href="${href}">${t}</a>`)).join("");
      pagina = casca({
        titulo, classe: "fp--p2",
        descricao: `Provas antigas de P2 de ${m.nome} (${m.codigo}), transcritas e resolvidas questão por questão: ${m.p2.numeros}.`,
        topo: topo({ qual, m, outra, sub: `<div class="sub" id="sub"></div>`, comDocs: true }),
        barra: `<nav class="toc" aria-label="Seções desta matéria"><div class="wrap toc-in">
  <a class="toc-home" href="../../#fuja-p2" aria-label="Voltar para todas as matérias"><span class="ar ar-l">←</span> Matérias</a>
  <div class="toc-scroll" id="toc">${links}</div>
</div></nav>`,
        principal,
        creditos: `<p class="wrap fp-creditos" id="fpCreditos"></p>`,
        scripts: `<script id="dados" type="application/json">${dados}</script>
<script src="${R}assets/js/fuja-provas/p2.js"></script>
<script src="${R}assets/js/fuja-provas/barra.js"></script>`,
      });
    } else {
      // P2 só com a lista das provas
      css.p2l.add(estilos);
      const insta = `<a href="https://instagram.com/prisma.poli" target="_blank" rel="noopener">@prisma.poli</a>`;
      if (!principal.includes(insta)) throw new Error(`O aviso de correção de ${m.id} mudou`);
      const sub = pega(/<p class="sub">([\s\S]*?)<\/p>/, h, `o resumo de ${m.id}`)[1];
      const rodape = [...pega(/<footer>([\s\S]*?)<\/footer>/, h, `o rodapé de ${m.id}`)[1].matchAll(/<span>([\s\S]*?)<\/span>/g)].pop()?.[1] || "";
      pagina = casca({
        titulo, classe: "fp--p2l",
        descricao: `Provas antigas de P2 de ${m.nome} (${m.codigo}), transcritas e resolvidas questão por questão: ${m.p2.numeros}.`,
        topo: topo({ qual, m, outra, sub: `<p class="sub">${sub}</p>`, comDocs: false }),
        principal: principal.replace(insta, `<a href="mailto:${EMAIL}?subject=${encodeURIComponent(`Fuja das P2: ${m.nome}`)}">${EMAIL}</a>`),
        creditos: `<p class="wrap fp-creditos">${rodape}</p>`,
      });
    }
    writeFileSync(join(saida, "index.html"), pagina);
  }

  // o endereço da pasta (p2/, p3/) leva à aba certa da página do Fuja do Nabo
  const P = qual.toUpperCase();
  writeFileSync(join(base, "index.html"), `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Fuja das ${P} | ${site.nomeCompleto}</title>
  <meta name="robots" content="noindex">
  <!-- As matérias do Fuja das ${P} ficam numa aba da página do Fuja do Nabo. Este arquivo só redireciona
       (gerado por ferramentas/fuja-provas.mjs). -->
  <meta http-equiv="refresh" content="0; url=../#fuja-${qual}">
  <link rel="canonical" href="../">
  <script>location.replace("../#fuja-${qual}");</script>
</head>
<body>
  <p>As matérias do Fuja das ${P} estão na página do <a href="../#fuja-${qual}">Fuja do Nabo</a>.</p>
</body>
</html>
`);
}

// código
const pastaJS = join(RAIZ, "assets/js/fuja-provas");
mkdirSync(pastaJS, { recursive: true });
writeFileSync(join(pastaJS, "p3.js"), AVISO_GERADO("github.com/ChapaPrisma/fuja-das-p3 (o script de cada matéria)") + trocar(unico(codigos.p3, "P3"), TROCAS_P3, "p3.js"));
writeFileSync(join(pastaJS, "notacao.js"), AVISO_GERADO("github.com/ChapaPrisma/fuja-das-p3 (a notação matemática)") + unico(codigos.notacao, "notação"));
writeFileSync(join(pastaJS, "p2.js"), AVISO_GERADO("github.com/ChapaPrisma/fuja-das-p2 (o Raio-X de cada matéria)") + trocar(unico(codigos.p2, "P2"), TROCAS_P2, "p2.js"));

// estilos
const cssP3 = unico(css.p3, "CSS da P3"), cssP2 = unico(css.p2, "CSS da P2"), cssP2l = unico(css.p2l, "CSS da lista da P2");
writeFileSync(join(RAIZ, "assets/css/fuja-provas-gerado.css"), `/* GERADO por ferramentas/fuja-provas.mjs: não edite aqui.
   É o CSS das páginas originais do Fuja das P2 e do Fuja das P3, escopado (.fp--p3; .fp--p2, o Raio-X da P2;
   .fp--p2l, a lista de provas da P2; .fp, a barra de seções e os documentos, comuns) e com as cores trocadas
   por variáveis. As variáveis, as fontes e os ajustes ficam em fuja-provas.css. */

/* ---------- comum e P3 ---------- */
${emitir(partes(cssP3), ".fp--p3", true)}
/* ---------- P2 com Raio-X ---------- */
${emitir(partes(cssP2), ".fp--p2", false)}
/* ---------- P2 só com a lista de provas ---------- */
${emitir(partes(cssP2l), ".fp--p2l", false)}`);

// catálogo
const semFonte = ({ fonte: _, ...resto }) => resto;
const catalogo = {
  p2: { lead: inicio.p2.lead, intro: inicio.p2.intro, contador: inicio.p2.contador, passos: inicio.p2.passos },
  p3: { lead: inicio.p3.lead, intro: inicio.p3.intro, contador: inicio.p3.contador, passos: inicio.p3.passos, faltam: inicio.p3.faltam },
  leitura: inicio.p3.leitura.length ? inicio.p3.leitura : inicio.p2.leitura,
  materias: materias.map((m) => ({ ...m, ...(m.p2 && { p2: semFonte(m.p2) }), ...(m.p3 && { p3: semFonte(m.p3) }) })),
};
writeFileSync(join(RAIZ, "assets/js/dados/fuja-provas.js"), `// GERADO por ferramentas/fuja-provas.mjs a partir das páginas iniciais do Fuja das P2 e do Fuja das P3: não edite aqui.
// Lido pelas abas da página do Fuja do Nabo (componentes/fuja-provas.js) e pela aba do Fuja do Nabo na página
// inicial (componentes/portal-abas.js). Cada matéria tem a página em aluno/fuja-do-nabo/<p2 ou p3>/<id>/.

export const fujaProvas = ${JSON.stringify(catalogo, null, 2)};
`);

const n = (q) => materias.filter((m) => m[q]).length;
console.log(`Fuja das P2: ${n("p2")} matérias. Fuja das P3: ${n("p3")} matérias. Páginas em aluno/fuja-do-nabo/, catálogo em assets/js/dados/fuja-provas.js.`);
