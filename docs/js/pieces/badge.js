// Les badges et la coche. Un badge porte toujours son libellé : sa couleur et sa forme ne font que l'appuyer.
import {el, svg} from './element.js';

const VARIANTES = {
	gratuit: {classe: 'badge--vert', forme: ''},
	'gratuit-limite': {classe: 'badge--papier', forme: 'badge__forme--demi'},
	usage: {classe: 'badge--papier', forme: 'badge__forme--anneau'},
	payant: {classe: 'badge--papier badge--payant', forme: 'badge__forme--carre'},
};

// variante : 'vert', 'papier' ou 'encre'.
export const creerBadge = (texte, variante = 'vert') => el('span', {classe: `badge badge--${variante}`, texte});

// tarif : une entrée de la liste « tarifs » de outils.json ({id, nom}).
export function creerBadgeTarif(tarif) {
	const {classe, forme} = VARIANTES[tarif.id] ?? {classe: 'badge--papier', forme: 'badge__forme--anneau'};
	return el('span', {classe: `badge ${classe}`}, [el('span', {classe: `badge__forme ${forme}`, 'aria-hidden': 'true'}), el('span', {texte: tarif.nom})]);
}

export const creerCoche = () =>
	svg('svg', {classe: 'coche', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, [
		svg('circle', {cx: '12', cy: '12', r: '12'}),
		svg('path', {d: 'M6.6 12.6l3.5 3.5 7.3-7.6'}),
	]);
