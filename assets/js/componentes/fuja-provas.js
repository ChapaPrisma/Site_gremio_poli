// Provas antigas resolvidas, na página do Fuja do Nabo (aluno/fuja-do-nabo/#provas): três abas, "Fuja das P1",
// "Fuja das P2" e "Fuja das P3", cada uma com as matérias por semestre e área, e o jeito de estudar com elas. Um
// marcador amarelo desliza até a aba escolhida. O endereço #fuja-p1, #fuja-p2 ou #fuja-p3 abre a aba certa (os
// nós do índice apontam para lá). Uso: <div data-componente="fuja-provas"></div>.
//
// A Fuja das P1 ainda não tem provas: a aba aparece vazia, com um aviso. Quando as matérias tiverem `p1` no
// catálogo, ela se preenche sozinha, como as outras.
//
// Tudo vem de assets/js/dados/fuja-provas.js, gerado por ferramentas/fuja-provas.mjs a partir das páginas
// iniciais dos sites originais: os números, os textos e os avisos ("1 de 3 provas parciais") são os de lá.

import { fujaProvas as F } from "../dados/fuja-provas.js?v=202612101658";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const calmo = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// a P1 aparece mesmo sem matérias (aba vazia, por enquanto); as outras, só se tiverem alguma
const PROVAS = ["p1", "p2", "p3"].filter((q) => q === "p1" || F.materias.some((m) => m[q]));
const temProvas = (q) => F.materias.some((m) => m[q]);
// Cada parte da contagem fica inteira numa linha; no celular só a primeira aparece.
const contagem = (q) => !F[q]?.contador ? "<span>Em breve</span>" : F[q].contador.map((c) => `<span>${esc(`${c.n} ${c.rotulo}`.trim())}</span>`).join('<span aria-hidden="true"> ·</span> ');

