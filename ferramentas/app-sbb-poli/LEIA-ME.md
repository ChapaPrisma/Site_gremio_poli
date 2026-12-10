# SBB Poli: a Área do aluno como app (iOS e Android)

**SBB = Sou Bixo Burro.** A ideia é transformar a Área do aluno (`aluno/`) num app de celular
chamado **SBB Poli**, para iPhone e Android.

Este arquivo é um caderno que cresce junto com o site. Cada página nova da Área do aluno acrescenta
aqui o que muda quando ela virar app. Quando chegar a hora de construir, é seguir as fases abaixo.

## O caminho recomendado

O site já é estático, com caminhos relativos e sem servidor. Por isso dá para reaproveitar quase
tudo, sem reescrever o app do zero.

**Fase 1, PWA (de graça, rápida).** O site vira "instalável": no Android aparece "Instalar app" e
no iPhone, "Adicionar à Tela de Início". O ícone e o nome SBB Poli vão para a tela do celular, sem
loja nenhuma.

- Criar `aluno/manifest.webmanifest` com `name: "SBB Poli"`, `start_url: "./"`, `scope: "./"`,
  `display: "standalone"`, cores do site e ícones de 192 e 512 px (e um "maskable").
- Criar um service worker que guarde as páginas e os arquivos da Área do aluno para abrir sem
  internet. O cardápio e as salas usam "rede primeiro, cópia se estiver sem sinal".
- No iPhone, a notificação de PWA só funciona com o app adicionado à Tela de Início (iOS 16.4 ou
  mais novo).

**Fase 2, app de verdade com Capacitor.** O Capacitor embrulha as mesmas páginas num app nativo e
dá acesso a recursos do celular: notificações, compartilhar e salvar arquivos.

- `npm i @capacitor/core @capacitor/cli`, depois `npx cap init "SBB Poli" br.com.gremiopolitecnico.sbbpoli`.
  O identificador é uma sugestão: depois de publicado, não muda mais.
- `webDir` aponta para uma pasta montada por script, com `aluno/`, `assets/` e o que a Área do aluno usa.
- `npx cap add android` e `npx cap add ios`. Para gerar o app de iPhone, é preciso um Mac com Xcode.

**Fase 3, lojas.**

- Google Play: conta de desenvolvedor com taxa única de US$ 25.
- App Store: Apple Developer Program a US$ 99 por ano. Vale a pena em nome do Grêmio (CNPJ), para
  o app não ficar preso à conta de uma pessoa.
- A Apple recusa app que é "só um site embrulhado" (diretriz 4.2, funcionalidade mínima). O SBB
  Poli precisa de coisas que só o app faz bem: notificações (cardápio, destaques, lotes de festa),
  funcionar sem internet, a grade salva no aparelho e compartilhar.

## O que o site já faz certo (e precisa continuar assim)

- Caminhos relativos em tudo. `site.js` calcula a raiz a partir de si mesmo, então funciona também
  dentro do app (`capacitor://localhost` ou `https://localhost`).
- Componentes pesados carregam sob demanda (`sobDemanda` em `site.js`).
- Dados em arquivos JSON (`assets/dados/`) e no Supabase, nunca escritos dentro do HTML.

## O que muda quando virar app

### Geral

- **Modo app:** o app marca `<html data-app>` e o CSS esconde o que é do site institucional, como a
  faixa "Novo site em construção", o menu do Grêmio e o rodapé institucional. O índice da Área do
  aluno vira uma barra de abas embaixo, por exemplo: Início, Bandejões, Salas, Meu Amor e SBB.
- **Movimento:** `assets/js/movimento.js` (entrada do título e revelações na rolagem) já respeita o
  "reduzir movimento" do sistema; no app vale o mesmo ajuste do iOS e do Android, sem nada a mudar.
- **Dados sempre frescos:** `cardapio.json` e `salas.json` são gerados pelo agendamento do GitHub.
  No app, eles devem vir do site no ar, não da cópia empacotada, que envelhece. O GitHub Pages
  responde com `Access-Control-Allow-Origin: *`, então dá para buscar de dentro do app. Ideia: um
  campo `site.dadosAoVivo` no `config.js` com o endereço do site, usado só no modo app.
