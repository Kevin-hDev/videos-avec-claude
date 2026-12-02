// Étape 2, trouver ton style : ce que fait la skill outliers (guide/02-trouver-son-style.md). Les vidéos d'un compte
// sortent du paquet et font un mur, qui les joue l'une après l'autre ; la toise se dresse et chacune monte à sa hauteur ; la ligne de la médiane du
// compte se tire, une seconde ligne en part et monte à 3 fois cette hauteur ; un trait balaie le rang, et les vidéos
// qui dépassent la seconde ligne sortent du rang et viennent devant. Suit le contrat de js/etapes/registre.js.
// Aucun nombre de vues : la réussite se lit à la hauteur, et la médiane comme le tri sont calculés (hauteurs.js).
import {avancee, borner, bosse, douce, flottement, melanger, onde} from '../../js/moteur/courbes.js';
import {creerDeclencheur} from '../../js/moteur/declencheur.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerBadge} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {DUREES, RESSORTS} from '../../js/valeurs.js';
import {FOIS, mesurerCompte} from './hauteurs.js';
import {creerMesure, LIGNE} from './mesure.js';
import {creerMur, SOL} from './mur.js';

// Le défilement de l'étape, en part de p. Avant DISTRIBUER, le paquet s'ouvre en éventail avec le défilement.
const DISTRIBUER = 0.03;
const DRESSER = 0.08;
const REGARDER = [0.045, 0.165]; // le mur joue ses vidéos l'une après l'autre, avec le défilement
const MESURER = [0.17, 0.32];
const TRACER = [0.38, 0.49]; // la ligne de la médiane se tire avec le défilement
const ETIQUETER = 0.5;
const MONTER = 0.56;
const BALAYER = [0.66, 0.79]; // le trait de tri traverse le rang avec le défilement
const SORTIR = 0.85;
const MARGE_BALAI = 0.015; // part de p pour que le trait sorte de la toise, puis rentre dans le sol

// La caméra tourne autour du mur à mesure qu'on défile, et se balance un peu d'elle-même. Degrés et em.
const CAMERA = {tour: [-11, 9], penche: [5, 2], avance: [-8, 4], balance: 1.4};
// D'où elle arrive pendant que le volet d'entrée découvre le plan, et où elle part sous le volet de sortie.
const VOLETS = {tour: -24, monte: 14, part: -8};
const FLOTTE = 0.55; // em
const VAGUE = 7; // em : jusqu'où la tête de la ligne de médiane soulève les vidéos qu'elle croise
const FOND = {z: -14, y: 2, bascule: 7}; // où part le mur quand les vidéos retenues viennent devant
const TAMPON = {z: 30, tour: -4};
const IMMOBILE = {x: 0, y: 0};
const JOUEE = 0.9; // en rangs : la largeur de la vague qui joue les vidéos du mur

