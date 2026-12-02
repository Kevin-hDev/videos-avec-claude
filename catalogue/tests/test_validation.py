import tempfile
import unittest
from pathlib import Path

from tests.catalogue_exemple import catalogue_valide, preparer_dossier
from validation import ErreurCatalogue, valider


def _outil(donnees, ident):
    return next(outil for outil in donnees["outils"] if outil["id"] == ident)


class TestValidation(unittest.TestCase):
    def setUp(self):
        self._dossier = tempfile.TemporaryDirectory()
        _, self.logos, _ = preparer_dossier(Path(self._dossier.name))

    def tearDown(self):
        self._dossier.cleanup()

    def _erreurs(self, modifier):
        donnees = catalogue_valide()
        modifier(donnees)
        with self.assertRaises(ErreurCatalogue) as contexte:
            valider(donnees, self.logos)
        return "\n".join(contexte.exception.erreurs)

    def _refuse(self, modifier, *morceaux_attendus):
        texte = self._erreurs(modifier)
        for morceau in morceaux_attendus:
            self.assertIn(morceau, texte)
        return texte

    def _refuse_champ(self, ident, champ, valeur, *morceaux):
        def modifier(donnees):
            _outil(donnees, ident)[champ] = valeur
        return self._refuse(modifier, f"« {ident} »", f"champ « {champ} »", *morceaux)

    # Fichier valide

    def test_catalogue_valide_accepte(self):
        valider(catalogue_valide(), self.logos)

    def test_etapes_vides_acceptees(self):
        donnees = catalogue_valide()
        self.assertEqual(_outil(donnees, "gamma")["etapes"], [])
        valider(donnees, self.logos)

    def test_page_du_guide_pas_encore_ecrite_acceptee(self):
        donnees = catalogue_valide()
        _outil(donnees, "beta")["guide"] = "guide/07-page-a-venir.md"
        valider(donnees, self.logos)

    # Structure des outils

    def test_champ_manquant(self):
        self._refuse(lambda d: _outil(d, "beta").pop("prix"), "« beta »", "manquant", "prix")

    def test_champ_inconnu(self):
        self._refuse(lambda d: _outil(d, "beta").update(licene="MIT"), "« beta »", "inconnu", "licene")

    def test_champs_dans_le_desordre(self):
        def modifier(donnees):
            outil = donnees["outils"][1]
            donnees["outils"][1] = {"nom": outil["nom"], **{k: v for k, v in outil.items() if k != "nom"}}
        self._refuse(modifier, "« beta »", "ordre")

    def test_outil_qui_n_est_pas_un_objet(self):
        self._refuse(lambda d: d["outils"].append("texte"), "Outil n° 5", "objet")

    def test_plusieurs_erreurs_dites_ensemble(self):
        def modifier(donnees):
            _outil(donnees, "alpha")["lien"] = "http://exemple.org"
            _outil(donnees, "delta")["couleur"] = "rouge"
        self._refuse(modifier, "« alpha », champ « lien »", "« delta », champ « couleur »")

    # Identifiants

    # Quand l'identifiant lui-même est faux, l'outil se reconnaît à son numéro dans la liste.

    def test_identifiant_en_double(self):
        self._refuse(lambda d: _outil(d, "delta").update(id="alpha"), "Outil n° 4", "champ « id »", "déjà pris")

    def test_identifiant_mal_forme(self):
        self._refuse(lambda d: _outil(d, "delta").update(id="Mon Outil"), "Outil n° 4", "champ « id »", "minuscules")

    def test_categorie_inconnue(self):
        self._refuse_champ("alpha", "categorie", "inconnue", "Choisis parmi : base, montage, vide")

    def test_statut_inconnu(self):
        self._refuse_champ("alpha", "statut", "perdu", "Choisis parmi")

    def test_tarif_inconnu(self):
        self._refuse_champ("alpha", "tarif", "offert", "Choisis parmi")

    # Étapes

    def test_etape_zero_refusee(self):
        self._refuse_champ("alpha", "etapes", [0, 2], "de 1 à 6")

    def test_etape_sept_refusee(self):
        self._refuse_champ("alpha", "etapes", [7], "de 1 à 6")

    def test_etape_booleenne_refusee(self):
        self._refuse_champ("alpha", "etapes", [True], "de 1 à 6")

    def test_etape_en_double_refusee(self):
        self._refuse_champ("alpha", "etapes", [5, 5], "deux fois")

    def test_etapes_hors_liste_refusees(self):
        self._refuse_champ("alpha", "etapes", "5", "liste")

    # Textes

    def test_texte_qui_n_est_pas_une_chaine(self):
        self._refuse_champ("alpha", "role", 3, "texte non vide")

    def test_texte_vide(self):
        self._refuse_champ("alpha", "detail", "   ", "texte non vide")

    def test_texte_trop_long(self):
        self._refuse_champ("alpha", "licence", "x" * 2001, "Raccourcis")

    def test_caractere_de_controle(self):
        self._refuse_champ("alpha", "prix", "Gratuit\x07.", "caractère de contrôle")

    # Adresses

    def test_lien_sans_https(self):
        self._refuse_champ("alpha", "lien", "http://exemple.org", "https://")

    def test_lien_avec_espace(self):
        self._refuse_champ("alpha", "lien", "https://exemple.org/une page", "https://")

    def test_liens_adresse_invalide(self):
        self._refuse_champ("alpha", "liens", [{"nom": "Prix", "url": "ftp://exemple.org"}], "lien n° 1", "https://")

    def test_liens_cle_en_trop(self):
        self._refuse_champ("alpha", "liens", [{"nom": "Prix", "url": "https://exemple.org", "titre": "x"}], "lien n° 1", "titre")

    def test_liens_qui_ne_sont_pas_une_liste(self):
        self._refuse_champ("alpha", "liens", "https://exemple.org", "liste")

    # Note

    def test_note_manquante_pour_une_autre_voie(self):
        self._refuse_champ("gamma", "note", None, "demande une note")

    def test_note_presente_hors_autre_voie(self):
        self._refuse_champ("alpha", "note", "Une note.", "seul un outil de statut « autre »")

    # Logo et couleur

    def test_logo_sans_fichier(self):
        self._refuse_champ("alpha", "logo", "absent", "absent.svg")

    def test_logo_qui_sort_du_dossier(self):
        self._refuse_champ("alpha", "logo", "../alpha", "sans « .svg »")

    def test_couleur_courte_refusee(self):
        self._refuse_champ("alpha", "couleur", "#FFF", "#RRGGBB")

    def test_couleur_en_mot_refusee(self):
        self._refuse_champ("alpha", "couleur", "rouge", "#RRGGBB")

    def test_couleur_non_hexadecimale_refusee(self):
        self._refuse_champ("alpha", "couleur", "#GGGGGG", "#RRGGBB")

    # Page du guide

    def test_guide_hors_du_dossier_guide(self):
        self._refuse_champ("alpha", "guide", "docs/index.md", "guide/")

    def test_guide_qui_remonte(self):
        self._refuse_champ("alpha", "guide", "guide/../README.md", "guide/")

    def test_guide_qui_n_est_pas_du_markdown(self):
        self._refuse_champ("alpha", "guide", "guide/page.txt", "guide/")

    # Date

    def test_date_mal_ecrite(self):
        self._refuse_champ("alpha", "verifie_le", "02/12/2026", "AAAA-MM-JJ")

    def test_date_sans_zero(self):
        self._refuse_champ("alpha", "verifie_le", "2026-2-1", "AAAA-MM-JJ")

    def test_date_impossible(self):
        self._refuse_champ("alpha", "verifie_le", "2026-02-30", "date réelle")

    # Retour à la ligne final : il couperait la ligne du tableau

    def test_retour_a_la_ligne_final_refuse_dans_le_lien(self):
        self._refuse_champ("alpha", "lien", "https://exemple.org\n", "https://")

    def test_retour_a_la_ligne_final_refuse_dans_les_liens(self):
        self._refuse_champ("alpha", "liens", [{"nom": "Prix", "url": "https://exemple.org/prix\n"}], "lien n° 1", "https://")

    def test_retour_a_la_ligne_final_refuse_dans_le_guide(self):
        self._refuse_champ("alpha", "guide", "guide/01-a.md\n", "guide/")

    def test_retour_a_la_ligne_final_refuse_dans_l_identifiant(self):
        self._refuse(lambda d: _outil(d, "delta").update(id="delta\n"), "Outil n° 4", "champ « id »")

    def test_retour_a_la_ligne_final_refuse_dans_la_couleur(self):
        self._refuse_champ("alpha", "couleur", "#112233\n", "#RRGGBB")

    def test_retour_a_la_ligne_final_refuse_dans_la_date(self):
        self._refuse_champ("alpha", "verifie_le", "2026-12-01\n", "AAAA-MM-JJ")

    def test_retour_a_la_ligne_final_refuse_dans_le_logo(self):
        self._refuse_champ("alpha", "logo", "alpha\n", "sans « .svg »")

    # Racine et listes de référence

    def test_racine_qui_n_est_pas_un_objet(self):
        with self.assertRaises(ErreurCatalogue) as contexte:
            valider([], self.logos)
        self.assertIn("objet JSON", str(contexte.exception))

    def test_racine_sans_outils(self):
        self._refuse(lambda d: d.pop("outils"), "Racine du fichier", "outils")

    def test_version_inconnue(self):
        self._refuse(lambda d: d.update(version=2), "version")

    def test_depot_sans_https(self):
        self._refuse(lambda d: d.update(depot="github.com/exemple"), "champ « depot »")

    def test_categorie_en_double(self):
        self._refuse(lambda d: d["categories"].append(dict(d["categories"][0])), "Liste « categories »", "existe déjà")

    def test_statut_requis_absent(self):
        self._refuse(lambda d: d["statuts"].pop(), "« autre » manque")

    def test_tarif_requis_absent(self):
        self._refuse(lambda d: d["tarifs"].pop(1), "« gratuit-limite » manque")


if __name__ == "__main__":
    unittest.main()
