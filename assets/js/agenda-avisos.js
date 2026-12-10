// Avisos da Agenda da Poli (componentes/agenda.js). Quando o aluno liga os avisos, o site.js roda isto em
// qualquer página do site: as datas das trilhas marcadas como importantes que começam hoje ou amanhã viram
// um aviso do navegador, uma vez por data e por dia (o registro fica no localStorage).
//
// Limite de um site estático: o aviso só sai quando alguma página do site é aberta. Para avisar com o site
// fechado, a agenda exporta as datas para o calendário do celular (.ics, com alarme). No app SBB Poli, isto
// vira notificação local (@capacitor/local-notifications), agendada na hora em que o aluno escolhe.
//
// No Android, o Chrome não aceita `new Notification()`: o aviso sai pelo service worker mínimo
// assets/js/agenda-sw.js, que não guarda nada em cache e só abre a agenda quando o aviso é tocado.

import { eventos, trilhas, padrao } from "./dados/agenda.js?v=202612101859";
import { hojeSP } from "./dados/tempo.js?v=202612101859";

const CHAVE = "gremio:agenda";
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const ativo = (reg) => reg.active ? Promise.resolve() : new Promise((pronto) => {
  const w = reg.installing || reg.waiting;
  w?.addEventListener("statechange", () => { if (w.state === "activated") pronto(); });
  setTimeout(pronto, 4000);
});

export async function avisar() {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  if (localStorage.getItem(`${CHAVE}:avisos`) !== "1") return;
  // sem escolha salva, valem as trilhas que a agenda já mostra marcadas para quem chega
  let nivel = padrao;
  try { nivel = JSON.parse(localStorage.getItem(CHAVE))?.nivel || padrao; } catch {}
  const hoje = hojeSP(), amanha = hojeSP(1);
  let feitos = {};
  try { feitos = JSON.parse(localStorage.getItem(`${CHAVE}:avisados`)) || {}; } catch {}
  // esquece os registros antigos para a lista não crescer para sempre
  for (const k of Object.keys(feitos)) if (feitos[k] < hojeSP(-30)) delete feitos[k];

  const nomes = Object.fromEntries(trilhas.map((t) => [t.id, t.nome]));
  const vez = eventos.filter((e) => nivel[e.trilha] === "importante" && (e.inicio === hoje || e.inicio === amanha) && !feitos[`${e.id}|${hoje}`]);
  if (!vez.length) return;

  const raiz = new URL("../../", import.meta.url).href;
  let reg = null;
  if ("serviceWorker" in navigator) {
    // (não dá para esperar navigator.serviceWorker.ready: o worker mora em assets/js/ e não controla as páginas;
    // basta ele estar ativo para mostrar o aviso)
    try { reg = await navigator.serviceWorker.register(new URL("./agenda-sw.js?v=202612101859", import.meta.url)); await ativo(reg); } catch { reg = null; }
  }
  for (const e of vez) {
    const quando = e.inicio === hoje ? "Hoje" : "Amanhã";
    const [, m, d] = e.inicio.split("-");
    const titulo = `${quando}: ${e.titulo}`;
    const opcoes = { body: `${nomes[e.trilha] || ""} · ${Number(d)} ${MESES[Number(m) - 1]}`, tag: e.id, icon: `${raiz}assets/img/marca/favicon.png`, data: { url: `${raiz}aluno/#agenda` } };
    try {
      if (reg?.active) await reg.showNotification(titulo, opcoes);
      else new Notification(titulo, opcoes);
      feitos[`${e.id}|${hoje}`] = hoje;
    } catch {}
  }
  try { localStorage.setItem(`${CHAVE}:avisados`, JSON.stringify(feitos)); } catch {}
}

export default avisar;
