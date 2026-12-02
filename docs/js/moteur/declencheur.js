// Un déclencheur relie le défilement au temps : il part quand l'avancement « p » franchit son seuil, joue alors un
// ressort dans le temps, et revient à zéro quand « p » repasse sous le seuil. C'est lui qui garde l'état : une scène
// qui s'en sert reste juste quand le visiteur remonte, saute au milieu ou demande moins de mouvement.
import {RESSORTS} from '../valeurs.js';
import {adoucie, avancee, ressort} from './courbes.js';

const RETOUR = 0.18; // secondes pour revenir à zéro quand on repasse sous le seuil

export function creerDeclencheur(seuil, config = RESSORTS.elan) {
	let actif = null; // null : jamais évalué
	let depuis = 0;
	let hauteur = 0; // valeur au moment de repasser sous le seuil

	const basculer = (dessus, t) => {
		if (actif === null) {
			// Première évaluation déjà au-delà du seuil (arrivée par un lien, page rechargée plus bas) : l'effet est
			// considéré comme joué depuis longtemps, il ne se rejoue pas.
			actif = dessus;
			depuis = dessus ? -Infinity : t;
			hauteur = 0;
		} else if (dessus !== actif) {
			hauteur = dessus ? 0 : Math.min(1, ressort(t - depuis, config));
			actif = dessus;
			depuis = t;
		}
	};

	return {
		// De 0 à 1 (un ressort dépasse un peu 1 avant de s'y poser). « fige » : état final immédiat, sans mouvement.
		valeur({p, t, fige}, retard = 0) {
			if (fige) return p >= seuil ? 1 : 0;
			basculer(p >= seuil, t);
			if (actif) return ressort(t - depuis - retard, config);
			return hauteur * (1 - adoucie(avancee(t, depuis, depuis + RETOUR)));
		},
		// Secondes écoulées depuis le franchissement (0 tant que le seuil n'est pas franchi) : pour une frappe lettre
		// par lettre, une cascade, tout ce qui se déroule dans le temps après le seuil.
		ecoule({p, t, fige}) {
			if (fige) return p >= seuil ? Infinity : 0;
			basculer(p >= seuil, t);
			return actif ? t - depuis : 0;
		},
	};
}