export default function fujaProvas(alvo, { url }) {
  const inicial = () => PROVAS.find((q) => location.hash === `#fuja-${q}`) || (PROVAS.includes("p3") ? "p3" : PROVAS[0]);
  alvo.innerHTML = `<div class="fpa">
    <div class="fpa__abas" role="tablist" aria-label="Provas resolvidas" style="--abas: ${PROVAS.length}">
      <span class="fpa__marcador" aria-hidden="true"></span>
      ${PROVAS.map((q) => `<button type="button" role="tab" class="fpa__aba" id="fuja-${q}" aria-controls="fpa-painel" aria-selected="false" tabindex="-1">
        <span class="fpa__nome"><span class="fpa__fuja">Fuja das </span>${q.toUpperCase()}</span>
        <span class="fpa__conta">${contagem(q)}</span>
      </button>`).join("")}
    </div>
    <div class="fpa__painel" id="fpa-painel" role="tabpanel" tabindex="0"></div>
  </div>
  ${F.leitura?.length ? `<details class="fpa__leitura">
    <summary>Como ler uma resolução</summary>
    <p>Toda questão segue o mesmo formato. As caixas têm as mesmas cores nos PDFs, para você achar rápido o que procura.</p>
    <ul class="fpa__leg">${F.leitura.map((l) => `<li><span class="fpa__k fpa__k--${esc(l.tipo)}">${esc(l.rotulo)}</span><b>${esc(l.titulo)}</b>${esc(l.texto)}</li>`).join("")}</ul>
  </details>` : ""}`;

  const abas = [...alvo.querySelectorAll('[role="tab"]')];
  const lista = alvo.querySelector('[role="tablist"]');
  const marcador = alvo.querySelector(".fpa__marcador");
  const painel = alvo.querySelector("#fpa-painel");
  let ativa = null;

  function marcar() {
    const b = abas[PROVAS.indexOf(ativa)];
    if (!b) return;
    marcador.style.width = `${b.offsetWidth}px`;
    marcador.style.height = `${b.offsetHeight}px`;
    marcador.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
  }

  // um cartão por matéria: sigla, nome, os números e os avisos do site original; a outra prova, se houver, ao lado
  function cartao(m, q) {
    const outra = ["p2", "p3"].find((x) => x !== q && m[x]);
    const selos = [
      ...(q === "p2" && m.p2.selos.some((s) => /raio-x/i.test(s.texto)) ? [{ texto: "Raio-X da matéria" }] : []),
      ...m[q].selos.filter((s) => s.aviso),
    ];
    return `<li class="fpa__item">
      <a class="fpa__cartao" href="${url(`aluno/fuja-do-nabo/${q}/${m.id}/`)}">
        <span class="fpa__cod">${esc(m.codigo)}</span>
        <span class="fpa__materia">${esc(m.nome)}</span>
        <span class="fpa__num">${esc(m[q].numeros)}</span>
        ${selos.length ? `<span class="fpa__selos">${selos.map((s) => `<span class="fpa__selo${s.aviso ? " fpa__selo--aviso" : ""}">${esc(s.texto)}</span>`).join("")}</span>` : ""}
      </a>
      ${m[outra] ? `<a class="fpa__outra" href="${url(`aluno/fuja-do-nabo/${outra}/${m.id}/`)}">Tem ${outra.toUpperCase()} também</a>` : ""}
    </li>`;
  }

  function desenhar() {
    const q = ativa;
    if (!temProvas(q)) {
      painel.innerHTML = `<p class="fpa__vazio"><b>A Fuja das ${q.toUpperCase()} ainda não tem provas.</b> Quando as primeiras entrarem, elas ficam nesta aba, do mesmo jeito que as de P2 e P3.</p>`;
      return;
    }
    const doSite = F.materias.filter((m) => m[q]);
    const semestres = [...new Set(doSite.map((m) => m.semestre))];
    painel.innerHTML = `
      ${F[q]?.intro ? `<p class="fpa__intro">${esc(F[q].intro)}</p>` : ""}
      ${semestres.map((s) => {
        const desta = doSite.filter((m) => m.semestre === s);
        const areas = [...new Set(desta.map((m) => m.area))];
        return `<div class="fpa__semestre">
          <h3>${s ? `${s}º semestre` : "Outras matérias"} <span>${desta.length} ${desta.length === 1 ? "matéria" : "matérias"}</span></h3>
          ${areas.map((a) => `${a ? `<p class="fpa__area">${esc(a)}</p>` : ""}<ul class="fpa__lista">${desta.filter((m) => m.area === a).map((m) => cartao(m, q)).join("")}</ul>`).join("")}
        </div>`;
      }).join("")}
      ${F[q]?.passos?.length ? `<div class="fpa__como">
        <h3>Como estudar com a Fuja das ${q.toUpperCase()}</h3>
        <ol class="fpa__passos">${F[q].passos.map((p) => `<li><small>${esc(p.quando)}</small><b>${esc(p.titulo)}</b><p>${esc(p.texto)}</p></li>`).join("")}</ol>
      </div>` : ""}`;
    if (!calmo()) { painel.classList.remove("is-trocando"); void painel.offsetWidth; painel.classList.add("is-trocando"); }
  }

  function escolher(q, { foco = false, endereco = true } = {}) {
    if (q === ativa) return;
    ativa = q;
    abas.forEach((b, k) => { const sim = PROVAS[k] === q; b.setAttribute("aria-selected", String(sim)); b.tabIndex = sim ? 0 : -1; });
    painel.setAttribute("aria-labelledby", `fuja-${q}`);
    marcar();
    desenhar();
    if (foco) abas[PROVAS.indexOf(q)].focus();
    if (endereco) history.replaceState(null, "", `#fuja-${q}`);
  }

  abas.forEach((b, k) => b.addEventListener("click", () => escolher(PROVAS[k])));
  // setas, Home e End trocam de aba (o padrão das abas do ARIA)
  lista.addEventListener("keydown", (e) => {
    const i = PROVAS.indexOf(ativa), n = PROVAS.length;
    const alvoI = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (alvoI == null) return;
    e.preventDefault();
    escolher(PROVAS[alvoI], { foco: true });
  });
  // um link do índice para a outra aba (#fuja-p2) com a página já aberta
  addEventListener("hashchange", () => { const q = PROVAS.find((x) => location.hash === `#fuja-${x}`); if (q) escolher(q, { endereco: false }); });
  new ResizeObserver(marcar).observe(lista);

  escolher(inicial(), { endereco: false });
}
