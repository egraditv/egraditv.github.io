// Garde l'application disponible même avec une connexion faible.
// Changez VERSION à chaque mise à jour des fichiers pour que les téléphones la récupèrent.
// Notifications OneSignal (App ID dans config.js).
try { importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js"); } catch (e) {}
const VERSION = "egradi-tv-114";
const FICHIERS = ["./", "index.html", "styles.css", "app.js", "plus.js", "nouveautes.js", "animations.js", "i18n.js", "config.js", "videos.js", "versets.js", "lecture.js", "confidentialite.html", "logo-badge.png", "logo-badge.webp", "logo-complet.webp", "photos/banniere-apotre-900.webp", "logo-complet.png", "logo-192.png", "logo-512.png", "manifest.webmanifest", "offrandes/logo-mpesa.png", "offrandes/logo-airtel.png", "offrandes/logo-banque.png", "offrandes/logo-paypal.svg", "offrandes/qr-tout.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((cles) => Promise.all(cles.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Réseau d'abord (pour avoir les dernières vidéos). Si le réseau est lent (plus de 4 s) et qu'une copie
// existe, on l'affiche tout de suite et le réseau met la copie à jour pour la prochaine fois.
// Sans connexion : la copie locale.
const ATTENTE_MAX = 4000;
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith(".apk") || url.pathname.endsWith(".mp4") || url.pathname.endsWith(".pdf")) return; // ni l'APK, ni la vidéo, ni la notice ne sont mis en cache
  const copieLocale = () => caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" });
  const reseau = fetch(e.request).then((r) => {
    if (r.ok) {
      const copie = r.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copie));
    }
    return r;
  });
  e.waitUntil(reseau.catch(() => {})); // laisse la mise à jour de la copie se terminer
  e.respondWith(new Promise((repondre) => {
    let fait = false;
    const donner = (r) => { if (!fait && r) { fait = true; repondre(r); } };
    const minuterie = setTimeout(() => copieLocale().then(donner), ATTENTE_MAX);
    reseau.then((r) => { clearTimeout(minuterie); donner(r); }).catch(() => {
      clearTimeout(minuterie);
      copieLocale()
        .then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : null))
        .then((r) => donner(r || Response.error()));
    });
  }));
});
