// Où passe la couture dans un chiffre du volet : un chemin qui reste dans l'encre du glyphe d'un bout à l'autre. Une
// couture droite au milieu du chiffre se verrait dans le creux d'un 6 ou dans le vide d'un 2 ; celle-ci suit le trait.
// Calculé sur une toile hors écran, une fois par chiffre et par sens, jamais dans la boucle d'animation.

const CORPS = 320; // taille de police sur la toile, en pixels
const SEUIL = 128; // opacité (sur 255) d'un pixel d'encre
const RETRAIT = 5; // pixels de la toile : le chemin passe au moins à cette distance du bord du trait
const PAS = 3; // un point du chemin toutes les trois rangées, plus chaque point où il tourne
const SAUT = 1e6; // coût d'un passage entre deux traits qui ne se touchent pas
const PREFERENCE_EPAIS = 0.15; // à coût égal, le chemin passe par le trait le plus épais

// Rogne l'encre de RETRAIT pixels sur une direction : un pixel garde l'encre s'il en a plus de RETRAIT de chaque côté.
function ronger(source, largeur, hauteur, horizontal) {
	const sortie = new Uint8Array(source.length);
	const [nombre, longueur] = horizontal ? [hauteur, largeur] : [largeur, hauteur];
	const indice = horizontal ? (i, j) => i * largeur + j : (i, j) => j * largeur + i;
	const avant = new Int32Array(longueur);
	for (let i = 0; i < nombre; i++) {
		let d = 0;
		for (let j = 0; j < longueur; j++) {
			d = source[indice(i, j)] ? d + 1 : 0;
			avant[j] = d;
		}
		d = 0;
		for (let j = longueur - 1; j >= 0; j--) {
			d = source[indice(i, j)] ? d + 1 : 0;
			sortie[indice(i, j)] = Math.min(d, avant[j]) > RETRAIT ? 1 : 0;
		}
	}
	return sortie;
}

// Les tronçons du cœur de l'encre sur chaque rangée (sens « lignes ») ou chaque colonne (sens « colonnes ») de la
// boîte. Le chemin qui va d'un tronçon au suivant coupe parfois un coin : rongé, le trait lui laisse la marge.
function troncons(coeur, largeur, boite, sens) {
	const lignes = sens === 'lignes';
	const [debut, fin] = lignes ? [boite.haut, boite.bas] : [boite.gauche, boite.droite];
	const [de, a] = lignes ? [boite.gauche, boite.droite] : [boite.haut, boite.bas];
	const liste = [];
	for (let i = debut; i <= fin; i++) {
		const rangee = [];
		let ouvert = -1;
		for (let j = de; j <= a + 1; j++) {
			const encre = j <= a && coeur[lignes ? i * largeur + j : j * largeur + i] === 1;
			if (encre && ouvert < 0) ouvert = j;
			if (!encre && ouvert >= 0) {
				rangee.push([ouvert, j - 1]);
				ouvert = -1;
			}
		}
		liste.push(rangee);
	}
	return liste;
}

// Le chemin le plus droit qui passe d'une rangée à la suivante sans quitter l'encre : programmation dynamique sur les
// tronçons, coût = écart entre les milieux, et un saut énorme quand deux tronçons ne se touchent pas.
function cheminLePlusDroit(liste) {
	const milieu = ([de, a]) => (de + a) / 2;
	let couts = null;
	const etages = [];
	for (const rangee of liste) {
		if (rangee.length === 0) {
			etages.push(null);
			continue;
		}
		const neufs = rangee.map((troncon) => {
			const bonus = -PREFERENCE_EPAIS * (troncon[1] - troncon[0]);
			if (!couts) return {cout: bonus, parent: -1};
			let meilleur = {cout: Infinity, parent: -1};
			couts.rangee.forEach((avant, k) => {
				const touche = avant[0] <= troncon[1] && troncon[0] <= avant[1];
				const cout = couts.valeurs[k] + Math.abs(milieu(troncon) - milieu(avant)) + (touche ? 0 : SAUT) + bonus;
				if (cout < meilleur.cout) meilleur = {cout, parent: k};
			});
			return meilleur;
		});
		etages.push({rangee, parents: neufs.map((n) => n.parent)});
		couts = {rangee, valeurs: neufs.map((n) => n.cout)};
	}
	if (!couts) throw new Error('Volet : trait trop fin pour y faire passer la couture.');
	// Remonte depuis le moins coûteux de la dernière rangée.
	const chemin = new Array(liste.length).fill(null);
	let k = couts.valeurs.indexOf(Math.min(...couts.valeurs));
	for (let i = liste.length - 1; i >= 0; i--) {
		const etage = etages[i];
		if (!etage) continue;
		chemin[i] = milieu(etage.rangee[k]);
		k = etage.parents[k];
	}
	// Une rangée sans encre (trait trop fin sous le seuil) reprend le milieu de sa voisine.
	for (let i = 0; i < chemin.length; i++) if (chemin[i] === null) chemin[i] = chemin[i - 1] ?? chemin.find((x) => x !== null);
	return chemin;
}

