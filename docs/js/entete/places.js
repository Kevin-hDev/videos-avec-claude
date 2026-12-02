// Où se posent les six tuiles d'étape : en grille au-dessus de « 6 ÉTAPES », la plus grande qui tienne dans la place,
// pour que l'écran ne reste pas vide. Trois sur deux, ou deux sur trois sur un téléphone haut. Leur vol vers le rail
// ne croise donc jamais le texte. Lit la mise en page : à n'appeler que hors de la boucle.
//
// Pas de rangée fine sous les segments du rail sur grand écran : ses tuiles faisaient soixante pixels dans un écran
// vide aux trois quarts (critique 2, défaut 8).

const TUILE = Object.freeze({largeur: 28, hauteur: 30}); // em : la tuile pour laquelle son contenu est dessiné
const ECART = 4 / 28; // entre deux tuiles de la grille, en part de la largeur d'une tuile
const TROIS_SUR_DEUX = Object.freeze({colonnes: 3, rangees: 2});
const DEUX_SUR_TROIS = Object.freeze({colonnes: 2, rangees: 3});
const AVANTAGE_HAUTE = 1.2; // deux sur trois seulement si ses tuiles sont nettement plus grandes

function coteDansZone({colonnes, rangees}, zone) {
	const parLargeur = zone.width / (colonnes + (colonnes - 1) * ECART);
	const parHauteur = zone.height / ((rangees * TUILE.hauteur) / TUILE.largeur + (rangees - 1) * ECART);
	return Math.min(parLargeur, parHauteur);
}

// Une grille de « cote » pixels de large, centrée dans un cadre {left, top, width, height}.
function grille(forme, cote, cadre) {
	const h = (cote * TUILE.hauteur) / TUILE.largeur;
	const pas = {x: cote * (1 + ECART), y: h + cote * ECART};
	const gauche = cadre.left + (cadre.width - (forme.colonnes * pas.x - cote * ECART)) / 2;
	const haut = cadre.top + (cadre.height - (forme.rangees * pas.y - cote * ECART)) / 2;
	return {pas, places: (rang) => ({x: gauche + (rang % forme.colonnes) * pas.x, y: haut + Math.floor(rang / forme.colonnes) * pas.y, largeur: cote, hauteur: h})};
}

function poser(etape, place) {
	etape.place = place;
	const style = etape.element.style;
	style.left = `${place.x.toFixed(2)}em`;
	style.top = `${place.y.toFixed(2)}em`;
	style.width = `${place.largeur.toFixed(2)}em`;
	style.height = `${place.hauteur.toFixed(2)}em`;
	style.setProperty('--ent-echelle', (place.largeur / TUILE.largeur).toFixed(4));
	style.setProperty('--ent-cote', `${place.largeur.toFixed(2)}em`);
}

// cadre : la place de la scène à l'écran ; u : son em ; zone : la place libre au-dessus de « 6 ÉTAPES », en pixels de
// l'écran. Rend la grille, en em de la scène : {colonnes, rangees, pas} ; chaque tuile reçoit sa place, sa rangée et
// sa colonne. Avant toute mesure (et à plat, où les tuiles ne paraissent pas) : trois sur deux dans la scène.
export function placerTuiles(etapes, {cadre = null, zone = null, u = 0} = {}) {
	const mesurable = cadre && zone && u > 0 && zone.width > 0 && zone.height > 0;
	let forme = TROIS_SUR_DEUX;
	let cote = TUILE.largeur;
	let cadreEm = {left: 0, top: 0, width: 100, height: 100};
	if (mesurable) {
		const large = coteDansZone(TROIS_SUR_DEUX, zone);
		const haute = coteDansZone(DEUX_SUR_TROIS, zone);
		forme = haute >= large * AVANTAGE_HAUTE ? DEUX_SUR_TROIS : TROIS_SUR_DEUX;
		cote = (forme === DEUX_SUR_TROIS ? haute : large) / u;
		cadreEm = {left: (zone.left - cadre.left) / u, top: (zone.top - cadre.top) / u, width: zone.width / u, height: zone.height / u};
	}
	const {pas, places} = grille(forme, cote, cadreEm);
	etapes.forEach((etape, rang) => {
		poser(etape, places(rang));
		etape.rangee = Math.floor(rang / forme.colonnes);
		etape.colonne = rang % forme.colonnes;
	});
	return {colonnes: forme.colonnes, rangees: forme.rangees, pas};
}
