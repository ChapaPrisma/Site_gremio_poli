// Agenda da Poli (Área do aluno, componentes/agenda.js): as datas que importam para quem estuda aqui.
//
// O aluno escolhe o que acompanhar, trilha por trilha, em dois níveis:
//   importante  aparece em destaque no dia e manda aviso;
//   discreto    só um ponto pequeno no canto do dia.
// O botão "Ver tudo" mostra a tabela inteira, inclusive o que ele não acompanha.
//
// Só entram datas com fonte. Hoje, o Calendário Escolar de 2027 da Pró-Reitoria de Graduação da USP.
// As trilhas dos centros acadêmicos, da Atlética, dos grupos de extensão, das palestras e das provas já existem (o aluno pode
// marcá-las) e esperam as datas: elas aparecem como "sem datas ainda" até alguém preencher.
//
// Para incluir uma data, acrescente em `eventos`:
//   { trilha: "id-da-trilha", titulo: "O que acontece", inicio: "AAAA-MM-DD", fim: "AAAA-MM-DD" (opcional),
//     hora: "19h" (opcional), local: "onde" (opcional), nota: "detalhe curto" (opcional), fonte: "id em fontes" }

import { cursos, centros } from "./cursos.js?v=202612101922";
import { grupos } from "./extensoes.js?v=202612101922";

const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const fontes = {
  usp2027: { nome: "Calendário Escolar de 2027, Pró-Reitoria de Graduação da USP", url: "https://prg.usp.br/wp-content/uploads/Calendario-Escolar-2027.pdf" },
};

// Os tipos dão a cor e o grupo no filtro.
export const tipos = [
  { id: "usp", nome: "Calendário da USP", texto: "Aulas, feriados, recessos e prazos de matrícula." },
  { id: "provas", nome: "Provas", texto: "As semanas de prova de cada engenharia." },
  { id: "cas", nome: "Centros acadêmicos", texto: "Eventos, semanas acadêmicas e recepção de cada CA." },
  { id: "atletica", nome: "Atlética", texto: "Jogos e eventos, por modalidade." },
  { id: "extensoes", nome: "Grupos de extensão", texto: "O processo seletivo de cada grupo." },
  { id: "palestras", nome: "Palestras", texto: "Aulas Magnas e palestras com os grupos de extensão." },
];

// Modalidades como estão em atleticapoliusp.com.br/modalidades (dezembro de 2026).
const modalidades = [
  "Atletismo", "Badminton", "Basquete Feminino", "Basquete Masculino", "Beach Tennis", "Beisebol", "Boxe",
  "Calistenia", "E-Sports (Plague)", "Futebol Americano Masculino", "Futebol Feminino", "Futebol Masculino",
  "Futevôlei", "Futsal Feminino", "Futsal Masculino", "Handebol Feminino", "Handebol Masculino", "Jiu-Jitsu",
  "Judô", "Karatê", "Kung Fu", "Natação", "Polo Aquático", "Rateria", "Remo", "Rugby Feminino",
  "Rugby Masculino", "Skate", "Softbol", "Taekwondo", "Tênis", "Tênis de Mesa", "Voleibol de Areia",
  "Voleibol Feminino", "Voleibol Masculino", "Xadrez",
];

// grupos de extensoes.js que não entram na agenda
const SEM_TRILHA = ["politecnicas"];

export const trilhas = [
  { id: "usp-aulas", tipo: "usp", nome: "Aulas, feriados e recessos" },
  { id: "usp-matricula", tipo: "usp", nome: "Matrícula e prazos no Júpiter" },
  { id: "usp-ingressantes", tipo: "usp", nome: "Ingressantes 2027 pela Fuvest" },
  ...cursos.map((c) => ({ id: `provas-${c.id}`, tipo: "provas", nome: c.nome })),
  // os CAs como estão no Guia dos cursos (dados/cursos.js); o nome completo aparece embaixo da sigla no filtro
  ...centros.map((c) => ({ id: `ca-${c.id}`, tipo: "cas", nome: c.sigla, texto: c.nome })),
  { id: "atletica-eventos", tipo: "atletica", nome: "Eventos da Atlética", texto: "Dia da Atlética, Copa Bixo, Copa AAAP, Zodíaco, Rato do Ano" },
  ...modalidades.map((m) => ({ id: `atletica-${slug(m)}`, tipo: "atletica", nome: m })),
  // o coletivo Politécnicas (R)existem saiu da agenda a pedido (continua na página de Extensões)
  ...grupos.filter((g) => !SEM_TRILHA.includes(g.id)).map((g) => ({ id: `extensao-${g.id}`, tipo: "extensoes", nome: g.nome })),
  { id: "palestras-aulas-magnas", tipo: "palestras", nome: "Aulas Magnas" },
  { id: "palestras-extensao", tipo: "palestras", nome: "Palestras com os grupos de extensão" },
];

// O que vem marcado para quem chega pela primeira vez (depois, vale a escolha dele, guardada no navegador).
export const padrao = { "usp-aulas": "importante", "usp-matricula": "discreto" };

const usp = (trilha, titulo, inicio, fim, nota) => ({ trilha, titulo, inicio, ...(fim ? { fim } : {}), ...(nota ? { nota } : {}), fonte: "usp2027" });
const UNIDADE = "A critério da Unidade: confira os prazos da Poli.";

