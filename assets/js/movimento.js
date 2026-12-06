// Movimento do site, em dois tempos e nada além disso:
//   1. a entrada: quando a página abre, o título principal (h1) sobe linha a linha por trás de uma máscara,
//      o sol do horizonte nasce e o resto da abertura aparece em sequência, uma vez só;
//   2. ao rolar: cada bloco de conteúdo aparece discretamente quando entra na tela (cartões de uma mesma
//      grade em cascata curta; fotos se revelam de baixo para cima). Uma vez só, também.
// Quem pede menos movimento no sistema (prefers-reduced-motion) não vê nada disso, e sem JavaScript, sem
// IntersectionObserver ou na impressão tudo aparece normalmente: o conteúdo só é escondido depois que este
// arquivo confirma que vai mostrá-lo. Para tirar um trecho do movimento, ponha data-sem-movimento nele.
// Chamado por site.js: a entrada começa na hora; a rolagem é preparada quando os componentes da página terminam
// de montar (o que eles desenham também entra), com um prazo para não esperar demais.

const PARADO = "[data-sem-movimento], .edicao, .jornal, dialog";   // o jornal tem a própria animação de página
const LIMITE_CASCATA = 8;

export default function movimento(prontos = Promise.resolve()) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const raiz = document.documentElement;
  raiz.classList.add("mov");
  try { entrada(); } catch { raiz.classList.remove("mov-entrando"); }
  Promise.race([prontos, new Promise((r) => setTimeout(r, 2500))])
    .then(() => requestAnimationFrame(() => { try { rolagem(); } catch {} }));
}

/* ---------- 1. a entrada ---------- */
function entrada() {
  const h1 = document.querySelector("main h1");
  if (!h1 || h1.closest(PARADO)) return;
  const caixa = h1.parentElement;
  const raiz = document.documentElement;
  // segura a abertura (título e o que vem junto) até o título ser dividido em linhas, para nada piscar
  caixa.classList.add("mov-caixa");
  raiz.classList.add("mov-entrando");
  let feito = false;
  const comecar = () => {
    if (feito) return; feito = true;
    const linhas = dividirEmLinhas(h1);
    raiz.classList.remove("mov-entrando");
    // o que vem antes do título (selo, trilha) entra primeiro; o que vem depois, em cascata atrás dele
    const irmaos = [...caixa.children].filter((el) => el !== h1 && !el.matches(".horizonte, [data-componente]") && !el.closest(PARADO));
    const antes = irmaos.filter((el) => el.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING);
    const depois = irmaos.filter((el) => !antes.includes(el)).flatMap((el) => (el.matches(".portas, .acessos") ? [...el.children] : [el]));
    antes.forEach((el) => surgir(el, 0));
    const fimTitulo = 80 + linhas * 90;
    depois.slice(0, 6).forEach((el, i) => surgir(el, fimTitulo + 120 + i * 90));
    // o sol do horizonte nasce junto com o título
    caixa.closest("section")?.querySelectorAll(".horizonte__sol").forEach((s) => s.classList.add("mov-sol"));
  };
  // a quebra de linha depende da fonte: espera a fonte chegar, mas não mais que 700 ms
  Promise.race([document.fonts?.ready || Promise.resolve(), new Promise((r) => setTimeout(r, 700))]).then(comecar);
}