- **Links de fora** (JupiterWeb, USPolis, WhatsApp, Instagram, e-mail) abrem fora do app, com
  `@capacitor/browser` ou o app do próprio celular.
- **Fontes e bibliotecas de CDN** (Google Fonts, jsPDF do cdnjs): empacotar cópias locais, para
  funcionar sem internet.
- **Guardado no aparelho:** o `localStorage` funciona no app, mas o iOS pode apagá-lo quando falta
  espaço. O que não pode se perder vai para `@capacitor/preferences`.
- **Ícone e abertura:** partir da logo do Grêmio (`assets/img/marca/`), com o nome SBB Poli.
- **Notificações:** os destaques do carrossel (`assets/js/dados/destaques.js`) são o primeiro
  candidato a notificação. Para mandar, é preciso um backend que fale com o Firebase (Android) e com
  o APNs (iPhone). O Supabase já usado no site pode guardar os aparelhos inscritos.

### Página por página

- **Área do aluno (`aluno/`):** é a tela inicial do app. O carrossel de destaques entra no topo.
- **Agenda da Poli (topo de `aluno/`):** a grande razão para o app existir.
  - Os avisos do site só saem quando uma página é aberta (`agenda-avisos.js`). No app, trocar por
    `@capacitor/local-notifications`: ao marcar uma trilha como importante, agendar as notificações das datas
    dela (na véspera e no dia), e refazer o agendamento quando os dados mudarem. Com notificação push de
    verdade (avisar de uma data nova na hora), entra o Firebase Cloud Messaging, que pede um servidor.
  - As escolhas (`gremio:agenda` no `localStorage`) vão para `@capacitor/preferences`.
  - O `.ics` para o calendário do celular: no app, salvar com `@capacitor/filesystem` e abrir com
    `@capacitor/share`, ou gravar direto no calendário com um plugin de calendário.
  - O service worker `assets/js/agenda-sw.js` não é necessário no app.
  - Os dados (`dados/agenda.js`) são leves e entram no pacote, renovados com "rede primeiro".
- **Bandejões:** o cardápio vem do site no ar (ver "Dados sempre frescos"). É um bom candidato a
  notificação: "o cardápio de hoje saiu". Hoje a página não usa a localização do celular. Se um dia
  usar, o app precisa pedir a permissão com uma explicação.
- **Salas e grade horária:**
  - A grade do aluno fica no `localStorage` e deve ir para `@capacitor/preferences`.
  - O app não baixa arquivos como o navegador. O PDF (jsPDF) e o `.ics` devem ser salvos com
    `@capacitor/filesystem` e entregues com `@capacitor/share`, para o aluno mandar para a agenda
    ou para o WhatsApp.
  - O montador de grade e a conferência do 1º ano guardam escolhas no `localStorage` (`gremio:montador`,
    `gremio:conferencia`): também vão para `@capacitor/preferences`. As turmas (`assets/dados/turmas.json`,
    algumas centenas de KB) devem ser baixadas e guardadas, com "rede primeiro, cópia se estiver sem sinal".
  - "Compartilhar" já usa `navigator.share` no celular; no app, `@capacitor/share` com o link da grade.
    O link (`?grade=...`) pode virar um deep link que abre a grade direto no app.
  - Manter o crédito ao MatrUSP (ideia do montador e caminho até as turmas).
- **Demandas, mapa de problemas:** a foto vem de `<input capture>` e a localização de `navigator.geolocation`;
  no app, trocar por `@capacitor/camera` e `@capacitor/geolocation` (pedem permissão uma vez e são mais
  precisos). O mapa lê `campus-poli.json`, que já entra no pacote.
- **Mapa das disciplinas (`aluno/demandas/disciplinas/`, dentro de Demandas):** o grafo é um `<canvas>` (toque para escolher um ponto,
  sem gesto de zoom), leve o bastante para celular. O catálogo (`assets/dados/catalogo-disciplinas.json`,
  ~150 KB) entra no pacote e é renovado com "rede primeiro". As contagens de reclamações vêm do Supabase
  (`resumo_reclamacoes`), então pedem rede; sem sinal, o mapa mostra os pontos sem as contagens. O envio da
  reclamação é anônimo (sem login): no app, nada muda. A busca de disciplina (`busca-disciplina.js`) é a mesma.
  A animação de abertura respeita "reduzir movimento" do sistema.
