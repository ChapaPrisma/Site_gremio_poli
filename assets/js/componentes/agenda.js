// Agenda da Poli, no topo da Área do aluno. Uso: <div data-componente="agenda"></div>.
//
// Inspirada no Google Agenda: um mês em grade (no celular, compacta, com o dia escolhido logo abaixo) e uma
// lista dos próximos dias. O aluno escolhe o que acompanhar, trilha por trilha, em dois níveis:
//   importante  etiqueta colorida no dia, aviso no navegador e alarme no calendário do celular;
//   discreto    só um ponto pequeno no canto do dia.
// "Ver tudo" mostra a tabela inteira, inclusive as trilhas que ele não acompanha (em contorno).
//
// As escolhas ficam só no navegador (localStorage "gremio:agenda"); nada vai para servidor nenhum.
// Os avisos: assets/js/agenda-avisos.js, que o site.js roda em qualquer página quando estão ligados.
// Os dados: assets/js/dados/agenda.js.

import { tipos, trilhas, eventos, fontes, padrao } from "../dados/agenda.js?v=202612101658";
import { hojeSP } from "../dados/tempo.js?v=202612101658";
import { avisar } from "../agenda-avisos.js?v=202612101658";

const CHAVE = "gremio:agenda";
const NIVEIS = [
  { id: "", nome: "Não" },
  { id: "discreto", nome: "Discreto" },
  { id: "importante", nome: "Importante" },
];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const SEMANA_CURTA = ["D", "S", "T", "Q", "Q", "S", "S"];

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// datas como "AAAA-MM-DD"; a conta é feita ao meio-dia UTC para nunca cair no dia vizinho
const dia = (iso) => new Date(`${iso}T12:00:00Z`);
const iso = (d) => d.toISOString().slice(0, 10);
const soma = (s, n) => { const d = dia(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const porId = Object.fromEntries(trilhas.map((t) => [t.id, t]));
const tipoDe = (e) => porId[e.trilha]?.tipo || "usp";
const fim = (e) => e.fim || e.inicio;

function nomeDia(s, { ano = false } = {}) {
  const d = dia(s);
  return `${SEMANA[d.getUTCDay()]}, ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}${ano ? ` de ${d.getUTCFullYear()}` : ""}`;
}
function periodo(e) {
  if (!e.fim || e.fim === e.inicio) return "";
  const a = dia(e.inicio), b = dia(e.fim);
  return a.getUTCMonth() === b.getUTCMonth()
    ? `${a.getUTCDate()} a ${b.getUTCDate()} de ${MESES[b.getUTCMonth()]}`
    : `${a.getUTCDate()} de ${MESES[a.getUTCMonth()]} a ${b.getUTCDate()} de ${MESES[b.getUTCMonth()]}`;
}

function ler() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE));
    if (s && typeof s.nivel === "object") return { nivel: s.nivel, tudo: !!s.tudo, vista: s.vista === "lista" ? "lista" : "mes" };
  } catch {}
  return { nivel: { ...padrao }, tudo: false, vista: "mes" };
}

