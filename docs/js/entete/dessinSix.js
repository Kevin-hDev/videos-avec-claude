// Le dessin de « 6 ÉTAPES » dans l'en-tête, en deux pièces (le chiffre, le mot) : sur une ligne au bas de l'écran,
// sous les tuiles ; à la fin, la plus grande taille qui remplisse l'écran ; et toute position entre les deux. Calcul
// seul, en pixels du plateau : js/entete/texte.js mesure et peint.
//
// Le haut du texte monte en ligne droite d'un dessin à l'autre, comme la place que les tuiles rendent rangée par
// rangée : il ne les rattrape pas. Quand le dessin final est sur deux lignes, le chiffre saute d'abord au-dessus du
// mot, puis les deux grandissent l'un sur l'autre : jamais le 6 ne passe derrière « ÉTAPES ».

export const ESSAI = 100; // pixels : la taille à laquelle texte.js mesure la largeur des pièces
export const INTERLIGNE = 1.12; // celui de .ent-six__piece (entete-six.css) : la hauteur d'une pièce, en part de sa taille
const ESPACE = 0.26; // entre le chiffre et le mot sur une ligne, en part de leur taille
const BANDE = 0.3; // sous les tuiles, « 6 ÉTAPES » prend au plus cette part de la hauteur libre
const REMPLI = 0.92; // à la fin, il en prend au plus cette part
const SAUT_MAX = 0.5; // le saut du chiffre au-dessus du mot prend au plus cette part de la croissance

const melange = (a, b, h) => ({x: a.x + (b.x - a.x) * h, y: a.y + (b.y - a.y) * h, taille: a.taille + (b.taille - a.taille) * h});

function surUneLigne(taille, gauche, haut, larg) {
	return {chiffre: {x: gauche, y: haut, taille}, mot: {x: gauche + taille * (larg.chiffre / ESSAI + ESPACE), y: haut, taille}};
}

// Le meilleur dessin final dans la place libre : sur une ligne, ou le chiffre au-dessus du mot s'il y est au moins
// aussi grand que le mot et que l'encre couvre plus de place.
function final(libre, larg) {
	const parPixel = (larg.chiffre + larg.mot) / ESSAI + ESPACE;
	const seule = Math.min(libre.largeur / parPixel, (libre.hauteur * REMPLI) / INTERLIGNE);
	const mot = (libre.largeur * ESSAI) / larg.mot;
	const chiffre = Math.min((libre.largeur * ESSAI) / larg.chiffre, (libre.hauteur * REMPLI) / INTERLIGNE - mot);
	const surface = (taille, largeur) => taille * taille * largeur;
	const deux = chiffre >= mot && surface(chiffre, larg.chiffre) + surface(mot, larg.mot) > surface(seule, larg.chiffre + larg.mot);
	if (!deux) {
		const gauche = libre.gauche + (libre.largeur - seule * parPixel) / 2;
		return {...surUneLigne(seule, gauche, libre.haut + (libre.hauteur - seule * INTERLIGNE) / 2, larg), deux};
	}
	const haut = libre.haut + (libre.hauteur - (chiffre + mot) * INTERLIGNE) / 2;
	return {
		chiffre: {x: libre.gauche + (libre.largeur - (chiffre * larg.chiffre) / ESSAI) / 2, y: haut, taille: chiffre},
		mot: {x: libre.gauche + (libre.largeur - (mot * larg.mot) / ESSAI) / 2, y: haut + chiffre * INTERLIGNE, taille: mot},
		deux,
	};
}

// libre : la place du texte {gauche, haut, largeur, hauteur}, celle du titre ; ecran : {gauche, largeur}, la largeur de
// l'écran moins sa marge, où se pose le dessin final quand elle est plus grande ; larg : la largeur de chaque pièce à
// ESSAI pixels ; auMilieu : le titre est centré, la ligne de départ aussi.
export function dessinerSix({libre, ecran, larg, auMilieu}) {
	const parPixel = (larg.chiffre + larg.mot) / ESSAI + ESPACE;
	const taille = Math.min(libre.largeur / parPixel, (libre.hauteur * BANDE) / INTERLIGNE);
	const gauche = libre.gauche + (auMilieu ? (libre.largeur - taille * parPixel) / 2 : 0);
	const depart = surUneLigne(taille, gauche, libre.haut + libre.hauteur - taille * INTERLIGNE, larg);
	const large = ecran?.largeur > libre.largeur;
	const arrivee = final(large ? {...libre, gauche: ecran.gauche, largeur: ecran.largeur} : libre, larg);
	const montee = depart.chiffre.y - arrivee.chiffre.y;
	const saut = arrivee.deux && montee > 0 ? Math.min(SAUT_MAX, (taille * INTERLIGNE) / montee) : 0;
	const boites = [
		[arrivee.chiffre, larg.chiffre],
		[arrivee.mot, larg.mot],
	].map(([place, largeur]) => ({gauche: place.x, droite: place.x + (place.taille * largeur) / ESSAI, haut: place.y, bas: place.y + place.taille * INTERLIGNE}));
	const centre = {
		x: (Math.min(...boites.map((b) => b.gauche)) + Math.max(...boites.map((b) => b.droite))) / 2,
		y: (Math.min(...boites.map((b) => b.haut)) + Math.max(...boites.map((b) => b.bas))) / 2,
	};
	return {depart, arrivee, saut, centre};
}

// g : de 0 (sous les tuiles) à 1 (le dessin final) ; m : l'approche, le dessin grandi d'autant autour de son milieu.
export function poserSix({depart: d, arrivee: a, saut, centre}, g, m = 1) {
	let chiffre;
	let mot;
	if (!a.deux) {
		chiffre = melange(d.chiffre, a.chiffre, g);
		mot = melange(d.mot, a.mot, g);
	} else if (g < saut) {
		mot = d.mot;
		chiffre = {...d.chiffre, y: d.chiffre.y - (g / saut) * d.chiffre.taille * INTERLIGNE};
	} else {
		const h = (g - saut) / (1 - saut);
		mot = melange(d.mot, a.mot, h);
		const taille = d.chiffre.taille + (a.chiffre.taille - d.chiffre.taille) * h;
		chiffre = {x: d.chiffre.x + (a.chiffre.x - d.chiffre.x) * h, y: mot.y - taille * INTERLIGNE, taille};
	}
	const approcher = (p) => ({x: centre.x + (p.x - centre.x) * m, y: centre.y + (p.y - centre.y) * m, taille: p.taille * m});
	return {chiffre: approcher(chiffre), mot: approcher(mot)};
}
