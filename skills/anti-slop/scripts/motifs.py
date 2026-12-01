"""Lecture et contrôle de motifs.toml, la liste des tics repérés automatiquement."""
import re
import tomllib
from dataclasses import dataclass
from pathlib import Path

FICHIER_MOTIFS = Path(__file__).resolve().parent / "motifs.toml"
VERSION_ATTENDUE = 1
NOM_VALIDE = re.compile(r"^[a-z][a-z-]{1,40}$")
DRAPEAUX = re.IGNORECASE | re.MULTILINE


class MotifsInvalides(Exception):
    """motifs.toml est illisible ou mal formé : la détection ne peut pas tourner."""


@dataclass(frozen=True)
class Categorie:
    nom: str
    conseil: str
    motifs: tuple[re.Pattern, ...]


def charger_categories(fichier: Path = FICHIER_MOTIFS) -> tuple[Categorie, ...]:
    try:
        donnees = tomllib.loads(fichier.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, tomllib.TOMLDecodeError) as erreur:
        raise MotifsInvalides(f"{fichier.name} illisible : {erreur}") from erreur
    return lire_categories(donnees, fichier.name)


def lire_categories(donnees: dict, origine: str) -> tuple[Categorie, ...]:
    # Une catégorie mal formée bloque tout : la passer en silence ferait croire
    # qu'un texte est propre alors qu'une partie des tics n'a pas été cherchée.
    if donnees.get("version") != VERSION_ATTENDUE:
        raise MotifsInvalides(f"{origine} : version {donnees.get('version')!r}, attendue {VERSION_ATTENDUE}")
    brutes = donnees.get("categorie")
    if not isinstance(brutes, list) or not brutes:
        raise MotifsInvalides(f"{origine} : aucune catégorie")
    categories = []
    noms_vus = set()
    for brute in brutes:
        categorie = lire_categorie(brute, origine)
        if categorie.nom in noms_vus:
            raise MotifsInvalides(f"{origine} : catégorie « {categorie.nom} » en double")
        noms_vus.add(categorie.nom)
        categories.append(categorie)
    return tuple(categories)


def lire_categorie(brute: dict, origine: str) -> Categorie:
    nom = brute.get("nom")
    if not isinstance(nom, str) or not NOM_VALIDE.match(nom):
        raise MotifsInvalides(f"{origine} : nom de catégorie invalide {nom!r}")
    conseil = brute.get("conseil")
    if not isinstance(conseil, str) or not conseil.strip():
        raise MotifsInvalides(f"{origine} : catégorie « {nom} » sans conseil")
    textes = brute.get("motifs")
    if not isinstance(textes, list) or not textes or not all(isinstance(t, str) and t for t in textes):
        raise MotifsInvalides(f"{origine} : catégorie « {nom} » sans motifs valides")
    compiles = []
    for texte in textes:
        try:
            compiles.append(re.compile(texte, DRAPEAUX))
        except re.error as erreur:
            raise MotifsInvalides(f"{origine} : catégorie « {nom} », motif {texte!r} invalide : {erreur}") from erreur
    return Categorie(nom=nom, conseil=conseil.strip(), motifs=tuple(compiles))
