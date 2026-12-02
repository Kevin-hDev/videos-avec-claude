// Le flux : la voix qui sort de la source qui parle et va se planter dans la piste. Un brin naît derrière la source,
// petite goutte, plonge vers le bas et arrive d'aplomb sur sa fente, où il devient la barre de l'onde.
import {avancee, melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';

// En em de la scène.
const SORTIE = 30; // le brin sort de la source droit vers le bas, sous sa pastille, avant d'obliquer vers sa fente
const APPROCHE = 14; // et il arrive d'aplomb sur elle
const GOUTTE = {l: 1.8, e: 1.1}; // le brin quand il quitte la source
const DEGRES = 180 / Math.PI;

const courbe = (a, b, c, d, u) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
const pente = (a, b, c, d, u) => 3 * (1 - u) ** 2 * (b - a) + 6 * (1 - u) * u * (c - b) + 3 * u * u * (d - c);

export function creerFlux(nombre) {
	const brins = Array.from({length: nombre}, () => el('span', {classe: 's4-brin'}));

	return {
		elements: brins,
		// vol(k) : où en est le brin k, de 0 (dans la source) à 1 (dans la piste). bouche : le centre de la source qui
		// parle, ou null. fente(k) : où il arrive. barre(k) : {l, h}, la barre qu'il devient. ecart(k) : ce dont il
		// s'écarte de sa route en chemin (la vie du flux quand le défilement s'arrête).
		regler({vol, bouche, fente, barre, ecart}) {
			brins.forEach((brin, k) => {
				const u = bouche ? vol(k) : 0;
				if (u <= 0 || u >= 1) return poser(brin, undefined, 0);
				const f = fente(k);
				const cible = barre(k);
				const xs = [bouche.x, bouche.x, f.x, f.x];
				const ys = [bouche.y, bouche.y + SORTIE, f.y - APPROCHE, f.y];
				const long = melanger(GOUTTE.l, cible.h, avancee(u, 0.55, 1) ** 2);
				const epais = melanger(GOUTTE.e, cible.l, avancee(u, 0.3, 0.8));
				const dx = pente(...xs, u);
				const dy = pente(...ys, u);
				const norme = Math.hypot(dx, dy) || 1;
				const cote = ecart(k) * Math.sin(Math.PI * u);
				const x = courbe(...xs, u) - (dy / norme) * cote;
				const y = courbe(...ys, u) + (dx / norme) * cote;
				poser(brin, `translate3d(${n(x)}em, ${n(y)}em, 0) rotate(${n(Math.atan2(dy, dx) * DEGRES, 1)}deg) scale(${n(long, 3)}, ${n(epais, 3)})`, 1);
			});
		},
	};
}
