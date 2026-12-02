"""Règles que docs/outils.json doit respecter avant qu'on fabrique le guide."""

import re
from datetime import date
from pathlib import Path, PurePosixPath

import emplacements

VERSIONS_CONNUES = (1,)
CHAMPS_RACINE = ("version", "note", "depot", "categories", "statuts", "tarifs", "outils")
CHAMPS_CATEGORIE = ("id", "nom", "resume")
CHAMPS_STATUT = ("id", "nom", "resume")
CHAMPS_TARIF = ("id", "nom")
CHAMPS_LIEN = ("nom", "url")
CHAMPS_OUTIL = (
    "id", "nom", "categorie", "statut", "etapes", "role", "detail", "lien", "liens",
    "tarif", "prix", "licence", "note", "logo", "couleur", "guide", "verifie_le",
)
CHAMPS_TEXTE_OUTIL = ("role", "detail", "prix", "licence")

ETAPE_MIN, ETAPE_MAX = 1, 6
NOMBRE_MAX_OUTILS = 500
NOMBRE_MAX_LIENS = 20
LONGUEUR_MAX_ID = 64
LONGUEUR_MAX_NOM = 120
LONGUEUR_MAX_TEXTE = 2000
LONGUEUR_MAX_ADRESSE = 500

# Identifiants dont la fin « Ce que tu peux faire sans payer » a besoin pour son calcul.
STATUT_AVEC_NOTE = "autre"
STATUTS_DE_LA_CHAINE = ("video", "chaine")
TARIF_GRATUIT = "gratuit"
TARIF_GRATUIT_LIMITE = "gratuit-limite"
TARIFS_SANS_PAYER = (TARIF_GRATUIT, TARIF_GRATUIT_LIMITE)

# Ces motifs s'appliquent par fullmatch : avec match, « $ » laisserait passer un retour à la ligne final,
# qui couperait en deux la ligne du tableau.
MOTIF_ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
MOTIF_ADRESSE = re.compile(r'https://[^\s<>"`\\]+')
MOTIF_COULEUR = re.compile(r"#[0-9A-Fa-f]{6}")
MOTIF_DATE = re.compile(r"\d{4}-\d{2}-\d{2}")
MOTIF_PAGE_GUIDE = re.compile(r"[A-Za-z0-9._/-]+\.md")
# Le retour à la ligne et la tabulation sont permis ; les autres caractères de contrôle cassent l'affichage.
MOTIF_CONTROLE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


class ErreurCatalogue(Exception):
    """Une ou plusieurs erreurs, chacune dite en une ligne lisible."""

    def __init__(self, erreurs):
        self.erreurs = list(erreurs)
        super().__init__("\n".join(self.erreurs))


def valider(donnees, dossier_logos: Path) -> None:
    erreurs = []
    if not _valider_racine(donnees, erreurs):
        raise ErreurCatalogue(erreurs)
    ids_categories = _valider_liste_de_reference(donnees["categories"], "categories", CHAMPS_CATEGORIE, erreurs)
    ids_statuts = _valider_liste_de_reference(donnees["statuts"], "statuts", CHAMPS_STATUT, erreurs)
    ids_tarifs = _valider_liste_de_reference(donnees["tarifs"], "tarifs", CHAMPS_TARIF, erreurs)
    _exiger_ids(ids_statuts, (STATUT_AVEC_NOTE, *STATUTS_DE_LA_CHAINE), "statuts", erreurs)
    _exiger_ids(ids_tarifs, TARIFS_SANS_PAYER, "tarifs", erreurs)
    references = {"categorie": ids_categories, "statut": ids_statuts, "tarif": ids_tarifs}
    ids_vus = set()
    for numero, outil in enumerate(donnees["outils"], start=1):
        _valider_outil(numero, outil, references, dossier_logos, ids_vus, erreurs)
    if erreurs:
        raise ErreurCatalogue(erreurs)


def _valider_racine(donnees, erreurs) -> bool:
    if not isinstance(donnees, dict):
        erreurs.append("Le fichier doit contenir un objet JSON entre accolades.")
        return False
    if not _champs_exacts(donnees, CHAMPS_RACINE, "Racine du fichier", erreurs):
        return False
    if type(donnees["version"]) is not int or donnees["version"] not in VERSIONS_CONNUES:
        erreurs.append(f"Racine du fichier, champ « version » : ce programme ne connaît que la version {VERSIONS_CONNUES}.")
    _verifier_texte(donnees["note"], "Racine du fichier, champ « note »", LONGUEUR_MAX_TEXTE, erreurs)
    _verifier_adresse(donnees["depot"], "Racine du fichier, champ « depot »", erreurs)
    for champ in ("categories", "statuts", "tarifs", "outils"):
        if not isinstance(donnees[champ], list) or not donnees[champ]:
            erreurs.append(f"Racine du fichier, champ « {champ} » : doit être une liste non vide entre crochets.")
    if isinstance(donnees["outils"], list) and len(donnees["outils"]) > NOMBRE_MAX_OUTILS:
        erreurs.append(f"Racine du fichier, champ « outils » : plus de {NOMBRE_MAX_OUTILS} outils, le fichier est sans doute abîmé.")
    return not erreurs


