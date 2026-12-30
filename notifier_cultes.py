"""Notifications EGRADI TV (OneSignal) pour tous les téléphones abonnés.

- Sans argument : programme les notifications des cultes du jour (lus dans config.js → programmes),
  30 minutes avant puis au début de chaque culte (heure de Kinshasa).
- Avec la variable MESSAGE : envoie tout de suite une annonce spéciale (bouton « Run workflow » sur GitHub).
- Avec l'argument --direct : regarde l'onglet « annonces » du tableau Google ; si une ligne
  « DIRECT <lien> <titre> [JJ/MM/AAAA] [jusqu'à 21h00] » s'y trouve, envoie UNE fois
  « 🔴 EN DIRECT sur Facebook : <titre> » (robot « Notification des directs », toutes les 5 minutes).

L'App ID est lu dans config.js (notifications.onesignalAppId).
La clé secrète va dans le dépôt GitHub (Settings → Secrets and variables → Actions) :
  ONESIGNAL_API_KEY  (la clé API de OneSignal, à garder secrète)
Tant qu'elle manque, le script ne fait rien.
"""
import csv
import datetime as dt
import io
import itertools
import json
import os
import pathlib
import re
import sys
import urllib.error
import urllib.request
import uuid

APP_ID = os.environ.get("ONESIGNAL_APP_ID", "").strip() or (
    re.search(r'onesignalAppId:\s*"([^"]*)"', pathlib.Path(__file__).with_name("config.js").read_text(encoding="utf-8")) or [None, ""]
)[1]  # sinon, l'App ID écrit dans config.js
CLE = re.sub(r"^(Key|Basic)\s+", "", os.environ.get("ONESIGNAL_API_KEY", "").strip().strip('"').strip("'")).strip()
SITE = "https://egraditv.github.io/"
KINSHASA = dt.timezone(dt.timedelta(hours=1))  # UTC+1, pas d'heure d'été
CLE_REFUSEE = False
JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]  # ordre de weekday()


def codes_rappels(programmes):
    """Même calcul que plus.js (groupesRappels) : un code par titre de culte, dans l'ordre (1, 2, 3…), plus « F »."""
    titres = []
    for p in programmes:
        if p["titre"] not in titres:
            titres.append(p["titre"])
    return {t: str(i + 1) for i, t in enumerate(titres)}, "".join(str(i + 1) for i in range(len(titres))) + "F"


def filtres_pour(code, tous):
    """Abonnés qui veulent ce rappel : sans étiquette « rappels » (= tout coché) OU dont la liste contient ce code.
    OneSignal ne sait pas chercher « contient » : on énumère les listes possibles qui contiennent le code."""
    autres = [c for c in tous if c != code]
    if 2 ** len(autres) * 2 - 1 > 200:  # OneSignal accepte 200 entrées au plus : trop de cultes → tout le monde
        print(f"Trop de cultes différents pour les rappels au choix ({len(tous)}) : envoi à tous les abonnés.")
        return None
    filtres = [{"field": "tag", "key": "rappels", "relation": "not_exists"}]
    for n in range(len(autres) + 1):
        for combo in itertools.combinations(autres, n):
            valeur = "".join(c for c in tous if c == code or c in combo)  # dans l'ordre, comme l'application
            filtres += [{"operator": "OR"}, {"field": "tag", "key": "rappels", "relation": "=", "value": valeur}]
    return filtres


