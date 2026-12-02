// Le texte d'un plan épinglé : les mots du titre montent derrière leur cache dès que le volet commence à découvrir le
// plan, puis ses blocs ([data-bloc]) se découvrent. Tout se recouche quand le plan quitte l'écran, pour rejouer à la
// prochaine arrivée.
import {creerMontee} from '../moteur/mots.js';

// Part du volet d'entrée à partir de laquelle le titre monte. Tôt, pour qu'il soit déjà en place quand le chiffre géant
// passe sur lui : levé aux trois quarts du volet (0,7 avant le 02/12), il laissait derrière le chiffre un plan vide,
// « 5 : » seul (critique du 02/12, défaut 5).
const LEVER = 0.12;

export function creerTitrePlan(plan) {
	const montee = creerMontee(plan.section.querySelector('[data-mots]'), [...plan.section.querySelectorAll('[data-bloc]')]);
	montee.coucher();
	return {
		image({entree, t}) {
			if (!montee.levee() && entree >= LEVER) montee.lever(t);
			montee.image(t);
		},
		sortir() {
			montee.coucher();
		},
	};
}
