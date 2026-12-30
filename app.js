(() => {
  const C = window.EGRADI;
  const VIDEOS = window.EGRADI_VIDEOS || [];
  const $ = (s) => document.querySelector(s);
  const tr = window.t || ((k) => k); // traductions (i18n.js)
  const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

  // Un culte publié en plusieurs vidéos avec le même titre (direct coupé puis relancé) :
  // on ajoute « Partie 1 », « Partie 2 »… dans l'ordre de diffusion (la liste va du plus récent au plus ancien).
  const parTitre = {};
  VIDEOS.forEach((v) => (parTitre[v.titre] ||= []).push(v));
  for (const groupe of Object.values(parTitre)) {
    if (groupe.length < 2) continue;
    groupe.slice().reverse().forEach((v, i) => { v.partie = i + 1; });
  }

  const CATEGORIES = [
    { nom: tr("cat_tout"), mot: "" },
    { nom: tr("cat_directs"), mot: "^direct" },
    { nom: tr("cat_dominical"), mot: "dominica" },
    { nom: tr("cat_miracle"), mot: "jeudi miracle|guérison|guerison" },
    { nom: tr("cat_prophetique"), mot: "vendredi proph" },
    { nom: tr("cat_enseignement"), mot: "biyano|enseignement" },
    { nom: tr("cat_priere"), mot: "pri[eè]re" },
    { nom: tr("cat_predications"), mot: "pr[ée]dication" },
    { nom: tr("cat_maliste"), mot: "", favoris: true },
  ];

  const correspond = (titre, mot) => !mot || new RegExp(mot, "i").test(titre);
  // Recherche sans accents ni majuscules : « priere » trouve « PRIÈRE », « Prière »…
  const sansAccents = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const dateFr = (iso) =>
    new Date(iso + "T12:00:00").toLocaleDateString(window.EGRADI_LOCALE || "fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  // Titre lisible pour l'affichage : enlève « Bienvenue à notre… », « avec l'homme de Dieu… » et la date (affichée à part),
  // et remet en minuscules accentuées les titres écrits tout en majuscules. Le titre YouTube complet reste utilisé pour la recherche.
  const MOTS_TITRE = { prophetique: "prophétique", prophetiques: "prophétiques", priere: "prière", prieres: "prières", guerison: "guérison",
    ecole: "école", grace: "grâce", predication: "prédication", predications: "prédications", coeur: "cœur", eternel: "Éternel", "éternel": "Éternel",
    benediction: "bénédiction", special: "spécial", speciale: "spéciale", delivrance: "délivrance", celebration: "célébration", theme: "thème",
    temoignage: "témoignage", temoignages: "témoignages", reveil: "réveil", annee: "année", dieu: "Dieu", jesus: "Jésus", "jésus": "Jésus",
    christ: "Christ", seigneur: "Seigneur", esprit: "Esprit", apotre: "Apôtre", "apôtre": "Apôtre", augustin: "Augustin", mwimpe: "Mwimpe",
    egradi: "EGRADI", kinshasa: "Kinshasa", biyano: "Biyano", miracle: "Miracle", miracles: "Miracles", "brésil": "Brésil", bresil: "Brésil",
    judas: "Judas", zambie: "Zambie", congo: "Congo", lubumbashi: "Lubumbashi", kasumbalesa: "Kasumbalesa", bishop: "Bishop", john: "John", general: "General", "noël": "Noël", noel: "Noël", "pâques": "Pâques", paques: "Pâques", "israël": "Israël", rdc: "RDC" };
  const JOURS_RE = "(?:dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi)";
  const DATE_TITRE = new RegExp(String.raw`[\s,/|-]*(?:\b(?:le|du)\s*)?(?:${JOURS_RE}\s*)?\d{1,2}(?:[./-]\d{1,2}[./-]|\s+[a-zéû]+\s+)20\d{2}\b\.?`, "gi");
  const JOUR_FINAL = new RegExp(String.raw`[\s,/|-]+${JOURS_RE}$`, "i");
  function titrePropre(t) {
    let s = t.replace(/^Direct\s*:\s*/i, "").replace(/\s+/g, " ").trim();
    s = s.replace(/^bienvenue?\s+(?:à|a|dans)\s+(?:notre|ce|la)\s+/i, "").replace(/^bienvenue\s+(?:au|aux)\s+/i, "");
    s = s.replace(/[\s,/|:-]*\b(?:avec|by|par)\b\s*:?\s*(?:l['’]?\s*)?(?:homme|serviteur|ap[oô]tre|ap\.).*$/i, "");
    // Le nom de l'Apôtre n'est retiré que s'il termine le titre, et jamais s'il laisse une phrase coupée
    // (« Accueil triomphal de l'Apôtre … en Zambie » ou « Kasumbalesa bénie par l'Apôtre » restent entiers).
    const sansNom = s.replace(/[\s,/|:-]*(?:l['’]?\s*)?(?:homme\s+(?:de\s+)?dieu\s+)?ap[oô]tre\s+augustin\s+mwimpe[\s.»"!]*$/i, "");
    if (!/\b(?:de|du|des|d|à|au|aux|par|pour|avec|chez|et|le|la|les|l)['’]?\s*$/i.test(sansNom)) s = sansNom;
    s = s.replace(DATE_TITRE, "").replace(JOUR_FINAL, "");
    s = s.replace(/^[\s,/|:.-]+|[\s,/|:.-]+$/g, "");
    if (/^«/.test(s) && !/»/.test(s)) s = s.replace(/^«\s*/, "");
    const lettres = s.replace(/[^A-Za-zÀ-ÿ]/g, "");
    if (lettres && lettres.replace(/[^A-ZÀ-Þ]/g, "").length / lettres.length > 0.6) {
      // « l'apôtre », « d'israël » : on corrige aussi le mot qui suit l'apostrophe
      s = s.toLocaleLowerCase("fr").replace(/[\p{L}'’]+/gu, (m) => {
        const p = m.match(/^(\p{L}{1,2}['’])(.+)$/u);
        return p ? p[1] + (MOTS_TITRE[p[2]] || p[2]) : MOTS_TITRE[m] || m;
      });
      s = s.replace(/\bjeudi Miracles?\b/g, (m) => "Jeudi " + m.slice(6));
      s = s.charAt(0).toLocaleUpperCase("fr") + s.slice(1);
    }
    return s || t;
  }
  // Date écrite dans le titre (« 06.12.2026 ») : plus juste que la date de mise en ligne.
  function dateVideo(v) {
    const m = v.titre.match(/\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\b/);
    if (!m) return v.date;
    const d = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    return isNaN(new Date(d + "T12:00:00")) ? v.date : d;
  }
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  window.EGRADI_TRADUIRE?.();

  // ---------- Mémoire du téléphone : « Ma liste » et reprise de lecture (rien n'est envoyé) ----------
  // { favoris: [id…], pos: {id: secondes}, duree: {id: secondes}, quand: {id: horodatage}, infos: {id: {id,titre,date}} }
  const CLE_MEMOIRE = "egradi-memoire";
  const memo = (() => {
    const vide = () => ({ favoris: [], pos: {}, duree: {}, quand: {}, infos: {} });
    try { return Object.assign(vide(), JSON.parse(localStorage.getItem(CLE_MEMOIRE) || "{}")); }
    catch { return vide(); }
  })();
  function sauverMemoire() {
    // On garde les 40 dernières vidéos regardées (et toutes celles de « Ma liste »)
    const ids = Object.keys(memo.quand).sort((a, b) => memo.quand[b] - memo.quand[a]);
    for (const id of ids.slice(40)) if (!memo.favoris.includes(id)) { delete memo.pos[id]; delete memo.duree[id]; delete memo.quand[id]; delete memo.infos[id]; }
    try { localStorage.setItem(CLE_MEMOIRE, JSON.stringify(memo)); } catch {}
  }
  const estFavori = (id) => memo.favoris.includes(id);
  const videoDe = (id) => VIDEOS.find((v) => v.id === id) || memo.infos[id];
  const minutes = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
  // Une vidéo « commencée » : au moins 30 s regardées et pas finie
  const commencee = (id) => memo.pos[id] >= 30 && (!memo.duree[id] || memo.pos[id] < memo.duree[id] - 45);

  // ---------- Remplissage à partir de config.js ----------
  $("#slogan").textContent = C.slogan;
  $("#avatar").src = C.avatar;
  // Photo de présentation : affichée en entier en haut de l'accueil (version légère sur téléphone).
  const ban = C.banniere || {};
  const banImg = $("#hero-banniere-img");
  banImg.src = ban.grande;
  if (ban.petite) { banImg.srcset = `${ban.petite} 900w, ${ban.grande} 1559w`; banImg.sizes = "(max-width: 1100px) 100vw, 1100px"; }
  $("#hero-fond").src = ban.petite || ban.grande;
  $("#hero-banniere").addEventListener("click", () => {
    const d = document.createElement("dialog");
    d.className = "visionneuse";
    d.innerHTML = `<img src="${esc(ban.grande)}" alt="${esc(banImg.alt)}"><button type="button" class="visionneuse-fermer" aria-label="Fermer">✕</button>`;
    d.addEventListener("click", () => d.close());
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    d.showModal();
  });
  $("#description").textContent = C.description;
  $("#bienvenue").textContent = C.bienvenue;
  $("#dirigeant").textContent = C.dirigeant;
  $("#adresse").innerHTML = C.adresse.map(esc).join("<br>");
  $("#lien-carte").href = C.carte;
  if (C.telephone) {
    const chiffres = C.telephone.replace(/\D/g, "");
    // +243997751720 → +243 997 751 720
    $("#numero").textContent = C.telephone.replace(/^\+(\d{3})(\d{3})(\d{3})(\d{3})$/, "+$1 $2 $3 $4");
    $("#lien-appel").href = `tel:+${chiffres}`;
    $("#lien-whatsapp").href = `https://wa.me/${chiffres}?text=${encodeURIComponent(C.messageWhatsApp || "")}`;
    if (C.telephone2) {
      const c2 = C.telephone2.replace(/\D/g, "");
      $("#numero-2").innerHTML = `${tr("autre_numero")} : <a href="tel:+${c2}">${C.telephone2.replace(/^\+(\d{3})(\d{3})(\d{3})(\d{3})$/, "+$1 $2 $3 $4")}</a>`;
      $("#numero-2").hidden = false;
    }
  } else {
    $(".contact").previousElementSibling.hidden = true;
    $(".contact").hidden = true;
  }
  $("#lien-youtube-direct").href = C.youtubeUrl + "/streams";
  // Lien vers une application Android : l'ouvre si elle est installée, sinon sa page Play Store.
  const estAndroid = /Android/i.test(navigator.userAgent);
  const lienAppli = (paquet, playStore) =>
    estAndroid && paquet
      ? `intent://#Intent;package=${paquet};S.browser_fallback_url=${encodeURIComponent(playStore)};end`
      : playStore;
  if (C.bleuOtt?.playStore) {
    $("#lien-bleu-ott").href = lienAppli(C.bleuOtt.android, C.bleuOtt.playStore);
    $("#lien-bleu-ott").hidden = false;
    if (estAndroid && C.bleuOtt.android) $("#lien-bleu-ott").removeAttribute("target");
  }
  if (C.email) {
    $("#lien-email").href = `mailto:${C.email}?subject=${encodeURIComponent("Contact depuis l'application EGRADI TV")}`;
    $("#lien-email").hidden = false;
    $("#email-texte").textContent = C.email;
  }
  $("#chiffres").innerHTML = (C.chiffres || [])
    .map((c) => `<div><strong>${esc(c.valeur)}</strong><span>${esc(c.libelle)}</span></div>`)
    .join("");
  $("#dirigeant-accueil").textContent = C.dirigeant;
  $("#bienvenue-accueil").textContent = C.bienvenue;
  $("#annee").textContent = new Date().getFullYear();

  // ---------- Semaine spéciale (config.js → semaineSpeciale) ----------
  // Les séances qui ne sont pas encore terminées, dans l'ordre. Vide = semaine finie : tout disparaît.
  function seancesSpeciales() {
    const S = C.semaineSpeciale;
    if (!S) return [];
    const k = new Date(Date.now() + 3600000), liste = []; // heure de Kinshasa
    for (let t = Date.parse(S.debut + "T00:00:00Z"); t <= Date.parse(S.fin + "T00:00:00Z"); t += 86400000) {
      for (const s of S.seances) {
        const h = lireHeure(s.horaire), debut = new Date(t + h.h * 3600000 + h.m * 60000);
        if (k - debut < dureeCulte(s.horaire)) liste.push({ p: { jour: JOURS[debut.getUTCDay()], titre: s.nom, heure: s.horaire }, debut, ecart: debut - k });
      }
    }
    return liste.sort((a, b) => a.debut - b.debut);
  }
  function annoncesSpeciales() {
    return seancesSpeciales().length ? C.semaineSpeciale.annonces || [] : [];
  }
  function afficherSpecial() {
    const S = C.semaineSpeciale, reste = seancesSpeciales(), accueil = $("#special-accueil"), page = $("#special-programme");
    accueil.hidden = page.hidden = !reste.length;
    if (!reste.length) return;
    const horaires = `<span class="special-heures">${S.seances.map((s) => `<span><strong>${esc(s.horaire)}</strong>${esc(s.nom)}</span>`).join("")}</span>`;
    const textes = `<span class="special-dates">${esc(S.dates)}</span><strong class="special-nom">${esc(S.nom)}</strong>${horaires}`;
    const image = `<img src="${esc(S.affiche)}" alt="Affiche : ${esc(S.nom)}. ${esc(S.dates)}." width="1080" height="1250">`;
    if (accueil.childElementCount) return; // déjà dessiné : seul l'affichage dépend de l'heure
    accueil.innerHTML = `${image}<span class="special-corps">${textes}</span>`;
    const videos = VIDEOS.filter((v) => v.titre.toLowerCase().includes(S.mot) && v.date >= S.debut);
    page.innerHTML = `<button type="button" class="special-affiche" aria-label="Agrandir l'affiche">${image}</button>
      <div class="special-corps">${textes}<p>${esc(S.texte)}</p>
        <div class="actions"><a class="bouton principal" href="#direct"><span class="point"></span> ${tr("flash_bouton")}</a>
        ${videos.length ? `<button type="button" class="bouton" id="special-revoir">${tr("revoir_dernier")}</button>` : ""}</div></div>`;
    page.querySelector("#special-revoir")?.addEventListener("click", () => ouvrirVideo(videos[0]));
    page.querySelector(".special-affiche").addEventListener("click", () => {
      const d = document.createElement("dialog");
      d.className = "visionneuse visionneuse-affiche";
      d.innerHTML = `${image}<button type="button" class="visionneuse-fermer" aria-label="Fermer">✕</button>`;
      d.addEventListener("click", () => d.close());
      d.addEventListener("close", () => d.remove());
      document.body.append(d);
      d.showModal();
    });
  }

  // Bandeau INFOS : le texte est doublé pour défiler sans coupure.
  const annonces = [...annoncesSpeciales(), ...(C.annonces || [])];
  if (annonces.length) {
    const html = annonces.map((a) => `<span>${esc(a)}</span>`).join("");
    $("#bandeau-texte").innerHTML = html + html;
    $("#bandeau-texte").style.setProperty("--duree", `${Math.max(25, annonces.join("").length * 0.18)}s`);
  } else {
    $(".bandeau").hidden = true;
  }

  // Message éphémère en bas de l'écran
  let minuterieToast;
  function toast(texte) {
    const t = $("#toast");
    t.textContent = texte;
    t.classList.add("visible");
    clearTimeout(minuterieToast);
    minuterieToast = setTimeout(() => t.classList.remove("visible"), 2500);
  }
  async function partager(titre, url) {
    if (navigator.share) {
      try { await navigator.share({ title: titre, text: titre, url }); } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(tr("lien_copie"));
    } catch {
      toast(url);
    }
  }
  // Logos des réseaux (dessinés en SVG : rien à télécharger). Le réseau est reconnu d'après l'adresse du lien.
  const LOGOS = {
    youtube: '<path fill="#fff" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"/>',
    facebook: '<path fill="#fff" d="M9.1 23.69v-7.98H6.63v-3.67H9.1v-1.58c0-4.09 1.85-5.98 5.86-5.98.76 0 2.07.15 2.61.3v3.32c-.28-.03-.78-.04-1.39-.04-1.97 0-2.73.75-2.73 2.69v1.3h3.92l-.67 3.67h-3.25v8.25C19.4 23.24 24 18.18 24 12.04c0-6.63-5.37-12-12-12S0 5.42 0 12.04c0 5.63 3.87 10.35 9.1 11.65z"/>',
    tiktok: '<path fill="#25f4ee" transform="translate(-.7 -.6)" d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path fill="#fe2c55" transform="translate(.7 .6)" d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path fill="#fff" d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>',
    instagram: '<rect x="2.2" y="2.2" width="19.6" height="19.6" rx="5.6" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="17.6" cy="6.4" r="1.4" fill="#fff"/>',
    x: '<path fill="#fff" d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.59l5.25 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z"/>',
  };
  const reseauDe = (url) => {
    const h = (() => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } })();
    if (/youtube\.com$|youtu\.be$/.test(h)) return "youtube";
    if (/facebook\.com$|fb\.com$/.test(h)) return "facebook";
    if (/tiktok\.com$/.test(h)) return "tiktok";
    if (/instagram\.com$/.test(h)) return "instagram";
    if (/^x\.com$|twitter\.com$/.test(h)) return "x";
    return "";
  };
  $("#reseaux").innerHTML = C.reseaux
    .map((r) => {
      const res = reseauDe(r.url);
      const logo = res
        ? `<span class="logo-reseau logo-${res}" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20">${LOGOS[res]}</svg></span>`
        : "";
      return `<a class="reseau" href="${esc(r.url)}" target="_blank" rel="noopener">${logo}<span class="nom-reseau">${esc(r.nom)}</span></a>`;
    })
    .join("");

  const ailleurs = C.ailleurs || [];
  if (!ailleurs.length) $("#bloc-ailleurs").hidden = true;
  $("#ailleurs").innerHTML = ailleurs
    .map((a) => {
      const contenu = `<strong>📺 ${esc(a.nom)}</strong>${a.detail ? `<br><span class="heure">${esc(a.detail)}</span>` : ""}`;
      return a.url
        ? `<a href="${esc(lienAppli(a.android, a.url))}"${estAndroid && a.android ? "" : ' target="_blank"'} rel="noopener">${contenu}</a>`
        : `<div class="carte-ailleurs">${contenu}</div>`;
    })
    .join("");

  // ---------- Cartes vidéo ----------
  function carte(v) {
    const b = document.createElement("button");
    b.className = "video";
    b.type = "button";
    const estDirect = /^direct/i.test(v.titre);
    const recent = Date.now() - new Date(v.date + "T12:00:00") < 3 * 86400000;
    b.innerHTML = `
      <div class="miniature">
        <img loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="">
        ${estDirect ? `<span class="etiquette direct">${tr("etiquette_direct")}</span>` : ""}
        ${recent ? `<span class="etiquette nouveau">${tr("etiquette_nouveau")}</span>` : ""}
        ${v.groupe ? `<span class="etiquette partie">▶ ${v.groupe.length} ${tr("parties")}</span>` : v.partie ? `<span class="etiquette partie">${tr("partie")} ${v.partie}</span>` : ""}
        ${estFavori(v.id) ? `<span class="etoile" title="${tr("cat_maliste")}">★</span>` : ""}
        ${memo.pos[v.id] && memo.duree[v.id] ? `<span class="progression"><span style="width:${Math.min(100, Math.round((memo.pos[v.id] / memo.duree[v.id]) * 100))}%"></span></span>` : ""}
      </div>
      <div class="video-infos">
        <p class="video-titre" title="${esc(v.titre)}">${esc(titrePropre(v.titre))}</p>
        <p class="video-date">${dateFr(dateVideo(v))}${v.groupe ? ` · <strong>${v.groupe.length} ${tr("parties")}</strong>` : v.partie ? ` · <strong>${tr("partie")} ${v.partie}</strong>` : ""}</p>
      </div>`;
    b.addEventListener("click", () => ouvrirVideo(v.groupe ? v.groupe[0] : v));
    return b;
  }
  // Un culte en plusieurs vidéos n'occupe qu'une carte : elle ouvre la Partie 1, les autres sont dans le lecteur.
  const partiesDe = (v) => (v.partie ? parTitre[v.titre].slice().sort((a, b) => a.partie - b.partie) : [v]);
  function regrouper(liste) {
    const vus = new Set();
    return liste.filter((v) => !v.partie || (!vus.has(v.titre) && vus.add(v.titre)))
      .map((v) => (v.partie ? Object.assign(Object.create(v), { groupe: partiesDe(v) }) : v));
  }
  function remplir(conteneur, liste) {
    conteneur.replaceChildren(...liste.map(carte));
    if (!liste.length) conteneur.innerHTML = `<p class="vide">${tr("aucune_video")}</p>`;
  }

  // ---------- Lecteur ----------
  // L'API YouTube (chargée à la première vidéo) permet de retenir où l'on s'est arrêté.
  const fenetre = $("#fenetre-video");
  let videoCourante = null;
  let joueur = null;
  let minuterieLecture = null;
  let apiYT = null;
  function chargerApiYT() {
    if (window.YT?.Player) return Promise.resolve();
    if (!apiYT) apiYT = new Promise((ok, echec) => {
      const avant = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { avant?.(); ok(); };
      const sc = document.createElement("script");
      sc.src = "https://www.youtube.com/iframe_api";
      sc.onerror = () => { apiYT = null; echec(); };
      document.head.append(sc);
    });
    return apiYT;
  }
  function noterPosition() {
    if (!joueur || !videoCourante) return;
    try {
      const t = joueur.getCurrentTime?.(), d = joueur.getDuration?.();
      if (typeof t === "number" && t > 0) {
        const id = videoCourante.id;
        memo.pos[id] = Math.floor(t);
        if (d > 0) memo.duree[id] = Math.floor(d);
        memo.quand[id] = Date.now();
        sauverMemoire();
      }
    } catch {}
  }
  function ouvrirVideo(v, depuisDebut, departImpose) {
    if (!v) return;
    videoCourante = v;
    memo.infos[v.id] = { id: v.id, titre: v.titre, date: v.date };
    memo.quand[v.id] = Date.now();
    sauverMemoire();
    const depart = departImpose > 0 ? departImpose : !depuisDebut && commencee(v.id) ? memo.pos[v.id] : 0;
    $("#fenetre-titre").textContent = titrePropre(v.titre) + (v.partie ? ` — ${tr("partie")} ${v.partie}` : "");
    $("#fenetre-date").textContent = dateFr(v.date);
    // Boutons « Partie 1 · 2 · 3 » pour passer d'une partie à l'autre du même culte
    const zoneParties = $("#fenetre-parties");
    zoneParties.hidden = !v.partie;
    zoneParties.replaceChildren(...(v.partie ? partiesDe(v) : []).map((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = `${tr("partie")} ${p.partie}`;
      if (p.id === v.id) b.setAttribute("aria-current", "true");
      else b.addEventListener("click", () => ouvrirVideo(p));
      return b;
    }));
    $("#depuis-debut").hidden = !depart;
    majBoutonListe();
    // Fond du mode audio : la miniature de la vidéo, floutée
    $("#fenetre-video .lecteur").style.setProperty("--fond", `url("https://i.ytimg.com/vi/${v.id}/hqdefault.jpg")`);
    $("#audio-titre-video").textContent = titrePropre(v.titre);
    $("#audio-temps").textContent = "";
    $("#audio-lecture").textContent = "⏸";
    // Nouveau cadre à chaque vidéo : l'API YouTube s'y rattache proprement
    const ancien = $("#lecteur-video");
    const f = ancien.cloneNode(false);
    f.src = `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&enablejsapi=1&start=${depart}&origin=${encodeURIComponent(location.origin)}`;
    ancien.replaceWith(f);
    if (estMini()) agrandir();
    else if (!fenetre.open) fenetre.showModal();
    majBoutonMini();
    if (depart) toast(`${tr("reprise")} ${minutes(depart)}`);
    joueur = null;
    chargerApiYT().then(() => {
      if (videoCourante !== v || !f.isConnected) return;
      joueur = new YT.Player(f, {
        events: {
          onStateChange: (e) => {
            $("#audio-lecture").textContent = e.data === YT.PlayerState.PLAYING || e.data === YT.PlayerState.BUFFERING ? "⏸" : "▶";
            if (e.data === YT.PlayerState.PAUSED) noterPosition();
            if (e.data === YT.PlayerState.ENDED) { delete memo.pos[v.id]; sauverMemoire(); }
          },
        },
      });
    }).catch(() => {});
    clearInterval(minuterieLecture);
    minuterieLecture = setInterval(noterPosition, 5000);
  }
  function majBoutonListe() {
    const b = $("#ma-liste");
    const dedans = !!(videoCourante && estFavori(videoCourante.id));
    b.textContent = dedans ? tr("maliste_retirer") : tr("maliste_ajouter");
    b.setAttribute("aria-pressed", dedans);
  }
  $("#ma-liste").addEventListener("click", () => {
    if (!videoCourante) return;
    const id = videoCourante.id;
    memo.favoris = estFavori(id) ? memo.favoris.filter((x) => x !== id) : [id, ...memo.favoris];
    memo.infos[id] = { id, titre: videoCourante.titre, date: videoCourante.date };
    sauverMemoire();
    majBoutonListe();
    toast(estFavori(id) ? tr("maliste_ajoute") : tr("maliste_retire"));
  });
  $("#depuis-debut").addEventListener("click", () => videoCourante && ouvrirVideo(videoCourante, true));

  // ---------- Mode audio ----------
  // La vidéo reste visible mais devient une petite vignette : YouTube envoie alors une image de très basse
  // qualité (beaucoup moins de données) et le son reste normal. De grands boutons remplacent l'image.
  const modeAudio = () => localStorage.getItem("egradi-audio") === "1";
  function appliquerAudio() {
    const a = modeAudio();
    $("#fenetre-video .lecteur").classList.toggle("audio", a);
    $("#audio-commandes").hidden = !a;
    $("#bouton-audio").textContent = a ? tr("audio_quitter") : tr("audio_activer");
    $("#bouton-audio").setAttribute("aria-pressed", a);
    $("#audio-direct").checked = a;
  }
  function changerAudio(a) {
    localStorage.setItem("egradi-audio", a ? "1" : "0");
    appliquerAudio();
    if (sourceActive) jouerSource(sourceActive);
    toast(a ? tr("audio_active") : tr("audio_desactive"));
  }
  $("#bouton-audio").addEventListener("click", () => changerAudio(!modeAudio()));
  const commande = (fn) => { try { fn(joueur); } catch {} };
  $("#audio-lecture").addEventListener("click", () =>
    commande((j) => (j.getPlayerState() === YT.PlayerState.PLAYING ? j.pauseVideo() : j.playVideo())));
  $("#audio-recul").addEventListener("click", () => commande((j) => j.seekTo(Math.max(0, j.getCurrentTime() - 15), true)));
  $("#audio-avance").addEventListener("click", () => commande((j) => j.seekTo(j.getCurrentTime() + 15, true)));
  setInterval(() => {
    if (!fenetre.open || !modeAudio() || !joueur?.getCurrentTime) return;
    try { $("#audio-temps").textContent = `${minutes(joueur.getCurrentTime())} / ${minutes(joueur.getDuration() || 0)}`; } catch {}
  }, 1000);
  fenetre.addEventListener("close", () => {
    if (fenetre.open) return; // passage grand ⇄ petit (fermée puis rouverte aussitôt) : la vidéo continue
    fenetre.classList.remove("mini");
    noterPosition();
    clearInterval(minuterieLecture);
    joueur = null;
    $("#lecteur-video").src = "about:blank";
    rafraichirListes();
  });
  $("#fermer").addEventListener("click", () => fenetre.close());

  // ---------- Mini-lecteur : la vidéo continue en petit en bas de l'écran pendant qu'on navigue ----------
  // La même fenêtre passe de « modale » (plein écran, page bloquée) à « non modale » (petite, page utilisable) :
  // le lecteur YouTube n'est jamais rechargé, la lecture continue sans coupure.
  const estMini = () => fenetre.classList.contains("mini");
  function majBoutonMini() {
    const b = $("#mini-bouton"), m = estMini();
    b.textContent = m ? "⤢" : "⤡";
    b.title = m ? tr("mini_agrandir") : tr("mini_reduire");
    b.setAttribute("aria-label", b.title);
  }
  function reduire() {
    if (!fenetre.open || estMini()) return;
    fenetre.close();
    fenetre.classList.add("mini");
    fenetre.show();
    majBoutonMini();
    if (!localStorage.getItem("egradi-mini-vu")) { toast(tr("mini_toast")); localStorage.setItem("egradi-mini-vu", "1"); }
  }
  function agrandir() {
    if (!estMini()) return;
    fenetre.close();
    fenetre.classList.remove("mini");
    fenetre.showModal();
    majBoutonMini();
  }
  $("#mini-bouton").addEventListener("click", () => (estMini() ? agrandir() : reduire()));
  // Un appui sur le titre du mini-lecteur le remet en grand
  $("#fenetre-titre").addEventListener("click", () => estMini() && agrandir());
  fenetre.addEventListener("click", (e) => e.target === fenetre && fenetre.close());
  // Lien partagé : il ouvre la vidéo DANS l'application EGRADI TV (site ou appli installée), à la seconde voulue.
  // « ?v=ID&t=SECONDES » est lu au démarrage (voir plus bas). Sur l'ordinateur de test, on donne l'adresse officielle.
  const ADRESSE_APP = /^https?:\/\/(localhost|127\.0\.0\.1)/.test(location.href) ? "https://egraditv.github.io/" : location.href.split(/[?#]/)[0];
  const lienVideo = (id, t) => `${ADRESSE_APP}?v=${id}${t ? "&t=" + t : ""}`;
  // Partager un moment précis : lien qui démarre à la seconde où l'on est
  $("#partager-moment").addEventListener("click", () => {
    if (!videoCourante) return;
    let t = 0;
    try { t = Math.floor(joueur?.getCurrentTime?.() || 0); } catch {}
    partager(`${tr("moment_texte")} ${minutes(t)} — ${titrePropre(videoCourante.titre)} · EGRADI TV`, lienVideo(videoCourante.id, t));
  });
  $("#partager").addEventListener("click", () => {
    if (videoCourante) partager(`${titrePropre(videoCourante.titre)} — EGRADI TV`, lienVideo(videoCourante.id));
  });
  $("#partager-app").addEventListener("click", () =>
    partager("EGRADI TV — Église Grâce Divine, en direct de Kinshasa", ADRESSE_APP)
  );

  // ---------- Accueil : prochain culte ----------
  remplir($("#dernieres"), regrouper(VIDEOS).slice(0, 6));
  function majContinuer() {
    const liste = Object.keys(memo.pos)
      .filter(commencee)
      .sort((a, b) => (memo.quand[b] || 0) - (memo.quand[a] || 0))
      .map(videoDe).filter(Boolean).slice(0, 6);
    $("#bloc-continuer").hidden = !liste.length;
    if (liste.length) remplir($("#continuer"), liste);
  }
  majContinuer();
  // Les heures du programme sont celles de Kinshasa (UTC+1, sans heure d'été) : on compte toujours
  // en heure de Kinshasa, pour que le compte à rebours soit juste aussi pour la diaspora.
  // « Heure de Kinshasa » = horloge UTC décalée d'une heure, lue avec les méthodes getUTC*.
  const UNE_HEURE = 3600000;
  const kinshasa = () => new Date(Date.now() + UNE_HEURE);
  const aujourdhui = JOURS[kinshasa().getUTCDay()];

  // Lit une heure écrite « 9h », « 09h30 » ou « 18:00 ». Renvoie null si l'heure n'est pas encore connue.
  function lireHeure(texte) {
    const m = /(\d{1,2})\s*[h:]\s*(\d{2})?/i.exec(texte || "");
    return m ? { h: +m[1], m: +(m[2] || 0) } : null;
  }
  // Durée d'un culte : « 16h00 – 19h00 » → 3 h. Sans heure de fin : 2 h.
  function dureeCulte(texte) {
    const t = [...(texte || "").matchAll(/(\d{1,2})\s*[h:]\s*(\d{2})?/gi)].map((m) => +m[1] * 60 + +(m[2] || 0));
    return t.length > 1 && t[1] > t[0] ? (t[1] - t[0]) * 60000 : 2 * UNE_HEURE;
  }
  function prochainCulte() {
    const maintenant = kinshasa();
    let meilleur = null;
    for (const p of C.programmes) {
      const h = lireHeure(p.heure);
      const ecart = (JOURS.indexOf(p.jour) - maintenant.getUTCDay() + 7) % 7;
      const jour = [maintenant.getUTCFullYear(), maintenant.getUTCMonth(), maintenant.getUTCDate() + ecart];
      let debut = new Date(Date.UTC(...jour, h ? h.h : 23, h ? h.m : 59));
      // Un culte est « en cours » jusqu'à son heure de fin ; ensuite on passe à la semaine suivante
      if (h && maintenant - debut > dureeCulte(p.heure)) debut = new Date(debut.getTime() + 7 * 24 * UNE_HEURE);
      if (!meilleur || debut < meilleur.debut) meilleur = { p, debut, heureConnue: !!h };
    }
    const special = seancesSpeciales()[0];
    if (special && (!meilleur || special.debut < meilleur.debut)) meilleur = { ...special, heureConnue: true };
    return meilleur;
  }
  function afficherProchain() {
    const n = prochainCulte();
    if (!n) return ($("#prochain").hidden = true);
    const maintenant = kinshasa();
    const ecart = n.debut - maintenant;
    const memeJour = n.debut.toISOString().slice(0, 10) === maintenant.toISOString().slice(0, 10);
    let quand;
    if (n.heureConnue && ecart <= 0) quand = `<span class="badge-live"><span class="point"></span> ${tr("en_cours")}</span>`;
    else if (n.heureConnue) {
      const j = Math.floor(ecart / 86400000), h = Math.floor((ecart % 86400000) / 3600000), m = Math.floor((ecart % 3600000) / 60000);
      quand = `${tr("dans")} <span class="compte">${j ? j + " j " : ""}${h} h ${String(m).padStart(2, "0")} min</span>`;
    } else quand = "";
    $("#prochain").innerHTML = `
      <div>
        <p class="sur-titre">${memeJour ? tr("aujourdhui_sur") : tr("prochain")}</p>
        <h3>${esc(n.p.titre)}</h3>
        <span class="quand">${esc(n.p.jour)} · ${esc(n.p.heure)}${quand ? " — " + quand : ""}</span>
      </div>
      <a class="bouton principal" href="#direct"><span class="point"></span> ${tr("suivre_direct")}</a>`;
  }
  afficherProchain();
  setInterval(afficherProchain, 30000);

  // ---------- Accueil : FLASH « culte du jour » ----------
  // Les jours de culte, un bandeau animé annonce le culte en haut de l'accueil :
  // avant le début → compte à rebours ; pendant 2 h → « EN DIRECT MAINTENANT ». Un clic ouvre le direct.
  function cultesDuJour() {
    const maintenant = kinshasa();
    return C.programmes
      .filter((p) => p.jour === JOURS[maintenant.getUTCDay()] && lireHeure(p.heure))
      .map((p) => {
        const h = lireHeure(p.heure);
        const debut = new Date(Date.UTC(maintenant.getUTCFullYear(), maintenant.getUTCMonth(), maintenant.getUTCDate(), h.h, h.m));
        return { p, debut, ecart: debut - maintenant };
      })
      .filter((c) => c.ecart > -dureeCulte(c.p.heure)) // terminé à l'heure de fin
      .concat(seancesSpeciales().filter((s) => s.debut.toISOString().slice(0, 10) === maintenant.toISOString().slice(0, 10)))
      .sort((a, b) => a.debut - b.debut);
  }
  // Le direct passe aussi sur la page Facebook de l'Apôtre : on ne peut pas savoir s'il y est en ce moment,
  // donc le bouton Facebook est proposé à côté du direct de l'application, aux heures des cultes.
  const FACEBOOK_DIRECT = C.facebookDirect ?? (C.ailleurs || []).find((a) => /facebook\.com/.test(a.url || ""))?.url ?? "";
  const LOGO_FB = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${LOGOS.facebook}</svg>`;
  // Flash déclenché à la main par l'équipe (ligne « DIRECT … » de l'onglet annonces, lue par plus.js) :
  // { lien, titre, date: "AAAA-MM-JJ" | "", fin: "21h00" | "" }. Il passe avant le flash du programme.
  let flashManuel = null;
  function manuelActif() {
    const f = flashManuel;
    if (!f) return false;
    const k = kinshasa(), aujourdhuiIso = k.toISOString().slice(0, 10);
    if (f.date && f.date !== aujourdhuiIso) return false; // seulement le jour indiqué
    const fin = lireHeure(f.fin);
    if (fin && k.getUTCHours() * 60 + k.getUTCMinutes() >= fin.h * 60 + fin.m) return false; // après l'heure de fin
    return true;
  }
  function dessinerFlashManuel(el) {
    const f = flashManuel, surFb = /facebook\.com|fb\.watch/i.test(f.lien);
    el.className = "flash-culte en-direct manuel";
    el.setAttribute("aria-label", `${tr("flash_tag_live")} : ${f.titre || tr("flash_manuel_defaut")}`);
    el.innerHTML = `
      <span class="flash-eclat" aria-hidden="true"></span>
      <span class="flash-tag"><span class="flash-eclair" aria-hidden="true">⚡</span> ${tr("flash_tag_live")}</span>
      <span class="flash-corps">
        <span class="flash-titre">${esc(f.titre || tr("flash_manuel_defaut"))}</span>
        <span class="flash-infos"><span class="flash-etat"><span class="point"></span> ${surFb ? tr("flash_sur_fb") : tr("flash_live")}</span></span>
        <span class="flash-appel">👉 ${tr("flash_rejoindre")}</span>
      </span>
      <span class="flash-boutons">
        <a class="flash-bouton" href="#direct"><span class="point"></span> ${tr("flash_bouton")}</a>
        ${surFb
          ? `<a class="flash-bouton flash-facebook" href="${esc(f.lien)}" target="_blank" rel="noopener">${LOGO_FB} ${tr("flash_facebook")}</a>`
          : `<a class="flash-bouton flash-facebook" href="${esc(f.lien)}" target="_blank" rel="noopener">▶ ${tr("flash_regarder")}</a>`}
      </span>`;
    el.hidden = false;
  }
  function definirFlashManuel(f) {
    const avant = JSON.stringify(flashManuel);
    flashManuel = f && /^https:\/\//i.test(f.lien || "") ? f : null;
    if (JSON.stringify(flashManuel) !== avant) afficherFlash();
  }
  function afficherFlash() {
    const el = $("#flash-culte");
    if (manuelActif()) return dessinerFlashManuel(el);
    const c = cultesDuJour()[0];
    if (!c) { el.hidden = true; el.className = "flash-culte"; return; }
    const live = c.ecart <= 0;
    let quand;
    if (live) quand = `<span class="flash-etat"><span class="point"></span> ${tr("flash_live")}</span>`;
    else {
      const total = Math.ceil(c.ecart / 60000), h = Math.floor(total / 60), m = total % 60; // jamais « 9 h 60 min »
      const reste = h ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
      quand = `<span class="flash-etat">${tr("flash_commence")} <strong class="compte">${reste}</strong></span>`;
    }
    el.className = "flash-culte" + (live ? " en-direct" : c.ecart < 30 * 60000 ? " imminent" : "");
    el.setAttribute("aria-label", `${tr("flash_tag")} : ${c.p.titre}, ${c.p.heure}`);
    el.innerHTML = `
      <span class="flash-eclat" aria-hidden="true"></span>
      <span class="flash-tag"><span class="flash-eclair" aria-hidden="true">⚡</span> ${tr("flash_tag")}</span>
      <span class="flash-corps">
        <span class="flash-titre">${esc(c.p.titre)}</span>
        <span class="flash-infos">${tr("flash_aujourdhui")} ${esc(c.p.heure)} · ${quand}</span>
        <span class="flash-appel">👉 ${live ? tr("flash_rejoindre") : tr("flash_suivre")}</span>
      </span>
      <span class="flash-boutons">
        <a class="flash-bouton" href="#direct"><span class="point"></span> ${tr("flash_bouton")}</a>
        ${FACEBOOK_DIRECT ? `<a class="flash-bouton flash-facebook" href="${esc(FACEBOOK_DIRECT)}" target="_blank" rel="noopener" aria-label="${tr("flash_aussi_fb")} — ${tr("flash_facebook")}">${LOGO_FB} ${tr("flash_facebook")}</a>` : ""}
      </span>`;
    el.hidden = false;
  }
  // Tout le bandeau ouvre le direct de l'application, sauf le bouton Facebook (lien à part)
  $("#flash-culte").addEventListener("click", (e) => {
    if (!e.target.closest("a")) location.hash = "#direct";
  });
  afficherFlash();
  setInterval(afficherFlash, 20000);

  // ---------- Direct ----------
  // Sources : votre propre flux (HLS, vidéo, page intégrée) et/ou YouTube. Voir « directs » dans config.js.
  const SOURCES = (C.directs || [{ nom: "YouTube", type: "youtube" }]).filter((s) => s.type === "youtube" || s.url);
  const NOTES = {
    youtube: tr("note_yt"),
    autre: tr("note_autre"),
  };
  let hls = null;
  let sourceActive = null;

  // ---------- Chat du direct YouTube ----------
  // Quand un direct est en cours, l'API YouTube donne son identifiant : on peut alors afficher son chat.
  let directId = "";
  function masquerChat() {
    directId = "";
    $("#bloc-chat").hidden = true;
    $("#zone-chat").hidden = true;
    $("#zone-chat").replaceChildren();
    $("#chat-afficher").textContent = tr("chat_btn");
  }
  function chercherChat(cadre) {
    masquerChat();
    chargerApiYT().then(() => {
      if (!cadre.isConnected) return;
      const p = new YT.Player(cadre, {
        events: {
          onReady: () => verifier(),
          onStateChange: () => verifier(),
          onError: () => horsDirect(), // 150/101/100 : aucun direct en cours sur la chaîne
        },
      });
      function verifier() {
        let d = {};
        try { d = p.getVideoData?.() || {}; } catch {}
        const id = d.video_id || "";
        // Sans direct, YouTube renvoie « live_stream » (ou une erreur) au lieu de l'identifiant d'une vraie vidéo.
        if (d.errorCode || d.isPlayable === false || id === "live_stream") return horsDirect();
        if (!id || id === directId) return;
        directId = id;
        enDirect();
        $("#chat-youtube").href = `https://www.youtube.com/live_chat?v=${id}`;
        $("#bloc-chat").hidden = false;
      }
      setTimeout(verifier, 4000);
    }).catch(() => {});
  }
  $("#chat-afficher").addEventListener("click", () => {
    const z = $("#zone-chat");
    if (!z.hidden) { z.hidden = true; z.replaceChildren(); $("#chat-afficher").textContent = tr("chat_btn"); return; }
    const f = document.createElement("iframe");
    f.title = "Chat du direct";
    f.src = `https://www.youtube.com/live_chat?v=${directId}&embed_domain=${location.hostname}`;
    z.replaceChildren(f);
    z.hidden = false;
    $("#chat-afficher").textContent = tr("chat_masquer");
  });

  // ---------- Pas de direct en ce moment : carte avec le prochain culte, au lieu de l'écran noir de YouTube ----------
  let minuteurHors = null, minuteurRetour = null;
  function horsDirect() {
    const zone = $("#zone-direct");
    masquerChat();
    let carte = zone.querySelector(".hors-direct");
    if (!carte) {
      carte = document.createElement("div");
      carte.className = "hors-direct";
      zone.append(carte);
    }
    zone.classList.add("sans-direct");
    const dernier = partiesDuDernier()[0] || VIDEOS[0]; // Partie 1 du dernier culte
    const dessiner = () => {
      const n = prochainCulte();
      let quand = "";
      if (n) {
        const ecart = n.debut - kinshasa();
        if (ecart <= 0) quand = tr("hd_bientot");
        else {
          const j = Math.floor(ecart / 86400000), h = Math.floor((ecart % 86400000) / 3600000), m = Math.floor((ecart % 3600000) / 60000);
          quand = `${tr("dans")} <span class="compte">${j ? j + " j " : ""}${h} h ${String(m).padStart(2, "0")} min</span>`;
        }
      }
      carte.innerHTML = `
        <p class="hd-etat"><span class="point"></span> ${tr("hd_titre")}</p>
        ${n ? `<p class="sur-titre">${tr("hd_prochain")}</p>
        <h3>${esc(n.p.titre)}</h3>
        <p class="hd-quand">${esc(n.p.jour)} · ${esc(n.p.heure)}</p>
        <p class="hd-compte">${quand}</p>` : ""}
        <div class="hd-actions">
          ${dernier ? `<button class="bouton principal" type="button" data-hd="revoir">${tr("hd_revoir")}</button>` : ""}
          ${FACEBOOK_DIRECT ? `<a class="bouton bouton-facebook" href="${esc(FACEBOOK_DIRECT)}" target="_blank" rel="noopener">${LOGO_FB} ${tr("flash_facebook")}</a>` : ""}
          <button class="bouton" type="button" data-hd="rappel">${tr("hd_rappel")}</button>
        </div>`;
    };
    carte.onclick = (e) => {
      const b = e.target.closest("[data-hd]");
      if (!b) return;
      if (b.dataset.hd === "revoir") ouvrirVideo(dernier);
      else $("#ajouter-agenda")?.click();
    };
    dessiner();
    clearInterval(minuteurHors);
    minuteurHors = setInterval(dessiner, 30000);
    // Le direct s'affiche tout seul : on revérifie souvent près de l'heure du culte, rarement sinon.
    clearTimeout(minuteurRetour);
    const n = prochainCulte();
    const proche = n && n.debut - kinshasa() < 20 * 60000;
    minuteurRetour = setTimeout(() => {
      if (sourceActive?.type === "youtube" && !document.hidden && location.hash === "#direct") jouerSource(sourceActive, true);
      else if (sourceActive) horsDirect();
    }, proche ? 60000 : 10 * 60000);
  }
  function enDirect() {
    clearInterval(minuteurHors);
    clearTimeout(minuteurRetour);
    const zone = $("#zone-direct");
    zone.classList.remove("sans-direct");
    zone.querySelector(".hors-direct")?.remove();
  }

  function arreterDirect() {
    clearInterval(minuteurHors);
    clearTimeout(minuteurRetour);
    masquerChat();
    if (hls) { hls.destroy(); hls = null; }
    $("#zone-direct").replaceChildren();
  }

  function message(texte) {
    const p = document.createElement("div");
    p.className = "message-direct";
    p.textContent = texte;
    $("#zone-direct").replaceChildren(p);
  }

  // Mode audio sur la page Direct : petite vignette + texte (le direct n'a pas d'avance / recul)
  function habillerAudio(zone) {
    zone.classList.toggle("audio", modeAudio());
    zone.style.setProperty("--fond", `url("${C.banniere?.petite || "logo-512.png"}")`);
    if (!modeAudio()) return;
    const d = document.createElement("div");
    d.className = "audio-commandes";
    d.innerHTML = `<p class="audio-titre">🎧 ${tr("mode_audio")}</p><p class="audio-nom">EGRADI TV — ${tr("en_direct")}</p><p class="audio-note">${tr("audio_note")}</p>`;
    zone.append(d);
  }

  function jouerSource(s, discret) {
    sourceActive = s;
    const carte = discret ? $("#zone-direct .hors-direct") : null;
    arreterDirect();
    $("#sources-direct").querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.nom === s.nom));
    const eco = economie();
    $("#note-direct").textContent = (s.type === "youtube" ? NOTES.youtube : NOTES.autre) +
      (eco ? " " + (s.type === "hls" ? tr("economie_hls") : tr("economie_yt")) : "");
    const zone = $("#zone-direct");

    if (s.type === "youtube" || s.type === "iframe") {
      const f = document.createElement("iframe");
      f.title = `${s.nom} en direct`;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.src = s.type === "youtube"
        ? `https://www.youtube.com/embed/live_stream?channel=${C.youtubeChaineId}&autoplay=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`
        : s.url;
      zone.replaceChildren(f);
      if (carte) zone.append(carte); else zone.classList.remove("sans-direct");
      habillerAudio(zone);
      if (s.type === "youtube") chercherChat(f);
      return;
    }

    const v = document.createElement("video");
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    v.muted = true; // les navigateurs bloquent la lecture automatique avec le son ; un clic le remet
    zone.replaceChildren(v);
    habillerAudio(zone);
    v.addEventListener("error", () => message(tr("direct_indispo")));

    if (s.type === "video" || v.canPlayType("application/vnd.apple.mpegurl")) {
      v.src = s.url; // vidéo directe, ou HLS natif (iPhone, Safari, certains Android)
    } else {
      // hls.js (≈ 500 Ko) n'est téléchargé qu'ici, quand un direct HLS est vraiment lancé
      chargerHls().then(() => {
        if (sourceActive !== s || !v.isConnected) return;
        if (!window.Hls?.isSupported()) return message("Ce navigateur ne sait pas lire ce direct. Essayez la source YouTube.");
        lireHls(v, s);
      }).catch(() => message(tr("direct_indispo")));
    }
    v.play?.().catch(() => {});
  }
  let promesseHls = null;
  function chargerHls() {
    if (window.Hls) return Promise.resolve();
    return (promesseHls ||= new Promise((ok, echec) => {
      const sc = document.createElement("script");
      sc.src = "https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js";
      sc.onload = ok;
      sc.onerror = () => { promesseHls = null; echec(); };
      document.head.append(sc);
    }));
  }
  function lireHls(v, s) {
    hls = new Hls({ liveDurationInfinity: true, capLevelToPlayerSize: true });
    if (economie() || modeAudio()) {
      // qualité la plus basse (débit le plus faible) pour économiser les données mobiles
      hls.on(Hls.Events.MANIFEST_PARSED, (_, d) => {
        const plusBas = d.levels.reduce((m, l, i) => (l.bitrate < d.levels[m].bitrate ? i : m), 0);
        hls.autoLevelCapping = plusBas;
        hls.currentLevel = plusBas;
      });
    }
    hls.loadSource(s.url);
    hls.attachMedia(v);
    hls.on(Hls.Events.ERROR, (_, d) => {
      if (d.fatal) message(tr("direct_indispo"));
    });
  }

  $("#sources-direct").innerHTML = SOURCES.length > 1
    ? SOURCES.map((s) => `<button role="tab" data-nom="${esc(s.nom)}">${s.type === "youtube" ? "▶ " : "📡 "}${esc(s.nom)}</button>`).join("")
    : "";
  $("#sources-direct").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) jouerSource(SOURCES.find((s) => s.nom === b.dataset.nom));
  });

  // Interrupteur « Économie de données » (mémorisé sur le téléphone)
  const economie = () => localStorage.getItem("egradi-economie") === "1";
  $("#economie").checked = economie();
  $("#audio-direct").addEventListener("change", (e) => changerAudio(e.target.checked));
  appliquerAudio();
  $("#economie").addEventListener("change", (e) => {
    localStorage.setItem("egradi-economie", e.target.checked ? "1" : "0");
    if (sourceActive) jouerSource(sourceActive);
  });

  function chargerDirect() {
    if (sourceActive || !SOURCES.length) return;
    jouerSource(SOURCES[0]);
  }
  function quitterDirect() {
    if (!sourceActive) return;
    arreterDirect();
    sourceActive = null;
  }
  // Dernier direct : toutes ses parties s'il a été publié en plusieurs vidéos (Partie 1 en premier)
  function partiesDuDernier() {
    const d = VIDEOS.find((v) => /^direct/i.test(v.titre));
    if (!d) return [];
    return d.partie ? VIDEOS.filter((v) => v.titre === d.titre).sort((a, b) => a.partie - b.partie) : [d];
  }
  remplir($("#dernier-direct"), partiesDuDernier());

  // ---------- Vidéos : recherche + filtres ----------
  let categorie = CATEGORIES[0];
  // Affichage par paquets de 24 vidéos (bouton « Afficher plus ») pour économiser les données
  const PAQUET = 24;
  let nbAffichees = PAQUET;
  function filtrer(garderNombre) {
    if (garderNombre !== true) nbAffichees = PAQUET;
    // Chaque mot tapé doit se trouver dans le titre (complet ou lisible), dans n'importe quel ordre
    const mots = sansAccents($("#recherche").value).split(/\s+/).filter(Boolean);
    const texte = (v) => (v._cherche ||= sansAccents(`${v.titre} ${titrePropre(v.titre)}`));
    const source = categorie.favoris ? memo.favoris.map(videoDe).filter(Boolean) : VIDEOS;
    const trouvees = source.filter((v) => correspond(v.titre, categorie.mot) && mots.every((m) => texte(v).includes(m)));
    const resultat = categorie.favoris ? trouvees : regrouper(trouvees);
    remplir($("#liste-videos"), resultat.slice(0, nbAffichees));
    if (categorie.favoris && !resultat.length) $("#liste-videos").innerHTML = `<p class="vide">${tr("maliste_vide")}</p>`;
    $("#plus-videos").hidden = resultat.length <= nbAffichees;
    $("#plus-videos").textContent = `${tr("afficher_plus")} (${resultat.length - nbAffichees})`;
  }
  $("#plus-videos").addEventListener("click", () => {
    nbAffichees += PAQUET;
    filtrer(true);
  });
  $("#filtres").innerHTML = CATEGORIES.map(
    (c, i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(c.nom)}</button>`
  ).join("");
  $("#filtres").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    categorie = CATEGORIES[b.dataset.i];
    $("#filtres").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
    filtrer();
  });
  $("#recherche").addEventListener("input", filtrer);
  filtrer();
  // Après une vidéo : barres de progression, étoiles et « Continuer à regarder » à jour
  function rafraichirListes() {
    majContinuer();
    remplir($("#dernieres"), regrouper(VIDEOS).slice(0, 6));
    filtrer(true);
  }

  // ---------- Programme ----------
  afficherSpecial();
  setInterval(afficherSpecial, 60000);
  const rang = (p) => (JOURS.indexOf(p.jour) - JOURS.indexOf(aujourdhui) + 7) % 7; // 0 = aujourd'hui
  $("#liste-programmes").innerHTML = C.programmes.slice().sort((a, b) => rang(a) - rang(b))
    .map((p) => {
      const derniere = VIDEOS.find((v) => correspond(v.titre, p.mot));
      return `<li class="${p.jour === aujourdhui ? "aujourdhui" : ""}">
        <span class="jour">${esc(p.jour)}${p.jour === aujourdhui ? " · " + tr("auj") : ""}</span>
        <span><span class="titre">${esc(p.titre).replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»")}</span><span class="heure">${esc(p.heure)}</span>${p.lieu ? `<span class="lieu">📍 ${esc(p.lieu)}</span>` : ""}</span>
        ${derniere ? `<a class="revoir" href="#" data-id="${derniere.id}">${tr("revoir_dernier")}</a>` : "<span></span>"}
      </li>`;
    })
    .join("");
  const rec = C.receptions || [];
  $("#bloc-receptions").hidden = !rec.length;
  $("#liste-receptions").innerHTML = rec
    .map((r) => `<li><span class="jour">${esc(r.jours)}</span><span><span class="titre">${esc(r.titre)}</span><span class="heure">${esc(r.heure)}</span></span><span></span></li>`)
    .join("");
  $("#liste-programmes").addEventListener("click", (e) => {
    const a = e.target.closest("a[data-id]");
    if (!a) return;
    e.preventDefault();
    ouvrirVideo(VIDEOS.find((v) => v.id === a.dataset.id));
  });

  // ---------- Navigation entre les vues ----------
  function afficher() {
    const id = (location.hash || "#accueil").slice(1);
    const vue = document.getElementById(id)?.classList.contains("vue") ? id : "accueil";
    document.querySelectorAll(".vue").forEach((s) => s.classList.toggle("active", s.id === vue));
    document.querySelectorAll(".barre-nav a").forEach((a) => a.classList.toggle("active", a.dataset.vue === vue));
    if (vue === "direct") { chargerDirect(); if (estMini()) try { joueur?.pauseVideo(); } catch {} }
    else quitterDirect(); // coupe le direct (et les données mobiles) quand on change de page
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", afficher);
  afficher();

  window.EGRADI_APP = { toast, esc, ouvrirVideo, lireHeure, dureeCulte, JOURS, partager, definirFlashManuel, annoncesSpeciales };

  // ---------- Bouton Retour (téléphone) : ferme la fenêtre ouverte au lieu de quitter la page ----------
  // À l'ouverture d'une fenêtre (vidéo, photo, guide…), on ajoute une étape dans l'historique ;
  // « Retour » la consomme et ferme la fenêtre. Fermée avec ✕, on retire cette étape nous-mêmes.
  const fenetresOuvertes = () => [...document.querySelectorAll("dialog[open]:not(.mini)")];
  // On regarde l'état FINAL (pas chaque changement) : fermer puis rouvrir aussitôt (passage au mini-lecteur)
  // ne doit retirer qu'UNE étape de l'historique, jamais deux.
  let verifPrevue = false, retourEnCours = false;
  new MutationObserver((changements) => {
    if (!changements.some((c) => c.target.tagName === "DIALOG")) return; // pas les <details open>
    if (fenetresOuvertes().length) { if (!history.state?.egradiFenetre) history.pushState({ egradiFenetre: true }, ""); return; }
    if (verifPrevue) return;
    verifPrevue = true;
    setTimeout(() => {
      verifPrevue = false;
      if (!retourEnCours && !fenetresOuvertes().length && history.state?.egradiFenetre) { retourEnCours = true; history.back(); }
    }, 0);
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
  window.addEventListener("popstate", () => {
    retourEnCours = false;
    const ouvertes = fenetresOuvertes();
    if (!ouvertes.length) return;
    ouvertes.at(-1).close();
    if (ouvertes.length > 1) history.pushState({ egradiFenetre: true }, ""); // une autre fenêtre reste ouverte
  });

  // ---------- Lien partagé « ?v=ID&t=SECONDES » : la vidéo s'ouvre directement dans l'application ----------
  {
    const params = new URLSearchParams(location.search);
    const id = params.get("v");
    if (id && /^[\w-]{11}$/.test(id)) {
      const v = VIDEOS.find((x) => x.id === id) || memo.infos[id] || { id, titre: "EGRADI TV", date: new Date().toISOString().slice(0, 10) };
      ouvrirVideo(v, false, Math.max(0, parseInt(params.get("t"), 10) || 0));
    }
    if (params.has("v") || params.has("t")) {
      // On retire ?v= de l'adresse : un rechargement ne rouvre pas la vidéo
      params.delete("v"); params.delete("t");
      history.replaceState(history.state, "", location.pathname + (params.size ? "?" + params : "") + location.hash);
    }
  }

  // ---------- Archives : toute la chaîne YouTube (playlist des mises en ligne) ----------
  $("#charger-archives").addEventListener("click", () => {
    const liste = C.youtubeChaineId.replace(/^UC/, "UU");
    const f = document.createElement("iframe");
    f.title = "Archives EGRADI TV";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.src = `https://www.youtube-nocookie.com/embed/videoseries?list=${liste}&rel=0`;
    $("#zone-archives").replaceChildren(f);
  });

  // ---------- TikTok : profil intégré (chargé seulement à la demande, pour économiser les données) ----------
  if (C.tiktok) {
    const urlTiktok = `https://www.tiktok.com/@${C.tiktok}`;
    $("#tiktok-pseudo").textContent = "@" + C.tiktok;
    $("#lien-tiktok").href = urlTiktok;
    $("#charger-tiktok").addEventListener("click", () => {
      $("#zone-tiktok").innerHTML = `
        <blockquote class="tiktok-embed" cite="${esc(urlTiktok)}" data-unique-id="${esc(C.tiktok)}" data-embed-type="creator" style="max-width:780px;min-width:288px;margin:0 auto">
          <section><a target="_blank" rel="noopener" href="${esc(urlTiktok)}">@${esc(C.tiktok)}</a></section>
        </blockquote>`;
      const s = document.createElement("script");
      s.src = "https://www.tiktok.com/embed.js";
      s.async = true;
      document.body.append(s);
    });
  } else {
    $("#bloc-tiktok").hidden = true;
  }

  // ---------- Taille du texte : normale → grande → très grande (mémorisée) ----------
  const TAILLES = [1, 1.15, 1.3];
  let taille = Math.max(0, TAILLES.indexOf(+localStorage.getItem("egradi-taille") || 1));
  const appliquerTaille = () => { document.body.style.zoom = TAILLES[taille] === 1 ? "" : TAILLES[taille]; };
  appliquerTaille();
  $("#taille-texte").addEventListener("click", () => {
    taille = (taille + 1) % TAILLES.length;
    localStorage.setItem("egradi-taille", TAILLES[taille]);
    appliquerTaille();
    toast(`${tr("taille_texte")} : ${[tr("taille_normale"), tr("taille_grande"), tr("taille_tres_grande")][taille]}`);
  });

  // ---------- Hors connexion : un bandeau prévient l'utilisateur ----------
  function majReseau(changement) {
    const hors = !navigator.onLine;
    $("#hors-ligne").hidden = !hors;
    if (changement && !hors) toast(tr("en_ligne"));
  }
  window.addEventListener("online", () => majReseau(true));
  window.addEventListener("offline", () => majReseau(true));
  majReseau(false);

  // ---------- Application installable (hors ligne) ----------
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  let demandeInstallation = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    demandeInstallation = e;
    $("#installer").hidden = false;
  });
  $("#installer").addEventListener("click", async () => {
    if (!demandeInstallation) return;
    demandeInstallation.prompt();
    const { outcome } = await demandeInstallation.userChoice;
    if (outcome === "accepted") toast(tr("installee"));
    demandeInstallation = null;
    $("#installer").hidden = true;
  });

  // ---------- Image qui ne se charge pas (réseau faible) : le logo la remplace au lieu d'une image cassée ----------
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG" || img.dataset.secours || !/ytimg|googleusercontent/.test(img.src)) return;
    img.dataset.secours = "1";
    img.classList.add("image-secours");
    img.src = "logo-badge.png";
  }, true);
  // Images déjà en échec avant l'écouteur ci-dessus
  document.querySelectorAll("img").forEach((img) => { if (img.src && img.complete && !img.naturalWidth) img.dispatchEvent(new Event("error")); });

  // ---------- Bouton « Retour en haut » sur les longues pages ----------
  const hautPage = $("#haut-page");
  window.addEventListener("scroll", () => { hautPage.hidden = window.scrollY < 1200; }, { passive: true });
  hautPage.addEventListener("click", () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));

  // ---------- Fin de l'écran de démarrage ----------
  // « ?sans-intro » dans l'adresse : pas d'écran de démarrage (captures d'écran de la notice et de la vidéo)
  if (new URLSearchParams(location.search).has("sans-intro")) {
    const d = $("#demarrage");
    d.style.transition = "none";
    d.classList.add("fini");
    document.querySelectorAll(".vue").forEach((v) => (v.style.animation = "none"));
  }
  // Durée du logo animé ; un appui sur l'écran le passe. Plus court si le téléphone demande moins d'animations.
  const dureeIntro = matchMedia("(prefers-reduced-motion: reduce)").matches ? 900 : 3000;
  $("#demarrage").addEventListener("click", () => $("#demarrage").classList.add("fini"));
  const debut = performance.now();
  window.addEventListener("load", () =>
    setTimeout(() => $("#demarrage").classList.add("fini"), Math.max(0, dureeIntro - (performance.now() - debut)))
  );
  setTimeout(() => $("#demarrage").classList.add("fini"), 5000); // sécurité si une image tarde
})();
