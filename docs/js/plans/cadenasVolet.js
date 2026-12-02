// Le cadenas géant du volet vers le catalogue : la promesse de la vidéo, tenue au bout des six étapes. Il arrive fermé
// et en volume, avec la matière des tuiles (corps de papier éclairé par le haut, tranche, bord, serrure et anse
// d'acier, ombre portée) : aucune grande surface sombre, les seules de la page sont les terminaux (décision du 02/12).
// Il s'ouvre au milieu de sa course : l'anse saute hors du corps avec un petit dépassement puis tourne autour de sa
// longue branche, et le vert monte dans le corps. Dessin à part de js/pieces/cadenas.js : sa branche droite descend
// jusqu'au fond du corps, pour que l'anse levée y reste plantée et couvre la couture, qui passe par elle quand le
// cadenas file de côté.
import {adoucie, avancee, ressort} from '../moteur/courbes.js';
import {svg} from '../pieces/element.js';
import {CADENAS, DUREES, RESSORTS} from '../valeurs.js';

// Le dessin, en unités de la grille du cadenas du rail (30 × 38) ; le haut de l'anse et son épaisseur dépassent en y.
const HAUT = -1.25;
const BAS = 38;
const LARGEUR = 30;
const CORPS = {haut: 15, hauteur: 23};
const TRANCHE = 1.2; // l'épaisseur du corps, vue sous sa face : la face s'arrête d'autant au-dessus du bas
const BORD = 0.1; // le trait du bord de la face, comme le bord d'une tuile
const PIVOT = 24; // x de la longue branche
const FOND_BRANCHE = 35; // son bout arrondi (2,25 de rayon) reste dans le corps, qui finit à 38
const ARC = {cx: 15, cy: 10, rayon: 9};
const COUTURE_MONTE = 19.6; // y de la couture quand le cadenas monte : dans le corps, au-dessus de la serrure
const DELAI_TOUR = 0.1; // secondes entre le saut de l'anse et son tour
const DELAI_VERT = 0.08;
const ID = 'volet-cadenas';

const degrade = (nom, vertical, arrets) =>
	svg('linearGradient', {id: `${ID}-${nom}`, x1: '0', y1: '0', x2: vertical ? '0' : '1', y2: vertical ? '1' : '0'}, arrets.map(([position, couleur]) => svg('stop', {offset: position, style: `stop-color: ${couleur}`})));

function dessiner() {
	const montee = svg('rect', {x: '-1', y: String(BAS), width: String(LARGEUR + 2), height: '0'});
	const anse = svg('g', {classe: 'cadenas-geant__anse'}, [
		svg('path', {d: `M6 17V10a9 9 0 0 1 18 0v${FOND_BRANCHE - 10}`, fill: 'none', stroke: `url(#${ID}-acier)`, 'stroke-width': '4.5', 'stroke-linecap': 'round'}),
		svg('path', {classe: 'cadenas-geant__lustre', d: 'M5.1 14.5V10a9.9 9.9 0 0 1 5.2-8.7', fill: 'none', 'stroke-width': '0.9', 'stroke-linecap': 'round'}),
	]);
	// La face et, décalée de TRANCHE vers le bas, la tranche : chacune en papier, puis en vert sous la montée.
	const plaque = (decalage, fill, attributs = {}) =>
		svg('rect', {x: '0', y: String(CORPS.haut + decalage), width: String(LARGEUR), height: String(CORPS.hauteur - TRANCHE), rx: '6', fill, ...attributs});
	const verdi = {'clip-path': `url(#${ID}-montee)`};
	const serrure = `url(#${ID}-serrure)`;
	const element = svg('svg', {classe: 'cadenas-geant', viewBox: `0 ${HAUT} ${LARGEUR} ${BAS - HAUT}`, 'aria-hidden': 'true', focusable: 'false'}, [
		svg('defs', {}, [
			degrade('acier', false, [['0', 'var(--acier-sombre)'], ['0.3', 'var(--acier-clair)'], ['0.62', 'var(--acier)'], ['1', 'var(--acier-sombre)']]),
			degrade('corps', true, [['0', 'var(--blanc)'], ['0.45', 'var(--papier)'], ['1', 'var(--papier-ombre)']]),
			degrade('vert', true, [['0', 'var(--vert-clair)'], ['0.6', 'var(--vert)'], ['1', 'var(--vert-sombre)']]),
			degrade('reflet', true, [['0', 'var(--reflet)'], ['1', 'rgba(255, 255, 255, 0)']]),
			degrade('serrure', true, [['0', 'var(--acier-sombre)'], ['1', 'var(--acier)']]),
			svg('clipPath', {id: `${ID}-montee`}, [montee]),
		]),
		anse,
		plaque(TRANCHE, 'var(--trait)'),
		plaque(TRANCHE, 'var(--vert-sombre)', verdi),
		plaque(0, `url(#${ID}-corps)`),
		plaque(0, `url(#${ID}-vert)`, verdi),
		plaque(0, 'none', {classe: 'cadenas-geant__bord', 'stroke-width': String(BORD)}),
		svg('rect', {x: '2.4', y: '16.3', width: '25.2', height: '8.4', rx: '4.2', fill: `url(#${ID}-reflet)`}),
		svg('circle', {cx: '15', cy: '25', r: '3.2', fill: serrure}),
		svg('rect', {x: '13.4', y: '25', width: '3.2', height: '6', rx: '1.6', fill: serrure}),
	]);
	return {element, anse, montee};
}