// Divide o h1 em linhas visuais, cada uma numa máscara que a faz subir. Ao fim, devolve o h1 original (o texto
// volta a se ajustar à largura da tela). Só divide títulos de texto puro; os outros sobem inteiros.
function dividirEmLinhas(h1) {
  const original = h1.innerHTML;
  let grupos;
  if (h1.childElementCount === 0 && h1.textContent.trim()) {
    const palavras = h1.textContent.trim().split(/\s+/);
    h1.innerHTML = palavras.map((p) => `<span class="mov-palavra">${escapar(p)}</span>`).join(" ");
    grupos = [];
    let topo = null;
    for (const s of h1.querySelectorAll(".mov-palavra")) {
      if (topo === null || Math.abs(s.offsetTop - topo) > 4) { grupos.push([]); topo = s.offsetTop; }
      grupos.at(-1).push(s.textContent);
    }
    h1.innerHTML = grupos.map((g, i) => `<span class="mov-linha"><span style="--d:${80 + i * 90}ms">${g.map(escapar).join(" ")}</span></span>`).join(" ");
  } else {
    grupos = [[]];
    h1.innerHTML = `<span class="mov-linha"><span style="--d:80ms">${original}</span></span>`;
  }
  h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
  const restaurar = () => { if (h1.querySelector(".mov-linha")) { h1.innerHTML = original; h1.removeAttribute("aria-label"); } };
  const ultima = h1.querySelector(".mov-linha:last-child > span");
  ultima?.addEventListener("animationend", restaurar, { once: true });
  setTimeout(restaurar, 80 + grupos.length * 90 + 1200);   // garantia, caso a animação não chegue ao fim
  return grupos.length;
}

/* ---------- 2. ao rolar ---------- */
function rolagem() {
  const main = document.querySelector("main");
  if (!main) return;
  const heroi = document.querySelector("main h1")?.closest("section");
  // as seções do conteúdo (a de abertura já teve a sua entrada)
  const secoes = [...main.querySelectorAll(":scope > section, :scope > article, :scope > .bloco-portal")]
    .filter((s) => s !== heroi && !s.matches(PARADO) && !s.querySelector(PARADO));
  const unidades = [];
  const juntar = (el) => {
    if (el.matches(PARADO)) return;
    const cs = getComputedStyle(el);
    if (cs.display === "contents") { [...el.children].forEach(juntar); return; }   // componente sem caixa própria: vale o que ele desenhou
    if (cs.display === "none") return;
    const grade = (cs.display === "grid" || el.matches(".sociais, .compromissos, .impacto, .novidades, .linha-tempo, .vitrine")) && el.children.length >= 2 && el.children.length <= 12;
    if (grade) [...el.children].forEach((f, i) => unidades.push([f, Math.min(i, LIMITE_CASCATA) * 70]));
    else unidades.push([el, 0]);
  };
  for (const s of secoes) {
    const filhos = [...s.children];
    const conteudo = filhos.length === 1 && filhos[0].matches(".container") ? filhos[0] : s;
    [...conteudo.children].forEach(juntar);
  }
  const altura = innerHeight;
  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      obs.unobserve(e.target);
      mostrar(e.target);
    }
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
  for (const [el, atraso] of unidades) {
    // o que já está na tela ao abrir aparece sem movimento (não esconde o que a pessoa já está vendo)
    if (el.getBoundingClientRect().top < altura * 0.92) continue;
    el.classList.add(el.matches("img, figure, picture") || el.querySelector(":scope > img:only-child") ? "mov-foto" : "mov-r");
    if (atraso) el.style.setProperty("--d", `${atraso}ms`);
    obs.observe(el);
  }
}

// mostra e, terminada a transição, limpa as classes (o elemento volta a ser exatamente o que era)
function mostrar(el) {
  el.classList.add("is-vis");
  quandoAcabar(el, "transitionend", 1600, () => { el.classList.remove("mov-r", "mov-foto", "is-vis"); el.style.removeProperty("--d"); });
}

function surgir(el, atraso) {
  el.style.setProperty("--d", `${atraso}ms`);
  el.classList.add("mov-surge");
  quandoAcabar(el, "animationend", atraso + 1400, () => { el.classList.remove("mov-surge"); el.style.removeProperty("--d"); });
}

// o fim da animação do próprio elemento (as dos filhos, que sobem até ele, não contam), com prazo de garantia
function quandoAcabar(el, evento, prazo, fn) {
  let feito = false;
  const uma = () => { if (!feito) { feito = true; el.removeEventListener(evento, ouvir); fn(); } };
  const ouvir = (e) => { if (e.target === el) uma(); };
  el.addEventListener(evento, ouvir);
  setTimeout(uma, prazo);
}

const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
