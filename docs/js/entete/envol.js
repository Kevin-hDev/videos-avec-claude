// Le vol des six tuiles d'étape vers leur segment du rail. Chacune part en arc, rétrécit régulièrement jusqu'à la
// hauteur de son segment et y entre par le bas, presque à la verticale. Le rail est peint par-dessus la page : arrivée,
// la tuile est cachée derrière son segment, qui prend alors son chiffre (rail.chiffre, avec son sursaut).
import {melanger} from '../moteur/courbes.js';

const ELAN = 0.3; // où part l'arc : cette part du chemin horizontal est faite dès le premier tiers
const MILIEU = 0.5; // hauteur du point de contrôle de l'arc, en part de la montée
const BOMBE = 0.14; // un vol tout droit se courbe d'autant de sa hauteur, vers le milieu de l'écran…
const BOMBE_MAX = 80; // … au plus de tant de pixels
const DANS_LE_SEGMENT = 0.9; // côté de la tuile arrivée, en part de la hauteur du segment : elle y disparaît en entier
const AU_REPOS = Object.freeze({dx: 0, dy: 0, echelle: 1});

// Le trajet de chaque tuile, en pixels de l'écran. cadre : la place de la scène ; u : son em ; cibles : rail.cible.
export function mesurerVols({etapes, cibles, cadre, u, largeurEcran}) {
	return etapes.map((etape, rang) => {
		const cible = cibles[rang];
		if (!cible || !(u > 0)) return null;
		const {x, y, largeur, hauteur} = etape.place;
		const x0 = cadre.left + (x + largeur / 2) * u;
		const y0 = cadre.top + (y + hauteur / 2) * u;
		const x1 = cible.x + cible.largeur / 2;
		const y1 = cible.y + cible.hauteur / 2;
		const montee = y0 - y1;
		const vers = x1 < largeurEcran / 2 ? 1 : -1;
		const bombe = vers * Math.max(0, Math.min(BOMBE_MAX, BOMBE * montee) - Math.abs(x1 - x0) / 2);
		const cote = Math.min(cible.largeur, cible.hauteur) * DANS_LE_SEGMENT;
		return {x0, y0, x1, y1, cx: melanger(x0, x1, ELAN) + bombe, cy: y1 + montee * MILIEU, echelle: cote / (largeur * u)};
	});
}

// v de 0 (à sa place) à 1 (dans son segment) : le déplacement en pixels depuis sa place, et sa taille (1 : la sienne).
export function positionEnVol(vol, v) {
	if (!vol || v <= 0) return AU_REPOS;
	const a = 1 - v;
	const x = a * a * vol.x0 + 2 * a * v * vol.cx + v * v * vol.x1;
	const y = a * a * vol.y0 + 2 * a * v * vol.cy + v * v * vol.y1;
	return {dx: x - vol.x0, dy: y - vol.y0, echelle: melanger(1, vol.echelle, v)};
}
