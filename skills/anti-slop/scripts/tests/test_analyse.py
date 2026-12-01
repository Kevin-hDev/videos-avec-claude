import unittest

from analyse import APOSTROPHES_MELANGEES, chercher_tics
from motifs import charger_categories

CATEGORIES = charger_categories()

# Au moins une phrase par catégorie de motifs.toml : une catégorie ajoutée sans exemple
# fait échouer test_chaque_categorie_a_un_exemple.
EXEMPLES = {
    "formule-de-chat": ["J'espère que cela vous aide.", "Bien sûr !", "Voici une version plus courte.",
                        "Souhaitez-vous que je raccourcisse ?", "Pense à vérifier les dates avant d'envoyer."],
    "trou-a-remplir": ["Je postule chez [Nom de l'entreprise].", "Disponible le XX/XX.", "Bonjour {prénom},",
                       "Envoyé à <adresse du recruteur>.", "Lien : example.com/offre"],
    "markdown": ["Je suis **rigoureux**.", "## Expérience", "---", "Voir [l'offre](https://site.fr).", "```"],
    "liste-a-titre": ["- Rigueur : je respecte les procédures.", "1. Ponctualité : jamais en retard."],
    "emoji": ["Prêt à démarrer 🚀", "✨ Nouveau"],
    "tiret-long": ["Neuf ans en production — dont trois de nuit."],
    "guillemets-anglais": ["Il a dit “oui”."],
    "importance-gonflee": ["Ce poste témoigne de mon engagement.", "Il joue un rôle crucial.",
                           "Dans un monde en constante évolution, tout change.", "Un véritable atout pour l'équipe."],
    "analyse-creuse": ["J'ai formé l'équipe, renforçant ainsi la cohésion.", "Cette vidéo met en lumière le métier."],
    "vocabulaire-ia": ["Une étape cruciale.", "Plongeons dans le sujet.", "Je suis passionné par la logistique.",
                       "Je suis ponctuel. De plus, je suis rigoureux.", "Un véritable engagement."],
    "precaution": ["Il est important de noter que le poste est de nuit.", "Notons que l'offre est récente.",
                   "Selon les informations disponibles, l'usine embauche.", "Cela ne doit pas être confondu avec X."],
    "attribution-floue": ["Les experts s'accordent sur ce point.", "Selon les spécialistes, c'est utile.",
                          "Il est largement reconnu que la nuit fatigue."],
    "conclusion-formatee": ["En somme, je suis motivé.", "Malgré ces défis, l'équipe avance.",
                            "Je suis prêt à relever ce défi.", "Je veux relever de nouveaux défis."],
    "parallelisme": ["Non seulement je suis ponctuel, mais aussi rigoureux.",
                     "Ce n'est pas un simple métier, c'est une passion.", "Bien plus qu'un emploi.",
                     "Mon rôle ne se limite pas à trier : c'est un engagement."],
    "connexion-vague": ["Il est associé à la production.", "Un poste en lien avec la logistique."],
    "etre-evite": ["L'entreprise se positionne comme leader.", "Ce local fait office d'entrepôt."],
    "ton-publicitaire": ["Une usine nichée au cœur de la vallée.", "Une expérience unique."],
    "accroche-video": ["Et si je vous disais que ce phare est vide ?", "Vous n'allez jamais le croire.",
                       "Restez jusqu'à la fin.", "Le saviez-vous ?"],
    "cliche-lettre": ["C'est avec un grand intérêt que je postule.", "Fort de mon expérience, je postule.",
                      "Je souhaite rejoindre votre dynamique équipe.", "Je souhaite mettre ma rigueur au service de votre usine.",
                      "Je suis convaincu que mon profil vous intéressera.", "Fort de neuf années en usine.",
                      "Mon profil saura répondre à vos attentes.", "Je suis rigoureux, motivé et polyvalent.",
                      "Je viens avec motivation et détermination."],
}

