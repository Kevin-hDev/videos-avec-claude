// Le fichier du style : la moitié gauche de la feuille se replie sur la droite, et son dos est la couverture de
// « style/STYLE.md », le nom que donne le guide. Ses lignes sont ce que le guide y fait écrire (guide/03, partie 3) ;
// chacune reçoit une mesure (cotes.js) : les coupes deviennent les transitions, les zooms la caméra (les « mouvements
// de caméra » du guide). Les mesures cotées en haut de la planche vont aux trois premières lignes, celles du bas aux
// trois dernières : rangées ainsi, les étiquettes ne se croisent pas en chemin.
import {avancee} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerBadge, creerCoche} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {COURSE_MOT} from '../../js/valeurs.js';
import {FEUILLE, PLI} from './geometrie.js';
import {creerFeuille} from './planche.js';

const NOM = 'style/STYLE.md';
const LIGNES = ['transitions', 'caméra', 'sous-titres', 'polices', 'musique', 'bruitages'];
const VALIDE = 'style validé';
const MARGE = 4.6; // em, depuis le bord de la couverture
const PUCE = 1.5; // le côté de la puce et l'écart jusqu'au mot : ceux de .s3-ligne dans scene.css
const PREMIERE = 17; // le milieu de la première ligne, depuis le haut de la couverture
const INTERLIGNE = 6.3;
// Le badge, à 3,9 em pour se lire sur un téléphone, ne passe plus sous la coche : il part plus à gauche, et la coche
// déborde du bord de la couverture, comme un tampon.
const COCHE = {x: PLI + 41, y: FEUILLE.y + 56.6, tour: -8};
const BADGE = {x: PLI + 3, y: FEUILLE.y + 58.2, tour: -3};
const BALANCE = {coche: 5, badge: 1.2}; // degrés
const ESQUISSE = 1.1; // em du mot : ce que monte l'esquisse d'une ligne pour sortir de son cache

// Le milieu de la couverture une fois repliée ; pour chaque ligne, le milieu de sa puce (x, y) et le début de son mot
// (mot) : en em de la scène.
export const COUVERTURE = {x: PLI + FEUILLE.largeur / 4, y: FEUILLE.y + FEUILLE.hauteur / 2};
export const placeLigne = (rang) => ({x: PLI + MARGE + PUCE / 2, mot: PLI + MARGE + 2 * PUCE, y: FEUILLE.y + PREMIERE + INTERLIGNE * rang});

export function creerFichier() {
	// Chaque ligne est d'abord une esquisse pâle, un rond vide et un trait de la longueur de son mot : la fiche n'est
	// jamais blanche. Quand l'étiquette arrive, la puce remplit le rond et le mot pousse le trait hors du cache.
	const lignes = LIGNES.map((texte, rang) => {
		const puce = el('span', {classe: 's3-ligne__puce'});
		const mot = el('span', {classe: 's3-ligne__mot', texte});
		const esquisse = el('span', {classe: 's3-ligne__esquisse'});
		const place = `left:${MARGE}em;top:${n(PREMIERE + INTERLIGNE * rang)}em`;
		return {
			puce,
			mot,
			esquisse,
			element: el('div', {classe: 's3-ligne', style: place}, [el('span', {classe: 's3-ligne__rond'}, [puce]), el('span', {classe: 's3-ligne__cache'}, [esquisse, mot])]),
		};
	});
	const couverture = el('div', {classe: 's3-face s3-face--verso s3-couverture'}, [
		el('div', {classe: 's3-couverture__tete'}, [el('span', {texte: NOM})]),
		...lignes.map((ligne) => ligne.element),
	]);
	const volet = el('div', {classe: 's3-volet'}, [el('div', {classe: 's3-face'}, [creerFeuille('gauche')]), couverture]);
	const cadre = `left:${FEUILLE.x}em;top:${FEUILLE.y}em;width:${FEUILLE.largeur / 2}em;height:${FEUILLE.hauteur}em`;
	const pli = el('div', {classe: 's3-pli', style: cadre}, [volet]);
	const coche = el('div', {classe: 's3-pose s3-tampon'}, [creerCoche()]);
	const badge = el('div', {classe: 's3-pose s3-tampon'}, [creerBadge(VALIDE, 'vert')]);

	const tamponner = (element, {x, y, tour}, claque) =>
		poser(element, `translate3d(${n(x)}em, ${n(y)}em, 0) rotate(${n(tour, 1)}deg) scale(${n(Math.max(0, claque), 3)})`, avancee(claque, 0, 0.2));

	return {
		pli,
		tampons: [coche, badge],
		// leve : vrai dès que la moitié gauche est vide et peut se replier (elle prend alors la place de la feuille
		// posée). angle : de 0 (à plat) à 180 degrés (repliée). ecrites : pour chaque ligne, {puce, mot} de 0 à 1.
		// balance : de -1 à 1, les deux tampons ne tiennent pas tout à fait en place.
		regler({leve, angle, ecrites, valide, signe, balance}) {
			poser(pli, undefined, leve ? 1 : 0);
			poser(volet, `rotateY(${n(angle, 1)}deg)`);
			lignes.forEach((ligne, rang) => {
				poser(ligne.puce, `scale(${n(Math.max(0, ecrites[rang].puce), 3)})`);
				poser(ligne.mot, `translate3d(0, ${n((1 - ecrites[rang].mot) * COURSE_MOT, 1)}%, 0)`);
				poser(ligne.esquisse, `translate3d(0, ${n(-ESQUISSE * ecrites[rang].mot, 3)}em, 0)`);
			});
			tamponner(coche, {...COCHE, tour: COCHE.tour + BALANCE.coche * balance}, valide);
			tamponner(badge, {...BADGE, tour: BADGE.tour - BALANCE.badge * balance}, signe);
		},
	};
}
