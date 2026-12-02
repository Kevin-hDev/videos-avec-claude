// Le cadenas de la vidéo : ce qu'elle promettait de donner. Même dessin que celui du rail (index.html), pour les
// pièces qui en ont besoin en grand. « ouvrirCadenas » le règle de fermé (0) à ouvert (1) : l'anse se lève et pivote,
// le corps vert monte par l'opacité.
import {svg} from './element.js';

const LEVEE = 4; // unités du dessin (grille de 30 × 38)
const ROTATION = -28; // degrés

export function creerCadenas() {
	return svg('svg', {classe: 'cadenas', viewBox: '0 0 30 38', 'aria-hidden': 'true', focusable: 'false'}, [
		svg('g', {classe: 'cadenas__anse'}, [
			svg('path', {d: 'M6 17V10a9 9 0 0 1 18 0v7', fill: 'none', 'stroke-width': '4.5', 'stroke-linecap': 'round'}),
		]),
		svg('rect', {classe: 'cadenas__corps', x: '0', y: '15', width: '30', height: '23', rx: '6'}),
		svg('rect', {classe: 'cadenas__corps cadenas__corps--ouvert', x: '0', y: '15', width: '30', height: '23', rx: '6'}),
		svg('circle', {classe: 'cadenas__serrure', cx: '15', cy: '25', r: '3.2'}),
		svg('rect', {classe: 'cadenas__serrure', x: '13.4', y: '25', width: '3.2', height: '6', rx: '1.6'}),
	]);
}

export function ouvrirCadenas(cadenas, ouverture) {
	const anse = cadenas.querySelector('.cadenas__anse');
	const vert = cadenas.querySelector('.cadenas__corps--ouvert');
	anse.style.transform = `translateY(${(-LEVEE * ouverture).toFixed(2)}px) rotate(${(ROTATION * ouverture).toFixed(2)}deg)`;
	vert.style.opacity = String(Math.min(1, Math.max(0, ouverture * 1.6)));
}