- **Meu Amor:** o envio de foto ao mural usa o FormSubmit com redirecionamento (`_next`). No app,
  trocar pelo envio por `fetch` ao endpoint `https://formsubmit.co/ajax/...`, sem sair da tela.
  Ainda melhor, a foto pode vir da câmera ou da galeria pelo `@capacitor/camera`.
- **Jornal:** "Baixar em PDF" usa `window.print()`, que não existe no app. Gerar o PDF ou abrir a
  versão de impressão no navegador.
- **Demandas e Extensões:** os links de e-mail (`mailto:`) abrem o app de e-mail do celular.
- **Extensões (`aluno/extensoes/`):** a lista dos grupos vem de `assets/js/dados/extensoes.js` (texto leve,
  entra no pacote). Os links de Instagram e LinkedIn abrem os apps; os selos com as iniciais viram as logos
  quando os grupos mandarem. As subpáginas de cada grupo (`aluno/extensoes/ID/`) ainda vão existir.
- **Fichas das disciplinas (Guia dos cursos, Salas, Fuja do Nabo):** o índice `assets/dados/disciplinas.json`
  (uns 10 a 40 KB) entra no pacote; as fichas completas (`assets/dados/disciplinas/<SIGLA>.json`) são baixadas
  quando o aluno abre e podem ficar em cache. Manter o crédito ao usp-mcp (Caio Castro e João Pedro Gunthen).
- **Fuja das P2 e Fuja das P3 (`aluno/fuja-do-nabo/p2/`, `p3/`):**
  - As páginas das matérias são geradas por `ferramentas/fuja-provas.mjs`; o app usa as mesmas.
  - Os PDFs somam uns 165 MB: não entram no pacote. O app baixa cada um quando o aluno abre e pode guardar
    os da matéria que ele marcar.
  - Na P3, o visualizador de provas usa o pdf.js e o simulado monta o PDF com o pdf-lib, os dois de CDN
    (pedem internet). No app, salvar o PDF montado com `@capacitor/filesystem` e entregar com `@capacitor/share`.
  - O checklist do Guia da P3 fica no `localStorage` (`fuja-p3-check-*`) e deve ir para `@capacitor/preferences`.
  - Os links de e-mail (`mailto:`) para avisar de erro abrem o app de e-mail.
- **Circulares (`aluno/circulares/`):** trajetos, paradas e horários vêm do GTFS da SPTrans
  (`assets/dados/circulares.json`, uns 70 KB), bom para funcionar sem sinal. O mapa (Leaflet) precisa de
  internet para o fundo; a posição ao vivo depende da função `onibus` do Supabase.
- **Guia dos cursos (`aluno/cursos/`):** as logos dos CAs já são SVG leves e entram no pacote do app.
  As fotos das turmas pesam: o app deve baixá-las sob demanda e guardar só a do curso do aluno. Um
  bom recurso do app é o aluno escolher o seu curso na primeira abertura e o SBB Poli abrir direto no
  guia dele. Os @ do Instagram dos CAs abrem o app do Instagram.
  - "Onde fica cada engenharia" (`componentes/poli-do-bienio.js`) lê `assets/dados/campus-poli.json` (uns 110 KB,
    entra no pacote) e funciona sem internet. O zoom com dois dedos já é tratado pelo componente.
- **Sou bixo burro (`aluno/bixo/`):**
  - O progresso do Manual do bixo fica no `localStorage` (`manual-bixo:vistos`) e deve ir para
    `@capacitor/preferences`.
  - As prévias do manual são iframes das próprias páginas. No app funcionam, mas pesam. Melhor
    trocar por "abrir a aba" correspondente na barra de baixo.
  - É a cara do app: vale abrir nele na primeira vez que o bixo usa o SBB Poli.
  - As mensagens pro bixo (`assets/js/dados/bixo-mensagens.js`: frases, fotos e vídeos) são uma boa
    tela de boas-vindas na primeira abertura do app. Vídeos do YouTube precisam de internet. Fotos e
    frases entram no cache para abrir sem sinal. Um `.mp4` dentro do app aumenta o download, então
    prefira o YouTube.
