// Les cotes : comme sur un dessin technique, un trait part de ce que Claude mesure et porte son nom. Les six noms sont
// ceux du guide, dans son ordre (guide/03, chapeau), sans valeur chiffrée : le guide n'en donne aucune. À la fin, les
// étiquettes se rangent en colonne à gauche du fichier, chacune à la hauteur de sa ligne ; puis chacune glisse sur sa
// ligne et bascule par la tranche : vue de profil, elle disparaît, et le mot de la ligne monte à sa place.
import {adoucie, avancee, douce, melanger} from '../../js/moteur/courbes.js';
import {creerDeclencheur} from '../../js/moteur/declencheur.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerBadge} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {COURSE_MOT, DUREES, RESSORTS} from '../../js/valeurs.js';
import {basSpectre, cadre, CADRE_ZOOM, centre, coupe, hautVignette, PLI, VIGNETTE} from './geometrie.js';

const HAUT = 5; // le milieu des étiquettes, au-dessus de la feuille puis dessous
const BAS = 80.8;
const DEMI = 3.25; // la demi-hauteur d'une étiquette
// Où sont les traits d'une vidéo « milieu », en part de sa hauteur. Repris de styles/pieces.css, qui ne l'expose pas.
const TRAITS = {haut: 12.2 / 16, hauteur: 3 / 16};
const VUES = {coupes: 1, polices: 19, sousTitres: 7, musique: [21, 23], bruitages: 16}; // les vignettes mesurées
const FOURCHE = 0.8; // la profondeur d'une fourche
const JEU = 0.4; // entre un cadre et ce qu'il entoure
const TIRER = 0.18; // secondes : le trait se tire, puis l'étiquette claque, puis son mot monte
const ARC = {range: 5, ligne: 1.6}; // em : la courbe du trajet vers la colonne, puis vers la ligne
const BERCE = {y: 0.45, tour: 1.3}; // em, degrés : une étiquette ne tient pas tout à fait en place
const RANGEE = 0.96; // l'échelle d'une étiquette rangée : sa hauteur tient dans l'interligne du fichier, son mot reste au-dessus de 12 px
const COLONNE = PLI - 2.5; // le bord droit de la colonne des étiquettes, juste à gauche du fichier
export const BASCULE_MOT = 0.16; // secondes : l'étiquette arrivée sur sa ligne bascule par la tranche

const boite = (classe, gauche, haut, largeur, hauteur) =>
	el('span', {classe, style: `left:${n(gauche)}em;top:${n(haut)}em;width:${n(largeur)}em;height:${n(hauteur)}em`});

function definir() {
	const sousTitres = {largeur: VIGNETTE.largeur + 2 * JEU, hauteur: TRAITS.hauteur * VIGNETTE.hauteur + 2 * JEU};
	const son = cadre(...VUES.musique);
	return [
		{nom: 'coupes', x: coupe(VUES.coupes).x, ancre: hautVignette(VUES.coupes) - 1.6, y: HAUT},
		// decale : l'étiquette s'écarte de son trait, pour que « zooms » et « sous-titres », voisines en haut, ne se
		// touchent pas et que la seconde ne sorte pas de la scène.
		{nom: 'zooms', x: CADRE_ZOOM.x, ancre: CADRE_ZOOM.y - CADRE_ZOOM.hauteur / 2, y: HAUT, decale: -2, marque: [el('span', {classe: 's3-cote__point'})]},
		{
			nom: 'polices',
			x: centre(VUES.polices).x,
			ancre: hautVignette(VUES.polices) + VIGNETTE.hauteur + 0.5,
			y: BAS,
			marque: [el('span', {classe: 's3-cote__lettres', texte: 'Aa'}), el('span', {classe: 's3-cote__point'})],
		},
		{
			nom: 'sous-titres',
			x: centre(VUES.sousTitres).x + sousTitres.largeur / 2 + FOURCHE,
			ancre: hautVignette(VUES.sousTitres) + (TRAITS.haut + TRAITS.hauteur / 2) * VIGNETTE.hauteur,
			y: HAUT,
			decale: -8.3,
			marque: [boite('s3-cote__zone', -FOURCHE - sousTitres.largeur, -sousTitres.hauteur / 2, sousTitres.largeur, sousTitres.hauteur), el('span', {classe: 's3-cote__point'})],
		},
		{
			nom: 'musique',
			x: son.x,
			ancre: basSpectre(VUES.musique[0]) + 0.25 + FOURCHE,
			y: BAS,
			marque: [boite('s3-cote__fourche', -VIGNETTE.largeur * 1.5, -FOURCHE, VIGNETTE.largeur * 3, FOURCHE), el('span', {classe: 's3-cote__point'})],
		},
		{nom: 'bruitages', x: coupe(VUES.bruitages).x, ancre: basSpectre(VUES.bruitages) + 0.4, y: BAS, marque: [el('span', {classe: 's3-cote__point'})]},
	];
}

