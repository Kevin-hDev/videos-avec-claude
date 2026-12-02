// La scène par défaut d'une étape, tant que la sienne n'est pas écrite : la page du guide au centre, et les outils de
// l'étape qui sortent de derrière elle à mesure qu'on défile, puis tournent lentement autour. Elle suit le contrat
// décrit en tête de registre.js, comme n'importe quelle scène.
import {creerCompteur} from '../moteur/compteur.js';
import {avancee, flottement} from '../moteur/courbes.js';
import {creerDeclencheur} from '../moteur/declencheur.js';
import {n, poser} from '../moteur/style.js';
import {creerCoche} from '../pieces/badge.js';
import {creerTuileOutil} from '../pieces/cartes.js';
import {el} from '../pieces/element.js';
import {RESSORTS} from '../valeurs.js';

const TUILES_MAX = 8;
const ORBITE = {x: 37, y: 36}; // demi-axes de l'ellipse, en em
const TOUR = 90; // secondes pour un tour complet
const DEPLOIEMENT = [0.06, 0.5];
const BARRES = [30, 24, 28, 18];

export function creerScene({racine, etape, outils}) {
	const choisis = outils.slice(0, TUILES_MAX);
	// Chaque tuile part quand le défilement passe son seuil, et joue alors son ressort dans le temps.
	const tuiles = choisis.map((outil, k) => ({
		element: el('div', {classe: 'sd-tuile'}, [creerTuileOutil(outil, {nom: false})]),
		sortie: creerDeclencheur(DEPLOIEMENT[0] + ((DEPLOIEMENT[1] - DEPLOIEMENT[0]) * k) / Math.max(1, choisis.length - 1), RESSORTS.elan),
	}));
	const compteur = creerCompteur();
	compteur.regler(outils.length);
	const bilan = el('div', {classe: 'sd-bilan'}, [creerCoche(), compteur.element, el('span', {texte: outils.length > 1 ? 'outils' : 'outil'})]);
	const page = el('div', {classe: 'sd-page'}, [
		el('span', {classe: 'sd-page__chiffre', texte: String(etape)}),
		el('span', {classe: 'sd-page__lignes'}, BARRES.map((largeur) => el('span', {style: `width:${largeur}em`}))),
	]);
	racine.append(...tuiles.map((tuile) => tuile.element), page, bilan);

	const valide = creerDeclencheur(0.72, RESSORTS.claque);
	let compte = false;

	return {
		image(etat) {
			const {t, fige} = etat;
			const f = fige ? {x: 0, y: 0} : flottement(t, etape);
			poser(page, `translate3d(${n(f.x)}px, ${n(f.y)}px, 0) rotate(${n(-3 + f.y * 0.12)}deg)`);

			tuiles.forEach((tuile, k) => {
				const part = tuile.sortie.valeur(etat);
				const angle = (2 * Math.PI * k) / tuiles.length - Math.PI / 2 + (fige ? 0 : (2 * Math.PI * t) / TOUR);
				poser(
					tuile.element,
					`translate3d(${n(Math.cos(angle) * ORBITE.x * part)}em, ${n(Math.sin(angle) * ORBITE.y * part)}em, 0) scale(${n(Math.max(0, part), 3)})`,
					part > 0.03 ? 1 : 0,
				);
			});

			const claque = valide.valeur(etat);
			poser(bilan, `scale(${n(Math.max(0, claque), 3)})`, avancee(claque, 0, 0.2));
			if (fige) return compteur.poser();
			if (claque > 0 && !compte) {
				compte = true;
				compteur.armer();
				compteur.lancer(t);
			} else if (claque <= 0) compte = false;
			compteur.image(t);
		},
	};
}
