// L'ordre des outils du catalogue : par catégorie, dans l'ordre du fichier, sans les catégories vides. Le mur du
// portail suit le même ordre, pour que chaque tuile du mur descende vers la carte qui la prolonge (passage.js).
export function rangerParCategorie(donnees) {
	return donnees.categories
		.map((categorie) => ({categorie, outils: donnees.outils.filter((outil) => outil.categorie === categorie.id)}))
		.filter((groupe) => groupe.outils.length > 0);
}
