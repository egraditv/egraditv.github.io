// Réglages de l'application EGRADI TV — à modifier ici, sans toucher au reste du code.
window.EGRADI = {
  nom: "EGRADI TV",
  slogan: "Église Grâce Divine — en direct de Kinshasa",
  description:
    "EGRADI TV est la chaîne de l'Église Grâce Divine (EGRADI), dirigée par l'Apôtre Augustin Mwimpe. " +
    "Une chaîne évangélique qui parle du nom de Jésus : cultes en direct, prières, enseignements et miracles, depuis Kinshasa.",
  ville: "Kinshasa, République Démocratique du Congo",
  dirigeant: "Apôtre Augustin Mwimpe Moto Kanda na Nzambe",
  bienvenue:
    "La grande famille de l'Église Grâce Divine – Direction Générale vous ouvre grandement ses portes : " +
    "des moments intenses de prière, d'adoration, de délivrance et d'enseignements inspirés par le Saint-Esprit.",
  // Adresse officielle (texte de l'église, 25/11/2026)
  adresse: [
    "Av. La Police n°3, Quartier Badara",
    "Commune de N'sele, Kinshasa, RDC",
    "Référence : mur ya ba Chinois",
    "Repère : en face de l'Aéroport de Ndjili",
  ],
  // Contact (affiché sur le bandeau INFOS de la chaîne). Format international, sans espaces.
  telephone: "+243997751720", // WhatsApp de l'église (prière, témoignages, offrandes)
  telephone2: "+243907260532", // contact publié par l'église le 25/11/2026
  messageWhatsApp: "Bonjour EGRADI TV, je vous contacte depuis l'application.",
  email: "egrdimwimpe@gmail.com", // adresse publiée sur la page Facebook de l'Apôtre

  // Chiffres affichés sur la page Église (à mettre à jour de temps en temps)
  chiffres: [
    { valeur: "189 k", libelle: "abonnés TikTok" },
    { valeur: "77 k", libelle: "abonnés Facebook" },
    { valeur: "60 k", libelle: "abonnés YouTube" },
    { valeur: "1 500+", libelle: "vidéos publiées" },
  ],
  carte: "https://www.google.com/maps/search/?api=1&query=Badara+N%27sele+A%C3%A9roport+de+Ndjili+Kinshasa",
  // Page Église → « Nos lieux de culte » : le premier est l'adresse ci-dessus (siège), les suivants s'ajoutent en dessous.
  // Pour ajouter une branche : copiez un bloc { … } et changez le nom, les horaires, l'adresse et le lien de la carte.
  lieux: [
    { nom: "Église Grâce Divine — Direction Générale (Badara)", quand: "Dimanche, mercredi, jeudi, vendredi et samedi" },
    {
      nom: "Prière « Force contre forces » — Limete",
      quand: "Lundi et mardi · 12h00 – 13h00",
      adresse: ["Limete, 18e rue Industrielle n°2", "Kinshasa, RDC"],
      carte: "https://www.google.com/maps/search/?api=1&query=18e+rue+Industrielle+Limete+Kinshasa",
    },
  ],

  // Messages du bandeau « INFOS » qui défile en haut de l'application (comme à l'antenne).
  annonces: [
    "Bienvenue sur EGRADI TV, la chaîne de l'Église Grâce Divine",
    "Dimanche : culte de louange et d'adoration de 08h00 à 13h30",
    "Lundi et mardi : prière « Force contre forces » de 12h00 à 13h00, à Limete, 18e rue Industrielle n°2",
    "Mercredi Biyano (culte d'enseignement) et Vendredi prophétique : de 16h00 à 19h00",
    "Jeudi Miracles (École de guérison) de 10h00 à 19h00",
    "Samedi : culte de la jeunesse de 15h00 à 18h30",
    "L'Apôtre Augustin Mwimpe reçoit le mercredi et le vendredi de 13h30 à 16h00 · Consultation prophétique le jeudi de 07h00 à 16h00",
    "Adresse : Av. La Police n°3, Q. Badara, C. N'sele · Réf. : mur ya ba Chinois",
    "Contact : +243 907 260 532 · WhatsApp : +243 997 751 720",
    "Retrouvez gratuitement toutes les prédications et émissions sur la chaîne YouTube « Apôtre Augustin Mwimpe officiel »",
    "Aussi en direct sur Bleu OTT : chaîne EGRADI",
    "Suivez les directs sur Facebook : Apôtre Augustin Mwimpe Officiel",
    "E-mail : egrdimwimpe@gmail.com",
    "Offrandes : M-Pesa +243 817 594 677 · Airtel Money +243 997 751 720 · PayPal egrdimwipe@gmail.com · détails dans la rubrique « Offrandes » de l'application",
  ],

  // Sources du direct, dans l'ordre d'affichage. La première qui a un lien est ouverte par défaut.
  //  - type "hls"    : lien .m3u8 de votre propre serveur de diffusion (OBS → serveur, Restream, Wowza, Flussonic…)
  //  - type "video"  : lien direct vers un flux .mp4 / .webm
  //  - type "iframe" : lien « intégrer / embed » donné par votre hébergeur de direct (Vimeo, Dacast, Castr…)
  //  - type "youtube": le direct de la chaîne YouTube ci-dessous (pas de lien à mettre)
  directs: [
    { nom: "EGRADI TV", type: "hls", url: "" }, // ← collez ici le lien de votre direct
    { nom: "YouTube", type: "youtube" },
  ],

  // Autres endroits où la chaîne passe en direct (bouquets TV, applications OTT).
  // "url" : lien vers l'application ou la page de la chaîne (laisser "" s'il n'y en a pas).
  ailleurs: [
    { nom: "Facebook — Apôtre Augustin Mwimpe", detail: "Les cultes sont aussi diffusés en direct sur la page Facebook", url: "https://www.facebook.com/MWIMPE/live_videos" },
    { nom: "Bleu OTT (Bleusat)", detail: "Cherchez la chaîne « EGRADI » dans l'application Bleu OTT", url: "https://play.google.com/store/apps/details?id=net.bleuint", android: "net.bleuint" },
  ],

  // Directs Facebook : bouton « Regarder sur Facebook » dans le flash « culte du jour » de l'accueil
  // et sur la page Direct. Mettre "" pour le cacher.
  facebookDirect: "https://www.facebook.com/MWIMPE/live_videos",

  // Bouton « Regarder sur Bleu OTT » de la page Direct : ouvre l'application Bleusat ott international
  // sur Android (ou sa page Play Store si elle n'est pas installée). Mettre null pour cacher le bouton.
  bleuOtt: { android: "net.bleuint", playStore: "https://play.google.com/store/apps/details?id=net.bleuint" },

  // Compte TikTok affiché dans la page Vidéos (pseudo sans le @)
  tiktok: "augustinmwimpeofficiel",

  // Chaîne YouTube (source des directs et des vidéos)
  youtubeChaineId: "UCI1cpRq68j2i4Y2WxLaY_BQ",
  youtubeUrl: "https://www.youtube.com/@Ap%C3%B4treAugustinMwimpeOfficiel",
  avatar:
    "https://yt3.googleusercontent.com/fWORXldxsl-yotVHv6LwRdl2YgihAmwFyjg_qAyF44RmsobizjDsrfXTLiLI4ZiEOwgzIAIKOsM=s900-c-k-c0x00ffffff-no-rj",
  // Photo de présentation de l'accueil (bannière de la chaîne YouTube, affichée en entier).
  // Pour la changer : déposez la nouvelle image dans photos/ (format très large, environ 6 × plus large que haute).
  banniere: { grande: "photos/banniere-apotre-1600.webp", petite: "photos/banniere-apotre-900.webp" },

  reseaux: [
    { nom: "YouTube — Apôtre Augustin Mwimpe Officiel (60 k)", url: "https://www.youtube.com/@Ap%C3%B4treAugustinMwimpeOfficiel" },
    { nom: "Facebook — Apôtre Augustin Mwimpe (77 k)", url: "https://www.facebook.com/MWIMPE" },
    { nom: "TikTok — @augustinmwimpeofficiel (189 k)", url: "https://www.tiktok.com/@augustinmwimpeofficiel" },
    { nom: "Instagram — @apotre_augustin_mwimpeofficiel (1,5 k)", url: "https://www.instagram.com/apotre_augustin_mwimpeofficiel/" },
    { nom: "X — @ApotreMwimpe (43)", url: "https://x.com/ApotreMwimpe" },
  ],

  // Statistiques de visite (GoatCounter : gratuit, sans cookies, anonyme). Après avoir créé le compte
  // sur https://www.goatcounter.com (ex. code « egraditv »), écrivez ce code ici : goatcounter: "egraditv".
  statistiques: { goatcounter: "egraditv" }, // tableau de bord : https://egraditv.goatcounter.com

  // Alerte « Le direct commence » : lien d'une Chaîne WhatsApp de l'église (WhatsApp → Actualités → Créer une chaîne).
  // Exemple : "https://whatsapp.com/channel/0029Va…". Tant que c'est vide, le bouton n'apparaît pas.
  whatsappChaine: "",

  // Notifications sur les téléphones (service gratuit OneSignal, https://onesignal.com).
  // Collez ici l'« App ID » de OneSignal : le bouton « 🔔 Recevoir une notification à chaque culte » apparaît alors
  // sur l'accueil. Les notifications partent toutes seules 30 min avant et au début de chaque culte du programme
  // (GitHub Action « Notifications des cultes », qui utilise la clé secrète ONESIGNAL_API_KEY du dépôt).
  notifications: {
    onesignalAppId: "0ab94a3a-83d4-47da-a351-d922c7536a44",
    safariWebId: "web.onesignal.auto.002ea938-3ebd-4740-ada1-6c17c5eb4600",
  },

  // Application Android à télécharger depuis le site (fichier dans le dossier telechargement/).
  // Après une nouvelle version de l'APK : remplacez le fichier et changez « version ».
  apk: { fichier: "telechargement/EGRADI-TV.apk", version: "1.0.2", taille: "2,7 Mo" },

  // Page « Offrandes » : offrandes et dîmes (Mobile Money, banque, PayPal).
  // Logos et QR codes dans le dossier offrandes/ (logo-<id>.png ou .svg, qr-<id>.svg ; ids : mpesa, airtel, banque, paypal).
  // Ajoutez UNIQUEMENT les numéros officiels de l'église. Tant que la liste est vide,
  // la page propose de demander les numéros sur WhatsApp.
  soutien: {
    texte:
      "Vos offrandes et vos dîmes permettent à EGRADI TV de diffuser la Parole de Dieu en direct, " +
      "depuis Kinshasa jusqu'au monde entier. Merci de soutenir l'œuvre de Dieu.",
    verset: "« Que chacun donne comme il l'a résolu en son cœur, car Dieu aime celui qui donne avec joie. » — 2 Corinthiens 9:7",
    // Informations recopiées de l'écran « Envoyez vos offrandes » diffusé dans les cultes (24/11/2026).
    mobileMoney: [
      { id: "mpesa", operateur: "M-Pesa (Vodacom)", numero: "+243 817 594 677" },
      { id: "airtel", operateur: "Airtel Money", numero: "+243 997 751 720" },
    ],
    banque: {
      nom: "UBA — United Bank for Africa",
      compte: "00030068033502016345369", // « IBA » sur l'écran de l'église
      swift: "UNAFCDKS",
      devise: "USD",
    },
    // PayPal confirmé par l'église le 24/11/2026 : « egrdimwipe » (différent de l'e-mail de contact « egrdimwimpe »).
    paypal: "egrdimwipe@gmail.com",
    // Logos officiels fournis par l'utilisateur le 25/11/2026 (PayPal : logo officiel, Wikimedia Commons).
    logos: {
      mpesa: "offrandes/logo-mpesa.png",
      airtel: "offrandes/logo-airtel.png",
      banque: "offrandes/logo-banque.png",
      paypal: "offrandes/logo-paypal.svg",
    },
  },

  // Mise à jour par l'équipe avec Google Sheets (facultatif). Collez ici les liens « Publier sur le Web » au format CSV :
  //   annonces   : une annonce par ligne → remplace le bandeau INFOS
  //   evenements : colonnes date | heure | titre | lieu | description | affiche → remplace les événements ci-dessous
  feuilles: {
    // annonces : une ligne « DIRECT <lien> <titre> [jusqu'à 21h00] » déclenche le flash « EN DIRECT » (voir plus.js)
    annonces: "https://docs.google.com/spreadsheets/d/e/2PACX-1vT0sJDxxzV6nr2eb6OfAoO6cZR4TCR2Y4yzuQhlgnOLMWUGhS88PU6ZS_GV2DdqiCK5i934ykQZOHp-/pub?gid=0&single=true&output=csv",
    evenements: "https://docs.google.com/spreadsheets/d/e/2PACX-1vT0sJDxxzV6nr2eb6OfAoO6cZR4TCR2Y4yzuQhlgnOLMWUGhS88PU6ZS_GV2DdqiCK5i934ykQZOHp-/pub?gid=643089568&single=true&output=csv",
    // temoignages : colonnes nom | ville | temoignage | date → section « Ils témoignent » (page Prière)
    temoignages: "https://docs.google.com/spreadsheets/d/e/2PACX-1vT0sJDxxzV6nr2eb6OfAoO6cZR4TCR2Y4yzuQhlgnOLMWUGhS88PU6ZS_GV2DdqiCK5i934ykQZOHp-/pub?gid=1468936601&single=true&output=csv",
  },

  // Événements à venir (croisades, conventions, veillées…). Les événements passés sont masqués automatiquement.
  // Exemple : { date: "2026-12-31", heure: "20h00", titre: "Veillée de fin d'année", lieu: "Cité de Grâce (Badara)", affiche: "" },
  evenements: [],

  // Page Église → « Nos pasteurs ». « recherche » : mot cherché dans les titres des vidéos pour « Voir ses prédications ».
  // « photo » : adresse d'une image (ou fichier dans le dossier photos/) ; vide = initiales.
  pasteurs: [
    {
      nom: "Apôtre Augustin Mwimpe",
      role: "Pasteur principal · Représentant légal de l'Église Grâce Divine",
      photo: "https://yt3.googleusercontent.com/fWORXldxsl-yotVHv6LwRdl2YgihAmwFyjg_qAyF44RmsobizjDsrfXTLiLI4ZiEOwgzIAIKOsM=s400-c-k-c0x00ffffff-no-rj",
      description: "L'homme de Dieu « Moto Kanda na Nzambe » conduit les cultes, l'École de guérison du Jeudi Miracle et le Vendredi prophétique.",
      recherche: "mwimpe",
    },
    {
      nom: "Pasteur Joao Masaki",
      role: "Pasteur · Prédicateur",
      photo: "",
      description: "",
      recherche: "masaki",
    },
  ],

  // Galerie (page Église) : photos ajoutées ici en premier (fichiers dans photos/ ou adresses d'images),
  // puis automatiquement les images des derniers cultes publiés sur YouTube.
  galerie: {
    photos: [
      // Équipe de presse EGRADI TV (Réveillon 2026) : la photo avec l'Apôtre en premier
      { src: "photos/presse-1-apotre-petite.webp", grande: "photos/presse-1-apotre.webp", legende: "L'Apôtre Augustin Mwimpe avec l'équipe de presse EGRADI TV · Réveillon 2026" },
      { src: "photos/presse-2-equipe-petite.webp", grande: "photos/presse-2-equipe.webp", legende: "Équipe de presse EGRADI TV · Réveillon 2026" },
      { src: "photos/presse-3-trio-petite.webp", grande: "photos/presse-3-trio.webp", legende: "Équipe de presse EGRADI TV · Réveillon 2026" },
      { src: "photos/presse-4-noir-blanc-petite.webp", grande: "photos/presse-4-noir-blanc.webp", legende: "Équipe de presse EGRADI TV · Réveillon 2026" },
      { src: "photos/presse-5-dos-petite.webp", grande: "photos/presse-5-dos.webp", legende: "Équipe de presse EGRADI TV · Réveillon 2026" },
    ],
    imagesDesCultes: 12,
  },

  // Semaine spéciale (texte de l'église, 30/12/2026). Elle apparaît sur l'accueil, la page Programme, le bandeau défilant
  // et le compte à rebours, puis disparaît toute seule après la dernière prière du jour « fin ».
  // Pour la prochaine : changez les dates, les textes et l'affiche. Mettre null pour ne rien afficher.
  semaineSpeciale: {
    debut: "2026-12-28",
    fin: "2027-01-02",
    nom: "1H de prière — Une semaine de prière",
    dates: "Chaque jour jusqu'au samedi 2 janvier",
    texte: "L'Apôtre Augustin Mwimpe « Moto Kanda na Nzambe » vous invite à une intense semaine de prière à l'Église Grâce Divine. En direct sur EGRADI TV, YouTube et Facebook (Apôtre Augustin Mwimpe Officiel). Plus d'infos : +243 997 751 720.",
    affiche: "photos/semaine-priere.jpg",
    mot: "semaine de pri", // retrouve les vidéos de cette semaine
    seances: [
      { nom: "Prière de minuit — combat et percée", horaire: "00h00 – 01h00" },
      { nom: "Prière matinale", horaire: "06h00 – 07h00" },
    ],
    annonces: [
      "🔥 UNE SEMAINE DE PRIÈRE À L'ÉGLISE GRÂCE DIVINE : l'Apôtre Augustin Mwimpe « Moto Kanda na Nzambe » vous invite chaque jour jusqu'au samedi 2 janvier",
      "⏰ De 00h00 à 01h00 : prière de minuit, combat et percée · De 06h00 à 07h00 : prière matinale",
      "📡 En direct sur EGRADI TV, YouTube et Facebook (Apôtre Augustin Mwimpe Officiel) · Plus d'infos : +243 997 751 720",
    ],
  },

  // Programme de la semaine (d'après les directs publiés sur YouTube).
  // Heures de Kinshasa, écrites « 9h00 », « 17h30 »… (lues par le compte à rebours et le fichier agenda).
  // Programme des cultes (texte officiel de l'église, 25/11/2026). Heure : « début – fin », heure de Kinshasa.
  // « mot » sert à retrouver la dernière vidéo de ce culte ; « lieu » s'affiche si le culte n'a pas lieu à l'église.
  programmes: [
    { jour: "Dimanche", titre: "Culte de louange & adoration", heure: "08h00 – 13h30", mot: "dominica|louange|adoration" },
    { jour: "Lundi", titre: "Prière « Force contre forces »", heure: "12h00 – 13h00", mot: "force|prière|priere", lieu: "Limete, 18e rue Industrielle n°2" },
    { jour: "Mardi", titre: "Prière « Force contre forces »", heure: "12h00 – 13h00", mot: "force|prière|priere", lieu: "Limete, 18e rue Industrielle n°2" },
    { jour: "Mercredi", titre: "Culte d'enseignement « Mercredi Biyano »", heure: "16h00 – 19h00", mot: "biyano|enseignement|mercredi" },
    { jour: "Jeudi", titre: "Jeudi Miracles — École de guérison", heure: "10h00 – 19h00", mot: "jeudi miracle|guérison|guerison" },
    { jour: "Vendredi", titre: "Vendredi prophétique", heure: "16h00 – 19h00", mot: "vendredi proph|vendredi" },
    { jour: "Samedi", titre: "Culte de la jeunesse", heure: "15h00 – 18h30", mot: "jeunesse|samedi" },
  ],

  // L'Apôtre reçoit les fidèles (affiché sur la page Programme)
  receptions: [
    { jours: "Mercredi et vendredi", heure: "13h30 – 16h00", titre: "L'Apôtre Augustin Mwimpe reçoit" },
    { jours: "Jeudi", heure: "07h00 – 16h00", titre: "Consultation prophétique" },
  ],
};
