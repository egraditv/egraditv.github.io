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

  // ---------- Finitions (décembre 2026) : toutes aux couleurs de la chaîne ----------
  // 1. En-tête : ombre quand on descend, et fil de progression de lecture de la page sous le trait dégradé
  const entete = document.querySelector(".entete");
  const fil = document.createElement("span");
  fil.className = "fil-progression";
  fil.setAttribute("aria-hidden", "true");
  entete?.append(fil);
  let attente = false;
  function majDefilement() {
    attente = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    entete?.classList.toggle("defile", scrollY > 8);
    fil.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  }
  addEventListener("scroll", () => { if (!attente) { attente = true; requestAnimationFrame(majDefilement); } }, { passive: true });
  majDefilement();

  // 2. Miniatures : reflet de chargement, puis l'image apparaît en fondu (jamais d'image cachée plus de 4 s)
  function montrer(img) { img.classList.add("charge"); }
  function suivreImage(img) {
    if (img.dataset.fondu) return;
    img.dataset.fondu = "1";
    if (img.complete && img.naturalWidth) return montrer(img);
    img.addEventListener("load", () => montrer(img));
    img.addEventListener("error", () => setTimeout(() => montrer(img), 50));
    setTimeout(() => montrer(img), 4000);
  }
  document.documentElement.classList.add("fondu-images");
  const images = (zone) => (zone.matches?.(".miniature img") ? [zone] : [...(zone.querySelectorAll?.(".miniature img") || [])]);
  images(racine).forEach(suivreImage);
  new MutationObserver((changements) => {
    for (const c of changements) for (const n of c.addedNodes) if (n.nodeType === 1) images(n).forEach(suivreImage);
  }).observe(document.body, { childList: true, subtree: true });

  // 3. Onde au toucher sur les boutons, cartes et tuiles
  document.addEventListener("pointerdown", (e) => {
    const cible = e.target.closest(".bouton, .video, .tuile");
    if (!cible || e.button > 0) return;
    const r = cible.getBoundingClientRect();
    const taille = Math.max(r.width, r.height) * 2.2;
    const onde = document.createElement("span");
    onde.className = "onde-toucher";
    onde.style.cssText = `width:${taille}px;height:${taille}px;left:${e.clientX - r.left - taille / 2}px;top:${e.clientY - r.top - taille / 2}px`;
    cible.append(onde);
    onde.addEventListener("animationend", () => onde.remove());
  }, { passive: true });
  // les listes (vidéos, programme…) sont remplies plus tard par app.js
  new MutationObserver((changements) => {
    for (const c of changements) for (const n of c.addedNodes) if (n.nodeType === 1) suivre(n);
  }).observe(racine, { childList: true, subtree: true });
})();
