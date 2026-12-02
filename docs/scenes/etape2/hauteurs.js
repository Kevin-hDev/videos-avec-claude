// Ce que la scène mesure : jusqu'où monte le pied de chaque vidéo du compte, en em au-dessus du sol, dans l'ordre du
// rang. Ce sont des hauteurs de dessin, pas des vues : la scène n'affiche aucun nombre de vues. La médiane et le tri
// en sont calculés ici, par la règle de la skill outliers (guide/02-trouver-son-style.md) : garder les vidéos qui font
// au moins FOIS fois la médiane de leur compte.
export const FOIS = 3;

// Dix vidéos : en dessous, la skill ne classe pas un compte (même chapitre, « Bon à savoir »). Aucune hauteur entre
// 1,25 et 3,25 fois la médiane : ni le flottement ni la perspective ne font changer une vidéo de côté de la ligne.
// L'ordre compte pour la mise en place (mur.js) : une vidéo retenue n'est ni la première ni la dernière, ni voisine
// d'une autre retenue, car elle se place au-dessus de l'intervalle entre deux colonnes ; les deux dernières touchent
// presque le sol, et l'étiquette de la médiane se pose au-dessus d'elles, au bout de la ligne.
const HAUTEURS = [19, 66, 9, 24.5, 70, 14, 21, 68, 0.9, 0.5];

function mediane(valeurs) {
	const triees = [...valeurs].sort((a, b) => a - b);
	const milieu = triees.length / 2;
	return triees.length % 2 ? triees[Math.floor(milieu)] : (triees[milieu - 1] + triees[milieu]) / 2;
}

// Rend {hauteurs, mediane, seuil, retenues} : « retenues » dit, vidéo par vidéo, si elle atteint le seuil.
export function mesurerCompte() {
	const repere = mediane(HAUTEURS);
	const seuil = FOIS * repere;
	return {hauteurs: HAUTEURS, mediane: repere, seuil, retenues: HAUTEURS.map((hauteur) => hauteur >= seuil)};
}