// La ligne médiane de l'anse, du haut de l'arc au fond de la longue branche : la couture quand le cadenas file.
const MILIEU_ANSE = [
	...Array.from({length: 13}, (_, k) => {
		const angle = (Math.PI / 2) * (1 - k / 12); // de 90° (haut de l'arc) à 0° (départ de la branche)
		return [ARC.cx + ARC.rayon * Math.cos(angle), ARC.cy - ARC.rayon * Math.sin(angle)];
	}),
	[PIVOT, CORPS.haut + 4],
	[PIVOT, BAS - 1],
];

export function creerCadenasGeant() {
	const {element: dessin, anse, montee} = dessiner();
	const element = document.createElement('div');
	element.className = 'volet volet--cadenas';
	dessin.classList.add('volet__cadenas');
	element.append(dessin);

	let geometrie = null;
	const etat = {ouvert: false, depuis: -Infinity, de: {levee: 0, tour: 1, vert: 0}, valeurs: {levee: 0, tour: 1, vert: 0}};
	let ecrit = '';

	function mesurer({largeur, hauteur, sens}) {
		const unite = sens === 'file' ? (CADENAS.couverture * hauteur) / (BAS - HAUT) : (CADENAS.largeur * largeur) / LARGEUR;
		const w = LARGEUR * unite;
		const h = (BAS - HAUT) * unite;
		dessin.style.width = `${w.toFixed(1)}px`;
		dessin.style.height = `${h.toFixed(1)}px`;
		dessin.style.left = `${(-w / 2).toFixed(1)}px`;
		dessin.style.top = `${(-h / 2).toFixed(1)}px`;
		geometrie = {sens, unite, w, h};
		forme.boite = {largeur: w, hauteur: h};
	}

	// L'ouverture suit le milieu de la course ; le geste, lui, se joue dans le temps, et finit même si le défilement
	// s'arrête. « depuis = -Infinity » : posé d'emblée, sans geste (le volet s'allume déjà passé son milieu).
	function viser(ouvert, t) {
		if (ouvert === etat.ouvert) return;
		etat.de = {...etat.valeurs};
		etat.ouvert = ouvert;
		etat.depuis = t;
	}

	function avancer(t) {
		const ecoule = t - etat.depuis;
		const {de} = etat;
		if (etat.ouvert) {
			etat.valeurs = {
				levee: de.levee + (1 - de.levee) * ressort(ecoule, RESSORTS.elan),
				tour: de.tour + (CADENAS.tour - de.tour) * ressort(ecoule - DELAI_TOUR, RESSORTS.elan),
				vert: de.vert + (1 - de.vert) * adoucie(avancee(ecoule, DELAI_VERT, DELAI_VERT + DUREES.valide)),
			};
		} else {
			etat.valeurs = {
				levee: de.levee * (1 - ressort(ecoule, RESSORTS.pose)),
				tour: de.tour + (1 - de.tour) * ressort(ecoule, RESSORTS.pose),
				vert: de.vert * (1 - adoucie(avancee(ecoule, 0, DUREES.valide))),
			};
		}
		const {levee, tour, vert} = etat.valeurs;
		const cle = `${levee.toFixed(3)} ${tour.toFixed(3)} ${vert.toFixed(3)}`;
		if (cle === ecrit) return;
		ecrit = cle;
		anse.setAttribute('transform', `translate(0 ${(-CADENAS.levee * levee).toFixed(3)}) translate(${PIVOT} 0) scale(${tour.toFixed(4)} 1) translate(${-PIVOT} 0)`);
		const haut = CORPS.hauteur * Math.max(0, vert);
		montee.setAttribute('y', (BAS - haut).toFixed(3));
		montee.setAttribute('height', haut.toFixed(3));
	}

	const forme = {
		element,
		boite: {largeur: 0, hauteur: 0},
		mesurer,
		// Sa course : vite à l'entrée et à la sortie, lente au milieu de l'écran, où il s'ouvre (le chiffre, lui, file
		// au plus vite à mi-course). Croissante tant que CADENAS.attarde ne dépasse pas 1.
		avancee: (entree) => entree + (CADENAS.attarde * Math.sin(2 * Math.PI * entree)) / (2 * Math.PI),
		// Le volet vient de s'allumer : le cadenas prend tout de suite l'état de cette hauteur de défilement.
		activer(entree) {
			viser(entree >= 0.5, -Infinity);
			etat.depuis = -Infinity;
		},
		poser({x, y, t, entree}) {
			viser(entree >= 0.5, t);
			avancer(t);
			element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
			const {sens, unite} = geometrie;
			// Du dessin à l'écran : le milieu de l'encre tombe en (x, y).
			const ecran = ([u, v]) => [x + (u - LARGEUR / 2) * unite, y + (v - (HAUT + BAS) / 2) * unite];
			if (sens === 'monte') return [ecran([0, COUTURE_MONTE]), ecran([LARGEUR, COUTURE_MONTE])];
			const {levee, tour} = etat.valeurs;
			return MILIEU_ANSE.map(([u, v]) => ecran([PIVOT + (u - PIVOT) * tour, v - CADENAS.levee * levee]));
		},
	};
	return forme;
}
