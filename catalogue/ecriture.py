"""Écriture de guide/outils.md, et comparaison avec ce qui est déjà sur le disque."""

import os
import tempfile
from pathlib import Path


def ecrire_atomique(chemin: Path, texte: str) -> None:
    """Écrit dans un fichier temporaire voisin, puis le renomme : le fichier n'est jamais à moitié écrit."""
    chemin = Path(chemin)
    descripteur, temporaire = tempfile.mkstemp(dir=chemin.parent, prefix=f".{chemin.name}.", suffix=".tmp")
    try:
        with os.fdopen(descripteur, "w", encoding="utf-8", newline="\n") as fichier:
            fichier.write(texte)
            fichier.flush()
            os.fsync(fichier.fileno())
        os.replace(temporaire, chemin)
    except BaseException:
        Path(temporaire).unlink(missing_ok=True)
        raise


def est_a_jour(chemin: Path, texte_attendu: str) -> bool:
    try:
        actuel = Path(chemin).read_bytes().decode("utf-8")
    except FileNotFoundError:
        return False
    except UnicodeDecodeError:
        return False
    # Le dépôt a core.autocrlf=true : un clone sous Windows reçoit des \r\n qui ne changent rien au contenu.
    return _fins_de_ligne_unix(actuel) == _fins_de_ligne_unix(texte_attendu)


def _fins_de_ligne_unix(texte: str) -> str:
    return texte.replace("\r\n", "\n")
