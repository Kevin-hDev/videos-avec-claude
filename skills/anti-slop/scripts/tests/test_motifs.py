import tempfile
import unittest
from pathlib import Path

from motifs import FICHIER_MOTIFS, MotifsInvalides, charger_categories, lire_categories


def donnees_avec(**categorie):
    base = {"nom": "essai", "conseil": "Un conseil.", "motifs": ["mot"]}
    return {"version": 1, "categorie": [base | categorie]}


class TestMotifs(unittest.TestCase):
    def test_le_vrai_fichier_se_charge(self):
        categories = charger_categories(FICHIER_MOTIFS)
        self.assertGreater(len(categories), 10)
        self.assertTrue(all(c.motifs and c.conseil for c in categories))

    def test_les_motifs_ignorent_la_casse(self):
        categorie = lire_categories(donnees_avec(motifs=["cruciale"]), "essai")[0]
        self.assertTrue(categorie.motifs[0].search("CRUCIALE"))

    def test_version_inconnue_refusee(self):
        with self.assertRaisesRegex(MotifsInvalides, "version"):
            lire_categories({"version": 2, "categorie": []}, "essai")

    def test_aucune_categorie_refusee(self):
        with self.assertRaisesRegex(MotifsInvalides, "aucune catégorie"):
            lire_categories({"version": 1}, "essai")

    def test_motif_invalide_refuse_avec_son_nom(self):
        with self.assertRaisesRegex(MotifsInvalides, "essai.*invalide"):
            lire_categories(donnees_avec(motifs=["(non ferme"]), "essai")

    def test_categorie_sans_conseil_refusee(self):
        with self.assertRaisesRegex(MotifsInvalides, "sans conseil"):
            lire_categories(donnees_avec(conseil="  "), "essai")

    def test_categorie_sans_motif_refusee(self):
        with self.assertRaisesRegex(MotifsInvalides, "sans motifs"):
            lire_categories(donnees_avec(motifs=[]), "essai")

    def test_nom_invalide_refuse(self):
        with self.assertRaisesRegex(MotifsInvalides, "nom de catégorie invalide"):
            lire_categories(donnees_avec(nom="Avec Espace"), "essai")

    def test_categorie_en_double_refusee(self):
        donnees = donnees_avec()
        donnees["categorie"].append(dict(donnees["categorie"][0]))
        with self.assertRaisesRegex(MotifsInvalides, "en double"):
            lire_categories(donnees, "essai")

    def test_fichier_mal_forme_refuse(self):
        with tempfile.TemporaryDirectory() as dossier:
            fichier = Path(dossier) / "motifs.toml"
            fichier.write_text("version = = 1", encoding="utf-8")
            with self.assertRaisesRegex(MotifsInvalides, "illisible"):
                charger_categories(fichier)

    def test_fichier_absent_refuse(self):
        with self.assertRaisesRegex(MotifsInvalides, "illisible"):
            charger_categories(Path(tempfile.gettempdir()) / "absent-anti-slop.toml")


if __name__ == "__main__":
    unittest.main()
