// Barra de seções das páginas do Fuja das P2 (as da P3 já têm a sua, em p3.js, e esta segue o mesmo jeito):
// marca a seção que está sendo lida e rola a barra para deixar o botão dela à vista. Escrito à mão (não é gerado).
(function () {
  const box = document.getElementById("toc");
  if (!box) return;
  const links = [...box.querySelectorAll("a")];
  const secoes = links.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
  let ultimo = null, pendente = false;
  const fim = () => box.classList.toggle("fim", box.scrollLeft + box.clientWidth >= box.scrollWidth - 4);
  function marca() {
    pendente = false;
    const limite = box.closest("nav").getBoundingClientRect().bottom + 40;
    let atual = -1;
    secoes.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= limite) atual = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) atual = secoes.length - 1;
    links.forEach((a, i) => {
      a.classList.toggle("ativo", i === atual);
      if (i === atual) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
    const a = links[atual] || null;
    if (a && a !== ultimo) box.scrollTo({ left: Math.max(0, a.offsetLeft - box.offsetLeft - (box.clientWidth - a.offsetWidth) / 2), behavior: "smooth" });
    ultimo = a;
  }
  addEventListener("scroll", () => { if (!pendente) { pendente = true; requestAnimationFrame(marca); } }, { passive: true });
  addEventListener("resize", () => { fim(); marca(); });
  box.addEventListener("scroll", fim, { passive: true });
  fim(); marca();
})();
