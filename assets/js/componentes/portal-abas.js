// "O Portal do aluno, por dentro" (página inicial): um índice em abas, com um marcador que desliza até a aba
// apontada, e um palco que mostra cada seção funcionando com os dados de hoje (bandejões abertos e o prato,
// salas livres agora, os circulares que passam na Poli...). Os textos das seções vêm do registro
// (assets/js/ramificacoes.js); os dados, dos mesmos arquivos que as páginas usam. Nada é inventado: sem dado,
// a aba diz isso. Uso: <div data-componente="portal-abas"></div>.

import { bandejoes, situacao, carregarCardapio, hojeSP, agoraSP, hora } from "../dados/bandejoes.js?v=202612101658";
import { LINHAS, GRUPOS } from "../dados/circulares.js?v=202612101658";
import { fujaProvas } from "../dados/fuja-provas.js?v=202612101658";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const calmo = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// As abas, na ordem do dia a dia. `id` é o nó do registro: título, resumo, botão e endereço vêm de lá, os
// mesmos textos do índice e das páginas. A aba da grade usa o título e a frase da seção "Monte a sua grade"
// de aluno/salas/.
const ABAS = [
  { id: "bandejoes", rotulo: "Bandejões", vivo: "o cardápio de hoje" },
  { id: "salas", rotulo: "Salas livres", vivo: "neste minuto" },
  { id: "circulares", rotulo: "Circulares", vivo: "as linhas de hoje" },
  { id: "salas", ancora: "#montador", rotulo: "Grade horária", titulo: "Monte a sua grade", resumo: "O montador mostra todas as grades sem choque de horário; escolha a que preferir e leve para a sua grade.", chamada: "Montar a grade" },
  { id: "fuja-do-nabo", rotulo: "Fuja do Nabo", vivo: "P2 e P3 resolvidas", ancora: "#provas", chamada: "Ver as provas resolvidas" },
  { id: "demandas", rotulo: "Demandas" },
];