export function creerScene({racine}) {
	const compte = mesurerCompte();
	const cartes = creerMur({...compte, fois: FOIS});
	const mesure = creerMesure({sol: SOL, mediane: compte.mediane, seuil: compte.seuil, fois: FOIS});
	const tampon = el('div', {classe: 's2-tampon'}, [creerBadge('gardées', 'vert')]);

	// Les vidéos retenues ne sont pas dans le mur : il recule sans elles.
	const mur = el('div', {classe: 's2-mur'}, [...cartes.map((carte) => carte.tige), ...cartes.filter((carte) => !carte.retenue).map((carte) => carte.element), ...mesure.elements]);
	const camera = el('div', {classe: 's2-camera'}, [mur, ...cartes.filter((carte) => carte.retenue).map((carte) => carte.element), tampon]);
	racine.append(el('div', {classe: 's2-espace'}, [camera]));

	const distribue = creerDeclencheur(DISTRIBUER, RESSORTS.elan);
	const pose = creerDeclencheur(DRESSER, RESSORTS.pose);
	const dresse = creerDeclencheur(DRESSER, RESSORTS.elan);
	const etiquette = creerDeclencheur(ETIQUETER, RESSORTS.claque);
	const monte = creerDeclencheur(MONTER, RESSORTS.elan);
	const pastille = creerDeclencheur(MONTER, RESSORTS.claque);
	const sort = creerDeclencheur(SORTIR, RESSORTS.elan);
	const recule = creerDeclencheur(SORTIR, RESSORTS.pose);
	const tamponne = creerDeclencheur(SORTIR, RESSORTS.claque);
	// Chaque vidéo monte à son tour, de gauche à droite, et reçoit son verdict quand le trait de tri la croise.
	const suivis = cartes.map((carte, k) => ({
		mesure: creerDeclencheur(melanger(MESURER[0], MESURER[1], k / Math.max(1, cartes.length - 1)), RESSORTS.elan),
		juge: creerDeclencheur(melanger(BALAYER[0], BALAYER[1], (carte.x - LIGNE.x) / LIGNE.longueur), carte.retenue ? RESSORTS.claque : RESSORTS.pose),
	}));

	return {
		image(etat) {
			const {p, t, fige} = etat;
			const vie = fige ? 0 : 1;
			const arrive = fige ? 0 : 1 - douce(etat.entree);
			const quitte = fige ? 0 : douce(etat.sortie);
			poser(
				camera,
				`translate3d(0, ${n(VOLETS.monte * arrive + VOLETS.part * quitte)}em, ${n(melanger(CAMERA.avance[0], CAMERA.avance[1], p))}em) rotateX(${n(melanger(CAMERA.penche[0], CAMERA.penche[1], p) + vie * CAMERA.balance * 0.6 * onde(t, 2))}deg) rotateY(${n(melanger(CAMERA.tour[0], CAMERA.tour[1], p) + VOLETS.tour * arrive + vie * CAMERA.balance * onde(t, 1))}deg)`,
			);

			// Les vidéos. La tête de la ligne de médiane les soulève au passage, comme une vague.
			const trace = avancee(p, TRACER[0], TRACER[1]);
			const tete = LIGNE.x + LIGNE.longueur * trace;
			const recul = borner(recule.valeur(etat));
			const pousse = borner(dresse.valeur(etat));
			const ouvre = avancee(p, 0, DISTRIBUER);
			const joue = fige ? -Infinity : avancee(p, REGARDER[0], REGARDER[1]) * (cartes.length - 1 + 2 * JOUEE) - JOUEE;
			cartes.forEach((carte, k) => {
				const {mesure: monteeCarte, juge} = suivis[k];
				const vague = Math.max(0, 1 - Math.abs(tete - carte.x) / VAGUE) * borner(trace * 20) * borner((1 - trace) * 20);
				carte.regler({
					ouvre,
					donne: distribue.valeur(etat, k * DUREES.cadenceClaque),
					pousse,
					mesure: monteeCarte.valeur(etat),
					juge: juge.valeur(etat),
					sortie: carte.retenue ? sort.valeur(etat, carte.rangDevant * DUREES.cadenceClaque) : 0,
					recul,
					regardee: douce(borner(1 - Math.abs(joue - k) / JOUEE)),
					flotte: fige ? IMMOBILE : flottement(t, 20 + k, FLOTTE),
					penche: vie * onde(t, 40 + k),
					sursaut: vague + (carte.retenue ? bosse(juge.ecoule(etat), DUREES.cadenceClaque, RESSORTS.claque) : 0),
					lecture: fige ? 1 : 0.5 + 0.5 * onde(t, 60 + k),
				});
			});
			poser(mur, `translate3d(0, ${n(FOND.y * recul)}em, ${n(FOND.z * recul)}em) rotateX(${n(FOND.bascule * recul)}deg)`);

			mesure.regler({
				pose: pose.valeur(etat),
				dresse: dresse.valeur(etat, DUREES.cadenceClaque),
				trace,
				etiquette: etiquette.valeur(etat),
				montee: monte.valeur(etat),
				pastille: pastille.valeur(etat, DUREES.valide),
				ecoules: {etiquette: etiquette.ecoule(etat), montee: monte.ecoule(etat)},
				balai: {
					avance: avancee(p, BALAYER[0], BALAYER[1]),
					taille: avancee(p, BALAYER[0] - MARGE_BALAI, BALAYER[0]) * (1 - avancee(p, BALAYER[1], BALAYER[1] + MARGE_BALAI)),
				},
				t,
			});

			const claque = tamponne.valeur(etat, DUREES.valide);
			poser(tampon, `translate3d(-50%, -50%, ${TAMPON.z}em) rotate(${TAMPON.tour}deg) scale(${n(Math.max(0, claque), 3)})`, claque > 0.02 ? 1 : 0);
		},
	};
}
