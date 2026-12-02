"""Lecture de docs/outils.json : le fichier brut, puis ses règles."""

import json
from pathlib import Path

import emplacements
from validation import ErreurCatalogue, valider

# Le vrai fichier pèse quelques dizaines de kilo-octets : au-delà de cette borne, il est abîmé.
TAILLE_MAX_OCTETS = 2_000_000


def lire_catalogue(chemin: Path, dossier_logos: Path) -> dict:
    """Rend le catalogue validé, ou lève ErreurCatalogue avec toutes les erreurs trouvées."""
    nom = emplacements.chemin_affiche(chemin)
    try:
        taille = Path(chemin).stat().st_size
        if taille > TAILLE_MAX_OCTETS:
            raise ErreurCatalogue([f"{nom} pèse {taille} octets, au-delà de {TAILLE_MAX_OCTETS} : le fichier est sans doute abîmé."])
        octets = Path(chemin).read_bytes()
    except FileNotFoundError:
        raise ErreurCatalogue([f"{nom} est introuvable. Il doit se trouver à cet endroit du dépôt."]) from None
    except OSError as erreur:
        raise ErreurCatalogue([f"{nom} ne peut pas être lu : {erreur.strerror}."]) from erreur
    try:
        texte = octets.decode("utf-8")
    except UnicodeDecodeError as erreur:
        raise ErreurCatalogue([f"{nom} n'est pas en UTF-8 (octet {erreur.start}). Enregistre-le en UTF-8."]) from None
    donnees = _analyser_json(texte, nom)
    valider(donnees, dossier_logos)
    return donnees


def _analyser_json(texte: str, nom: str):
    try:
        return json.loads(texte, object_pairs_hook=_refuser_les_doublons, parse_constant=_refuser_constante)
    except json.JSONDecodeError as erreur:
        raise ErreurCatalogue([f"{nom}, ligne {erreur.lineno}, colonne {erreur.colno} : JSON invalide ({erreur.msg}). Corrige la ponctuation à cet endroit."]) from None
    except ValueError as erreur:
        raise ErreurCatalogue([f"{nom} : {erreur}"]) from None


def _refuser_les_doublons(paires):
    # json garde en silence la dernière valeur d'une clé répétée : on refuse pour ne rien perdre.
    objet = {}
    for cle, valeur in paires:
        if cle in objet:
            raise ValueError(f"la clé « {cle} » apparaît deux fois dans le même objet. Garde-la une seule fois.")
        objet[cle] = valeur
    return objet


def _refuser_constante(nom_constante):
    raise ValueError(f"la valeur {nom_constante} n'est pas du JSON standard. Remplace-la par un nombre ou par null.")
