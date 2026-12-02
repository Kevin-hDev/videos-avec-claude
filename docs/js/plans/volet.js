// Les volets de la vidéo : entre deux plans, le chiffre de l'étape qui arrive (ou le cadenas, vers le catalogue)
// traverse l'écran à cheval sur la couture. Sur un écran plus haut que large il monte, comme dans la vidéo ; plus
// large que haut, il couvre toute la hauteur et file de droite à gauche, si bien que la couture, verticale, reste sous
// lui d'un bord à l'autre de l'écran. Ce module place chaque volet, lisse sa vitesse pour sa traîne, et rend le
// découpage de chacun des deux plans, que js/plans/plans.js pose.
import {douce, melanger} from '../moteur/courbes.js';
import {VOLET} from '../valeurs.js';
import {creerCadenasGeant} from './cadenasVolet.js';
import {creerChiffre} from './chiffreVolet.js';

const n = (x) => x.toFixed(1);

export function creerVolets(plans) {
	const couche = document.querySelector('[data-volets]');
	const volets = plans.map((plan) =>
		plan.rang === 0 ? null : {forme: plan.etape ? creerChiffre(String(plan.etape)) : creerCadenasGeant(), actif: false, position: null, vitesse: 0, couture: null},
	);
	for (const volet of volets) if (volet) couche.append(volet.forme.element);
	const ecran = {largeur: 0, hauteur: 0, sens: 'monte'};
	// La ligne de base et l'encre du chiffre changent quand Anton arrive : tout se remesure.
	document.fonts?.addEventListener('loadingdone', () => {
		if (ecran.largeur) for (const volet of volets) volet?.forme.mesurer(ecran);
	});

	// Le polygone d'un plan pendant un volet, en pixels du plateau (épinglé en haut à gauche de l'écran). Le plan qui
	// arrive est sous la couture (ou à sa droite), celui qui part au-dessus (ou à sa gauche). La marge déborde de
	// l'écran pour ne rien rogner de ce qui dépasse du plateau.
	function polygone(couture, cote) {
		const {largeur: W, hauteur: H, sens} = ecran;
		const m = Math.max(W, H);
		const [premier, dernier] = [couture[0], couture[couture.length - 1]];
		const trace = couture.map(([x, y]) => `${n(x)}px ${n(y)}px`);
		let points;
		if (sens === 'monte') {
			points =
				cote === 'arrivee'
					? [`${-m}px ${n(premier[1])}px`, ...trace, `${W + m}px ${n(dernier[1])}px`, `${W + m}px ${H + m}px`, `${-m}px ${H + m}px`]
					: [`${-m}px ${-m}px`, `${W + m}px ${-m}px`, `${W + m}px ${n(dernier[1])}px`, ...trace.reverse(), `${-m}px ${n(premier[1])}px`];
		} else {
			points =
				cote === 'arrivee'
					? [`${n(premier[0])}px ${-m}px`, ...trace, `${n(dernier[0])}px ${H + m}px`, `${W + m}px ${H + m}px`, `${W + m}px ${-m}px`]
					: [`${-m}px ${-m}px`, `${n(premier[0])}px ${-m}px`, ...trace, `${n(dernier[0])}px ${H + m}px`, `${-m}px ${H + m}px`];
		}
		return `polygon(${points.join(', ')})`;
	}

	return {
		// Lit la mise en page : à la mesure des plans, jamais dans la boucle.
		mesurer(largeur, hauteur) {
			ecran.largeur = largeur;
			ecran.hauteur = hauteur;
			ecran.sens = largeur > hauteur ? 'file' : 'monte';
			for (const volet of volets) volet?.forme.mesurer(ecran);
		},

		image(etats, t, dt) {
			const {largeur: W, hauteur: H, sens} = ecran;
			for (const plan of etats) {
				const volet = volets[plan.rang];
				if (!volet) continue;
				const {entree} = plan.etat;
				const actif = entree > 0 && entree < 1;
				if (actif !== volet.actif) {
					volet.actif = actif;
					volet.forme.element.classList.toggle('volet--actif', actif);
					volet.position = null;
					volet.vitesse = 0;
					if (actif) volet.forme.activer?.(entree);
				}
				if (!actif) {
					volet.couture = null;
					continue;
				}
				// Le milieu de l'encre part de juste hors de l'écran et finit juste hors de l'écran, de l'autre côté.
				const {largeur: w, hauteur: h} = volet.forme.boite;
				const avance = volet.forme.avancee ? volet.forme.avancee(entree) : douce(entree);
				const x = sens === 'file' ? melanger(W + w / 2, -w / 2, avance) : W / 2;
				const y = sens === 'file' ? H / 2 : melanger(H + h / 2, -h / 2, avance);
				const position = sens === 'file' ? x : y;
				if (volet.position !== null && dt > 0) {
					const vitesse = (volet.position - position) / dt;
					volet.vitesse += (vitesse - volet.vitesse) * (1 - Math.exp(-dt / VOLET.lissage));
				}
				volet.position = position;
				volet.couture = volet.forme.poser({x, y, vitesse: volet.vitesse, t, entree});
			}
		},

		// Le découpage du plan qui arrive par le volet « rang » (cote « arrivee ») ou de celui qui part (« depart »).
		decoupe(rang, cote) {
			const couture = volets[rang]?.couture;
			return couture ? polygone(couture, cote) : '';
		},
	};
}
