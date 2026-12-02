"""Seul endroit du programme où les chemins du dépôt sont écrits."""

from pathlib import Path, PurePosixPath

RACINE = Path(__file__).resolve().parent.parent

CATALOGUE_RELATIF = PurePosixPath("docs/outils.json")
LOGOS_RELATIF = PurePosixPath("docs/logos")
GUIDE_RELATIF = PurePosixPath("guide/outils.md")
PROGRAMME_RELATIF = PurePosixPath("catalogue/generer_guide.py")

CATALOGUE = RACINE / CATALOGUE_RELATIF
DOSSIER_LOGOS = RACINE / LOGOS_RELATIF
GUIDE = RACINE / GUIDE_RELATIF

# Le champ « guide » de chaque outil désigne une page de ce dossier.
DOSSIER_GUIDE_RELATIF = GUIDE_RELATIF.parent


def chemin_affiche(chemin: Path) -> str:
    """Chemin relatif à la racine du dépôt, pour ne pas montrer celui de la machine."""
    try:
        return Path(chemin).resolve().relative_to(RACINE).as_posix()
    except ValueError:
        return Path(chemin).name