def envoyer(titre, texte, lien, quand=None, cle_unique=None, filtres=None):
    global CLE_REFUSEE
    corps = {
        "app_id": APP_ID,
        "target_channel": "push",
        **({"filters": filtres} if filtres else {"included_segments": ["Total Subscriptions"]}),
        "headings": {"en": titre, "fr": titre},
        "contents": {"en": texte, "fr": texte},
        "url": lien,
    }
    if quand:
        corps["send_after"] = quand.astimezone(dt.timezone.utc).strftime("%Y-%m-%d %H:%M:%S GMT+0000")
    if cle_unique:  # évite les doublons si le robot tourne deux fois le même jour
        corps["idempotency_key"] = str(uuid.uuid5(uuid.NAMESPACE_URL, SITE + cle_unique))
    # Une clé mal copiée (« … », accents) ferait planter l'envoi : on l'explique au lieu de planter.
    if any(ord(c) > 127 for c in CLE):
        print(f"ERREUR : clé OneSignal invalide, rien n'est envoyé ({titre}). {diagnostic_cle()}")
        CLE_REFUSEE = True
        return False
    # Nouvelles clés OneSignal (« os_v2_… ») : « Key » ; anciennes « REST API Key » : « Basic ».
    for schema in ("Key", "Basic"):
        req = urllib.request.Request(
            "https://api.onesignal.com/notifications",
            data=json.dumps(corps).encode("utf-8"),
            headers={"Content-Type": "application/json; charset=utf-8", "Authorization": f"{schema} {CLE}"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                reponse = r.read().decode("utf-8", "replace")[:300]
                print(f"OK ({r.status}) : {titre} → {corps.get('send_after', 'maintenant')} · réponse : {reponse}")
                return True
        except urllib.error.HTTPError as e:
            erreur = e.read().decode("utf-8", "replace")[:400]
            if e.code in (401, 403) and schema == "Key":
                continue  # essayer l'ancien format de clé
            print(f"ERREUR {e.code} : {titre} : {erreur}")
            if e.code in (401, 403):
                print(diagnostic_cle())
                CLE_REFUSEE = True
            return False
    return False


def diagnostic_cle():
    """Décrit la clé reçue SANS l'afficher, pour comprendre une erreur 401."""
    conseils = [f"Clé reçue : {len(CLE)} caractères"]
    if CLE.startswith("os_v2_") and len(CLE) >= 40 and all(ord(c) < 128 for c in CLE):
        conseils.append("format récent (os_v2_…) : correct, mais OneSignal la refuse → elle a peut-être été supprimée, ou elle appartient à une autre application OneSignal")
    elif len(CLE) < 40:
        conseils.append("TROP COURTE : ce n'est sans doute pas la clé secrète (peut-être le nom de la clé ou son « Key ID »). La vraie clé commence par « os_v2_app_ » et fait plus de 100 caractères")
    if any(c.isspace() for c in CLE):
        conseils.append("elle contient des espaces ou des retours à la ligne")
    if "…" in CLE or "..." in CLE:
        conseils.append("elle contient « … » : c'est la version RACCOURCIE affichée par OneSignal, pas la clé complète. "
                        "Recréez une clé (Add key) et copiez-la en entier avec le bouton Copier, au moment où OneSignal l'affiche")
    elif any(ord(c) > 127 for c in CLE):
        conseils.append("elle contient des caractères spéciaux (accents, symboles) : la clé a été mal copiée")
    return "Diagnostic : " + " ; ".join(conseils) + "."


def verifier_cle():
    """Mode « vérifier » : demande à OneSignal la liste des dernières notifications (rien n'est envoyé)."""
    if any(ord(c) > 127 for c in CLE):
        print(f"ERREUR : clé invalide. {diagnostic_cle()}")
        return 1
    for schema in ("Key", "Basic"):
        req = urllib.request.Request(
            f"https://api.onesignal.com/notifications?app_id={APP_ID}&limit=1",
            headers={"Authorization": f"{schema} {CLE}"},
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                total = json.loads(r.read().decode("utf-8", "replace")).get("total_count", "?")
                print(f"OK : OneSignal accepte la clé ({len(CLE)} caractères). Notifications déjà envoyées : {total}. Rien n'a été envoyé.")
                return 0
        except urllib.error.HTTPError as e:
            if e.code in (401, 403) and schema == "Key":
                continue
            print(f"ERREUR {e.code} : {e.read().decode('utf-8', 'replace')[:300]}")
            print(diagnostic_cle())
            return 1
    return 1


def lire_programmes():
    texte = pathlib.Path(__file__).with_name("config.js").read_text(encoding="utf-8")
    bloc = re.search(r"programmes:\s*\[(.*?)\n\s*\],", texte, re.S)  # jusqu'à la fin de la liste (les « mot » peuvent contenir des [ ])
    motif = re.compile(r'jour:\s*"([^"]+)",\s*titre:\s*"([^"]+)",\s*heure:\s*"([^"]*)"')
    return [dict(zip(("jour", "titre", "heure"), m)) for m in motif.findall(bloc.group(1) if bloc else "")]


def lire_seances_speciales():
    """Séances de la semaine spéciale (config.js → semaineSpeciale) : liste de (début, nom)."""
    texte = pathlib.Path(__file__).with_name("config.js").read_text(encoding="utf-8")
    bloc = re.search(r"semaineSpeciale:\s*\{(.*?)\n  \},", texte, re.S)
    if not bloc:
        return []
    dates = [re.search(cle + r':\s*"(\d{4}-\d{2}-\d{2})"', bloc[1]) for cle in ("debut", "fin")]
    if not all(dates):
        return []
    jour, fin = (dt.date.fromisoformat(d[1]) for d in dates)
    seances = re.findall(r'nom:\s*"([^"]+)",\s*horaire:\s*"(\d{1,2})h(\d{2})', bloc[1])
    liste = []
    while jour <= fin:
        liste += [(dt.datetime(jour.year, jour.month, jour.day, int(h), int(m), tzinfo=KINSHASA), nom) for nom, h, m in seances]
        jour += dt.timedelta(days=1)
    return liste


def programmer_seances_speciales(maintenant):
    """Un seul rappel par séance, 15 minutes avant. On programme 26 h à l'avance, car le robot passe à 5 h et la prière
    est à 6 h ; la clé unique évite les doublons. Les abonnés qui ont décoché tous les rappels ne reçoivent rien."""
    filtres = [{"field": "tag", "key": "rappels", "relation": "not_exists"}, {"operator": "OR"},
               {"field": "tag", "key": "rappels", "relation": "!=", "value": "aucun"}]
    erreurs = 0
    for debut, nom in lire_seances_speciales():
        quand = debut - dt.timedelta(minutes=15)
        if not maintenant + dt.timedelta(minutes=2) < quand <= maintenant + dt.timedelta(hours=26):
            continue
        if not envoyer(f"🔥 Dans 15 minutes : {nom}",
                       f"1H de prière commence à {debut:%Hh%M} (heure de Kinshasa). Touchez pour prier en direct sur EGRADI TV.",
                       SITE + "#direct", quand, f"special-{debut:%Y-%m-%d-%H%M}", filtres):
            erreurs += 1
    return erreurs


def lire_ligne_direct(texte):
    """Même lecture que plus.js : DIRECT <lien> <titre> [JJ/MM/AAAA] [jusqu'à 21h00]."""
    reste = re.sub(r"^direct\s*:?\s*", "", texte, flags=re.I)
    m = re.search(r"https://\S+", reste, re.I)
    lien = m.group(0) if m else ""
    reste = reste.replace(lien, " ")
    fin = ""
    m = re.search(r"(?:jusqu['’]?\s*(?:à|a)|fin\s*:?)\s*(\d{1,2})\s*[h:]\s*(\d{0,2})", reste, re.I)
    if m:
        fin = (int(m[1]), int(m[2] or 0))
        reste = reste[:m.start()] + " " + reste[m.end():]
    date = ""
    m = re.search(r"\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})\b", reste)
    if m:
        date = f"{m[3]}-{int(m[2]):02d}-{int(m[1]):02d}"
        reste = reste[:m.start()] + " " + reste[m.end():]
    titre = re.sub(r"^[\s:·|–-]+|[\s:·|–-]+$", "", re.sub(r"\s+", " ", reste))
    return {"lien": lien, "titre": titre, "date": date, "fin": fin}


def notifier_direct():
    """Robot des directs : une notification par ligne DIRECT et par jour (clé d'unicité OneSignal)."""
    config = pathlib.Path(__file__).with_name("config.js").read_text(encoding="utf-8")
    m = re.search(r'\n\s*annonces:\s*"([^"]+)"', config)
    if not m:
        print("Pas d'onglet « annonces » dans config.js : rien à faire.")
        return 0
    try:
        with urllib.request.urlopen(m[1], timeout=30) as r:
            texte = r.read().decode("utf-8", "replace")
    except Exception as e:  # réseau ou Google indisponible : on réessaiera dans 5 minutes
        print(f"Onglet annonces illisible pour l'instant : {e}")
        return 0
    lignes = [" ".join(x.strip() for x in l if x.strip()) for l in csv.reader(io.StringIO(texte))]
    ligne = next((l for l in lignes if re.match(r"direct\b", l, re.I) and re.search(r"https://", l, re.I)), None)
    if not ligne:
        print("Pas de ligne DIRECT dans l'onglet annonces : pas de notification.")
        return 0
    d = lire_ligne_direct(ligne)
    maintenant = dt.datetime.now(KINSHASA)
    if d["date"] and d["date"] != f"{maintenant:%Y-%m-%d}":
        print(f"Ligne DIRECT prévue pour le {d['date']} : pas aujourd'hui.")
        return 0
    if d["fin"] and (maintenant.hour, maintenant.minute) >= d["fin"]:
        print("Ligne DIRECT : l'heure de fin est passée.")
        return 0
    sur_fb = bool(re.search(r"facebook\.com|fb\.watch", d["lien"], re.I))
    titre = f"🔴 EN DIRECT sur Facebook : {d['titre']}" if sur_fb and d["titre"] else (
        "🔴 EN DIRECT sur Facebook" if sur_fb else f"🔴 EN DIRECT : {d['titre'] or 'EGRADI TV'}")
    message = "Le direct a commencé ! Touchez pour le rejoindre sur EGRADI TV."
    if os.environ.get("SIMULER", "").strip().lower() in ("true", "1", "oui"):
        print(f"SIMULATION (rien n'est envoyé) : « {titre} » — {message}")
        return 0
    # Même ligne, même jour → même clé : OneSignal n'envoie qu'une seule fois, même si le robot tourne toutes les 5 min.
    cle = f"direct-{maintenant:%Y-%m-%d}-{ligne.strip().lower()}"
    _, tous = codes_rappels(lire_programmes())
    return 0 if envoyer(titre, message, SITE + "#accueil", cle_unique=cle, filtres=filtres_pour("F", tous)) else 1


def main():
    if not APP_ID or not CLE:
        print("Notifications pas encore activées : ajoutez ONESIGNAL_APP_ID et ONESIGNAL_API_KEY dans les réglages du dépôt.")
        return 0

    if os.environ.get("VERIFIER", "").strip().lower() in ("true", "1", "oui"):
        return verifier_cle()

    if "--direct" in sys.argv:
        return notifier_direct()

    message = os.environ.get("MESSAGE", "").strip()
    if message:
        titre = os.environ.get("TITRE", "").strip() or "EGRADI TV"
        return 0 if envoyer(titre, message, SITE + "#accueil") else 1

    maintenant = dt.datetime.now(KINSHASA)
    erreurs = programmer_seances_speciales(maintenant)
    jour = JOURS[maintenant.weekday()]
    cultes = [p for p in lire_programmes() if p["jour"] == jour]
    if not cultes:
        print(f"{jour} : pas de culte au programme.")
        return 1 if erreurs and not CLE_REFUSEE else 0

    codes, tous = codes_rappels(lire_programmes())
    for p in cultes:
        h = re.match(r"(\d{1,2})\s*[h:]\s*(\d{2})?", p["heure"])
        if not h:
            print(f"Heure inconnue pour « {p['titre']} » : pas de notification.")
            continue
        debut = maintenant.replace(hour=int(h[1]), minute=int(h[2] or 0), second=0, microsecond=0)
        envois = [
            (debut - dt.timedelta(minutes=30), "avant",
             f"⏰ Dans 30 minutes : {p['titre']}",
             f"Le culte commence à {int(h[1])}h{h[2] or '00'} (heure de Kinshasa). Touchez pour le suivre en direct sur EGRADI TV."),
            (debut, "direct",
             f"🔴 EN DIRECT : {p['titre']}",
             "Le culte commence maintenant ! Touchez pour rejoindre le direct sur EGRADI TV."),
        ]
        for quand, nom, titre, texte in envois:
            if quand <= maintenant + dt.timedelta(minutes=2):
                print(f"Déjà passé : {titre}")
                continue
            if not envoyer(titre, texte, SITE + "#direct", quand, f"{debut:%Y-%m-%d}-{p['jour']}-{p['heure']}-{nom}",
                           filtres_pour(codes[p["titre"]], tous)):
                erreurs += 1
    if erreurs and CLE_REFUSEE and not os.environ.get("MESSAGE"):
        print("Clé OneSignal refusée : rien n'est envoyé tant que le secret ONESIGNAL_API_KEY n'est pas corrigé.")
        return 0  # pas d'e-mail d'échec chaque matin en attendant la bonne clé
    return 1 if erreurs else 0


if __name__ == "__main__":
    sys.exit(main())