export const eventos = [
  // Aulas, feriados e recessos
  usp("usp-aulas", "Recuperação do 2º semestre de 2026", "2027-01-25", "2027-02-01", "A Unidade pode prorrogar o fim do período."),
  usp("usp-aulas", "Aniversário de São Paulo (feriado municipal)", "2027-01-25"),
  usp("usp-aulas", "Início das aulas do 1º semestre", "2027-03-01"),
  usp("usp-aulas", "Semana Santa: não haverá aula", "2027-03-22", "2027-03-27"),
  usp("usp-aulas", "Tiradentes: não haverá aula", "2027-04-21"),
  usp("usp-aulas", "Dia do Trabalho: não haverá aula", "2027-05-01"),
  usp("usp-aulas", "Corpus Christi e recesso: não haverá aula", "2027-05-27", "2027-05-29"),
  usp("usp-aulas", "Fim das aulas do 1º semestre", "2027-07-07"),
  usp("usp-aulas", "Feriado estadual (9 de julho)", "2027-07-09"),
  usp("usp-aulas", "Recuperação do 1º semestre", "2027-07-19", "2027-07-23", "A Unidade pode prorrogar o fim do período."),
  usp("usp-aulas", "Início das aulas do 2º semestre", "2027-08-02"),
  usp("usp-aulas", "Semana da Pátria: não haverá aula", "2027-09-06", "2027-09-11"),
  usp("usp-aulas", "Nossa Senhora Aparecida e recesso: não haverá aula", "2027-10-11", "2027-10-12"),
  usp("usp-aulas", "Dia do Funcionário Público e recesso: não haverá aula", "2027-10-28", "2027-10-30"),
  usp("usp-aulas", "Finados e recesso: não haverá aula", "2027-11-01", "2027-11-02"),
  usp("usp-aulas", "Proclamação da República: não haverá aula", "2027-11-15"),
  usp("usp-aulas", "Consciência Negra: não haverá aula", "2027-11-20"),
  usp("usp-aulas", "Fim das aulas do 2º semestre", "2027-12-13"),

  // Matrícula e prazos no Júpiter
  usp("usp-matricula", "2ª e última interação de matrícula (1º semestre)", "2027-01-11", "2027-01-18"),
  usp("usp-matricula", "Exclusão de disciplinas no Júpiter", "2027-02-01", "2027-02-02", "Para as Unidades participantes."),
  usp("usp-matricula", "Requerimento e retificação de matrícula no Júpiter", "2027-02-15", "2027-02-22", UNIDADE),
  usp("usp-matricula", "Último dia para trancar disciplinas (1º semestre)", "2027-04-05"),
  usp("usp-matricula", "Matrícula para o 2º semestre (1ª interação)", "2027-06-21", "2027-06-28", "É preciso se inscrever em pelo menos uma das interações; a 1ª conta para a seleção do período ideal."),
  usp("usp-matricula", "2ª e última interação de matrícula (2º semestre)", "2027-07-05", "2027-07-12"),
  usp("usp-matricula", "Exclusão de disciplinas no Júpiter", "2027-07-19", "2027-07-20", "Para as Unidades participantes."),
  usp("usp-matricula", "Requerimento e retificação de matrícula no Júpiter", "2027-07-26", "2027-08-02", UNIDADE),
  usp("usp-matricula", "Último dia para trancar disciplinas (2º semestre)", "2027-09-13"),
  usp("usp-matricula", "Matrícula para o 1º semestre de 2028 (1ª interação)", "2027-11-29", "2027-12-06", "É preciso se inscrever em pelo menos uma das interações; a 1ª conta para a seleção do período ideal."),

  // Ingressantes 2027 pela Fuvest (as outras formas de ingresso têm edital e cronograma próprios)
  usp("usp-ingressantes", "Pré-matrícula virtual: 1ª chamada", "2027-01-28", "2027-02-02", "Das 8h do dia 28 às 12h de 2 de fevereiro."),
  usp("usp-ingressantes", "Pré-matrícula virtual: 2ª chamada", "2027-02-12", "2027-02-16", "Das 8h do dia 12 às 12h do dia 16."),
  usp("usp-ingressantes", "Pré-matrícula virtual: 3ª chamada", "2027-02-22", "2027-02-23", "Das 8h do dia 22 às 12h do dia 23."),
  usp("usp-ingressantes", "Efetivação da matrícula virtual (1ª a 3ª chamadas)", "2027-02-26", "2027-03-03", "Etapa obrigatória. Das 8h do dia 26 às 12h de 3 de março."),
  usp("usp-ingressantes", "Lista de espera: manifestação de interesse na vaga", "2027-03-01", "2027-03-02", "No site da Fuvest. Das 8h do dia 1º às 12h do dia 2."),
  usp("usp-ingressantes", "Pré-matrícula virtual: 1ª lista de espera", "2027-03-10", "2027-03-11"),
  usp("usp-ingressantes", "Pré-matrícula virtual: 2ª lista de espera", "2027-03-17", "2027-03-18"),
  usp("usp-ingressantes", "Pré-matrícula virtual: 3ª lista de espera", "2027-03-24", "2027-03-25"),
  usp("usp-ingressantes", "Efetivação da matrícula virtual (listas de espera)", "2027-03-30", "2027-04-01", "Etapa obrigatória. Das 8h do dia 30 às 12h de 1º de abril."),
].map((e) => ({ ...e, id: `${e.trilha}:${e.inicio}:${slug(e.titulo)}` }));
