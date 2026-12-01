"""Repère les tics d'écriture d'IA dans des textes en français.

Usage, depuis la racine du projet :
  python -I .claude/skills/anti-slop/scripts/detecter_tics.py [--voix-off] FICHIER [FICHIER ...]
Codes de sortie : 0 aucune alerte, 1 au moins une alerte, 2 erreur (arguments, fichier ou motifs illisibles).
"""
import argparse
import io
import sys
from collections import Counter
from pathlib import Path

# Lancé avec « python -I », Python n'ajoute pas le dossier du script au chemin d'import :
# on l'ajoute nous-mêmes, il ne contient que le code de cette skill.
sys.path.insert(0, str(Path(__file__).resolve().parent))

from analyse import CONSEILS_GLOBAUX, Alerte, chercher_tics  # noqa: E402
from motifs import MotifsInvalides, charger_categories  # noqa: E402

# Un texte à relire (voix off, lettre, légende) pèse quelques dizaines de kilo-octets ;
# au-delà de 2 Mo, ce n'est plus un texte à relire mais une erreur de fichier.
TAILLE_MAX_OCTETS = 2_000_000
NOMBRE_MAX_FICHIERS = 50


class FichierIllisible(Exception):
    """Le fichier n'existe pas, est trop gros ou n'est pas du texte UTF-8."""


def lire_texte(chemin: Path) -> str:
    if not chemin.is_file():
        raise FichierIllisible(f"{chemin} : fichier introuvable")
    if chemin.stat().st_size > TAILLE_MAX_OCTETS:
        raise FichierIllisible(f"{chemin} : plus de {TAILLE_MAX_OCTETS} octets, ce n'est pas un texte à relire")
    try:
        return chemin.read_text(encoding="utf-8-sig")
    except UnicodeDecodeError as erreur:
        raise FichierIllisible(f"{chemin} : pas en UTF-8 (octet {erreur.start})") from erreur
    except OSError as erreur:
        raise FichierIllisible(f"{chemin} : lecture impossible ({erreur.strerror})") from erreur


def afficher_fichier(chemin: Path, alertes: list[Alerte]) -> None:
    if not alertes:
        print(f"{chemin} : aucune alerte")
        return
    print(f"{chemin} : {len(alertes)} alerte{'s' if len(alertes) > 1 else ''}")
    for a in alertes:
        print(f"  ligne {a.ligne}, col. {a.colonne}  {a.categorie:<22} « {a.extrait} »")


def afficher_conseils(total: Counter, conseils: dict[str, str]) -> None:
    print("\nConseils :")
    for categorie, nombre in sorted(total.items()):
        print(f"  {categorie} ({nombre}) : {conseils[categorie]}")


def main(argv: list[str]) -> int:
    lecteur = argparse.ArgumentParser(description="Repère les tics d'écriture d'IA dans des textes en français.")
    lecteur.add_argument("--voix-off", action="store_true",
                         help="ignore la syntaxe des textes de voix off : lignes #, [pause], {style}, [[mot|prononciation]]")
    lecteur.add_argument("fichiers", nargs="+", type=Path)
    try:
        arguments = lecteur.parse_args(argv)
    except SystemExit as sortie:
        return 0 if sortie.code == 0 else 2
    if len(arguments.fichiers) > NOMBRE_MAX_FICHIERS:
        print(f"Trop de fichiers : {NOMBRE_MAX_FICHIERS} au plus par appel.", file=sys.stderr)
        return 2
    try:
        categories = charger_categories()
    except MotifsInvalides as erreur:
        print(f"Détection impossible : {erreur}", file=sys.stderr)
        return 2
    conseils = {c.nom: c.conseil for c in categories} | CONSEILS_GLOBAUX
    total: Counter = Counter()
    en_erreur = False
    for chemin in arguments.fichiers:
        try:
            texte = lire_texte(chemin)
        except FichierIllisible as erreur:
            print(erreur, file=sys.stderr)
            en_erreur = True
            continue
        alertes = chercher_tics(texte, categories, arguments.voix_off)
        afficher_fichier(chemin, alertes)
        total.update(a.categorie for a in alertes)
    if total:
        afficher_conseils(total, conseils)
    if en_erreur:
        return 2
    return 1 if total else 0


if __name__ == "__main__":
    # Lancé avec « python -I », Python ignore PYTHONUTF8 : sans cela, la console Windows
    # refuserait d'afficher un émoji ou des guillemets cités dans un extrait.
    for flux in (sys.stdout, sys.stderr):
        if isinstance(flux, io.TextIOWrapper):
            flux.reconfigure(encoding="utf-8")
    sys.exit(main(sys.argv[1:]))
