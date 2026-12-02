"""Fabrique guide/outils.md à partir de docs/outils.json.

Lancement depuis la racine du dépôt :
    python catalogue/generer_guide.py              fabrique le guide
    python catalogue/generer_guide.py --verifier   contrôle seulement qu'il est à jour
"""

import argparse
import sys
from pathlib import Path

import emplacements
from ecriture import ecrire_atomique, est_a_jour
from fabrication import fabriquer_guide
from lecture import lire_catalogue
from validation import ErreurCatalogue

CODE_REUSSITE = 0
CODE_PAS_A_JOUR = 1
CODE_CATALOGUE_INVALIDE = 2
CODE_ECRITURE_IMPOSSIBLE = 3


def principal(
    arguments=None,
    catalogue: Path = emplacements.CATALOGUE,
    dossier_logos: Path = emplacements.DOSSIER_LOGOS,
    guide: Path = emplacements.GUIDE,
) -> int:
    options = _lire_options(arguments)
    nom_catalogue = emplacements.chemin_affiche(catalogue)
    nom_guide = emplacements.chemin_affiche(guide)
    try:
        donnees = lire_catalogue(catalogue, dossier_logos)
    except ErreurCatalogue as erreur:
        print(f"{nom_catalogue} n'est pas valide ; rien n'a été écrit.", file=sys.stderr)
        for ligne in erreur.erreurs:
            print(f"- {ligne}", file=sys.stderr)
        return CODE_CATALOGUE_INVALIDE
    texte = fabriquer_guide(donnees)

    if options.verifier:
        if est_a_jour(guide, texte):
            print(f"{nom_guide} est à jour.")
            return CODE_REUSSITE
        print(f"{nom_guide} n'est pas à jour : lance python {emplacements.PROGRAMME_RELATIF}.", file=sys.stderr)
        return CODE_PAS_A_JOUR

    try:
        ecrire_atomique(guide, texte)
    except OSError as erreur:
        print(f"{nom_guide} n'a pas pu être écrit ({erreur.strerror}) ; l'ancien fichier est intact.", file=sys.stderr)
        return CODE_ECRITURE_IMPOSSIBLE
    print(f"{nom_guide} fabriqué : {len(donnees['outils'])} outils.")
    return CODE_REUSSITE


def _lire_options(arguments):
    parseur = argparse.ArgumentParser(description=f"Fabrique {emplacements.GUIDE_RELATIF} à partir de {emplacements.CATALOGUE_RELATIF}.")
    parseur.add_argument("--verifier", action="store_true", help="n'écrit rien ; sort avec le code 1 si le guide n'est pas à jour")
    return parseur.parse_args(arguments)


if __name__ == "__main__":
    # Une console Windows qui n'est pas en UTF-8 ne doit pas faire planter l'affichage d'un message.
    sys.stdout.reconfigure(errors="backslashreplace")
    sys.stderr.reconfigure(errors="backslashreplace")
    sys.exit(principal())
