// L'heure qui roule jusqu'à celle de l'exemple du guide : une roue d'heures pleines, qui ne montre jamais que des
// heures qui existent (le compteur commun ferait rouler chaque chiffre de 0 à 9, et passerait par « 95 h »).
// La roue est une fonction du temps écoulé depuis son départ : juste à l'envers, en « fige » et à l'arrivée en cours.
import {adoucie, avancee} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {DUREES} from '../../js/valeurs.js';

const PREMIERE = 8; // la roue part du matin et tourne d'heure en heure jusqu'à « derniere »

// derniere : l'heure à afficher, entière, de PREMIERE à 23.
export function creerHeure(derniere) {
	if (!Number.isInteger(derniere) || derniere < PREMIERE || derniere > 23) throw new Error(`Heure : ${derniere} n'est pas une heure de ${PREMIERE} à 23.`);
	const heures = Array.from({length: derniere - PREMIERE + 1}, (_, k) => PREMIERE + k);
	const roue = el('span', {classe: 's6-heure__roue'}, heures.map((heure) => el('span', {texte: String(heure)})));
	// La scène entière est cachée aux lecteurs d'écran (index.html) : la roue n'a pas besoin de texte de lecture.
	const element = el('span', {classe: 's6-heure'}, [el('span', {classe: 's6-heure__fenetre'}, [roue]), el('span', {classe: 's6-heure__unite', texte: 'h'})]);

	return {
		element,
		// ecoule : secondes depuis le départ (0 : à la première heure ; Infinity : arrivée depuis longtemps).
		regler(ecoule) {
			const rang = adoucie(avancee(ecoule, 0, DUREES.compteur)) * (heures.length - 1);
			poser(roue, `translate3d(0, ${n((-rang * 100) / heures.length, 3)}%, 0)`);
		},
	};
}
