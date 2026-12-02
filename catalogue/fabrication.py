"""Fabrication du texte de guide/outils.md à partir d'un catalogue déjà validé."""

import posixpath

import emplacements
from validation import STATUTS_DE_LA_CHAINE, TARIF_GRATUIT_LIMITE, TARIFS_SANS_PAYER

MOIS = (
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
)
COLONNES = ("Outil", "Statut", "À quoi il sert", "Lien officiel", "Prix", "Licence", "Vérifié le")
SEPARATEUR_LIENS = " · "
# Au-delà, une liste de noms noie le lecteur ; les tableaux les donnent déjà.
NOMBRE_MAX_NOMS_CITES = 12
# Ces caractères fermeraient le lien Markdown ou couperaient la cellule du tableau.
ENCODAGE_ADRESSE = {"(": "%28", ")": "%29", "|": "%7C"}
CARACTERES_A_ECHAPPER = ("\\", "`", "*", "_", "[", "]", "|")


def fabriquer_guide(catalogue: dict) -> str:
    outils = catalogue["outils"]
    noms_statuts = {statut["id"]: statut["nom"] for statut in catalogue["statuts"]}
    noms_tarifs = {tarif["id"]: tarif["nom"] for tarif in catalogue["tarifs"]}
    categories = [c for c in catalogue["categories"] if any(o["categorie"] == c["id"] for o in outils)]
    morceaux = [_entete(catalogue, len(categories))]
    for categorie in categories:
        outils_categorie = [o for o in outils if o["categorie"] == categorie["id"]]
        morceaux.append(_section_categorie(categorie, outils_categorie, noms_statuts))
    morceaux.append(_section_sans_payer(catalogue, noms_statuts, noms_tarifs))
    return "\n\n".join(morceaux) + "\n"


def _entete(catalogue, nombre_categories) -> str:
    source = emplacements.CATALOGUE_RELATIF.as_posix()
    programme = emplacements.PROGRAMME_RELATIF.as_posix()
    lignes = [
        "# Tous les outils",
        "",
        f"> Fichier fabriqué par `{programme}` à partir de `{source}`. Pour le changer, tu modifies `{source}`, "
        f"puis tu lances `python {programme}` : une retouche faite ici serait effacée au lancement suivant.",
        "",
        f"{_compte(len(catalogue['outils']), 'outil')}, rangés en {_compte(nombre_categories, 'famille')} ; "
        "dans chaque famille, du plus central au plus accessoire. Les liens et les licences ont été lus à la source "
        "officielle à la date de la colonne « Vérifié le », et les prix aussi quand la page en affiche un ; un logiciel "
        "libre sans page de prix est dit gratuit d'après sa licence. Les prix changent : la page officielle fait foi. "
        "Les prix en dollars sont ceux qu'affiche la page ; selon ton pays, ils peuvent s'afficher autrement.",
        "",
        "Le statut dit la place de chaque outil :",
        "",
    ]
    for statut in catalogue["statuts"]:
        lignes.append(f"- **{_nom(statut['nom'])}.** {_en_ligne(statut['resume'])}")
    return "\n".join(lignes)


def _section_categorie(categorie, outils, noms_statuts) -> str:
    lignes = [f"## {_nom(categorie['nom'])}", "", _en_ligne(categorie["resume"]), ""]
    lignes.append("| " + " | ".join(COLONNES) + " |")
    lignes.append("|" + "---|" * len(COLONNES))
    for outil in outils:
        cellules = (
            _nom(outil["nom"]),
            _nom(noms_statuts[outil["statut"]]),
            _cellule(outil["role"]),
            _cellule_liens(outil),
            _cellule(outil["prix"]),
            _cellule(outil["licence"]),
            _date_lisible(outil["verifie_le"]),
        )
        lignes.append("| " + " | ".join(cellules) + " |")
    lignes += ["", "### Bon à savoir", ""]
    for outil in outils:
        page = posixpath.relpath(outil["guide"], emplacements.DOSSIER_GUIDE_RELATIF.as_posix())
        lignes.append(f"- **{_nom(outil['nom'])}.** {_en_ligne(outil['detail'])} Page du guide : [{_nom(page)}]({_adresse(page)}).")
    autres_voies = [outil for outil in outils if outil["note"] is not None]
    if autres_voies:
        lignes += ["", "### Les autres voies, et pourquoi on se sert d'autre chose", ""]
        for outil in autres_voies:
            lignes.append(f"- **{_nom(outil['nom'])}.** {_en_ligne(outil['note'])}")
    return "\n".join(lignes)


