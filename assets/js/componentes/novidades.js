// "O que há de novo no portal" (página inicial): a grade de novidades. A primeira é o destaque e ocupa a altura
// das outras (uma linha para cada), com foto; as outras ficam ao lado, uma delas em amarelo para quebrar o ritmo. Os textos estão em
// assets/js/dados/novidades.js. Uso: <div data-componente="novidades"></div>.
// O cartão inteiro é clicável: o link é o título, esticado sobre o cartão (um só ponto de parada no Tab).

import { novidades } from "../dados/novidades.js?v=202612091846";
import { hojeSP } from "../dados/tempo.js?v=202612091846";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dataBR = (iso) => iso.split("-").reverse().join("/");

export default function montarNovidades(alvo, { url }) {
  const hoje = hojeSP();
  const lista = novidades.filter((n) => !n.ate || n.ate >= hoje);
  if (!lista.length) { alvo.closest("section")?.setAttribute("hidden", ""); return; }
  alvo.innerHTML = `<div class="novidades">${lista.map((n, i) => `
    <article class="novidade${i === 0 ? " novidade--destaque" : ""}${n.cor === "sol" ? " novidade--sol" : ""}"${i === 0 ? ` style="--linhas: ${Math.max(1, lista.length - 1)}"` : ""}>
      ${n.imagem ? `<figure class="novidade__foto"><img src="${url(n.imagem)}" alt="${esc(n.alt || "")}" loading="lazy">${n.credito ? `<figcaption>${esc(n.credito)}</figcaption>` : ""}</figure>` : ""}
      <time class="novidade__data" datetime="${esc(n.data)}">${dataBR(n.data)}</time>
      <h3 class="novidade__titulo"><a href="${url(n.link)}">${esc(n.titulo)}</a></h3>
      <p class="novidade__texto">${esc(n.texto)}</p>
      <span class="novidade__ir" aria-hidden="true">${esc(n.chamada)}</span>
    </article>`).join("")}</div>`;
}
