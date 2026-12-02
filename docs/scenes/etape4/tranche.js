// L'onde qui monte de la tranche : quand la feuille est vue de profil, elle n'est plus qu'un trait et la piste ne s'est
// pas encore relevée ; l'onde du texte en sort déjà, debout, puis passe barre à barre sur la piste qui se relève.
// Sans elle, cet instant de la bascule était le plus vide de la scène.
import {avancee, melanger, onde} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {PALE} from './piste.js';
import {PAROLE} from './prises.js';

// La part de la bascule où l'onde monte : du milieu d'abord, les bords ensuite. Pas avant 0,72 : le texte de la
// feuille s'efface de 0,45 à 0,8 (feuille.js), et une onde montée plus tôt passait sur ses lettres encore lisibles.
const MONTER = {milieu: [0.72, 0.92], bord: [0.85, 1]};

export function creerTranche(nombre) {
	const barres = Array.from({length: nombre}, () => el('span', {classe: 's4-tranche'}));

	return {
		elements: barres,
		// part : la bascule de la feuille, de 0 à 1. releve : la piste, de 0 (par la tranche) à 1 (face à nous).
		// fente(k), muette(k) : la place et la taille de la barre k de la piste, en em de la scène (piste.js).
		regler({part, releve, fente, muette, t, vie}) {
			barres.forEach((barre, k) => {
				const bord = Math.abs(k / (nombre - 1) - 0.5) * 2;
				const monte = avancee(part, melanger(MONTER.milieu[0], MONTER.bord[0], bord), melanger(MONTER.milieu[1], MONTER.bord[1], bord));
				// Elle passe la main au rythme où la piste dresse sa barre k (piste.js, « muette »).
				const passe = avancee(releve, 0.35 + (0.5 * k) / nombre, 0.5 + (0.5 * k) / nombre);
				const hauteur = monte * (1 - passe) * (1 + vie * 0.12 * onde(t, k, PAROLE));
				if (hauteur <= 0.002) return poser(barre, undefined, 0);
				const ou = fente(k);
				const taille = muette(k);
				poser(barre, `translate3d(${n(ou.x)}em, ${n(ou.y)}em, 0) scale(${n(taille.l, 3)}, ${n(taille.h * hauteur, 3)})`, melanger(1, PALE, passe));
			});
		},
	};
}
