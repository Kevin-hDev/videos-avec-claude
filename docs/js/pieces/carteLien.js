// La carte « le lien » de la vidéo, une seule pièce pour l'ouverture et la fin : un en-tête (le disque du lien,
// « le lien », le cadenas), puis un corps de lignes cochées qui se déplie vers le bas (reference/suite-fin.jpg).
// Sa taille est celle de sa police : l'ouverture la dessine en em de sa scène, la fin en pixels.
//
// poser() règle tout depuis un seul avancement du corps : la hauteur visible du corps et l'arrivée de chaque ligne en
// dérivent, si bien que la carte ne peut jamais être en pleine taille avec un corps vide. Replié, il ne reste que
// l'en-tête, carte entière avec ses coins et son ombre.
import {adoucie, avancee, borner} from '../moteur/courbes.js';
import {n} from '../moteur/style.js';
import {creerCoche} from './badge.js';
import {creerCadenas, ouvrirCadenas} from './cadenas.js';
import {el, svg} from './element.js';

const BARRES = [27, 34, 22]; // largeur des lignes cochées, en em de la carte : les trois barres de la vidéo
const DEPASSE = 0.3; // une coche dépasse sa taille de tant en se posant
const ELAN_LIGNE = 1.6; // une ligne commence à arriver quand le bord du corps est à tant de sa hauteur au-dessus d'elle
const TRACE_LIEN = 'M10.2 13.8a3.6 3.6 0 0 0 5.1 0l3-3a3.6 3.6 0 0 0-5.1-5.1l-1 1M13.8 10.2a3.6 3.6 0 0 0-5.1 0l-3 3a3.6 3.6 0 0 0 5.1 5.1l1-1';

// Une coche qui claque sans horloge : elle grossit, dépasse un peu, se pose. x de 0 à 1.
const claque = (x) => (x >= 1 ? 1 : adoucie(x) * (1 + DEPASSE * Math.sin(Math.PI * x)));

function creerLigne(largeur) {
	const coche = creerCoche();
	const barre = el('span', {classe: 'carte-lien__barre', style: `width:${largeur}em`});
	return {coche, barre, element: el('div', {classe: 'carte-lien__ligne'}, [coche, barre]), de: 0, a: 1};
}

// Les tuiles d'outils autour de la carte, à l'ouverture comme à la fin : sept au plus, comme la dernière image de la
// vidéo ; ceux que la vidéo nomme d'abord, et seulement ceux qui ont un logo (un pictogramme ferait une tuile muette).
export const ENTOURAGE = 7;
export const choisirEntourage = (outils) =>
	[...outils.filter((outil) => outil.statut === 'video'), ...outils.filter((outil) => outil.statut !== 'video')].filter((outil) => outil.logo).slice(0, ENTOURAGE);

// pied : un élément posé sous les lignes, dans le corps (le bouton du dépôt en fin de page), ou rien.
export function creerCarteLien({pied = null} = {}) {
	const cadenas = creerCadenas();
	const tete = el('div', {classe: 'carte-lien__tete'}, [
		el('span', {classe: 'carte-lien__disque'}, [svg('svg', {viewBox: '0 0 24 24', focusable: 'false', 'aria-hidden': 'true'}, [svg('path', {d: TRACE_LIEN})])]),
		el('span', {classe: 'carte-lien__nom', texte: 'le lien'}),
		el('span', {classe: 'carte-lien__cadenas'}, [cadenas]),
	]);
	const lignes = BARRES.map(creerLigne);
	const contenu = el('div', {classe: 'carte-lien__contenu'}, [
		el('div', {classe: 'carte-lien__lignes', 'aria-hidden': 'true'}, lignes.map((ligne) => ligne.element)),
		pied && el('div', {classe: 'carte-lien__pied'}, [pied]),
	]);
	const corps = el('div', {classe: 'carte-lien__corps'}, [contenu]);
	const element = el('div', {classe: 'carte-lien'}, [tete, corps]);
	let hauteur = 0; // du contenu déplié, en em de la carte : en em, elle suit la carte quand sa scène change d'échelle
	let deplie = 1;

	// Le contenu garde sa hauteur naturelle même corps fermé : le corps le rogne, il ne le comprime pas.
	function lire() {
		const police = parseFloat(getComputedStyle(element).fontSize);
		const haut = contenu.offsetHeight;
		if (!(police > 0) || !(haut > 0)) return;
		hauteur = haut / police;
		for (const ligne of lignes) {
			ligne.a = borner((ligne.element.offsetTop + ligne.element.offsetHeight) / haut);
			ligne.de = Math.max(0, ligne.a - (ELAN_LIGNE * ligne.element.offsetHeight) / haut);
		}
	}

	// Lit la mise en page : à appeler quand la carte change de taille ou qu'une police arrive, jamais dans la boucle.
	function mesurer() {
		lire();
		peindre();
	}

	function peindre() {
		if (!(hauteur > 0) && deplie < 1) lire();
		// Sans mesure possible (carte pas encore affichée), le corps reste fermé : la carte n'est jamais pleine et vide.
		corps.style.height = deplie >= 1 ? '' : `${n(deplie * hauteur, 3)}em`;
		// Dépliée, la carte ne rogne plus rien : le contour du bouton qu'on atteint au clavier reste entier.
		corps.classList.toggle('carte-lien__corps--ouvert', deplie >= 1);
		for (const ligne of lignes) {
			const x = avancee(deplie, ligne.de, ligne.a);
			ligne.coche.style.transform = x >= 1 ? '' : `scale(${n(claque(x), 3)})`;
			ligne.barre.style.transform = x >= 1 ? '' : `scaleX(${n(adoucie(avancee(x, 0.25, 1)), 3)})`;
		}
	}

	return {
		element,
		tete,
		mesurer,
		// La hauteur de la carte dépliée, en pixels, quel que soit son dépli du moment : qui la pose dans le flux de la
		// page lui réserve cette place, pour que rien ne bouge sous elle pendant qu'elle se déplie. Lit la mise en page.
		hauteurPleine: () => element.offsetHeight - corps.offsetHeight + contenu.offsetHeight,
		// deplie : de 0 (l'en-tête seul) à 1 (le corps entier, ses lignes cochées) ; ouverture : le cadenas, de fermé (0)
		// à ouvert et vert (1).
		poser({deplie: d = 1, ouverture = 1} = {}) {
			const borne = borner(d);
			if (borne !== deplie) {
				deplie = borne;
				peindre();
			}
			ouvrirCadenas(cadenas, ouverture);
		},
	};
}
