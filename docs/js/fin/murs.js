// Ce qui est gratuit et ce qui se paie : un mur de tuiles par prix, une tuile par outil avec son logo ou son
// pictogramme, et son nombre, qui monte de derrière son cache et roule quand le mur commence à tomber : un compteur
// qui attendait à zéro en bas d'un écran arrêté annonçait « 0 outils » là où il y en a cinq. Le mur des gratuits est le grand mur de la fin ; les autres prix, plus courts,
// se tiennent à côté de lui ou dessous (styles/fin.css). Quand un mur entre à l'écran, ses rangées tombent une à une
// de derrière la ligne qui le coiffe, la plus basse d'abord, et claquent en se posant : aucune ne traverse une rangée
// déjà posée. Sous chaque mur : son prix, puis ses outils nommés, ou un bouton qui les montre dans le catalogue quand
// ils sont trop nombreux.
//
import {creerCompteur} from '../moteur/compteur.js';
import {acceleree, adoucie, avancee, bosse} from '../moteur/courbes.js';
import {n, poser} from '../moteur/style.js';
import {creerBadgeTarif} from '../pieces/badge.js';
import {creerTuileOutil} from '../pieces/cartes.js';
import {el} from '../pieces/element.js';
import {COURSE_MOT, DUREES, RESSORTS} from '../valeurs.js';
import {jouerJusqua, quandVisible} from './visible.js';

const NOMMES_MAX = 12; // au-delà, les noms ne tiennent plus sous le mur : un bouton les montre dans le catalogue, et c'est le grand mur
const CADENCE_RANGEE = DUREES.cadenceClaque * 2.2; // secondes entre deux rangées
const DECALE_COLONNE = 0.018; // secondes entre deux tuiles d'une rangée : la rangée ondule en tombant
const ECART_MURS = DUREES.cadenceClaque * 3; // secondes entre le départ de deux murs qui entrent ensemble
const CHUTE = DUREES.bloc * 1.1; // secondes de chute, la même pour toutes : les rangées du bas tombent de plus haut
const REBOND = 0.14; // part du côté d'une tuile : le saut d'une tuile qui se pose
const OMBRE = 48; // pixels : une tuile qui attend au-dessus de la ligne y est montée d'autant, son ombre comprise
const MONTEE = DUREES.bloc; // secondes : le nombre monte de derrière son cache

function creerMur(tarif, outils, voirTarif) {
	const compteur = creerCompteur();
	compteur.regler(outils.length);
	const tuiles = outils.map((outil) => ({element: el('span', {classe: 'tarif__tuile'}, [creerTuileOutil(outil, {nom: false})]), rangee: 0, colonne: 0, haut: 0}));
	let suite;
	if (outils.length <= NOMMES_MAX) {
		suite = el('ul', {classe: 'tarif__outils'}, outils.map((outil) => el('li', {}, [el('a', {href: `#outil-${outil.id}`, texte: outil.nom})])));
	} else {
		suite = el('button', {classe: 'bouton bouton--papier', type: 'button', texte: 'Les voir'});
		suite.addEventListener('click', () => voirTarif(tarif.id));
	}
	const mur = el('div', {classe: 'tarif__mur', style: `--n:${outils.length}`, 'aria-hidden': 'true'}, tuiles.map((tuile) => tuile.element));
	const encre = el('span', {classe: 'tarif__nombre-encre'}, [compteur.element, el('span', {classe: 'tarif__unite', texte: outils.length > 1 ? 'outils' : 'outil'})]);
	const element = el('div', {classe: outils.length > NOMMES_MAX ? 'tarif tarif--grand' : 'tarif'}, [
		el('p', {classe: 'tarif__nombre'}, [encre]),
		mur,
		creerBadgeTarif(tarif),
		suite,
	]);
	return {element, compteur, encre, tuiles};
}

// Les rangées telles que la feuille les a posées (le nombre par rangée change avec la largeur) : la rangée 0 est la
// plus basse. Le chemin d'une tuile jusqu'au-dessus de la ligne : sa place dans le mur, plus sa hauteur et son
// ombre, qui sinon ferait une bande grise sous la ligne. Lit la mise en page.
function mesurer(mur) {
	const hauts = [...new Set(mur.tuiles.map((tuile) => tuile.element.offsetTop))].sort((a, b) => b - a);
	for (const tuile of mur.tuiles) {
		const {offsetTop, offsetLeft, offsetHeight} = tuile.element;
		tuile.rangee = hauts.indexOf(offsetTop);
		tuile.colonne = mur.tuiles.filter((autre) => autre.element.offsetTop === offsetTop && autre.element.offsetLeft < offsetLeft).length;
		tuile.haut = offsetTop + offsetHeight + OMBRE;
	}
	return hauts.length;
}

// depart : l'instant où le mur commence à tomber, ou null tant qu'il attend (ses tuiles sont alors au-dessus de la
// ligne, et son nombre sous son cache, cachés).
function peindre(mur, depart, t) {
	const monte = depart === null ? 0 : adoucie(avancee(t - depart, 0, MONTEE));
	poser(mur.encre, monte >= 1 ? '' : `translate3d(0, ${n((1 - monte) * COURSE_MOT)}%, 0)`);
	for (const tuile of mur.tuiles) {
		const depuis = depart === null ? -1 : t - depart - tuile.rangee * CADENCE_RANGEE - tuile.colonne * DECALE_COLONNE;
		const tombe = acceleree(avancee(depuis, 0, CHUTE));
		const saut = REBOND * bosse(depuis - CHUTE, DUREES.cadenceClaque, RESSORTS.claque);
		poser(tuile.element, tombe >= 1 && saut === 0 ? '' : `translate3d(0, calc(${n(-(1 - tombe) * tuile.haut)}px - ${n(saut * 100)}%), 0)`);
	}
}

// cadre : [data-tarifs]. anime : faux quand le visiteur a demandé moins de mouvement (tout est posé d'emblée).
// voirTarif(id) : montre dans le catalogue les outils d'un prix.
export function creerMurs(cadre, donnees, {anime, voirTarif}) {
	const murs = donnees.tarifs.map((tarif) => creerMur(tarif, donnees.outils.filter((outil) => outil.tarif === tarif.id), voirTarif));
	cadre.replaceChildren(...murs.map((mur) => mur.element));
	if (!anime) {
		for (const mur of murs) peindre(mur, -Infinity, 0);
		return;
	}
	// Chaque mur part quand il est lui-même à l'écran : sur un téléphone, les petits murs sont plus bas. Deux murs qui
	// entrent ensemble partent l'un après l'autre.
	let dernierDepart = -Infinity;
	for (const mur of murs) {
		mesurer(mur);
		mur.compteur.armer();
		peindre(mur, null, 0);
		quandVisible(mur.element, 0.3, (t) => {
			// Relu au départ : la mise en page a pu changer entre-temps (polices chargées, téléphone tourné).
			const rangees = mesurer(mur);
			const depart = Math.max(t, dernierDepart + ECART_MURS);
			dernierDepart = depart;
			mur.compteur.lancer(depart);
			const fin = depart + rangees * CADENCE_RANGEE + mur.tuiles.length * DECALE_COLONNE + CHUTE + DUREES.compteur + 0.4;
			jouerJusqua(fin, (instant) => {
				peindre(mur, depart, instant);
				mur.compteur.image(instant);
			});
		});
	}
}
