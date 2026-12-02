import re
import unittest

import emplacements
from fabrication import COLONNES, fabriquer_guide
from lecture import lire_catalogue
from tests.catalogue_exemple import catalogue_valide

BARRE_NON_ECHAPPEE = re.compile(r"(?<!\\)\|")


def _ligne_du_tableau(texte, nom):
    return next(ligne for ligne in texte.splitlines() if ligne.startswith(f"| {nom} |"))


class TestFabrication(unittest.TestCase):
    def setUp(self):
        self.texte = fabriquer_guide(catalogue_valide())

    # Stabilité

    def test_deux_fabrications_identiques(self):
        self.assertEqual(fabriquer_guide(catalogue_valide()), self.texte)

    def test_vrai_catalogue_stable(self):
        donnees = lire_catalogue(emplacements.CATALOGUE, emplacements.DOSSIER_LOGOS)
        self.assertEqual(fabriquer_guide(donnees), fabriquer_guide(lire_catalogue(emplacements.CATALOGUE, emplacements.DOSSIER_LOGOS)))

    def test_sortie_suit_l_entree(self):
        donnees = catalogue_valide()
        donnees["outils"][0]["prix"] = "11 $ par mois."
        self.assertNotEqual(fabriquer_guide(donnees), self.texte)
        self.assertIn("11 $ par mois.", fabriquer_guide(donnees))

    def test_fins_de_ligne_unix_et_derniere_ligne_terminee(self):
        self.assertNotIn("\r", self.texte)
        self.assertTrue(self.texte.endswith("\n"))
        self.assertFalse(self.texte.endswith("\n\n"))

    # En-tête

    def test_entete_dit_que_le_fichier_est_fabrique(self):
        debut = "\n".join(self.texte.splitlines()[:4])
        self.assertIn("fabriqué", debut)
        self.assertIn(f"`{emplacements.CATALOGUE_RELATIF}`", debut)

    def test_legende_des_statuts(self):
        for nom in ("Dans la vidéo", "Dans la chaîne", "Pour aller plus loin", "Autre voie"):
            self.assertIn(f"- **{nom}.**", self.texte)

    # Tableaux

    def test_un_tableau_par_famille_non_vide(self):
        self.assertIn("## La base", self.texte)
        self.assertIn("## Montage", self.texte)
        self.assertNotIn("Famille vide", self.texte)

    def test_barre_verticale_echappee(self):
        ligne = _ligne_du_tableau(self.texte, "Beta")
        self.assertIn("Coupe a \\| b.", ligne)

    def test_retour_a_la_ligne_dans_une_cellule(self):
        donnees = catalogue_valide()
        donnees["outils"][1]["licence"] = "MIT\npour le code | GPL ailleurs."
        ligne = _ligne_du_tableau(fabriquer_guide(donnees), "Beta")
        self.assertIn("MIT<br>pour le code \\| GPL ailleurs.", ligne)

    def test_chaque_ligne_de_tableau_a_le_bon_nombre_de_colonnes(self):
        donnees = catalogue_valide()
        donnees["outils"][1]["licence"] = "a | b\nc | d"
        lignes = [ligne for ligne in fabriquer_guide(donnees).splitlines() if ligne.startswith("|")]
        self.assertTrue(lignes)
        for ligne in lignes:
            self.assertEqual(len(BARRE_NON_ECHAPPEE.findall(ligne)), len(COLONNES) + 1, ligne)

    def test_parentheses_de_l_adresse_encodees(self):
        self.assertIn("(https://exemple.org/page_%281%29)", _ligne_du_tableau(self.texte, "Beta"))

    def test_statut_lisible_dans_le_tableau(self):
        self.assertIn("| Gamma | Autre voie |", self.texte)

    def test_liens_secondaires_dans_la_cellule(self):
        self.assertIn("[exemple.org](https://exemple.org) · [Prix](https://exemple.org/prix)", self.texte)

    def test_dates_en_toutes_lettres(self):
        self.assertIn("| 1er décembre 2026 |", _ligne_du_tableau(self.texte, "Alpha"))
        self.assertIn("| 2 décembre 2026 |", _ligne_du_tableau(self.texte, "Beta"))

    def test_nom_avec_asterisque_echappe(self):
        donnees = catalogue_valide()
        donnees["outils"][0]["nom"] = "Al*pha"
        self.assertIn("| Al\\*pha |", fabriquer_guide(donnees))

    # Listes sous les tableaux

    def test_detail_et_page_du_guide_relative(self):
        self.assertIn("- **Alpha.** Un détail. Page du guide : [01-a.md](01-a.md).", self.texte)

    def test_retour_a_la_ligne_dans_le_detail(self):
        self.assertIn("- **Beta.** Ligne 1<br>ligne 2.", self.texte)

    def test_note_des_autres_voies(self):
        section = self.texte.split("### Les autres voies")[1]
        self.assertIn("- **Gamma.** À notre essai, rien n'est sorti. On fait autrement.", section)

    def test_pas_de_section_autres_voies_sans_note(self):
        base = self.texte.split("## La base")[1].split("## Montage")[0]
        self.assertNotIn("Les autres voies", base)

    # Ce que tu peux faire sans payer

    def test_compte_par_tarif(self):
        fin = self.texte.split("## Ce que tu peux faire sans payer")[1]
        self.assertIn("- **Gratuit** : 1 outil, Gamma.", fin)
        self.assertIn("- **Gratuit limité** : 1 outil, Beta.", fin)
        self.assertIn("- **À l'usage** : 1 outil, Delta.", fin)
        self.assertIn("- **Payant** : 1 outil, Alpha.", fin)

    def test_outils_a_payer_dans_la_chaine(self):
        fin = self.texte.split("## Ce que tu peux faire sans payer")[1]
        self.assertIn("« Dans la vidéo » et « Dans la chaîne » (3 outils), 2 outils se paient :", fin)
        self.assertIn("- **Alpha** (Payant). 10 $ par mois.", fin)
        self.assertIn("- **Delta** (À l'usage). Un centime par appel.", fin)
        self.assertIn("L'autre a une voie gratuite. Dans cette chaîne, 1 outil est au tarif « Gratuit limité » : Beta.", fin)

    def test_chaine_entierement_gratuite(self):
        donnees = catalogue_valide()
        for outil in donnees["outils"]:
            outil["tarif"] = "gratuit"
        fin = fabriquer_guide(donnees).split("## Ce que tu peux faire sans payer")[1]
        self.assertIn("(3 outils), aucun outil ne se paie.", fin)


if __name__ == "__main__":
    unittest.main()
