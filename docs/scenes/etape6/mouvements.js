// Les deux gestes que plusieurs objets de la scène partagent.
import {bosse, melanger} from '../../js/moteur/courbes.js';
import {DUREES, RESSORTS} from '../../js/valeurs.js';

// Le sursaut d'un objet qui reçoit un coup : il part d'un coup, puis revient par un ressort. ecoule : secondes
// depuis le coup (0 : pas encore, Infinity : depuis longtemps), et dans les deux cas le sursaut vaut 0.
export const sursaut = (ecoule) => bosse(ecoule, DUREES.cadenceClaque, RESSORTS.claque);

// Un point à « part » (de 0 à 1) du chemin fait de segments droits qui passe par « points » ({x, y}).
export function creerTrajet(points) {
	const longueurs = points.slice(1).map((point, k) => Math.hypot(point.x - points[k].x, point.y - points[k].y));
	const total = longueurs.reduce((somme, longueur) => somme + longueur, 0);
	return (part) => {
		let reste = part * total;
		for (let k = 0; k < longueurs.length; k++) {
			if (reste <= longueurs[k] || k === longueurs.length - 1) {
				const ou = longueurs[k] > 0 ? Math.min(1, reste / longueurs[k]) : 0;
				return {x: melanger(points[k].x, points[k + 1].x, ou), y: melanger(points[k].y, points[k + 1].y, ou)};
			}
			reste -= longueurs[k];
		}
		return points[points.length - 1];
	};
}
