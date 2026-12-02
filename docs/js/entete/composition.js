// Où se posent la carte « le lien » et les tuiles d'outils de l'ouverture, d'après la forme de la scène. La scène
// remplit toute la place que la mise en page lui laisse : haute sur un téléphone, large sur un grand écran, où la
// composition s'étale en largeur au lieu de rester un carré au milieu du vide. Le champ et la pastille sont placés par
// la feuille (styles/entete-champ.css), qui fait foi et dit la forme (--ent-forme) : ce module part de la pastille
// mesurée. Tout est en em de la scène. Lit la mise en page : à n'appeler que hors de la boucle.

// Dépliée, la carte fait à peu près 40 em de haut (en em de sa police) : assez juste pour placer les tuiles autour.
const HAUTEUR_CARTE = 40;

const FORMES = {
	// Comme la dernière image de la vidéo : deux tuiles de chaque côté de la carte, trois dessous.
	haute: {echelle: 1.1, cote: 14, ecartMin: 3, ecartMax: 16, pas: 4},
	// Trois tuiles de chaque côté de la carte, sur deux colonnes : la carte grandit, la composition prend la largeur.
	large: {echelle: 1.5, cote: 18, ecartMin: 3, ecartMax: 10, pas: 6},
};

// La largeur que prend la composition entière, en em : la carte et les tuiles de chaque côté.
const besoin = (nom, {echelle, cote, pas}, largeurCarte) => largeurCarte * echelle + (nom === 'large' ? 4 * (cote + pas) : 2 * (cote + pas));
const MARGE = 2; // em gardés de chaque côté de la scène

// Une scène plus étroite que la composition (grand écran au plafond de taille, fenêtre basse et large) la réduit d'autant :
// rien ne sort de l'écran.
function ajuster(nom, forme, largeur, largeurCarte) {
	const k = Math.min(1, (largeur - 2 * MARGE) / besoin(nom, forme, largeurCarte));
	return {...forme, echelle: forme.echelle * k, cote: forme.cote * k, pas: forme.pas * k, ecartMin: forme.ecartMin * k, ecartMax: forme.ecartMax * k};
}

function placesHaute(carte, forme, ecart, largeur) {
	const {cote} = forme;
	const gauche = Math.max(cote / 2 + 1, carte.x - forme.pas - cote / 2);
	const droite = Math.min(largeur - cote / 2 - 1, carte.x + carte.largeur + forme.pas + cote / 2);
	const dessous = carte.y + carte.hauteur + ecart + cote / 2;
	const milieu = largeur / 2;
	return [
		{x: gauche, y: carte.y + carte.hauteur * 0.27},
		{x: droite, y: carte.y + carte.hauteur * 0.27},
		{x: gauche, y: carte.y + carte.hauteur * 0.73},
		{x: droite, y: carte.y + carte.hauteur * 0.73},
		{x: milieu - cote * 1.45, y: dessous},
		{x: milieu + cote * 1.45, y: dessous},
		{x: milieu, y: dessous + cote * 0.15},
	];
}

function placesLarge(carte, forme) {
	const {cote, pas} = forme;
	const interieur = cote / 2 + pas;
	const exterieur = interieur + cote + pas;
	const haut = carte.y + carte.hauteur * 0.22;
	const bas = carte.y + carte.hauteur * 0.78;
	const milieu = carte.y + carte.hauteur * 0.5;
	const g = carte.x;
	const d = carte.x + carte.largeur;
	return [
		{x: g - interieur, y: haut},
		{x: d + interieur, y: haut},
		{x: g - interieur, y: bas},
		{x: d + interieur, y: bas},
		{x: g - exterieur, y: milieu},
		{x: d + exterieur, y: milieu},
	];
}

// largeur, hauteur : la scène, en em ; pastille : sa boîte en em de la scène ({y, hauteur}) ; nom : 'haute' ou 'large' ;
// largeurCarte : en em de sa police (--carte-lien-largeur, styles/carte-lien.css, qui fait foi).
// Rend la place de la carte (coin haut gauche, taille dépliée, echelle : sa taille de police en em de la scène) et
// celles des tuiles (leur milieu), avec leur côté.
export function composer({largeur, hauteur, pastille, nom, largeurCarte}) {
	const forme = ajuster(nom, FORMES[nom] ?? FORMES.haute, largeur, largeurCarte);
	const carte = {largeur: largeurCarte * forme.echelle, hauteur: HAUTEUR_CARTE * forme.echelle, echelle: forme.echelle};
	const bas = pastille.y + pastille.hauteur;
	const sousCarte = nom === 'large' ? 0 : forme.cote;
	const libre = hauteur - bas - carte.hauteur - sousCarte - 3;
	const ecart = Math.min(forme.ecartMax, Math.max(forme.ecartMin, libre / (nom === 'large' ? 2 : 3)));
	carte.x = (largeur - carte.largeur) / 2;
	carte.y = bas + ecart;
	const places = nom === 'large' ? placesLarge(carte, forme) : placesHaute(carte, forme, ecart, largeur);
	return {carte, outils: places.map((place) => ({...place, cote: forme.cote}))};
}
