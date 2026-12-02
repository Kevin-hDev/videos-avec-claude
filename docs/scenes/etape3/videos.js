// Les « 1 ou 2 vidéos » du titre. Au début, la deuxième sort en éventail de derrière la première, qui est le dessus du
// paquet de la planche, puis elle file sous la feuille. À la fin, deux vidéos ressortent de derrière le fichier : ce
// sont elles dont il garde le style.
import {melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {COUVERTURE} from './fichier.js';
import {PLANS} from './geometrie.js';
import {creerCarte, PAQUET} from './planche.js';

const EVENTAIL = {x: 61, y: 32, tour: 9}; // la deuxième vidéo, sortie de derrière le paquet
const ABRI = {...COUVERTURE, tour: 0, echelle: 0.7}; // sous la moitié droite de la feuille : personne ne les y voit
// Derrière le bord gauche du fichier, la première devant la deuxième. graine : pour qu'elles ne flottent pas ensemble.
// La première porte l'habit du premier plan : c'est la vidéo que la planche a découpée. La deuxième est une autre
// vidéo, d'un autre habit.
const FIN = [
	{x: 44, y: 44.5, tour: -5, graine: 31, habit: PLANS[0].habit},
	{x: 35.5, y: 47.5, tour: -14, graine: 37, habit: {composition: 1, fond: 'sombre', marque: 'coeur'}},
];
const BERCE = {y: 0.6, tour: 1.5}; // em, degrés

export function creerVideos() {
	const [premiere, seconde] = FIN.map((fin) => ({...fin, ...creerCarte(fin.habit)}));

	return {
		elements: [seconde.element, premiere.element],
		// sortie : la deuxième vidéo sort en éventail (un ressort peut dépasser 1). rentree : elle file sous la feuille.
		// retour : les deux ressortent de derrière le fichier. vague : l'oscillation lente de la scène.
		regler({sortie, rentree, retour, vague}) {
			const ressortir = (carte, de, echelle, visible, vie = 0) => {
				const berce = vague(carte.graine) * Math.max(vie, Math.min(1, retour));
				const x = melanger(de.x, carte.x, retour);
				const y = melanger(de.y, carte.y, retour) + BERCE.y * berce;
				const tour = melanger(de.tour, carte.tour, retour) + BERCE.tour * berce;
				poser(carte.element, `translate3d(${n(x)}em, ${n(y)}em, 0) rotate(${n(tour, 1)}deg) scale(${n(echelle, 3)})`, visible ? 1 : 0);
			};
			const eventail = {x: melanger(PAQUET.x, EVENTAIL.x, sortie), y: melanger(PAQUET.y, EVENTAIL.y, sortie), tour: EVENTAIL.tour * sortie};
			const cachee = {x: melanger(eventail.x, ABRI.x, rentree), y: melanger(eventail.y, ABRI.y, rentree), tour: eventail.tour * (1 - rentree)};
			ressortir(seconde, cachee, melanger(1, ABRI.echelle, rentree), rentree < 1 || retour > 0, Math.min(1, sortie) * (1 - rentree));
			ressortir(premiere, ABRI, ABRI.echelle, retour > 0);
		},
	};
}
