// Seule porte du JavaScript vers styles/valeurs.css, qui fait foi sur chaque nombre de la page. Lu une fois au
// chargement, hors de la boucle d'animation. Une valeur absente ou illisible arrête le démarrage : la page reste à plat.

const style = getComputedStyle(document.documentElement);

function lire(nom) {
	const valeur = style.getPropertyValue(nom).trim();
	if (!valeur) throw new Error(`styles/valeurs.css : ${nom} manque.`);
	return valeur;
}

function nombres(nom, combien) {
	const liste = lire(nom).split(/\s+/).map(parseFloat);
	if (liste.length !== combien || liste.some((n) => !Number.isFinite(n))) {
		throw new Error(`styles/valeurs.css : ${nom} doit porter ${combien} nombre(s).`);
	}
	return liste;
}

const nombre = (nom) => nombres(nom, 1)[0];
const secondes = (nom) => nombre(nom) / 1000;

function ressort(nom) {
	const [amortissement, raideur, masse] = nombres(nom, 3);
	return {amortissement, raideur, masse};
}

export const RESSORTS = {
	elan: ressort('--ressort-elan'), // un objet arrive : il dépasse un peu sa place, puis s'y pose
	claque: ressort('--ressort-claque'), // un objet claque : il rebondit plus sec
	retour: ressort('--ressort-retour'),
	pose: ressort('--ressort-pose'), // un déplacement presque sans dépassement
};

// Durées en secondes.
export const DUREES = {
	mot: secondes('--duree-mot'),
	ecartMots: secondes('--ecart-mots'),
	bloc: secondes('--duree-bloc'),
	cadenceClaque: secondes('--cadence-claque'),
	frappe: secondes('--frappe'),
	compteur: secondes('--duree-compteur'),
	valide: secondes('--duree-valide'),
};

// D'où monte un mot derrière son cache, en % de sa hauteur.
export const COURSE_MOT = nombre('--course-mot');

export const FLOTTEMENT = {
	amplitude: nombre('--flottement-amplitude'),
	periodes: nombres('--flottement-periodes', 2),
};

export const FOND = {
	pas: nombre('--pas-fond'),
	derive: nombres('--derive-fond', 2),
};

export const VOLET = {
	course: nombre('--volet') / 100, // en part de la hauteur visible
	taille: nombre('--taille-volet'),
	capitale: nombre('--capitale-cogne'),
	traine: nombre('--traine-volet'),
	couverture: nombre('--volet-couverture'),
	etirement: nombre('--volet-etirement'),
	traineMax: nombre('--volet-traine-max'),
	lissage: secondes('--volet-lissage'),
	flouBord: nombre('--volet-flou-bord'),
	flouTraine: nombre('--volet-flou-traine'),
};

export const CADENAS = {
	couverture: nombre('--cadenas-geant-couverture'),
	largeur: nombre('--cadenas-geant-largeur'),
	levee: nombre('--cadenas-levee'),
	tour: nombre('--cadenas-tour'),
	attarde: nombre('--cadenas-attarde'),
	seuilBrille: nombre('--seuil-brille'),
	brillePeriode: nombre('--brille-periode'),
	brilleRayon: nombre('--brille-rayon'),
};

// L'arrêt en plein passage (js/plans/arret.js), en secondes.
export const ARRET = {
	attente: secondes('--attente-arret'),
	duree: secondes('--duree-glissement'),
};

export const SCENE = {
	largeur: nombre('--scene-largeur'),
	hauteur: nombre('--scene-hauteur'),
	uMax: nombre('--scene-u-max'),
};

export const COULEURS = {
	encre: lire('--encre'),
	texteCarte: lire('--texte-carte'),
	accent: lire('--accent'),
};