def _section_sans_payer(catalogue, noms_statuts, noms_tarifs) -> str:
    outils = catalogue["outils"]
    lignes = ["## Ce que tu peux faire sans payer", "", f"Sur les {_compte(len(outils), 'outil')} de cette page :", ""]
    for tarif_id, tarif_nom in noms_tarifs.items():
        concernes = [outil for outil in outils if outil["tarif"] == tarif_id]
        if not concernes:
            continue
        ligne = f"- **{_nom(tarif_nom)}** : {_compte(len(concernes), 'outil')}"
        if len(concernes) <= NOMBRE_MAX_NOMS_CITES:
            ligne += f", {_enumerer([_nom(outil['nom']) for outil in concernes])}"
        lignes.append(ligne + ".")

    lignes += [""] + _paragraphe_chaine(outils, noms_statuts, noms_tarifs)
    return "\n".join(lignes)


def _paragraphe_chaine(outils, noms_statuts, noms_tarifs) -> list:
    chaine = [outil for outil in outils if outil["statut"] in STATUTS_DE_LA_CHAINE]
    a_payer = [outil for outil in chaine if outil["tarif"] not in TARIFS_SANS_PAYER]
    limites = [outil for outil in chaine if outil["tarif"] == TARIF_GRATUIT_LIMITE]
    statuts = _enumerer([f"« {_nom(noms_statuts[s])} »" for s in STATUTS_DE_LA_CHAINE])
    debut = f"Pour refaire la vidéo, avec les outils de statut {statuts} ({_compte(len(chaine), 'outil')})"
    if not a_payer:
        lignes = [f"{debut}, aucun outil ne se paie."]
    else:
        verbe = "se paie" if len(a_payer) == 1 else "se paient"
        lignes = [f"{debut}, {_compte(len(a_payer), 'outil')} {verbe} :", ""]
        for outil in a_payer:
            lignes.append(f"- **{_nom(outil['nom'])}** ({_nom(noms_tarifs[outil['tarif']])}). {_en_ligne(outil['prix'])}")
        restants = len(chaine) - len(a_payer)
        lignes += ["", "L'autre a une voie gratuite." if restants == 1 else f"Les {restants} autres ont une voie gratuite."]
    if limites:
        verbe = "est" if len(limites) == 1 else "sont"
        lignes[-1] += (
            f" Dans cette chaîne, {_compte(len(limites), 'outil')} {verbe} au tarif « {_nom(noms_tarifs[TARIF_GRATUIT_LIMITE])} » : "
            f"{_enumerer([_nom(outil['nom']) for outil in limites])}. Leur colonne « Prix » dit où s'arrête l'offre gratuite."
        )
    return lignes


def _cellule_liens(outil) -> str:
    morceaux = [f"[{_nom(_libelle_adresse(outil['lien']))}]({_adresse(outil['lien'])})"]
    morceaux += [f"[{_nom(lien['nom'])}]({_adresse(lien['url'])})" for lien in outil["liens"]]
    return SEPARATEUR_LIENS.join(morceaux)


def _libelle_adresse(adresse: str) -> str:
    return adresse.removeprefix("https://").rstrip("/")


def _adresse(adresse: str) -> str:
    return "".join(ENCODAGE_ADRESSE.get(caractere, caractere) for caractere in adresse)


def _en_ligne(texte: str) -> str:
    """Garde un texte sur une seule ligne Markdown : un retour à la ligne devient <br>."""
    return texte.replace("\r\n", "\n").replace("\r", "\n").replace("\n", "<br>")


def _cellule(texte: str) -> str:
    # GFM lit « \| » comme une barre, même dans du code entre accents graves.
    return _en_ligne(texte).replace("|", "\\|")


def _nom(texte: str) -> str:
    """Un nom court : sur une ligne, sans caractère qui ouvrirait une mise en forme."""
    resultat = " ".join(texte.split())
    for caractere in CARACTERES_A_ECHAPPER:
        resultat = resultat.replace(caractere, "\\" + caractere)
    return resultat


def _date_lisible(iso: str) -> str:
    annee, mois, jour = (int(morceau) for morceau in iso.split("-"))
    return f"{'1er' if jour == 1 else jour} {MOIS[mois - 1]} {annee}"


def _compte(nombre: int, mot: str) -> str:
    return f"{nombre} {mot}{'' if nombre == 1 else 's'}"


def _enumerer(noms: list) -> str:
    if len(noms) <= 1:
        return "".join(noms)
    return ", ".join(noms[:-1]) + " et " + noms[-1]
