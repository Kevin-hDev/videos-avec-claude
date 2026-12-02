// Le drapeau planté au-dessus de la case de demain, derrière la lettre de son jour : le jour, et l'heure qui roule
// jusqu'à celle de l'exemple du guide, « demain à 18 h » (guide/06-publier.md, partie 4). Il reste debout face à
// nous quand le semainier bascule.
import {onde} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {DUREES} from '../../js/valeurs.js';
import {creerMot, leverMot, partTexte} from './cache.js';
import {creerHeure} from './heure.js';
import {APLOMB, boite, CASE, centreCase, DEMAIN, JOUR} from './mesures.js';

const HEURE = 18;
const DRAPEAU = {l: 21, h: 19.5, recul: 0.4, balance: 1.2};

export function creerDrapeau() {
	const jour = creerMot('demain', 's6-drapeau__jour');
	const heure = creerHeure(HEURE);
	const pied = {x: centreCase(DEMAIN).x, y: CASE.haut - JOUR.h - DRAPEAU.recul};
	const element = el('div', {classe: 's6-drapeau', style: boite(pied.x - DRAPEAU.l / 2, pied.y - DRAPEAU.h, DRAPEAU.l, DRAPEAU.h)}, [
		el('span', {classe: 's6-drapeau__carte'}, [jour.element, heure.element]),
		el('span', {classe: 's6-drapeau__pied'}),
	]);

	return {
		element,
		// plante : le ressort du drapeau ; ecoule : secondes depuis qu'il est planté.
		regler({etat, camera, plante, ecoule}) {
			const balance = etat.fige ? 0 : DRAPEAU.balance * onde(etat.t, 4);
			poser(element, `translateZ(0.2em) rotateX(${n(APLOMB - camera.angle)}deg) rotate(${n(balance)}deg) scale(${n(Math.max(0, plante), 3)})`, plante > 0.02 ? 1 : 0);
			leverMot(jour, partTexte(ecoule, DUREES.mot, plante));
			// Au retour (ecoule retombe à 0), l'heure reste posée pendant que le drapeau rentre.
			heure.regler(ecoule > 0 ? ecoule : plante > 0.02 ? Infinity : 0);
		},
	};
}
