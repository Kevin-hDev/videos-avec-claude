// Un geste de l'en-tête : il part quand l'avancement du plan franchit son seuil, se joue ensuite dans le temps et va
// au bout même si le défilement s'arrête, puis se rembobine en RETOUR secondes quand on remonte sous le seuil. À
// aucun arrêt du défilement un objet ne reste donc à mi-course. L'état du seuil est celui de js/moteur/declencheur.js ;
// ce module y ajoute un retour qui part de là où chaque partie du geste en était, même décalée dans le temps.
import {adoucie, avancee} from '../moteur/courbes.js';
import {creerDeclencheur} from '../moteur/declencheur.js';

const RETOUR = 0.24; // secondes

export function creerGeste(seuil) {
	const declencheur = creerDeclencheur(seuil);
	let ecoule = 0; // secondes depuis le franchissement ; 0 sous le seuil, Infinity s'il était franchi d'emblée
	let ecouleAuRetour = 0;
	let retour = -Infinity;
	let maintenant = 0;

	return {
		// Une fois par image, avant les part().
		suivre(etat) {
			maintenant = etat.t;
			const vu = declencheur.ecoule(etat);
			// Sous le seuil, ecoule() rend 0 : passer d'un écoulement positif à 0, c'est être repassé dessous.
			if (vu === 0 && ecoule > 0 && !etat.fige) {
				ecouleAuRetour = ecoule;
				retour = maintenant;
			}
			ecoule = vu;
		},
		get ecoule() {
			return ecoule;
		},
		// Où en est une partie du geste, de 0 à 1 (un ressort peut dépasser 1). « courbe » : les secondes depuis le
		// départ de cette partie → sa position, 0 avant le départ. « retard » : son décalage dans le geste.
		part(courbe, retard = 0) {
			if (ecoule > 0) return courbe(ecoule - retard);
			if (retour === -Infinity) return 0;
			const depuis = ecouleAuRetour - retard;
			if (depuis <= 0) return 0;
			return courbe(depuis) * (1 - adoucie(avancee(maintenant, retour, retour + RETOUR)));
		},
	};
}
