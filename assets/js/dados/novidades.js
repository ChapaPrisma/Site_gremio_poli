// Novidades do portal, na página inicial (componentes/novidades.js): o que entrou no ar e quando.
// Só coisas que aconteceram de verdade, com a data em que foram publicadas (do histórico do git). Os textos
// são os que já estão no site, copiados das páginas de cada seção: nada de notícia inventada.
//
// A primeira da lista é o destaque (ocupa duas linhas, com foto). As outras vêm ao lado, na ordem da lista.
//
//   data     "AAAA-MM-DD", o dia em que entrou no ar
//   titulo   o nome da seção, como está no site
//   texto    a descrição que a própria página usa
//   link     para onde a novidade leva (caminho a partir da raiz do site)
//   chamada  o texto do botão
//   imagem   opcional (só o destaque costuma ter): caminho a partir da raiz; `alt` e `credito` como na página de origem
//   cor      opcional: "sol" pinta o cartão de amarelo, para variar o ritmo da grade (use em um só)
//   ate      opcional: "AAAA-MM-DD". Depois desse dia a novidade some sozinha.

export const novidades = [
  {
    // texto: o resumo da seção no registro (assets/js/ramificacoes.js); foto e legenda: aluno/tradicoes/interusp/
    data: "2026-10-14",
    titulo: "Tradições da Poli",
    texto: "BichUSP, InterUSP, IntegraPoli e a carta para os bixos: como as tradições eram e como vão voltar com a turma de 2027. Inspirado no Politécnicos.",
    link: "aluno/tradicoes/",
    chamada: "Conhecer as tradições",
    imagem: "assets/img/tradicoes/interusp.jpg?v=959e50de",
    alt: "Atletas da Poli abraçados no ginásio",
    credito: "Foto: Politécnicos",
  },
  {
    // título e texto: a seção "Monte a sua grade" de aluno/salas/ e o destaque da Área do aluno
    data: "2026-10-17",
    titulo: "Monte a sua grade",
    texto: "Monte a sua grade com as salas e baixe em PDF.",
    link: "aluno/salas/#montador",
    chamada: "Montar a grade",
    cor: "sol",
  },
  {
    // título e texto: a seção "Mapa de problemas" de aluno/demandas/
    data: "2026-10-19",
    titulo: "Mapa de problemas",
    texto: "Bebedouro quebrado, banheiro sem papel, poste apagado, sala sem ar: marque no mapa do campus, com uma foto.",
    link: "aluno/demandas/#mapa",
    chamada: "Ver o mapa",
  },
];