// texte : le chiffre ; police : la famille CSS (getComputedStyle) ; sens : « lignes » quand la couture est verticale
// (le chiffre file de côté), « colonnes » quand elle est horizontale (le chiffre monte).
// Rend la boîte d'encre en part de la taille de police, depuis l'origine du texte (gauche et haut, le haut négatif
// au-dessus de la ligne de base), et le chemin en part de cette boîte : [u, v], u de gauche à droite, v de haut en bas.
export function lireEncre(texte, police, sens) {
	const largeur = Math.ceil(CORPS * 1.4);
	const hauteur = Math.ceil(CORPS * 1.5);
	const origine = {x: Math.round(CORPS * 0.2), y: Math.round(CORPS * 1.15)};
	const toile = document.createElement('canvas');
	toile.width = largeur;
	toile.height = hauteur;
	const contexte = toile.getContext('2d', {willReadFrequently: true});
	contexte.font = `${CORPS}px ${police}`;
	contexte.textBaseline = 'alphabetic';
	contexte.fillStyle = '#000';
	contexte.fillText(texte, origine.x, origine.y);
	const alpha = contexte.getImageData(0, 0, largeur, hauteur).data;

	const plein = new Uint8Array(largeur * hauteur);
	const boite = {gauche: largeur, droite: -1, haut: hauteur, bas: -1};
	for (let y = 0; y < hauteur; y++) {
		for (let x = 0; x < largeur; x++) {
			if (alpha[(y * largeur + x) * 4 + 3] < SEUIL) continue;
			plein[y * largeur + x] = 1;
			if (x < boite.gauche) boite.gauche = x;
			if (x > boite.droite) boite.droite = x;
			if (y < boite.haut) boite.haut = y;
			if (y > boite.bas) boite.bas = y;
		}
	}
	if (boite.droite < 0) throw new Error(`Volet : aucune encre pour « ${texte} » en ${police}.`);

	const coeur = ronger(ronger(plein, largeur, hauteur, true), largeur, hauteur, false);
	const milieux = cheminLePlusDroit(troncons(coeur, largeur, boite, sens));
	const w = boite.droite - boite.gauche + 1;
	const h = boite.bas - boite.haut + 1;
	const lignes = sens === 'lignes';
	const debut = lignes ? boite.haut : boite.gauche;
	const chemin = [];
	let dernier = null;
	milieux.forEach((m, i) => {
		const derniere = i === milieux.length - 1;
		if (i % PAS !== 0 && !derniere && (dernier === null || Math.abs(m - dernier) < 1.5)) return;
		dernier = m;
		const le = debut + i + 0.5; // rangée ou colonne, au milieu du pixel
		chemin.push(lignes ? [(m + 0.5 - boite.gauche) / w, (le - boite.haut) / h] : [(le - boite.gauche) / w, (m + 0.5 - boite.haut) / h]);
	});
	return {
		boite: {gauche: (boite.gauche - origine.x) / CORPS, haut: (boite.haut - origine.y) / CORPS, largeur: w / CORPS, hauteur: h / CORPS},
		chemin,
	};
}