def _valider_liste_de_reference(elements, nom_liste, champs, erreurs) -> list:
    ids = []
    for numero, element in enumerate(elements, start=1):
        lieu = f"Liste « {nom_liste} », élément n° {numero}"
        if not isinstance(element, dict):
            erreurs.append(f"{lieu} : doit être un objet entre accolades.")
            continue
        if not _champs_exacts(element, champs, lieu, erreurs):
            continue
        _verifier_id(element["id"], f"{lieu}, champ « id »", erreurs)
        for champ in champs[1:]:
            _verifier_texte(element[champ], f"{lieu}, champ « {champ} »", LONGUEUR_MAX_NOM * 2, erreurs)
        if element["id"] in ids:
            erreurs.append(f"{lieu}, champ « id » : « {element['id']} » existe déjà dans cette liste. Donne-lui un autre identifiant.")
        ids.append(element["id"])
    return ids


def _exiger_ids(ids_presents, ids_requis, nom_liste, erreurs) -> None:
    for ident in ids_requis:
        if ident not in ids_presents:
            erreurs.append(f"Liste « {nom_liste} » : l'identifiant « {ident} » manque, le programme en a besoin pour fabriquer le guide.")


def _valider_outil(numero, outil, references, dossier_logos, ids_vus, erreurs) -> None:
    if not isinstance(outil, dict):
        erreurs.append(f"Outil n° {numero} : doit être un objet entre accolades.")
        return
    ident = outil.get("id") if isinstance(outil.get("id"), str) else "?"
    lieu = f"Outil n° {numero} « {ident} »"
    if not _champs_exacts(outil, CHAMPS_OUTIL, lieu, erreurs):
        return

    def champ(nom):
        return f"{lieu}, champ « {nom} »"

    if _verifier_id(outil["id"], champ("id"), erreurs):
        if outil["id"] in ids_vus:
            erreurs.append(f"{champ('id')} : cet identifiant est déjà pris par un autre outil. Donne-lui un identifiant unique.")
        ids_vus.add(outil["id"])
    _verifier_texte(outil["nom"], champ("nom"), LONGUEUR_MAX_NOM, erreurs)
    for nom_reference, ids_permis in references.items():
        if outil[nom_reference] not in ids_permis:
            erreurs.append(f"{champ(nom_reference)} : « {outil[nom_reference]} » n'est pas dans la liste du fichier. Choisis parmi : {', '.join(ids_permis)}.")
    _verifier_etapes(outil["etapes"], champ("etapes"), erreurs)
    for nom_texte in CHAMPS_TEXTE_OUTIL:
        _verifier_texte(outil[nom_texte], champ(nom_texte), LONGUEUR_MAX_TEXTE, erreurs)
    _verifier_adresse(outil["lien"], champ("lien"), erreurs)
    _verifier_liens(outil["liens"], champ("liens"), erreurs)
    _verifier_note(outil["note"], outil["statut"], champ("note"), erreurs)
    _verifier_logo(outil["logo"], dossier_logos, champ("logo"), erreurs)
    if outil["couleur"] is not None and (not isinstance(outil["couleur"], str) or not MOTIF_COULEUR.fullmatch(outil["couleur"])):
        erreurs.append(f"{champ('couleur')} : écris null ou une couleur au format #RRGGBB, par exemple #0B84F3.")
    _verifier_page_guide(outil["guide"], champ("guide"), erreurs)
    _verifier_date(outil["verifie_le"], champ("verifie_le"), erreurs)


def _champs_exacts(objet, attendus, lieu, erreurs) -> bool:
    presents = list(objet.keys())
    manquants = [nom for nom in attendus if nom not in objet]
    inconnus = [nom for nom in presents if nom not in attendus]
    if manquants:
        erreurs.append(f"{lieu} : champ(s) manquant(s) : {', '.join(manquants)}. Ajoute-les, avec null si l'outil n'en a pas.")
    # Un champ mal orthographié disparaîtrait du guide sans bruit : on le refuse au lieu de l'ignorer.
    if inconnus:
        erreurs.append(f"{lieu} : champ(s) inconnu(s) : {', '.join(inconnus)}. Corrige le nom ou retire le champ.")
    if not manquants and not inconnus and presents != list(attendus):
        erreurs.append(f"{lieu} : les champs ne sont pas dans l'ordre du format. Remets-les dans cet ordre : {', '.join(attendus)}.")
    return not manquants and not inconnus


def _verifier_id(valeur, lieu, erreurs) -> bool:
    if not isinstance(valeur, str) or len(valeur) > LONGUEUR_MAX_ID or not MOTIF_ID.fullmatch(valeur):
        erreurs.append(f"{lieu} : écris des minuscules sans accent, des chiffres et des tirets, par exemple « claude-code ».")
        return False
    return True


