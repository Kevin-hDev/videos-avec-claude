import tempfile
import unittest
from pathlib import Path
from unittest import mock

import emplacements
import lecture
from lecture import lire_catalogue
from tests.catalogue_exemple import catalogue_valide, preparer_dossier
from validation import ErreurCatalogue


class TestLecture(unittest.TestCase):
    def setUp(self):
        self._dossier = tempfile.TemporaryDirectory()
        self.catalogue, self.logos, _ = preparer_dossier(Path(self._dossier.name))

    def tearDown(self):
        self._dossier.cleanup()

    def _refuse(self, contenu: bytes, *morceaux):
        self.catalogue.write_bytes(contenu)
        with self.assertRaises(ErreurCatalogue) as contexte:
            lire_catalogue(self.catalogue, self.logos)
        for morceau in morceaux:
            self.assertIn(morceau, str(contexte.exception))

    def test_fichier_valide_lu(self):
        self.assertEqual(lire_catalogue(self.catalogue, self.logos), catalogue_valide())

    def test_vrai_catalogue_du_depot_valide(self):
        donnees = lire_catalogue(emplacements.CATALOGUE, emplacements.DOSSIER_LOGOS)
        self.assertGreater(len(donnees["outils"]), 0)

    def test_fichier_absent(self):
        self.catalogue.unlink()
        with self.assertRaises(ErreurCatalogue) as contexte:
            lire_catalogue(self.catalogue, self.logos)
        self.assertIn("introuvable", str(contexte.exception))

    def test_json_invalide_dit_ou(self):
        self._refuse(b'{"version": 1,\n "note": }', "ligne 2", "colonne")

    def test_cle_en_double_refusee(self):
        self._refuse(b'{"version": 1, "version": 1}', "deux fois", "version")

    def test_constante_non_standard_refusee(self):
        self._refuse(b'{"version": NaN}', "NaN")

    def test_fichier_qui_n_est_pas_en_utf8(self):
        self._refuse("{\"note\": \"é\"}".encode("latin-1"), "UTF-8")

    def test_fichier_trop_gros(self):
        with mock.patch.object(lecture, "TAILLE_MAX_OCTETS", 10):
            with self.assertRaises(ErreurCatalogue) as contexte:
                lire_catalogue(self.catalogue, self.logos)
        self.assertIn("abîmé", str(contexte.exception))

    def test_regles_appliquees_apres_lecture(self):
        self._refuse(b'{"version": 1}', "champ(s) manquant(s)")


if __name__ == "__main__":
    unittest.main()
