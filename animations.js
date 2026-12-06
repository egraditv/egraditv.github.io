// EGRADI TV — apparition douce des blocs au défilement.
// Désactivé si le téléphone demande moins d'animations, et dans les captures automatiques (navigateur sans écran).
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  if (/Headless/i.test(navigator.userAgent) || navigator.webdriver) return;
  const SELECTEUR = [
    ".prochain", ".titre-ligne", ".verset-jour", ".bloc-lecture", ".prochain-evenement", ".tuile", ".bandeau-offrande",
    ".apotre", ".bloc-appli", ".bloc-presentation", ".video", ".programmes > li", ".bloc", ".lien-anniv", ".notif-zone",
  ].map((s) => ".vue " + s).join(", ");
  const racine = document.querySelector("main");
  if (!racine) return;
  document.documentElement.classList.add("anime");

  const observateur = new IntersectionObserver((entrees) => {
    for (const e of entrees) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("vu");
      observateur.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -5% 0px", threshold: 0.06 });

  function suivre(zone) {
    const elements = zone.matches?.(SELECTEUR) ? [zone] : [];
    elements.push(...(zone.querySelectorAll?.(SELECTEUR) || []));
    for (const el of elements) {
      if (el.dataset.anime) continue;
      el.dataset.anime = "1";
      // léger décalage entre éléments voisins (cartes d'une même liste), plafonné pour rester vif
      const rang = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty("--retard", Math.min(Math.max(rang, 0), 5) * 70 + "ms");
      observateur.observe(el);
    }
  }
  suivre(racine);
  // les listes (vidéos, programme…) sont remplies plus tard par app.js
  new MutationObserver((changements) => {
    for (const c of changements) for (const n of c.addedNodes) if (n.nodeType === 1) suivre(n);
  }).observe(racine, { childList: true, subtree: true });
})();