def _verifier_texte(valeur, lieu, longueur_max, erreurs) -> None:
    if not isinstance(valeur, str) or not valeur.strip():
        erreurs.append(f"{lieu} : écris un texte non vide entre guillemets.")
    elif len(valeur) > longueur_max:
        erreurs.append(f"{lieu} : {len(valeur)} caractères, au-delà de {longueur_max}. Raccourcis le texte.")
    elif MOTIF_CONTROLE.search(valeur):
        erreurs.append(f"{lieu} : le texte contient un caractère de contrôle invisible. Retire-le.")


def _verifier_adresse(valeur, lieu, erreurs) -> None:
    if not isinstance(valeur, str) or len(valeur) > LONGUEUR_MAX_ADRESSE or not MOTIF_ADRESSE.fullmatch(valeur):
        erreurs.append(f"{lieu} : écris une adresse complète qui commence par https://, sans espace ni guillemet.")


def _verifier_etapes(valeur, lieu, erreurs) -> None:
    if not isinstance(valeur, list):
        erreurs.append(f"{lieu} : écris une liste entre crochets, par exemple [1, 5], ou [] si l'outil ne sert à aucune étape.")
        return
    for etape in valeur:
        if type(etape) is not int or not ETAPE_MIN <= etape <= ETAPE_MAX:
            erreurs.append(f"{lieu} : « {etape} » n'est pas une étape. Écris des nombres entiers de {ETAPE_MIN} à {ETAPE_MAX}.")
    if len(set(map(repr, valeur))) != len(valeur):
        erreurs.append(f"{lieu} : une étape apparaît deux fois. Écris chaque étape une seule fois.")


def _verifier_liens(valeur, lieu, erreurs) -> None:
    if not isinstance(valeur, list) or len(valeur) > NOMBRE_MAX_LIENS:
        erreurs.append(f"{lieu} : écris une liste d'au plus {NOMBRE_MAX_LIENS} liens entre crochets, ou [] s'il n'y en a pas.")
        return
    for numero, lien in enumerate(valeur, start=1):
        lieu_lien = f"{lieu}, lien n° {numero}"
        if not isinstance(lien, dict):
            erreurs.append(f"{lieu_lien} : écris un objet {{\"nom\": …, \"url\": …}}.")
        elif _champs_exacts(lien, CHAMPS_LIEN, lieu_lien, erreurs):
            _verifier_texte(lien["nom"], f"{lieu_lien}, « nom »", LONGUEUR_MAX_NOM, erreurs)
            _verifier_adresse(lien["url"], f"{lieu_lien}, « url »", erreurs)


def _verifier_note(valeur, statut, lieu, erreurs) -> None:
    if statut == STATUT_AVEC_NOTE:
        if valeur is None:
            erreurs.append(f"{lieu} : un outil de statut « {STATUT_AVEC_NOTE} » demande une note qui dit ce que l'essai a montré, sa date et ce qu'on utilise à la place.")
        else:
            _verifier_texte(valeur, lieu, LONGUEUR_MAX_TEXTE, erreurs)
    elif valeur is not None:
        erreurs.append(f"{lieu} : seul un outil de statut « {STATUT_AVEC_NOTE} » a une note. Écris null, ou change le statut.")


def _verifier_logo(valeur, dossier_logos, lieu, erreurs) -> None:
    if valeur is None:
        return
    # Le motif d'identifiant interdit aussi les « .. » et les barres : le logo reste dans son dossier.
    if not isinstance(valeur, str) or not MOTIF_ID.fullmatch(valeur):
        erreurs.append(f"{lieu} : écris null ou le nom d'un fichier de {emplacements.LOGOS_RELATIF}, sans « .svg ».")
    elif not (Path(dossier_logos) / f"{valeur}.svg").is_file():
        erreurs.append(f"{lieu} : aucun fichier « {valeur}.svg » dans {emplacements.LOGOS_RELATIF}. Ajoute le fichier ou écris null.")


def _verifier_page_guide(valeur, lieu, erreurs) -> None:
    prefixe = f"{emplacements.DOSSIER_GUIDE_RELATIF}/"
    valide = (
        isinstance(valeur, str)
        and valeur.startswith(prefixe)
        and MOTIF_PAGE_GUIDE.fullmatch(valeur)
        and ".." not in PurePosixPath(valeur).parts
    )
    if not valide:
        erreurs.append(f"{lieu} : écris le chemin d'une page Markdown qui commence par « {prefixe} », par exemple « {prefixe}05-montage.md ».")


def _verifier_date(valeur, lieu, erreurs) -> None:
    correcte = isinstance(valeur, str) and MOTIF_DATE.fullmatch(valeur)
    if correcte:
        try:
            date.fromisoformat(valeur)
        except ValueError:
            correcte = False
    if not correcte:
        erreurs.append(f"{lieu} : écris une date réelle au format AAAA-MM-JJ, par exemple 2026-12-02.")
