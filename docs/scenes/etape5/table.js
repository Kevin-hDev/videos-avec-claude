// La table de montage : trois pistes (voix, musique, bruitages, les mots du guide) et la tête de lecture. Ce que la
// tête a déjà lu se colore : chaque piste porte deux copies du même tracé, la seconde derrière un cache qui avance.
// Le cache est une fenêtre à débordement masqué qu'on translate, son contenu translaté d'autant en sens inverse.
import {bosse, ressort} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el, svg} from '../../js/pieces/element.js';
import {DUREES, RESSORTS} from '../../js/valeurs.js';
import {DUREE, INSTANTS, notesDeLaMusique, ondeDeLaVoix} from './partition.js';

// Le repère des tracés : des unités de dessin, étirées à la taille de la piste.
const VUE = {largeur: 640, hauteur: 60};
const BARRES = 64;

function formesDeLOnde() {
	const pas = VUE.largeur / BARRES;
	return ondeDeLaVoix(BARRES).map((hauteur, rang) => {
		const h = Math.max(4, hauteur * (VUE.hauteur - 8));
		return {x: rang * pas + pas * 0.22, y: (VUE.hauteur - h) / 2, width: pas * 0.56, height: h, rx: pas * 0.28};
	});
}

function formesDesNotes() {
	return notesDeLaMusique().map(({debut, duree, hauteur}) => ({
		x: debut * VUE.largeur,
		y: 6 + (1 - hauteur) * (VUE.hauteur - 20),
		width: duree * VUE.largeur,
		height: 8,
		rx: 4,
	}));
}

const tracer = (formes, classe) =>
	svg('svg', {classe, viewBox: `0 0 ${VUE.largeur} ${VUE.hauteur}`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false'}, formes.map((forme) => svg('rect', forme)));

function creerPiste(nom, formes) {
	const lue = el('span', {classe: 's5-piste__lue'}, [tracer(formes, 's5-trace s5-trace--lue')]);
	const cache = el('span', {classe: 's5-piste__cache'}, [lue]);
	return {
		element: el('div', {classe: 's5-piste'}, [el('span', {classe: 's5-piste__nom', texte: nom}), el('span', {classe: 's5-piste__couloir'}, [tracer(formes, 's5-trace'), cache])]),
		lire(lecture) {
			const reste = (1 - lecture) * 100;
			poser(cache, `translate3d(${n(-reste)}%, 0, 0)`);
			poser(lue, `translate3d(${n(reste)}%, 0, 0)`);
		},
	};
}

export function creerTable() {
	const voix = creerPiste('voix', formesDeLOnde());
	const musique = creerPiste('musique', formesDesNotes());
	// Un bruitage par geste, posé sur l'instant du mot qui le déclenche.
	const marques = INSTANTS.map((instant) => {
		const plein = el('span', {classe: 's5-marque__plein'});
		return {instant, plein, element: el('span', {classe: 's5-marque', style: `left:${instant * 100}%`}, [plein])};
	});
	const bruitages = el('div', {classe: 's5-piste'}, [
		el('span', {classe: 's5-piste__nom', texte: 'bruitages'}),
		el('span', {classe: 's5-piste__couloir s5-piste__couloir--marques'}, marques.map((marque) => marque.element)),
	]);
	const tete = el('span', {classe: 's5-tete'});
	const element = el('div', {classe: 's5-table'}, [el('span', {classe: 's5-regle'}), voix.element, musique.element, bruitages, el('span', {classe: 's5-lecture'}, [tete])]);

	return {
		element,
		// lecture : où est la tête, de 0 à 1.
		lire(lecture) {
			voix.lire(lecture);
			musique.lire(lecture);
			poser(tete, `translate3d(${n(lecture * 100)}%, 0, 0)`);
			for (const {instant, plein, element: marque} of marques) {
				const passe = (lecture - instant) * DUREE;
				poser(plein, `scale(${n(Math.max(0, ressort(passe, RESSORTS.claque)), 3)})`);
				poser(marque, `rotate(45deg) scale(${n(1 + 0.5 * bosse(passe, DUREES.cadenceClaque, RESSORTS.claque), 3)})`);
			}
		},
	};
}
