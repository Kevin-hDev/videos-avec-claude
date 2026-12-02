// Les trois façons de faire la voix (guide/04-script-et-voix.md) : la tienne, enregistrée au téléphone ou au micro,
// puis les deux outils de voix des données. Chacune porte la pastille de son tarif. Elles tombent l'une après l'autre
// sur toute la largeur ; une seule parle à la fois : elle s'avance et grossit, les autres reculent. Les « ou » entre
// elles disent qu'on en choisit une.
import {adoucie, avancee, melanger, onde} from '../../js/moteur/courbes.js';
import {creerDeclencheur} from '../../js/moteur/declencheur.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerBadgeTarif} from '../../js/pieces/badge.js';
import {creerTuileOutil} from '../../js/pieces/cartes.js';
import {el, icone} from '../../js/pieces/element.js';
import {creerTelephone} from '../../js/pieces/saisie.js';
import {COURSE_MOT, DUREES, RESSORTS} from '../../js/valeurs.js';
import {PAROLE} from './prises.js';

// Les outils de voix du guide, dans l'ordre où il les présente (deuxième et troisième façon).
const OUTILS_DE_VOIX = ['elevenlabs', 'voicestudio'];
const MA_VOIX = {nom: 'ta voix', tarif: 'gratuit'}; // guide, « 3. La voix, première façon » : « C'est gratuit, et c'est ta voix. »
const MICRO = 'M12 3.5a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5M8.8 20.5h6.4';
const JAUGE = 5;
// En em de la scène. bord : le centre des sources des bords ; pastille : sous le centre de la source ; chute : de
// combien plus haut elles tombent.
const RANG = {y: 34, bord: 17, avance: 1.6, recul: 1.8, pastille: 17.5, chute: -40};
const ECHELLES = {repos: 1, parle: 1.1, attend: 0.92, range: 0.97};
const VOILE = 0.35; // ce que perd en opacité l'objet d'une source qui attend son tour
const PENCHES = [-5, 4, -3]; // degrés : chaque pastille est collée un peu de travers
const RETARD = {pastille: DUREES.cadenceClaque * 4, ou: DUREES.cadenceClaque * 6};

function creerMaVoix() {
	const telephone = creerTelephone();
	const jauge = Array.from({length: JAUGE}, () => el('span'));
	telephone.ecran.append(
		el('div', {classe: 's4-ecran'}, [icone(MICRO, 's4-micro'), el('span', {classe: 's4-jauge'}, jauge), el('span', {classe: 's4-ecran__nom', texte: MA_VOIX.nom})]),
	);
	return {objet: el('div', {classe: 's4-combine'}, [telephone.element]), jauge};
}

// outils : ceux de l'étape ; tarifs : la liste des données ; seuils : à quel défilement (p) tombe chaque source.
export function creerSources({outils, tarifs, seuils}) {
	const tarif = (id) => tarifs.find((entree) => entree.id === id);
	const liste = [
		{...creerMaVoix(), tarif: tarif(MA_VOIX.tarif)},
		...OUTILS_DE_VOIX.map((id) => outils.find((outil) => outil.id === id))
			.filter(Boolean)
			.map((outil) => ({objet: creerTuileOutil(outil), jauge: [], tarif: tarif(outil.tarif)})),
	];
	const sources = liste.map((source, i) => {
		const pastille = source.tarif ? el('span', {classe: 's4-pastille', style: `top:${RANG.pastille}em`}, [el('span', {classe: 's4-pastille__fond'}, [creerBadgeTarif(source.tarif)])]) : null;
		return {
			...source,
			pastille,
			element: el('div', {classe: 's4-source'}, [source.objet, pastille]),
			x: liste.length > 1 ? melanger(RANG.bord, 100 - RANG.bord, i / (liste.length - 1)) : 50,
			arrive: creerDeclencheur(seuils[Math.min(i, seuils.length - 1)], RESSORTS.claque),
			lieu: {x: 50, y: RANG.y},
		};
	});
	const ous = sources.slice(1).map((source, k) => {
		const encre = el('span', {classe: 's4-ou__encre', texte: 'ou'});
		const element = el('span', {classe: 's4-ou', style: `left:${(sources[k].x + source.x) / 2}em;top:${RANG.y}em`}, [el('span', {classe: 's4-ou__cache'}, [encre])]);
		return {element, encre, apres: source.arrive};
	});

	return {
		nombre: sources.length,
		elements: [...sources.map((source) => source.element), ...ous.map((ou) => ou.element)],
		// activites : pour chaque source, de 0 à 1, si elle parle. range : de 0 à 1, toutes reculent à la fin.
		regler(etat, {activites, range, t, vie}) {
			const total = activites.reduce((somme, activite) => somme + activite, 0);
			sources.forEach((source, i) => {
				const posee = source.arrive.valeur(etat);
				const parle = activites[i];
				const attend = Math.min(1, total - parle);
				const echelle = ECHELLES.repos + (ECHELLES.parle - ECHELLES.repos) * parle - (ECHELLES.repos - ECHELLES.attend) * attend - (ECHELLES.repos - ECHELLES.range) * range;
				const souffle = 1 + vie * 0.035 * parle * onde(t, 50 + i, PAROLE);
				source.lieu.x = source.x + vie * 0.3 * onde(t, 31 + i);
				source.lieu.y = RANG.y - RANG.avance * parle - RANG.recul * range + vie * 0.5 * onde(t, 20 + i);
				// Elle tombe d'en haut en tournant et rebondit sur sa place (le ressort dépasse 1) ; elle ne grandit pas
				// depuis rien : elle a sa taille dès qu'on la voit.
				const haut = (1 - posee) * RANG.chute;
				poser(
					source.element,
					`translate3d(${n(source.lieu.x)}em, ${n(source.lieu.y + haut)}em, 0) rotate(${n((1 - posee) * (i % 2 ? 14 : -14))}deg) scale(${n(echelle * souffle, 3)})`,
					posee <= 0.02 ? 0 : 1,
				);
				// Seul l'objet se voile : la pastille du tarif reste lisible même quand sa source attend.
				poser(source.objet, undefined, 1 - VOILE * attend);
				if (source.pastille) poser(source.pastille, `rotate(${PENCHES[i % PENCHES.length]}deg) scale(${n(Math.max(0, source.arrive.valeur(etat, RETARD.pastille)), 3)})`);
				source.jauge.forEach((barre, b) => poser(barre, `scaleY(${n(0.22 + parle * (0.4 + vie * 0.38 * onde(t, 60 + b, PAROLE)), 3)})`));
			});
			ous.forEach((ou) => {
				const monte = adoucie(avancee(ou.apres.ecoule(etat) - RETARD.ou, 0, DUREES.mot * 2));
				poser(ou.encre, `translate3d(0, ${n((1 - monte) * COURSE_MOT)}%, 0)`);
			});
		},
		// Le centre de la source i, en em de la scène : les brins en sortent.
		bouche: (i) => sources[i].lieu,
	};
}