LETTRE_PROPRE = """Objet : Candidature au poste de préparatrice de commandes, équipe de nuit

Madame, Monsieur,

J'ai travaillé six ans en entrepôt, dont quatre de nuit, sur des prises de poste à 22 h.
Je prépare en moyenne 120 colis par heure et je n'ai eu aucune erreur d'inventaire en 2025.
Je me déplace en tram : la ligne A dessert votre site de 5 h à 1 h.

Je reste à votre disposition pour un entretien.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Léa Martin
"""

VOIX_OFF = """# accroche
{ton calme et posé} Chaque nuit, trois camions partent de cet entrepôt.
[pause 800ms]
Le premier part à 22 h, le dernier à 4 h.
On dit [[VoxCPM|voxe cé pé aime]] pour le modèle.
"""


def categories_trouvees(texte, voix_off=False):
    return {a.categorie for a in chercher_tics(texte, CATEGORIES, voix_off)}


class TestChercherTics(unittest.TestCase):
    def test_chaque_categorie_a_un_exemple(self):
        self.assertEqual({c.nom for c in CATEGORIES}, set(EXEMPLES))

    def test_chaque_exemple_est_repere_dans_sa_categorie(self):
        for categorie, phrases in EXEMPLES.items():
            for phrase in phrases:
                with self.subTest(categorie=categorie, phrase=phrase):
                    self.assertIn(categorie, categories_trouvees(phrase))

    def test_une_lettre_factuelle_ne_donne_aucune_alerte(self):
        self.assertEqual(chercher_tics(LETTRE_PROPRE, CATEGORIES), [])

    def test_les_formules_de_politesse_ne_sont_pas_des_tics(self):
        for phrase in ["Madame, Monsieur,", "Cordialement,", "Je reste à votre disposition pour un entretien.",
                       "Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées."]:
            with self.subTest(phrase=phrase):
                self.assertEqual(categories_trouvees(phrase), set())

    def test_la_syntaxe_de_voix_off_est_ignoree_avec_l_option(self):
        self.assertEqual(chercher_tics(VOIX_OFF, CATEGORIES, voix_off=True), [])

    def test_la_syntaxe_de_voix_off_sans_l_option_passe_pour_des_tics(self):
        self.assertTrue({"markdown", "trou-a-remplir"} <= categories_trouvees(VOIX_OFF))

    def test_un_tic_reste_repere_dans_une_voix_off(self):
        self.assertIn("vocabulaire-ia", categories_trouvees("[pause]\nUne étape cruciale.\n", voix_off=True))

    def test_position_et_extrait(self):
        alertes = chercher_tics("Bonjour.\nUne étape cruciale ici.", CATEGORIES)
        self.assertEqual([(a.ligne, a.colonne, a.categorie, a.extrait) for a in alertes],
                         [(2, 11, "vocabulaire-ia", "cruciale")])

    def test_l_extrait_commence_au_tic_et_pas_a_la_ponctuation(self):
        alertes = chercher_tics("Je suis motivé. En somme, voilà.", CATEGORIES)
        self.assertEqual([(a.colonne, a.extrait) for a in alertes], [(17, "En somme,")])

    def test_l_apostrophe_courbe_est_traitee_comme_la_droite(self):
        self.assertIn("formule-de-chat", categories_trouvees("J’espère que cela vous aide."))

    def test_l_espace_insecable_est_traitee_comme_une_espace(self):
        self.assertIn("formule-de-chat", categories_trouvees("Bien sûr !"))

    def test_apostrophes_melangees(self):
        alertes = chercher_tics("L'usine et l’entrepôt, l’équipe.", CATEGORIES)
        self.assertEqual([(a.categorie, a.colonne) for a in alertes], [(APOSTROPHES_MELANGEES, 2)])

    def test_un_extrait_long_est_coupe(self):
        phrase = "Non seulement " + "je travaille " * 6 + "mais aussi je forme."
        extrait = chercher_tics(phrase, CATEGORIES)[0].extrait
        self.assertTrue(extrait.endswith("…"))
        self.assertEqual(len(extrait), 61)


if __name__ == "__main__":
    unittest.main()