export default function portalAbas(alvo, { url, raiz, encontrar, destino }) {
  const id = (i) => `vitrine-aba-${i}`;
  alvo.innerHTML = `<div class="vitrine">
    <div class="vitrine__abas" role="tablist" aria-label="Seções do Portal do aluno">
      <span class="vitrine__marcador" aria-hidden="true"></span>
      ${ABAS.map((a, i) => `<button type="button" role="tab" class="vitrine__aba" id="${id(i)}" aria-controls="vitrine-painel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(a.rotulo)}</button>`).join("")}
    </div>
    <div class="vitrine__palco">
      <div class="vitrine__painel" id="vitrine-painel" role="tabpanel" aria-labelledby="${id(0)}" tabindex="0"></div>
      <figure class="vitrine__foto">
        <img src="${url("assets/img/tradicoes/poli-aerea.jpg?v=6694f707")}" alt="Vista aérea dos prédios da Poli na Cidade Universitária" loading="lazy" width="640" height="480">
        <figcaption>Foto: Politécnicos</figcaption>
      </figure>
    </div>
  </div>`;
  const abas = [...alvo.querySelectorAll('[role="tab"]')];
  const lista = alvo.querySelector('[role="tablist"]');
  const marcador = alvo.querySelector(".vitrine__marcador");
  const painel = alvo.querySelector("#vitrine-painel");
  let ativa = 0, versao = 0;

  /* ---------- marcador que desliza ---------- */
  function marcar(i) {
    const b = abas[i];
    marcador.style.width = `${b.offsetWidth}px`;
    marcador.style.height = `${b.offsetHeight}px`;
    marcador.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
  }
  abas.forEach((b, i) => {
    b.addEventListener("mouseenter", () => marcar(i));
    b.addEventListener("focus", () => marcar(i));
    b.addEventListener("click", () => escolher(i));
  });
  lista.addEventListener("mouseleave", () => marcar(ativa));
  lista.addEventListener("focusout", (e) => { if (!lista.contains(e.relatedTarget)) marcar(ativa); });
  // setas, Home e End trocam de aba (o padrão das abas do ARIA)
  lista.addEventListener("keydown", (e) => {
    const n = abas.length;
    const alvoI = e.key === "ArrowRight" ? (ativa + 1) % n : e.key === "ArrowLeft" ? (ativa - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (alvoI == null) return;
    e.preventDefault();
    escolher(alvoI);
    abas[alvoI].focus();
  });
  new ResizeObserver(() => marcar(ativa)).observe(lista);

  /* ---------- o palco ---------- */
  function escolher(i) {
    ativa = i;
    abas.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    painel.setAttribute("aria-labelledby", id(i));
    marcar(i);
    desenhar();
  }
  async function desenhar() {
    const minha = ++versao;
    const a = ABAS[ativa];
    const no = encontrar(a.id);
    const href = no ? url(destino(no.no, no.ancestrais)) + (a.ancora || "") : "#";
    const titulo = a.titulo || no?.no.titulo || a.rotulo;
    const resumo = a.resumo || no?.no.resumo || "";
    const chamada = a.chamada || no?.no.chamada || "Abrir";
    const pronto = (vivo) => {
      if (minha !== versao) return;   // outra aba foi escolhida enquanto os dados chegavam
      painel.innerHTML = `
        ${a.vivo ? `<p class="vitrine__agora"><span class="pill pill--aberto">Agora</span><span>${esc(a.vivo)}</span></p>` : ""}
        <h3 class="vitrine__titulo">${esc(titulo)}</h3>
        <p class="vitrine__resumo">${esc(resumo)}</p>
        ${vivo ? `<div class="vitrine__vivo">${vivo}</div>` : ""}
        <a class="botao vitrine__ir" href="${href}">${esc(chamada)}</a>`;
      if (!calmo()) { painel.classList.remove("is-trocando"); void painel.offsetWidth; painel.classList.add("is-trocando"); }
    };
    pronto(a.vivo ? `<p class="vitrine__nota">Carregando…</p>` : "");
    if (a.vivo) pronto(await (vivos[a.id]?.() ?? Promise.resolve("")).catch(() => `<p class="vitrine__nota">Não deu para carregar os dados agora.</p>`));
  }

  /* ---------- o que cada aba mostra de vivo ---------- */
  const vivos = {
    // as provas antigas resolvidas (Fuja das P2 e Fuja das P3), com os números dos sites originais
    async "fuja-do-nabo"() {
      const F = fujaProvas;
      const conta = (q) => F[q].contador.filter((c) => c.rotulo !== "matérias").map((c) => `${c.n} ${c.rotulo}`.trim()).join(" · ");
      const n = (q) => F.materias.filter((m) => m[q]).length;
      return `<p class="vitrine__numero"><b>${F.materias.length}</b> matérias com provas antigas resolvidas</p>
        <ul class="vitrine__lista">${["p2", "p3"].map((q) => `<li><b>Fuja das ${q.toUpperCase()}</b><span>${n(q)} matérias</span><small>${esc(conta(q))}</small></li>`).join("")}</ul>`;
    },
    // os quatro bandejões: aberto agora ou quando abre, e o prato principal da refeição
    async bandejoes() {
      const c = await carregarCardapio(raiz);
      const hoje = hojeSP(), { dia: semana, minuto } = agoraSP();
      const linhas = bandejoes.map((b) => {
        const s = situacao(b);
        // o prato só aparece para a refeição que o bandejão serve hoje e que ainda não acabou (aberta ou a próxima)
        const horarios = semana >= 1 && semana <= 5 ? b.semana : semana === 6 ? b.sabado : [];
        const refeicao = horarios.find(([nome, , fecha]) => /Almoço|Jantar/.test(nome) && minuto < fecha)?.[0];
        const chave = refeicao === "Almoço" ? "almoco" : refeicao === "Jantar" ? "jantar" : null;
        const prato = chave && (c?.restaurantes?.[b.id]?.dias?.[hoje]?.[chave] || []).find((x, k) => k > 0 && !/^op[çc][ãa]o/i.test(x));
        return `<li><b>${esc(b.nome)}</b><span class="pill${s.aberto ? " pill--aberto" : ""}">${esc(s.texto)}</span>${prato ? `<small>${esc(refeicao)}: ${esc(prato)}</small>` : ""}</li>`;
      }).join("");
      const temRefeicao = semana >= 1 && semana <= 6;
      const semPrato = !linhas.includes("<small>");
      return `<ul class="vitrine__lista">${linhas}</ul>${temRefeicao && semPrato ? `<p class="vitrine__nota">O cardápio de hoje ainda não saiu no Cardápio+.</p>` : ""}`;
    },
    // salas sem nada marcado no USPolis neste minuto, por prédio (mesmo cache de 1 hora da página das salas)
    async salas() {
      let D = null;
      try { const g = JSON.parse(localStorage.getItem("salas:cache") || "null"); if (g && Date.now() - g.em < 3600e3) D = g.dados; } catch {}
      if (!D) {
        const r = await fetch(new URL("assets/dados/salas.json", raiz), { cache: "no-cache" });
        D = await r.json();
        try { localStorage.setItem("salas:cache", JSON.stringify({ em: Date.now(), dados: D })); } catch {}
      }
      const hoje = hojeSP(), { minuto } = agoraSP();
      const deHoje = D.ocupacoes.filter((o) => o[1] === hoje);
      if (!deHoje.length) return `<p class="vitrine__nota">Hoje não há aulas registradas no USPolis. Nos dias de aula, aqui aparecem as salas livres de cada prédio, minuto a minuto.</p>`;
      const ocupada = new Set(deHoje.filter((o) => o[2] <= minuto && minuto < o[3]).map((o) => o[0]));
      const porPredio = new Map();
      for (const [sid, p] of D.salas) if (!ocupada.has(sid)) porPredio.set(D.predios[p], (porPredio.get(D.predios[p]) || 0) + 1);
      const total = [...porPredio.values()].reduce((s, n) => s + n, 0);
      const top = [...porPredio.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4);
      return `<p class="vitrine__numero"><b>${total}</b> salas livres às ${hora(minuto)}, segundo o USPolis</p>
        <ul class="vitrine__lista vitrine__lista--curta">${top.map(([p, n]) => `<li><b>${esc(p)}</b><span>${n} livre${n === 1 ? "" : "s"}</span></li>`).join("")}</ul>`;
    },
    // as linhas que passam na Poli hoje (de segunda a sexta, ou as de fim de semana)
    async circulares() {
      const { dia } = agoraSP();
      const grupo = GRUPOS.find((g) => g.id === (dia >= 1 && dia <= 5 ? "semana" : "fim-de-semana"));
      const linhas = LINHAS.filter((l) => grupo.refs.includes(l.ref) && l.destaque);
      return `<ul class="vitrine__lista">${linhas.map((l) => `<li><b><i class="vitrine__cor" style="background:${l.cor}"></i>${esc(l.ref)}</b><span>${esc(l.intervalo || l.horario)}</span><small>${esc(l.nome)}</small></li>`).join("")}</ul>
        <p class="vitrine__nota">${esc(grupo.titulo)}. ${esc(grupo.texto)}</p>`;
    },
  };
  escolher(0);
  // a vitrine só recalcula o marcador depois que as fontes chegam (a largura das abas muda)
  document.fonts?.ready.then(() => marcar(ativa));
}
