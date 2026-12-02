"""Un petit catalogue valide, au format de docs/outils.json, et son dossier, pour les tests."""

import copy
import json
from pathlib import Path

from validation import CHAMPS_OUTIL


def _outil(**valeurs):
    defauts = {
        "id": "outil", "nom": "Outil", "categorie": "base", "statut": "chaine", "etapes": [1],
        "role": "Sert à quelque chose.", "detail": "Un détail.", "lien": "https://exemple.org",
        "liens": [], "tarif": "gratuit", "prix": "Gratuit.", "licence": "MIT.", "note": None,
        "logo": None, "couleur": None, "guide": "guide/01-a.md", "verifie_le": "2026-12-02",
    }
    defauts.update(valeurs)
    return {champ: defauts[champ] for champ in CHAMPS_OUTIL}


_CATALOGUE = {
    "version": 1,
    "note": "Catalogue d'essai.",
    "depot": "https://github.com/exemple/depot",
    "categories": [
        {"id": "base", "nom": "La base", "resume": "Ce qui s'installe d'abord."},
        {"id": "montage", "nom": "Montage", "resume": "Monter la vidéo."},
        {"id": "vide", "nom": "Famille vide", "resume": "Aucun outil ici."},
    ],
    "statuts": [
        {"id": "video", "nom": "Dans la vidéo", "resume": "Nommé dans la vidéo."},
        {"id": "chaine", "nom": "Dans la chaîne", "resume": "A servi."},
        {"id": "atelier", "nom": "Pour aller plus loin", "resume": "Pour d'autres vidéos."},
        {"id": "autre", "nom": "Autre voie", "resume": "Essayé, pas gardé."},
    ],
    "tarifs": [
        {"id": "gratuit", "nom": "Gratuit"},
        {"id": "gratuit-limite", "nom": "Gratuit limité"},
        {"id": "usage", "nom": "À l'usage"},
        {"id": "payant", "nom": "Payant"},
    ],
    "outils": [
        _outil(id="alpha", nom="Alpha", statut="video", etapes=[1, 2], tarif="payant", prix="10 $ par mois.",
               logo="alpha", couleur="#112233", liens=[{"nom": "Prix", "url": "https://exemple.org/prix"}],
               verifie_le="2026-12-01"),
        _outil(id="beta", nom="Beta", categorie="montage", etapes=[5], tarif="gratuit-limite",
               role="Coupe a | b.", detail="Ligne 1\nligne 2.", lien="https://exemple.org/page_(1)",
               guide="guide/05-montage.md"),
        _outil(id="gamma", nom="Gamma", categorie="montage", statut="autre", etapes=[],
               note="À notre essai, rien n'est sorti. On fait autrement.", guide="guide/08-b.md"),
        _outil(id="delta", nom="Delta", etapes=[], tarif="usage", prix="Un centime par appel."),
    ],
}

LOGOS_EXEMPLE = ("alpha",)


def catalogue_valide() -> dict:
    return copy.deepcopy(_CATALOGUE)


def preparer_dossier(racine: Path, donnees=None):
    """Écrit docs/outils.json et docs/logos/ dans un dossier d'essai ; rend (catalogue, logos, guide)."""
    racine = Path(racine)
    dossier_logos = racine / "docs" / "logos"
    dossier_logos.mkdir(parents=True)
    (racine / "guide").mkdir()
    for logo in LOGOS_EXEMPLE:
        (dossier_logos / f"{logo}.svg").write_text("<svg/>", encoding="utf-8")
    catalogue = racine / "docs" / "outils.json"
    contenu = catalogue_valide() if donnees is None else donnees
    catalogue.write_text(json.dumps(contenu, ensure_ascii=False, indent=2), encoding="utf-8")
    return catalogue, dossier_logos, racine / "guide" / "outils.md"
