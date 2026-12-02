import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

import emplacements
import generer_guide
from tests.catalogue_exemple import catalogue_valide, preparer_dossier


class TestGenererGuide(unittest.TestCase):
    def setUp(self):
        self._dossier = tempfile.TemporaryDirectory()
        self.catalogue, self.logos, self.guide = preparer_dossier(Path(self._dossier.name))

    def tearDown(self):
        self._dossier.cleanup()

    def _lancer(self, *arguments):
        sortie, erreurs = io.StringIO(), io.StringIO()
        with redirect_stdout(sortie), redirect_stderr(erreurs):
            code = generer_guide.principal(list(arguments), self.catalogue, self.logos, self.guide)
        return code, sortie.getvalue(), erreurs.getvalue()

    def _abimer_le_catalogue(self):
        donnees = catalogue_valide()
        donnees["outils"][0]["lien"] = "http://exemple.org"
        self.catalogue.write_text(json.dumps(donnees, ensure_ascii=False), encoding="utf-8")

    def test_fabrique_le_guide(self):
        code, sortie, _ = self._lancer()
        self.assertEqual(code, generer_guide.CODE_REUSSITE)
        self.assertTrue(self.guide.read_text(encoding="utf-8").startswith("# Tous les outils"))
        self.assertIn("4 outils", sortie)

    def test_deux_lancements_donnent_le_meme_fichier(self):
        self._lancer()
        premier = self.guide.read_bytes()
        self._lancer()
        self.assertEqual(self.guide.read_bytes(), premier)

    def test_verifier_juste_apres_fabrication(self):
        self._lancer()
        code, sortie, _ = self._lancer("--verifier")
        self.assertEqual(code, generer_guide.CODE_REUSSITE)
        self.assertIn("à jour", sortie)

    def test_verifier_guide_retouche(self):
        self._lancer()
        retouche = self.guide.read_text(encoding="utf-8") + "Une ligne ajoutée à la main.\n"
        self.guide.write_text(retouche, encoding="utf-8")
        code, _, erreurs = self._lancer("--verifier")
        self.assertEqual(code, generer_guide.CODE_PAS_A_JOUR)
        self.assertIn("pas à jour", erreurs)
        self.assertEqual(self.guide.read_text(encoding="utf-8"), retouche)

    def test_verifier_catalogue_change(self):
        self._lancer()
        donnees = catalogue_valide()
        donnees["outils"][0]["prix"] = "12 $ par mois."
        self.catalogue.write_text(json.dumps(donnees, ensure_ascii=False), encoding="utf-8")
        self.assertEqual(self._lancer("--verifier")[0], generer_guide.CODE_PAS_A_JOUR)

    def test_verifier_sans_guide_n_ecrit_rien(self):
        code, _, _ = self._lancer("--verifier")
        self.assertEqual(code, generer_guide.CODE_PAS_A_JOUR)
        self.assertFalse(self.guide.exists())

    def test_catalogue_invalide_n_ecrit_rien(self):
        self._abimer_le_catalogue()
        code, _, erreurs = self._lancer()
        self.assertEqual(code, generer_guide.CODE_CATALOGUE_INVALIDE)
        self.assertIn("« alpha », champ « lien »", erreurs)
        self.assertFalse(self.guide.exists())

    def test_catalogue_invalide_garde_l_ancien_guide(self):
        self._lancer()
        ancien = self.guide.read_bytes()
        self._abimer_le_catalogue()
        self.assertEqual(self._lancer()[0], generer_guide.CODE_CATALOGUE_INVALIDE)
        self.assertEqual(self.guide.read_bytes(), ancien)

    def test_ecriture_impossible(self):
        with mock.patch.object(generer_guide, "ecrire_atomique", side_effect=PermissionError(13, "Accès refusé")):
            code, _, erreurs = self._lancer()
        self.assertEqual(code, generer_guide.CODE_ECRITURE_IMPOSSIBLE)
        self.assertIn("Accès refusé", erreurs)


class TestGuideDuDepot(unittest.TestCase):
    def test_le_guide_du_depot_est_a_jour(self):
        """Le guide publié doit correspondre au catalogue : sinon, relance le programme."""
        programme = emplacements.RACINE / emplacements.PROGRAMME_RELATIF
        environnement = {**os.environ, "PYTHONIOENCODING": "utf-8", "PYTHONDONTWRITEBYTECODE": "1"}
        resultat = subprocess.run(
            [sys.executable, "-B", str(programme), "--verifier"],
            capture_output=True, text=True, encoding="utf-8", env=environnement, timeout=60,
        )
        self.assertEqual(resultat.returncode, generer_guide.CODE_REUSSITE, resultat.stderr)


if __name__ == "__main__":
    unittest.main()
