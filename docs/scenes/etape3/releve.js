// Le relevé des coupes : un viseur passe d'une vignette à l'autre, un trait tombe à chaque changement de plan, et
// sous chaque trait le spectre du son porte un pic (le guide parle des « bruitages sur les coupes »).
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {coupe, COUPES, VIGNETTE} from './geometrie.js';

const PALPITE = 0.28; // ce qu'un pic gagne ou perd de hauteur au repos
const DEBORD = 0.6; // ce que le trait dépasse de la vignette, en haut et en bas
const EQUERRES = [[-1, -1, 0], [1, -1, 90], [1, 1, 180], [-1, 1, 270]]; // côté en x, côté en y, quart de tour

export function creerReleve() {
	const coupes = COUPES.map((apres) => {
		const {x, haut, bas} = coupe(apres);
		return {
			x,
			haut: haut - DEBORD,
			bas,
			trait: el('div', {classe: 's3-pose s3-coupe', style: `height:${n(VIGNETTE.hauteur + 2 * DEBORD)}em`}),
			tete: el('div', {classe: 's3-pose s3-coupe__tete'}),
			pic: el('div', {classe: 's3-pose s3-pic'}),
		};
	});
	const equerres = EQUERRES.map(([cx, cy, tour]) => ({cx, cy, tour, element: el('div', {classe: 's3-pose s3-viseur'})}));

	return {
		elements: [...coupes.flatMap((c) => [c.pic, c.trait, c.tete]), ...equerres.map((equerre) => equerre.element)],
		// tombees : pour chaque coupe, de 0 à 1 (un ressort peut dépasser 1). sursauts : ce que chaque pic gagne en
		// hauteur quand la cote des bruitages s'y accroche. viseur : {x, y, largeur, hauteur, force}, en em.
		// vague : l'oscillation lente de la scène ; les pics du son ne tiennent pas en place.
		regler({tombees, sursauts, viseur, vague}) {
			coupes.forEach((c, rang) => {
				const v = Math.max(0, tombees[rang]);
				poser(c.trait, `translate3d(${n(c.x)}em, ${n(c.haut)}em, 0) scaleY(${n(v, 3)})`, v > 0.01 ? 1 : 0);
				poser(c.tete, `translate3d(${n(c.x)}em, ${n(c.haut)}em, 0) rotate(45deg) scale(${n(v, 3)})`, v > 0.01 ? 1 : 0);
				poser(c.pic, `translate3d(${n(c.x)}em, ${n(c.bas + 0.4)}em, 0) scaleY(${n(v * (1 + sursauts[rang] + PALPITE * vague(40 + rang, 2.6)), 3)})`, v > 0.01 ? 1 : 0);
			});
			for (const {cx, cy, tour, element} of equerres) {
				const x = viseur.x + (cx * viseur.largeur) / 2;
				const y = viseur.y + (cy * viseur.hauteur) / 2;
				poser(element, `translate3d(${n(x)}em, ${n(y)}em, 0) rotate(${tour}deg) scale(${n(Math.max(0, viseur.force), 3)})`, viseur.force > 0.01 ? 1 : 0);
			}
		},
	};
}
