import io
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

import detecter_tics


def lancer(*arguments):
    sortie, erreurs = io.StringIO(), io.StringIO()
    with redirect_stdout(sortie), redirect_stderr(erreurs):
        code = detecter_tics.main([str(a) for a in arguments])
    return code, sortie.getvalue(), erreurs.getvalue()


class TestDetecterTics(unittest.TestCase):
    def setUp(self):
        self.dossier = tempfile.TemporaryDirectory()
        self.racine = Path(self.dossier.name)

    def tearDown(self):
        self.dossier.cleanup()

    def fichier(self, nom, contenu):
        chemin = self.racine / nom
        if isinstance(contenu, bytes):
            chemin.write_bytes(contenu)
        else:
            chemin.write_text(contenu, encoding="utf-8")
        return chemin

    def test_texte_propre_code_0(self):
        code, sortie, _ = lancer(self.fichier("propre.txt", "Je prépare 120 colis par heure.\n"))
        self.assertEqual(code, 0)
        self.assertIn("aucune alerte", sortie)
        self.assertNotIn("Conseils", sortie)

    def test_texte_avec_tics_code_1_et_conseils(self):
        code, sortie, _ = lancer(self.fichier("tics.txt", "Une étape cruciale — vraiment.\n"))
        self.assertEqual(code, 1)
        self.assertIn("2 alertes", sortie)
        self.assertIn("ligne 1, col. 11", sortie)
        self.assertIn("vocabulaire-ia (1) :", sortie)
        self.assertIn("tiret-long (1) :", sortie)

    def test_option_voix_off(self):
        texte = self.fichier("voix.txt", "# note\n[pause 1s]\nTrois camions partent chaque nuit.\n")
        self.assertEqual(lancer(texte)[0], 1)
        self.assertEqual(lancer("--voix-off", texte)[0], 0)

    def test_marque_d_ordre_utf8_acceptee(self):
        code, sortie, _ = lancer(self.fichier("bom.txt", "﻿Trois camions.\n".encode("utf-8")))
        self.assertEqual(code, 0)
        self.assertIn("aucune alerte", sortie)

    def test_fichier_absent_code_2(self):
        code, _, erreurs = lancer(self.racine / "absent.txt")
        self.assertEqual(code, 2)
        self.assertIn("introuvable", erreurs)

    def test_fichier_pas_en_utf8_code_2(self):
        code, _, erreurs = lancer(self.fichier("latin1.txt", "étape".encode("latin-1")))
        self.assertEqual(code, 2)
        self.assertIn("pas en UTF-8", erreurs)

    def test_fichier_trop_gros_code_2(self):
        gros = self.fichier("gros.txt", "a" * (detecter_tics.TAILLE_MAX_OCTETS + 1))
        code, _, erreurs = lancer(gros)
        self.assertEqual(code, 2)
        self.assertIn("octets", erreurs)

    def test_une_erreur_n_empeche_pas_les_autres_fichiers(self):
        code, sortie, _ = lancer(self.racine / "absent.txt", self.fichier("bon.txt", "Trois camions.\n"))
        self.assertEqual(code, 2)
        self.assertIn("bon.txt : aucune alerte", sortie)

    def test_trop_de_fichiers_code_2(self):
        chemins = [self.racine / f"f{i}.txt" for i in range(detecter_tics.NOMBRE_MAX_FICHIERS + 1)]
        code, _, erreurs = lancer(*chemins)
        self.assertEqual(code, 2)
        self.assertIn("Trop de fichiers", erreurs)

    def test_sans_argument_code_2(self):
        self.assertEqual(lancer()[0], 2)


if __name__ == "__main__":
    unittest.main()
