// Le quadrillage du fond dérive lentement, comme dans la vidéo : rien n'est jamais tout à fait immobile. Ramenée à un
// pas de quadrillage, la dérive ne découvre jamais le bord de la couche.
import {abonner} from './moteur/boucle.js';
import {FOND} from './valeurs.js';

export function animerFond() {
	const quadrillage = document.querySelector('.fond__quadrillage');
	const pas = parseFloat(getComputedStyle(quadrillage).backgroundSize) || FOND.pas;
	return abonner((t) => {
		const x = (t * FOND.derive[0]) % pas;
		const y = (t * FOND.derive[1]) % pas;
		quadrillage.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
	});
}
