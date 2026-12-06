// Ponto de entrada de todas as páginas.
// Procura elementos com data-componente="nome" e monta o componente correspondente.
// Para criar um componente novo: crie o arquivo em componentes/ e registre abaixo.
// Componentes pesados, usados numa página só, entram em `sobDemanda`: o arquivo
// só é baixado quando a página tem aquele componente.

import { site } from "./config.js?v=202612062028";
import { ramificacoes as registro, grupos, encontrar, destino } from "./ramificacoes.js?v=202612062028";
import cabecalho from "./componentes/cabecalho.js?v=202612062028";
import rodape from "./componentes/rodape.js?v=202612062028";
import agora from "./componentes/agora.js?v=202612062028";
import ramificacoes from "./componentes/ramificacoes.js?v=202612062028";
import indice from "./componentes/indice.js?v=202612062028";
import pagina from "./componentes/pagina.js?v=202612062028";
import trilha from "./componentes/trilha.js?v=202612062028";
import recursos from "./componentes/recursos.js?v=202612062028";
import soSeEleita from "./componentes/so-se-eleita.js?v=202612062028";
import movimento from "./movimento.js?v=202612062028";

// Contador de visitas sem cookies e sem dados pessoais (GoatCounter, conta prisma-poli).
// Conta só no endereço publicado; testes locais não entram. Cada página aparece pelo caminho,
// então dá para ver o uso de cada ferramenta (salas, grade, bandejões...).
if (location.hostname.endsWith("github.io") && !document.querySelector("script[data-goatcounter]")) {
  const contador = document.createElement("script");
  contador.async = true;
  contador.src = "https://gc.zgo.at/count.js";
  contador.dataset.goatcounter = "https://prisma-poli.goatcounter.com/count";
  document.head.appendChild(contador);
}

// Raiz do site calculada a partir deste arquivo (assets/js/site.js),
// então funciona em qualquer domínio, subpasta ou hospedagem.
export const RAIZ = new URL("../../", import.meta.url);
export const url = (caminho) => (/^[a-z]+:/i.test(caminho) ? caminho : new URL(caminho, RAIZ).href);

const componentes = { cabecalho, rodape, agora, ramificacoes, indice, pagina, trilha, recursos };
const sobDemanda = {
  "guia-transparencia": () => import("./componentes/guia-transparencia.js?v=202612062028"),
  "contas-admin": () => import("./componentes/contas-admin.js?v=202612062028"),
  "guia-parcerias": () => import("./componentes/guia-parcerias.js?v=202612062028"),
  "foto-mural": () => import("./componentes/foto-mural.js?v=202612062028"),
  carrossel: () => import("./componentes/carrossel.js?v=202612062028"),
  destaques: () => import("./componentes/destaques.js?v=202612062028"),
  "manual-bixo": () => import("./componentes/manual-bixo.js?v=202612062028"),
  "kit-bixo": () => import("./componentes/kit-bixo.js?v=202612062028"),
  "video-leve": () => import("./componentes/video-leve.js?v=202612062028"),
  "guia-circulares": () => import("./componentes/guia-circulares.js?v=202612062028"),
  "area-politecnico": () => import("./componentes/area-politecnico.js?v=202612062028"),
  "bixo-mensagens": () => import("./componentes/bixo-mensagens.js?v=202612062028"),
  cursos: () => import("./componentes/cursos.js?v=202612062028"),
  "poli-do-bienio": () => import("./componentes/poli-do-bienio.js?v=202612062028"),
  extensoes: () => import("./componentes/extensoes.js?v=202612062028"),
  "fichas-disciplinas": () => import("./componentes/fichas-disciplinas.js?v=202612062028"),
  jornal: () => import("./componentes/jornal.js?v=202612062028"),
  "mapa-servicos": () => import("./componentes/mapa-servicos.js?v=202612062028"),
  "guia-salas": () => import("./componentes/guia-salas.js?v=202612062028"),
  demanda: () => import("./componentes/demanda.js?v=202612062028"),
  "mapa-problemas": () => import("./componentes/mapa-problemas.js?v=202612062028"),
  "mapa-disciplinas": () => import("./componentes/mapa-disciplinas.js?v=202612062028"),
  "guia-bandejoes": () => import("./componentes/guia-bandejoes.js?v=202612062028"),
  "portal-abas": () => import("./componentes/portal-abas.js?v=202612062028"),
  novidades: () => import("./componentes/novidades.js?v=202612062028"),
};
const contexto = { site, url, raiz: RAIZ, registro, grupos, encontrar, destino };

// Site de proposta: botões de envio mostram que só funcionam se a chapa for eleita.
soSeEleita(site);

const pendentes = [];
document.querySelectorAll("[data-componente]").forEach((alvo) => {
  const nome = alvo.dataset.componente;
  if (componentes[nome]) componentes[nome](alvo, contexto);
  else if (sobDemanda[nome]) pendentes.push(sobDemanda[nome]().then((m) => m.default(alvo, contexto)));
  else console.warn(`Componente desconhecido: ${nome}`);
});

const ano = document.querySelector("[data-ano]");
if (ano) ano.textContent = new Date().getFullYear();

// Conteúdo gerado depois do carregamento: refaz o salto para a âncora do endereço (ex.: projetos/#bolsas).
const saltar = () => { if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); };
saltar();
const prontos = pendentes.length ? Promise.allSettled(pendentes).then(saltar) : Promise.resolve();

// Movimento: a entrada da página na hora e as revelações na rolagem depois que os componentes montam
// (assets/js/movimento.js; desligado para quem pede menos movimento).
movimento(prontos);
