// Les cinq couches de la vidéo, dans l'ordre où le code les pose, du fond vers nous. Chacune rend ce qu'elle dessine
// sur sa feuille (en em du cadre : 9 de large, 16 de haut) et sait le jouer : ce qu'on y voit selon la tête de lecture.
// Les noms sont ceux du chapitre 5 du guide ; le titre reprend ses mots, « le montage en code ».
import {adoucie, avancee, melanger, onde, ressort} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerTuileOutil} from '../../js/pieces/cartes.js';
import {el} from '../../js/pieces/element.js';
import {COURSE_MOT, DUREES, RESSORTS} from '../../js/valeurs.js';
import {DUREE, LOGOS, MONTEE, MOTS, SOUS_TITRES} from './partition.js';

const TITRE = [
	{classe: 's5-titre__ligne--cogne', mots: ['Le', 'montage']},
	{classe: 's5-titre__ligne--pose', mots: ['en', 'code']},
];
// Secondes entre la pose d'une feuille et la montée de son premier mot : le ressort qui l'amène dans la pile en est
// alors aux trois quarts, assez grande pour que le mot garde 12 px sur un téléphone de 360.
const ATTENTE_MOT = 0.13;
const BARRES_SON = 13;
const CADENCE_SON = 3; // les barres du son battent tant de fois plus vite que le flottement des objets

// jouer reçoit {lecture, avant, depuis, t, fige}. lecture : la tête, de 0 à 1. avant : 1 tant que la lecture n'a pas
// commencé (la couche montre alors tout ce qu'elle porte), 0 ensuite. depuis : secondes depuis que la feuille est posée.
// plage : de quand à quand la lecture anime la couche, pour que sa ligne de code s'allume pendant ce temps.

function creerImage() {
	const astre = el('span', {classe: 's5-aplat__astre'});
	const colline = el('span', {classe: 's5-aplat__colline'});
	return {
		nom: 'image',
		plage: null,
		contenu: el('span', {classe: 's5-aplat'}, [astre, colline]),
		jouer({lecture, t, fige}) {
			const vie = fige ? 0 : onde(t, 5);
			const course = adoucie(lecture);
			poser(astre, `translate3d(${n(melanger(-2.1, 1.5, lecture))}em, ${n(melanger(1.1, -1.2, course) + 0.1 * vie)}em, 0) scale(${n(1 + 0.04 * vie, 3)})`);
			poser(colline, `translate3d(${n(melanger(0.5, -0.5, lecture))}em, 0, 0) rotate(-7deg)`);
		},
	};
}

function creerTitre() {
	const mots = [];
	const lignes = TITRE.map(({classe, mots: textes}) =>
		el('span', {classe: `s5-titre__ligne ${classe}`}, textes.map((texte) => {
			const encre = el('span', {classe: 's5-mot__encre', texte});
			const trace = el('span', {classe: 's5-mot__trace', 'aria-hidden': 'true'});
			mots.push({encre, trace});
			return el('span', {classe: 's5-mot'}, [trace, encre]);
		})),
	);
	return {
		nom: 'titre',
		plage: [MOTS[0], MOTS.at(-1) + 2 * MONTEE],
		contenu: el('span', {classe: 's5-titre'}, lignes),
		// Chaque mot monte derrière son cache, sans rebond : à la pose de la feuille, puis à l'instant où la voix le dit.
		// Sur sa ligne de code, la feuille est trop petite pour qu'un mot s'y lise : chaque mot y est un trait à sa
		// place, et ne monte qu'une fois la feuille presque à sa taille (ATTENTE_MOT). Resté sous son cache, il est éteint.
		jouer({lecture, avant, depuis}) {
			mots.forEach(({encre, trace}, k) => {
				const debut = ATTENTE_MOT + k * DUREES.ecartMots;
				const pose = avant * adoucie(avancee(depuis, debut, debut + DUREES.mot));
				const dit = adoucie(avancee(lecture, MOTS[k], MOTS[k] + MONTEE));
				const monte = Math.max(pose, dit);
				poser(encre, `translate3d(0, ${n((1 - monte) * COURSE_MOT, 1)}%, 0)`, monte > 0.001 ? 1 : 0);
				poser(trace, undefined, depuis < debut ? 1 : 0);
			});
		},
	};
}

function creerSousTitres() {
	const pleins = SOUS_TITRES.map(() => el('span', {classe: 's5-soustitres__plein'}));
	return {
		nom: 'sous-titres',
		plage: [SOUS_TITRES[0][0], SOUS_TITRES.at(-1)[1]],
		contenu: el('span', {classe: 's5-soustitres'}, pleins.map((plein) => el('span', {classe: 's5-soustitres__mot'}, [plein]))),
		// Mot à mot : chaque trait se remplit pendant que la voix dit le sien.
		jouer({lecture}) {
			pleins.forEach((plein, k) => poser(plein, `scaleX(${n(avancee(lecture, SOUS_TITRES[k][0], SOUS_TITRES[k][1]), 3)})`));
		},
	};
}

function creerLogos(outils) {
	const tuiles = outils.slice(0, LOGOS.length).map((outil) => el('span', {classe: 's5-logos__tuile'}, [creerTuileOutil(outil, {nom: false})]));
	return {
		nom: 'logos',
		plage: [LOGOS[0], LOGOS.at(-1) + 2 * MONTEE],
		contenu: el('span', {classe: 's5-logos'}, tuiles),
		jouer({lecture, avant, depuis}) {
			tuiles.forEach((tuile, k) => {
				const pose = avant * ressort(depuis - k * DUREES.cadenceClaque, RESSORTS.claque);
				const dit = ressort((lecture - LOGOS[k]) * DUREE, RESSORTS.claque);
				poser(tuile, `scale(${n(Math.max(0, pose, dit), 3)})`);
			});
		},
	};
}

function creerMusique() {
	const barres = Array.from({length: BARRES_SON}, () => el('span'));
	return {
		nom: 'musique',
		plage: null,
		contenu: el('span', {classe: 's5-egaliseur'}, barres),
		jouer({t, fige}) {
			barres.forEach((barre, k) => {
				const niveau = fige ? Math.abs(Math.sin(k * 1.3 + 0.6)) : Math.abs(onde(t * CADENCE_SON, k));
				poser(barre, `scaleY(${n(0.28 + 0.72 * niveau, 3)})`);
			});
		},
	};
}

// logos : les outils de l'étape que la couche des logos montre.
export const creerCouches = (logos) => [creerImage(), creerTitre(), creerSousTitres(), creerLogos(logos), creerMusique()];