// cibles : pour chaque cote, où son étiquette va se ranger à la fin. seuils : la part du défilement où elle sort.
export function creerCotes({cibles, seuils}) {
	const cotes = definir().map((cote, k) => {
		const sens = cote.y < cote.ancre ? -1 : 1; // le trait monte vers une étiquette du haut, descend vers une du bas
		const longueur = Math.abs(cote.y - sens * DEMI - cote.ancre);
		const mot = el('span', {classe: 's3-cote__mot', texte: cote.nom});
		const badge = creerBadge('', 'papier');
		badge.append(el('span', {classe: 's3-cote__cache'}, [mot]));
		return {
			...cote,
			sens,
			mot,
			badge,
			depart: {x: cote.x + (cote.decale ?? 0), y: cote.y},
			rangee: {x: COLONNE, y: cibles[k].y},
			cible: cibles[k],
			sort: creerDeclencheur(seuils[k], RESSORTS.elan),
			trait: el('div', {classe: 's3-pose s3-cote__trait', style: `height:${n(longueur)}em`}),
			repere: el('div', {classe: 's3-pose s3-cote__marque'}, cote.marque ?? []),
			etiquette: el('div', {classe: 's3-pose s3-cote__etiquette'}, [badge]),
		};
	});

	return {
		elements: [...cotes.map((cote) => cote.trait), ...cotes.map((cote) => cote.repere), ...cotes.map((cote) => cote.etiquette)],
		// garde : de 1 à 0, les traits et les repères se retirent avant le pli. Pour chaque étiquette : alignes, de 0 (à
		// sa place) à 1 (dans la colonne) ; vols, de 0 (dans la colonne) à 1 (sur sa ligne) ; posees, les secondes
		// depuis qu'elle est sur sa ligne (0 avant). vague : l'oscillation lente de la scène, nulle quand tout est figé.
		regler(etat, {garde, alignes, vols, posees, vague}) {
			cotes.forEach((cote, k) => {
				const ecoule = cote.sort.ecoule(etat);
				const place = `translate3d(${n(cote.x)}em, ${n(cote.ancre)}em, 0)`;
				const tire = adoucie(avancee(ecoule, 0, TIRER)) * garde;
				poser(cote.trait, `${place} scaleY(${n(cote.sens * tire, 3)})`, tire > 0.01 ? 1 : 0);
				const pointe = Math.max(0, cote.sort.valeur(etat)) * garde;
				poser(cote.repere, `${place} scale(${n(pointe, 3)})`, pointe > 0.01 ? 1 : 0);

				const claque = Math.max(0, cote.sort.valeur(etat, TIRER * 0.6));
				const monte = adoucie(avancee(ecoule, TIRER, TIRER + DUREES.mot));
				poser(cote.mot, `translate3d(0, ${n((1 - monte) * COURSE_MOT, 1)}%, 0)`);

				const aligne = douce(alignes[k]);
				const vol = douce(vols[k]);
				const arc = Math.sin(Math.PI * aligne) * (1 - vol);
				const libre = 1 - aligne;
				const x = melanger(melanger(cote.depart.x, cote.rangee.x, aligne), cote.cible.mot, vol);
				const y = melanger(melanger(cote.depart.y, cote.rangee.y, aligne), cote.cible.y, vol) - ARC.range * arc - ARC.ligne * Math.sin(Math.PI * vol) + BERCE.y * vague(20 + k) * libre;
				poser(
					cote.etiquette,
					`translate3d(${n(x)}em, ${n(y)}em, 0) rotate(${n(-12 * cote.sens * arc + BERCE.tour * vague(50 + k) * libre, 1)}deg) scale(${n(claque * melanger(1, RANGEE, aligne), 3)})`,
				);
				// Centrée sur son trait, puis son bord droit sur la colonne, puis son bord gauche au début du mot.
				const tranche = 1 - adoucie(avancee(posees[k], 0, BASCULE_MOT));
				poser(cote.badge, `translate3d(${n(melanger(-50 * aligne, 50, vol), 1)}%, 0, 0) scaleY(${n(tranche, 3)})`, claque > 0.01 && tranche > 0.02 ? 1 : 0);
			});
		},
	};
}
