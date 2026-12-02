// « programmée », le point d'orgue de la scène et des six étapes : le tampon tombe de haut sur le semainier, s'y
// écrase, et des éclats partent de sous lui en étoile puis rapetissent jusqu'à disparaître. Le tampon arrive par
// sa chute (translateZ), jamais par la transparence ; les éclats ne vivent que dans le temps, rien en « fige ».
import {adoucie, avancee, melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerBadge, creerCoche} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {DUREES} from '../../js/valeurs.js';

// z : em au-dessus de sa place au départ (assise : sa place, juste au-dessus des cases) ; penche, pose : degrés au
// départ, puis posé ; grand : ce qu'il a de taille en plus au départ ; ecrase : son écrasement au plus fort du choc.
const CHUTE = {z: 34, assise: 1.4, penche: -16, pose: -6, grand: 0.7, ecrase: 0.5};
const ECLATS = 12;
const ETOILE = {portee: 15, ecart: 5, vol: DUREES.bloc * 2.2, tient: 0.35}; // em ; secondes ; part du vol à pleine taille
const TEINTES = ['accent', 'vert', 'encre'];

export function creerTampon() {
	const badge = creerBadge('programmée', 'vert');
	badge.prepend(creerCoche());
	const tampon = el('div', {classe: 's6-tampon'}, [badge]);
	const eclats = Array.from({length: ECLATS}, (_, k) => {
		const angle = (2 * Math.PI * (k + 0.5 * (k % 2))) / ECLATS;
		const portee = ETOILE.portee + ETOILE.ecart * ((k * 7) % 3) / 2;
		return {
			element: el('span', {classe: `s6-eclat s6-eclat--${TEINTES[k % TEINTES.length]}`}),
			x: Math.cos(angle) * portee * 1.5, // l'étoile s'étale en largeur : le tampon est large
			y: Math.sin(angle) * portee,
			tour: (k % 2 ? 1 : -1) * (90 + 40 * (k % 3)),
		};
	});
	const element = el('div', {classe: 's6-frappe'}, [...eclats.map((eclat) => eclat.element), tampon]);

	return {
		element,
		// marque : le ressort de la chute (0 en haut, 1 écrasé) ; ecoule : secondes depuis la frappe.
		regler({marque, ecoule, fige}) {
			// Au-delà de 1, le ressort écrase le tampon sur place : il ne s'enfonce jamais dans le semainier.
			const haut = Math.max(0, 1 - marque);
			const ecrase = Math.max(0, marque - 1);
			poser(
				tampon,
				`translateZ(${n(CHUTE.assise + CHUTE.z * haut)}em) rotate(${n(melanger(CHUTE.penche, CHUTE.pose, Math.min(1, marque)))}deg) scale(${n(1 + CHUTE.grand * haut + CHUTE.ecrase * ecrase, 3)}, ${n(1 + CHUTE.grand * haut - CHUTE.ecrase * ecrase, 3)})`,
				marque > 0.02 ? 1 : 0,
			);
			// Les éclats partent quand le tampon touche le semainier (le ressort franchit 1 pour la première fois).
			const depuis = fige ? 0 : Math.max(0, ecoule - DUREES.cadenceClaque * 2);
			eclats.forEach(({element: eclat, x, y, tour}) => {
				const vol = avancee(depuis, 0, ETOILE.vol);
				const loin = adoucie(vol);
				const taille = depuis > 0 ? 1 - avancee(vol, ETOILE.tient, 1) : 0;
				poser(eclat, `translate3d(${n(x * loin)}em, ${n(y * loin)}em, 1em) rotate(${n(tour * loin)}deg) scale(${n(taille, 3)})`);
			});
		},
	};
}
