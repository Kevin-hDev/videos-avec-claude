// L'instrument de mesure du mur : le sol, la toise et ses crans, la ligne de la médiane et son étiquette, la ligne du
// seuil et sa pastille, le trait qui balaie le rang. Tout est placé d'après la médiane et le seuil calculés par
// hauteurs.js : un cran fort de la toise par médiane, la ligne du seuil sur le troisième.
import {creerCompteur} from '../../js/moteur/compteur.js';
import {adoucie, avancee, borner} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {COURSE_MOT, DUREES} from '../../js/valeurs.js';

// En em de la scène : d'où part une ligne (le bord de la toise) et sa longueur, celles de .s2-ligne dans scene.css.
export const LIGNE = {x: 8.5, longueur: 90.5};
const TOISE = {haut: 5, crans: 4}; // crans : par médiane
// Une profondeur par couche, jamais deux plans confondus : le seuil part de derrière la médiane, caché par elle.
const Z = {toise: 0.5, sol: 3, seuil: 4, mediane: 4.5, etiquette: 6, balai: 8};
// L'étiquette de la médiane se pose au bout de sa ligne, au-dessus d'elle, sur les deux vidéos qui touchent presque le
// sol (hauteurs.js) : il n'y a rien d'autre à cet endroit. ECART : em entre son bas et la ligne.
const ECART = 1.2;

const mot = (texte) => {
	const encre = el('span', {classe: 'mot__encre', texte});
	return {cache: el('span', {classe: 'mot'}, [encre]), encre};
};

function creerToise(sol, mediane) {
	const crans = [];
	for (let k = 1; (k * mediane) / TOISE.crans < sol - TOISE.haut - 1; k++) {
		crans.push(el('span', {classe: k % TOISE.crans ? 's2-toise__cran' : 's2-toise__cran s2-toise__cran--fort', style: `bottom:${(k * mediane) / TOISE.crans}em`}));
	}
	return el('div', {classe: 's2-toise', style: `top:${TOISE.haut}em;height:${sol - TOISE.haut}em`}, crans);
}

// sol, mediane, seuil : en em (le sol depuis le haut de la scène, les deux autres au-dessus du sol) ; fois : le nombre
// de la pastille. Rend {elements, regler}.
export function creerMesure({sol, mediane, seuil, fois}) {
	const base = el('div', {classe: 's2-sol', style: `top:${sol}em`});
	const toise = creerToise(sol, mediane);
	const niveau = `top:${sol - mediane}em`;

	const ligne = el('div', {classe: 's2-ligne s2-ligne--mediane', style: niveau});
	const curseur = el('div', {classe: 's2-curseur s2-curseur--mediane', style: niveau});
	const mots = [mot('médiane'), mot('du'), mot('compte')];
	const etiquette = el('div', {classe: 's2-etiquette', style: niveau}, [
		el('span', {classe: 's2-etiquette__fort'}, [mots[0].cache]),
		el('span', {classe: 's2-etiquette__suite'}, [mots[1].cache, ' ', mots[2].cache]),
	]);

	// La ligne du seuil, son curseur et sa pastille montent d'un bloc, de la médiane jusqu'au seuil.
	const compteur = creerCompteur();
	compteur.regler(fois);
	const pastille = el('div', {classe: 's2-pastille'}, [el('span', {classe: 's2-pastille__fois', texte: '×'}), compteur.element]);
	const montant = el('div', {classe: 's2-seuil', style: niveau}, [el('div', {classe: 's2-ligne s2-ligne--seuil'}), el('div', {classe: 's2-curseur s2-curseur--seuil'}), pastille]);
	const balai = el('div', {classe: 's2-balai', style: `top:${TOISE.haut}em;height:${sol - TOISE.haut}em`});
	let roule = null; // 'arme', 'lance' ou 'pose' : ce que le compteur a reçu en dernier

	function rouler(ecoule, t) {
		const voulu = ecoule === Infinity ? 'pose' : ecoule > 0 ? 'lance' : 'arme';
		if (voulu !== roule) {
			roule = voulu;
			if (voulu === 'pose') compteur.poser();
			else compteur.armer();
			if (voulu === 'lance') compteur.lancer(t - ecoule);
		}
		if (voulu === 'lance') compteur.image(t);
	}

	return {
		elements: [base, toise, montant, ligne, curseur, etiquette, balai],
		// pose, dresse, trace, etiquette, montee, pastille : de 0 à 1 (un ressort dépasse un peu). ecoules : les secondes
		// depuis l'arrivée de l'étiquette et le départ de la montée. balai : {avance, taille}, de 0 à 1.
		regler({pose, dresse, trace, etiquette: sortie, montee, pastille: claque, ecoules, balai: passage, t}) {
			poser(base, `translate3d(0, 0, ${Z.sol}em) scaleX(${n(Math.max(0, pose), 3)})`, pose > 0.01 ? 1 : 0);
			poser(toise, `translate3d(0, 0, ${Z.toise}em) scaleY(${n(Math.max(0, dresse), 3)})`, dresse > 0.01 ? 1 : 0);

			poser(ligne, `translate3d(0, 0, ${Z.mediane}em) scaleX(${n(trace, 4)})`, trace > 0 ? 1 : 0);
			poser(curseur, `translate3d(0, -50%, ${Z.etiquette}em) scale(${n(borner(trace * 12), 3)})`, trace > 0 ? 1 : 0);
			poser(etiquette, `translate3d(0, calc(-100% - ${ECART}em), ${Z.etiquette}em) scale(${n(Math.max(0, sortie), 3)})`, sortie > 0.02 ? 1 : 0);
			mots.forEach(({encre}, k) => {
				// Les mots montent derrière leur cache, sans élan : seule l'étiquette, un objet, a un ressort.
				const part = adoucie(avancee(ecoules.etiquette - k * DUREES.ecartMots, DUREES.mot, 2 * DUREES.mot));
				poser(encre, `translate3d(0, ${n((1 - part) * COURSE_MOT, 1)}%, 0)`);
			});

			poser(montant, `translate3d(0, ${n(-(seuil - mediane) * montee)}em, ${Z.seuil}em)`, montee > 0.002 ? 1 : 0);
			poser(pastille, `translate3d(0, -50%, 0) scale(${n(Math.max(0, claque), 3)})`);
			rouler(ecoules.montee, t);

			poser(balai, `translate3d(${n(LIGNE.x + LIGNE.longueur * passage.avance)}em, 0, ${Z.balai}em) scaleY(${n(passage.taille, 3)})`, passage.taille > 0 ? 1 : 0);
		},
	};
}
