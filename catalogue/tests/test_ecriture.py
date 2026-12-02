import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import ecriture
from ecriture import ecrire_atomique, est_a_jour

TEXTE = "# Titre\n\nUne ligne é | à.\n"


class TestEcritureAtomique(unittest.TestCase):
    def setUp(self):
        self._dossier = tempfile.TemporaryDirectory()
        self.dossier = Path(self._dossier.name)
        self.cible = self.dossier / "outils.md"

    def tearDown(self):
        self._dossier.cleanup()

    def test_ecrit_le_texte_en_utf8_avec_fins_de_ligne_unix(self):
        ecrire_atomique(self.cible, TEXTE)
        self.assertEqual(self.cible.read_bytes(), TEXTE.encode("utf-8"))

    def test_remplace_un_fichier_existant(self):
        self.cible.write_text("ancien", encoding="utf-8")
        ecrire_atomique(self.cible, TEXTE)
        self.assertEqual(self.cible.read_text(encoding="utf-8"), TEXTE)

    def test_ne_laisse_aucun_fichier_temporaire(self):
        ecrire_atomique(self.cible, TEXTE)
        self.assertEqual(os.listdir(self.dossier), ["outils.md"])

    def test_echec_du_renommage_garde_l_ancien_fichier(self):
        self.cible.write_text("ancien", encoding="utf-8")
        with mock.patch.object(ecriture.os, "replace", side_effect=PermissionError("verrouillé")):
            with self.assertRaises(PermissionError):
                ecrire_atomique(self.cible, TEXTE)
        self.assertEqual(self.cible.read_text(encoding="utf-8"), "ancien")
        self.assertEqual(os.listdir(self.dossier), ["outils.md"])


class TestEstAJour(unittest.TestCase):
    def setUp(self):
        self._dossier = tempfile.TemporaryDirectory()
        self.cible = Path(self._dossier.name) / "outils.md"

    def tearDown(self):
        self._dossier.cleanup()

    def test_meme_texte(self):
        self.cible.write_bytes(TEXTE.encode("utf-8"))
        self.assertTrue(est_a_jour(self.cible, TEXTE))

    def test_meme_texte_avec_fins_de_ligne_windows(self):
        self.cible.write_bytes(TEXTE.replace("\n", "\r\n").encode("utf-8"))
        self.assertTrue(est_a_jour(self.cible, TEXTE))

    def test_texte_different(self):
        self.cible.write_bytes(TEXTE.replace("Titre", "Autre").encode("utf-8"))
        self.assertFalse(est_a_jour(self.cible, TEXTE))

    def test_fichier_absent(self):
        self.assertFalse(est_a_jour(self.cible, TEXTE))

    def test_fichier_illisible(self):
        self.cible.write_bytes(b"\xff\xfe\x00")
        self.assertFalse(est_a_jour(self.cible, TEXTE))


if __name__ == "__main__":
    unittest.main()
