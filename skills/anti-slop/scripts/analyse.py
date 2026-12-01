"""Recherche des tics dans un texte : du calcul pur, sans accès au disque."""
import re
from bisect import bisect_right
from dataclasses import dataclass

from motifs import Categorie

# Un caractère remplacé par un seul autre : les positions du texte préparé
# restent celles du texte d'origine, ce qui permet d'en citer l'extrait exact.
NORMALISATION = str.maketrans({"’": "'", "‘": "'", "ʼ": "'", " ": " ", " ": " "})
LONGUEUR_EXTRAIT = 60
DEBUT_A_SAUTER = " \t\n.!?,;:"

# Syntaxe de texte de voix off reconnue avec --voix-off (lignes #, [pause], {style} en début
# de ligne, [[mot|prononciation]]) : elle n'est jamais prononcée, et sans ce masque les
# crochets passeraient pour des trous à remplir.
SYNTAXE_VOIX_OFF = (
    re.compile(r"^[ \t]*#.*$", re.MULTILINE),
    re.compile(r"\[pause[^\]\n]*\]", re.IGNORECASE),
    re.compile(r"^[ \t]*\{[^}\n]*\}", re.MULTILINE),
    re.compile(r"\[\[[^\]\n|]*\|[^\]\n]*\]\]"),
)

APOSTROPHES_MELANGEES = "apostrophes-melangees"
CONSEILS_GLOBAUX = {
    APOSTROPHES_MELANGEES: "Apostrophes droites ' et courbes ’ mélangées : signe d'un texte recollé. "
                           "Tu choisis une seule forme pour tout le texte.",
}


@dataclass(frozen=True)
class Alerte:
    ligne: int
    colonne: int
    categorie: str
    extrait: str


def chercher_tics(texte: str, categories: tuple[Categorie, ...], voix_off: bool = False) -> list[Alerte]:
    cible = preparer(texte, voix_off)
    debuts_lignes = [0] + [i + 1 for i, c in enumerate(texte) if c == "\n"]
    trouvees: dict[tuple[str, int], Alerte] = {}
    for categorie in categories:
        for motif in categorie.motifs:
            for trouve in motif.finditer(cible):
                debut = debut_utile(cible, trouve.start(), trouve.end())
                cle = (categorie.nom, debut)
                if debut < trouve.end() and cle not in trouvees:
                    trouvees[cle] = alerte(texte, debuts_lignes, debut, trouve.end(), categorie.nom)
    alertes = list(trouvees.values()) + verifier_apostrophes(texte, debuts_lignes)
    return sorted(alertes, key=lambda a: (a.ligne, a.colonne, a.categorie))


def preparer(texte: str, voix_off: bool) -> str:
    cible = texte.translate(NORMALISATION)
    if voix_off:
        for syntaxe in SYNTAXE_VOIX_OFF:
            cible = syntaxe.sub(lambda trouve: " " * len(trouve.group()), cible)
    return cible


def debut_utile(cible: str, debut: int, fin: int) -> int:
    # Certains motifs commencent par la ponctuation qui précède le tic : l'extrait
    # et la colonne doivent montrer le tic lui-même.
    while debut < fin and cible[debut] in DEBUT_A_SAUTER:
        debut += 1
    return debut


def alerte(texte: str, debuts_lignes: list[int], debut: int, fin: int, categorie: str) -> Alerte:
    numero = bisect_right(debuts_lignes, debut)
    extrait = texte[debut:fin].replace("\n", " ")
    if len(extrait) > LONGUEUR_EXTRAIT:
        extrait = extrait[:LONGUEUR_EXTRAIT] + "…"
    return Alerte(ligne=numero, colonne=debut - debuts_lignes[numero - 1] + 1, categorie=categorie, extrait=extrait)


def verifier_apostrophes(texte: str, debuts_lignes: list[int]) -> list[Alerte]:
    droites, courbes = texte.count("'"), texte.count("’")
    if not droites or not courbes:
        return []
    minoritaire = "'" if droites < courbes else "’"
    position = texte.index(minoritaire)
    return [alerte(texte, debuts_lignes, position, position + 1, APOSTROPHES_MELANGEES)]