export default function agenda(alvo) {
  const estado = ler();
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch {} };
  const hoje = hojeSP();
  let mes = hoje.slice(0, 7);      // "AAAA-MM" em exibição
  let escolhido = hoje;            // dia aberto no painel

  // o que aparece: as trilhas acompanhadas, e todas quando "Ver tudo" está ligado
  const nivelDe = (e) => estado.nivel[e.trilha] || "";
  const visivel = (e) => nivelDe(e) || estado.tudo;
  const doDia = (s) => eventos.filter((e) => visivel(e) && e.inicio <= s && fim(e) >= s)
    // as de vários dias primeiro e sempre na mesma ordem, para a faixa seguir na mesma altura de um dia para o outro
    .sort((a, b) => (fim(b) > b.inicio) - (fim(a) > a.inicio) || a.inicio.localeCompare(b.inicio) || a.id.localeCompare(b.id));

  alvo.innerHTML = `
    <div class="ag">
      <div class="ag__barra">
        <div class="ag__nav">
          <button type="button" class="ag__seta" data-ir="-1" aria-label="Mês anterior">‹</button>
          <h3 class="ag__mes" aria-live="polite"></h3>
          <button type="button" class="ag__seta" data-ir="1" aria-label="Próximo mês">›</button>
          <button type="button" class="ag__hoje">Hoje</button>
        </div>
        <div class="ag__acoes">
          <div class="ag__vistas" role="group" aria-label="Como ver">
            <button type="button" data-vista="mes">Mês</button>
            <button type="button" data-vista="lista">Lista</button>
          </div>
          <label class="ag__tudo"><input type="checkbox" role="switch"> <span>Ver tudo</span></label>
          <button type="button" class="botao botao--pequeno ag__abrir-filtro">Escolher o que acompanhar</button>
        </div>
      </div>
      <p class="ag__resumo"></p>
      <div class="ag__corpo">
        <div class="ag__grade" role="grid" aria-label="Mês"></div>
        <div class="ag__lista" hidden></div>
        <aside class="ag__painel" aria-live="polite"></aside>
      </div>
      <div class="ag__rodape">
        <button type="button" class="botao botao--linha botao--pequeno ag__avisos"></button>
        <button type="button" class="botao botao--linha botao--pequeno ag__ics">Levar para o calendário do celular</button>
        <p class="ag__dica"></p>
      </div>
      <dialog class="ag__filtro" aria-labelledby="ag-filtro-titulo">
        <form method="dialog" class="ag__filtro-caixa">
          <header class="ag__filtro-topo">
            <h3 id="ag-filtro-titulo">O que acompanhar</h3>
            <button class="ag__fechar" value="ok" aria-label="Fechar">×</button>
          </header>
          <ul class="ag__niveis">
            <li><span class="ag__amostra ag__amostra--importante"></span><b>Importante</b> aparece em destaque no dia e manda aviso.</li>
            <li><span class="ag__amostra ag__amostra--discreto"></span><b>Discreto</b> fica só um ponto no canto do dia.</li>
          </ul>
          <input type="search" class="ag__busca" placeholder="Procurar: remo, Poli Júnior, elétrica..." aria-label="Procurar uma trilha">
          <div class="ag__grupos"></div>
          <footer class="ag__filtro-pe"><button class="botao" value="ok">Pronto</button></footer>
        </form>
      </dialog>
    </div>`;

  const $ = (s) => alvo.querySelector(s);
  const grade = $(".ag__grade"), lista = $(".ag__lista"), painel = $(".ag__painel");
  const dialogo = $(".ag__filtro"), grupos = $(".ag__grupos"), busca = $(".ag__busca");

  // ---------- mês ----------
  function desenharMes() {
    const [a, m] = mes.split("-").map(Number);
    $(".ag__mes").textContent = `${MESES[m - 1][0].toUpperCase()}${MESES[m - 1].slice(1)} de ${a}`;
    const primeiro = `${mes}-01`;
    const inicio = soma(primeiro, -dia(primeiro).getUTCDay());
    const ultimo = iso(new Date(Date.UTC(a, m, 0, 12)));
    const semanas = Math.ceil(((dia(ultimo) - dia(inicio)) / 864e5 + 1) / 7);
    let html = `<div class="ag__semana ag__semana--nomes" role="row">${SEMANA_CURTA.map((l, i) => `<span role="columnheader" aria-label="${SEMANA[i]}">${l}</span>`).join("")}</div>`;
    for (let w = 0; w < semanas; w++) {
      html += `<div class="ag__semana" role="row">`;
      for (let k = 0; k < 7; k++) {
        const s = soma(inicio, w * 7 + k);
        const lista = doDia(s);
        const fortes = lista.filter((e) => nivelDe(e) === "importante" || (!nivelDe(e) && estado.tudo));
        const fracos = lista.filter((e) => nivelDe(e) === "discreto");
        const fora = s.slice(0, 7) !== mes;
        const rotulo = `${nomeDia(s)}${lista.length ? `: ${lista.length} ${lista.length === 1 ? "data" : "datas"}` : ""}`;
        html += `<button type="button" role="gridcell" class="ag__dia${fora ? " is-fora" : ""}${s === hoje ? " is-hoje" : ""}${s === escolhido ? " is-escolhido" : ""}" data-dia="${s}" aria-label="${esc(rotulo)}"${s === escolhido ? ' aria-selected="true"' : ""} tabindex="${s === escolhido ? 0 : -1}">
          <span class="ag__num">${dia(s).getUTCDate()}</span>
          ${fracos.length ? `<span class="ag__ponto ag__ponto--${tipoDe(fracos[0])}" title="${esc(fracos.map((e) => e.titulo).join(" · "))}">${fracos.length > 1 ? fracos.length : ""}</span>` : ""}
          ${fortes.slice(0, 3).map((e) => {
            // data de vários dias: o texto só no primeiro dia (ou no domingo, quando ela atravessa a semana) e uma faixa contínua nos outros
            const continua = e.inicio !== s && k !== 0, segue = fim(e) > s && k !== 6;
            return `<span class="ag__etiqueta ag__etiqueta--${tipoDe(e)}${nivelDe(e) ? "" : " ag__etiqueta--fora"}${fim(e) > e.inicio ? " is-periodo" : ""}${continua ? " is-continua" : ""}${segue ? " is-segue" : ""}"${continua ? ' aria-hidden="true"' : ""}>${esc(e.titulo)}</span>`;
          }).join("")}
          ${fortes.length > 3 ? `<span class="ag__mais">+${fortes.length - 3}</span>` : ""}
        </button>`;
      }
      html += `</div>`;
    }
    grade.innerHTML = html;
  }

  // ---------- lista (como a "Programação" do Google Agenda) ----------
  function desenharLista() {
    const vistos = eventos.filter((e) => visivel(e) && fim(e) >= hoje).sort((a, b) => a.inicio.localeCompare(b.inicio));
    if (!vistos.length) { lista.innerHTML = `<p class="ag__vazio">Nada pela frente nas trilhas que você acompanha. Escolha mais trilhas ou ligue "Ver tudo".</p>`; return; }
    const porDia = new Map();
    for (const e of vistos.slice(0, 80)) {
      const chave = e.inicio < hoje ? hoje : e.inicio;
      if (!porDia.has(chave)) porDia.set(chave, []);
      porDia.get(chave).push(e);
    }
    let mesAtual = "";
    lista.innerHTML = [...porDia].map(([s, es]) => {
      const cab = s.slice(0, 7) !== mesAtual ? (mesAtual = s.slice(0, 7), `<h4 class="ag__lista-mes">${MESES[dia(s).getUTCMonth()]} de ${s.slice(0, 4)}</h4>`) : "";
      return `${cab}<div class="ag__lista-dia${s === hoje ? " is-hoje" : ""}">
        <button type="button" class="ag__lista-data" data-ir-dia="${s}"><b>${dia(s).getUTCDate()}</b><small>${SEMANA[dia(s).getUTCDay()].slice(0, 3)}</small></button>
        <ul class="ag__itens">${es.map(item).join("")}</ul>
      </div>`;
    }).join("");
  }

  // um evento no painel do dia e na lista
  function item(e) {
    const n = nivelDe(e), t = porId[e.trilha], f = fontes[e.fonte];
    const p = periodo(e);
    return `<li class="ag__item ag__item--${tipoDe(e)}${n ? ` ag__item--${n}` : " ag__item--fora"}">
      <b class="ag__item-titulo">${esc(e.titulo)}</b>
      <span class="ag__item-meta">${esc(t?.tipo === "cas" ? `${t.nome} (${t.texto})` : t?.nome || "")}${p ? ` · ${p}` : ""}${e.hora ? ` · ${esc(e.hora)}` : ""}${e.local ? ` · ${esc(e.local)}` : ""}</span>
      ${e.nota ? `<span class="ag__item-nota">${esc(e.nota)}</span>` : ""}
      <span class="ag__item-pe"><span class="ag__nivel">${n === "importante" ? "Importante" : n === "discreto" ? "Discreto" : "Você não acompanha"}</span>${f ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">Fonte</a>` : ""}</span>
    </li>`;
  }

  function desenharPainel() {
    const es = doDia(escolhido);
    const proximo = eventos.filter((e) => nivelDe(e) && e.inicio > escolhido).sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
    painel.innerHTML = `
      <h4 class="ag__painel-dia">${escolhido === hoje ? "Hoje, " : ""}${nomeDia(escolhido, { ano: true })}</h4>
      ${es.length ? `<ul class="ag__itens">${es.map(item).join("")}</ul>` : `<p class="ag__vazio">Nada neste dia nas trilhas que você acompanha.</p>`}
      ${proximo ? `<p class="ag__proximo">Próxima data: <button type="button" data-ir-dia="${proximo.inicio}">${esc(proximo.titulo)}, ${dia(proximo.inicio).getUTCDate()} de ${MESES[dia(proximo.inicio).getUTCMonth()]}</button></p>` : ""}`;
  }

  function resumo() {
    const n = Object.values(estado.nivel).filter(Boolean).length;
    const imp = Object.values(estado.nivel).filter((v) => v === "importante").length;
    $(".ag__resumo").textContent = n
      ? `Você acompanha ${n} ${n === 1 ? "trilha" : "trilhas"}, ${imp} como importante${imp === 1 ? "" : "s"}.${estado.tudo ? " Mostrando a tabela inteira." : ""}`
      : `Você não acompanha nenhuma trilha ainda.${estado.tudo ? " Mostrando a tabela inteira." : ""}`;
  }

  function desenhar() {
    const emLista = estado.vista === "lista";
    alvo.querySelectorAll("[data-vista]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vista === estado.vista)));
    grade.hidden = emLista; painel.hidden = emLista; lista.hidden = !emLista;
    alvo.querySelector(".ag__nav").classList.toggle("is-apagada", emLista);
    $(".ag__tudo input").checked = estado.tudo;
    resumo();
    if (emLista) desenharLista(); else { desenharMes(); desenharPainel(); }
    botaoAvisos();
  }

  function irPara(s, { foco = false } = {}) {
    escolhido = s;
    if (estado.vista === "lista") { estado.vista = "mes"; guardar(); }
    mes = s.slice(0, 7);
    desenhar();
    if (foco) grade.querySelector(`[data-dia="${s}"]`)?.focus();
  }

  // ---------- filtro ----------
  function desenharFiltro() {
    const termo = busca.value.trim().normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const casa = (t) => !termo || `${t.nome} ${t.texto || ""}`.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().includes(termo);
    const contagem = Object.fromEntries(trilhas.map((t) => [t.id, eventos.filter((e) => e.trilha === t.id).length]));
    grupos.innerHTML = tipos.map((tp) => {
      const ts = trilhas.filter((t) => t.tipo === tp.id && casa(t));
      if (!ts.length) return "";
      const marcadas = trilhas.filter((t) => t.tipo === tp.id && estado.nivel[t.id]).length;
      return `<details class="ag__grupo ag__grupo--${tp.id}"${termo || tp.id === "usp" ? " open" : ""}>
        <summary><span class="ag__grupo-cor" aria-hidden="true"></span><span class="ag__grupo-nome">${esc(tp.nome)}</span><span class="ag__grupo-conta">${marcadas ? `${marcadas} acompanhando` : ""}</span></summary>
        <p class="ag__grupo-texto">${esc(tp.texto)}</p>
        <ul class="ag__trilhas">${ts.map((t) => `<li class="ag__trilha">
          <span class="ag__trilha-nome">${esc(t.nome)}${t.texto ? `<small class="ag__trilha-texto">${esc(t.texto)}</small>` : ""}<small>${contagem[t.id] ? `${contagem[t.id]} ${contagem[t.id] === 1 ? "data" : "datas"}` : "sem datas ainda"}</small></span>
          <span class="ag__seg" role="radiogroup" aria-label="${esc(t.nome)}">${NIVEIS.map((n) => `<label><input type="radio" name="ag-${t.id}" value="${n.id}"${(estado.nivel[t.id] || "") === n.id ? " checked" : ""}><span>${n.nome}</span></label>`).join("")}</span>
        </li>`).join("")}</ul>
      </details>`;
    }).join("") || `<p class="ag__vazio">Nenhuma trilha com esse nome.</p>`;
  }

  grupos.addEventListener("change", (ev) => {
    const r = ev.target.closest('input[type="radio"]');
    if (!r) return;
    const id = r.name.slice(3);
    if (r.value) estado.nivel[id] = r.value; else delete estado.nivel[id];
    guardar();
    const conta = r.closest(".ag__grupo").querySelector(".ag__grupo-conta");
    const tp = porId[id].tipo;
    const n = trilhas.filter((t) => t.tipo === tp && estado.nivel[t.id]).length;
    conta.textContent = n ? `${n} acompanhando` : "";
    desenhar();
  });
  busca.addEventListener("input", desenharFiltro);
  $(".ag__abrir-filtro").addEventListener("click", () => { desenharFiltro(); dialogo.showModal(); });
  dialogo.addEventListener("click", (ev) => { if (ev.target === dialogo) dialogo.close(); }); // clique fora fecha

  // ---------- navegação ----------
  alvo.querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => {
    const [a, m] = mes.split("-").map(Number);
    const d = new Date(Date.UTC(a, m - 1 + Number(b.dataset.ir), 1, 12));
    mes = iso(d).slice(0, 7);
    if (escolhido.slice(0, 7) !== mes) escolhido = `${mes}-01`;
    desenhar();
  }));
  $(".ag__hoje").addEventListener("click", () => irPara(hoje));
  alvo.querySelectorAll("[data-vista]").forEach((b) => b.addEventListener("click", () => { estado.vista = b.dataset.vista; guardar(); desenhar(); }));
  $(".ag__tudo input").addEventListener("change", (ev) => { estado.tudo = ev.target.checked; guardar(); desenhar(); });
  grade.addEventListener("click", (ev) => { const b = ev.target.closest("[data-dia]"); if (b) irPara(b.dataset.dia, { foco: true }); });
  alvo.addEventListener("click", (ev) => { const b = ev.target.closest("[data-ir-dia]"); if (b) irPara(b.dataset.irDia, { foco: true }); });
  // setas andam pelos dias, como numa grade de calendário
  grade.addEventListener("keydown", (ev) => {
    const passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key];
    if (!passo) return;
    ev.preventDefault();
    irPara(soma(escolhido, passo), { foco: true });
  });
  // no celular, arrastar o mês para o lado troca de mês
  let x0 = null;
  grade.addEventListener("touchstart", (ev) => { x0 = ev.touches[0].clientX; }, { passive: true });
  grade.addEventListener("touchend", (ev) => {
    if (x0 == null) return;
    const dx = ev.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) alvo.querySelector(`[data-ir="${dx < 0 ? 1 : -1}"]`).click();
  });

  // ---------- avisos ----------
  const temAviso = "Notification" in window;
  function botaoAvisos() {
    const b = $(".ag__avisos"), dica = $(".ag__dica");
    const ligado = temAviso && Notification.permission === "granted" && localStorage.getItem(`${CHAVE}:avisos`) === "1";
    b.hidden = !temAviso;
    b.textContent = ligado ? "Avisos ligados" : "Ligar avisos";
    b.setAttribute("aria-pressed", String(ligado));
    dica.textContent = !temAviso
      ? "Este navegador não mostra avisos. Leve as datas para o calendário do celular: ele avisa sozinho."
      : temAviso && Notification.permission === "denied"
        ? "Os avisos estão bloqueados nas configurações do navegador para este site."
        : ligado
          ? "O aviso das datas importantes chega quando você abre o site, no dia e na véspera. Para ser avisado com o site fechado, leve as datas para o calendário do celular."
          : "Os avisos valem para as trilhas marcadas como importantes.";
  }
  $(".ag__avisos").addEventListener("click", async () => {
    const ligado = localStorage.getItem(`${CHAVE}:avisos`) === "1" && Notification.permission === "granted";
    if (ligado) { localStorage.removeItem(`${CHAVE}:avisos`); botaoAvisos(); return; }
    const p = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (p === "granted") { localStorage.setItem(`${CHAVE}:avisos`, "1"); avisar(); }
    botaoAvisos();
  });

  // ---------- .ics: as datas acompanhadas, com alarme na véspera para as importantes ----------
  $(".ag__ics").addEventListener("click", () => {
    const es = eventos.filter((e) => nivelDe(e));
    if (!es.length) { $(".ag__dica").textContent = "Escolha antes o que acompanhar."; return; }
    const linha = (s) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
    const carimbo = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Gremio Politecnico//Agenda da Poli//PT", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Agenda da Poli",
      ...es.flatMap((e) => [
        "BEGIN:VEVENT",
        `UID:${e.id.replace(/[^a-z0-9:-]/gi, "")}@agenda-gremio-poli`,
        `DTSTAMP:${carimbo}`,
        `DTSTART;VALUE=DATE:${e.inicio.replace(/-/g, "")}`,
        `DTEND;VALUE=DATE:${soma(fim(e), 1).replace(/-/g, "")}`,
        `SUMMARY:${linha(e.titulo)}`,
        `DESCRIPTION:${linha([porId[e.trilha]?.nome, e.nota, fontes[e.fonte] && `Fonte: ${fontes[e.fonte].nome}`].filter(Boolean).join("\n"))}`,
        ...(e.local ? [`LOCATION:${linha(e.local)}`] : []),
        ...(nivelDe(e) === "importante" ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${linha(e.titulo)}`, "TRIGGER:-PT15H", "END:VALARM"] : []),
        "END:VEVENT",
      ]), "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "agenda-da-poli.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    $(".ag__dica").textContent = `${es.length} ${es.length === 1 ? "data foi" : "datas foram"} para o arquivo. Abra no celular para juntar ao seu calendário; as importantes têm alarme às 9h da véspera. O arquivo não se atualiza sozinho: baixe de novo quando entrarem datas novas.`;
  });

  desenhar();
}
