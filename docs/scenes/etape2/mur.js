// Les vidéos du compte, et la tige qui porte chacune. Une vidéo passe par quatre places : le paquet, le mur, sa hauteur
// dans le rang, puis, si elle est retenue, devant. Sa place à l'écran est le mélange de ces quatre-là, pesé par ce que
// la scène lui donne (distribution, mesure, verdict, sortie) : le module ne garde aucun état.
import {borner, melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerCoche} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {creerVideo} from '../../js/pieces/video.js';

// En em de la scène. Le point mesuré d'une vidéo est le milieu de son bord bas : c'est lui que porte la tige.
export const SOL = 93;
const TIGE = 70; // hauteur de la tige entière, celle de .s2-tige dans scene.css
const CORPS = 2; // la taille de police d'une vidéo, celle de .s2-carte__cadre : elle fait 9 × 16 fois cela
const PAQUET = {x: 50, y: 68, pas: {x: 1.3, y: 0.9, z: 1.2, tour: 1.3}, eventail: 1.6}; // eventail : ce que le paquet gagne en s'ouvrant
const MUR = {x: 50, pas: 8.3, rangees: [45, 72.5], echelle: 0.7, saut: 5, pousse: 5.5}; // pousse : la place que la toise prend au mur
// Le rang : chaque vidéo basse a sa colonne, sans recouvrir sa voisine ; une retenue, bien plus haute, se place au-dessus
// de l'intervalle entre deux colonnes, où ne passe que sa tige. gauche : le bord de la première colonne.
const RANG = {gauche: 12, intervalle: 2.9, echelle: 0.54, profondeur: 1};
const LARGEUR = 9 * CORPS * RANG.echelle;
const DEVANT = {x: 54.5, pas: 19.5, y: 40, z: 22, tour: 2, echelle: 0.92};
const ECARTEE = {echelle: 0.9, recul: 8, voile: 0.55, voileAuFond: 0.74};
const SURSAUT = {y: 0.9, echelle: 0.07};
const REGARDEE = {y: 2.4, z: 9, echelle: 0.16, image: 0.1, coeur: 0.5}; // ce que gagne la vidéo que le mur joue
const LECTURE = 0.3; // part de leur longueur que les traits de sous-titres perdent et reprennent

// L'habit de chaque vidéo, dans l'ordre du rang : deux voisines ne se ressemblent jamais. Les trois retenues (rangs 1,
// 4 et 7, voir hauteurs.js) sont l'orange, la nuit au cœur et la rose ; la rose n'a pas de cœur, le tampon « gardées »
// le couperait.
const HABITS = [
	{composition: 0, marque: 'coeur'},
	{composition: 1, fond: 'orange', image: 'rond', soustitres: 2, centres: true},
	{composition: 2, fond: 'sombre', image: 'plein', soustitres: 1},
	{composition: 0, fond: 'rose', image: 'rond', marque: 'lecture'},
	{composition: 1, fond: 'sombre', marque: 'coeur'},
	{composition: 2, image: 'plein', centres: true},
	{composition: 0, fond: 'orange', soustitres: 2},
	{composition: 0, fond: 'rose', image: 'plein'},
	{composition: 1, fond: 'sombre', image: 'rond'},
	{composition: 2, marque: 'lecture', soustitres: 2},
];

// Le milieu de chaque vidéo dans le rang, de gauche à droite.
function placerRang(retenues) {
	let colonne = 0;
	return retenues.map((retenue) => {
		const bord = RANG.gauche + colonne * (LARGEUR + RANG.intervalle);
		if (retenue) return bord - RANG.intervalle / 2;
		colonne += 1;
		return bord + LARGEUR / 2;
	});
}

function creerCarte({k, total, hauteur, x, rangDevant, nombreDevant, fois}) {
	const retenue = rangDevant !== null;
	const centre = k - (total - 1) / 2;
	const paquet = {x: centre * PAQUET.pas.x, y: centre * PAQUET.pas.y, z: centre * PAQUET.pas.z, tour: centre * PAQUET.pas.tour};
	const mur = {x: MUR.x + centre * MUR.pas, y: MUR.rangees[k % 2]};
	const rang = {x, y: SOL - hauteur, z: k % 2 ? RANG.profondeur : -RANG.profondeur};
	const ecart = rangDevant - (nombreDevant - 1) / 2;
	const devant = retenue ? {x: DEVANT.x + ecart * DEVANT.pas, y: DEVANT.y, z: DEVANT.z + rangDevant, tour: ecart * DEVANT.tour} : null;

	// Seule une retenue porte la pastille « × 3 » : sur une autre, ce serait un faux nombre. Elle ne paraît qu'une fois
	// la vidéo venue devant : dans le rang, réduite, elle serait illisible, et la pastille du seuil porte déjà le nombre.
	const video = creerVideo({...HABITS[k % HABITS.length], fois: retenue ? fois : null});
	const coche = retenue ? el('span', {classe: 's2-carte__coche'}, [creerCoche()]) : null;
	const element = el('div', {classe: 's2-carte'}, [
		el('span', {classe: 's2-carte__cadre'}, [video.element]),
		coche && el('span', {classe: 's2-carte__coin'}, [coche]),
	]);
	const pleine = retenue ? el('span', {classe: 's2-tige__pleine'}) : null;
	const tige = el('span', {classe: 's2-tige', style: `left:${n(rang.x)}em`}, [pleine]);

	return {
		element,
		tige,
		retenue,
		rangDevant,
		x: rang.x,
		// donne, mesure, juge, sortie : de 0 à 1 (un ressort dépasse un peu). ouvre : le paquet s'ouvre en éventail ;
		// pousse : la toise est dressée ; recul : le mur s'éloigne ; regardee : le mur joue cette vidéo ; sursaut et
		// lecture : tous de 0 à 1. flotte : {x, y} en em ; penche : degrés.
		regler({ouvre, donne, pousse, mesure, juge, sortie, recul, regardee, flotte, penche, sursaut, lecture}) {
			const libre = 1 - borner(mesure);
			const distribuee = borner(donne);
			const ouvert = 1 + PAQUET.eventail * ouvre;
			const x = melanger(melanger(PAQUET.x + paquet.x * ouvert, mur.x + MUR.pousse * pousse, donne), rang.x, mesure) + flotte.x * libre;
			const y = melanger(melanger(PAQUET.y + paquet.y, mur.y, donne), rang.y, mesure) - MUR.saut * Math.sin(Math.PI * distribuee) * libre + flotte.y - SURSAUT.y * sursaut - REGARDEE.y * regardee;
			const z = melanger(paquet.z, rang.z, distribuee) + REGARDEE.z * regardee;
			const echelle = melanger(melanger(1, MUR.echelle, donne), RANG.echelle, mesure) * (1 + SURSAUT.echelle * sursaut + REGARDEE.echelle * regardee);
			const tour = (paquet.tour * ouvert * (1 - distribuee) + penche) * (1 - regardee);

			// La tige ne porte la vidéo qu'une fois mesurée ; une vidéo retenue la quitte, et la tige rentre dans le sol.
			const longueur = Math.max(0, SOL - y) * borner(mesure) * (retenue ? 1 - borner(sortie) : 1);
			poser(tige, `translate3d(0, 0, ${n(rang.z - 0.6)}em) scaleY(${n(longueur / TIGE, 4)})`, longueur > 0.05 ? 1 : 0);
			poser(video.traits, `translate3d(${n(-LECTURE * (1 - lecture) * 50)}%, 0, 0) scaleX(${n(1 - LECTURE * (1 - lecture), 3)})`);
			poser(video.aplat, `scale(${n(1 + REGARDEE.image * regardee, 3)})`);
			if (video.marque) poser(video.marque, `scale(${n(1 + REGARDEE.coeur * regardee, 3)})`);

			if (retenue) {
				poser(
					element,
					`translate3d(${n(melanger(x, devant.x, sortie))}em, ${n(melanger(y, devant.y + flotte.y, sortie))}em, ${n(melanger(z, devant.z, sortie))}em) rotate(${n(tour + devant.tour * sortie)}deg) scale(${n(melanger(echelle, DEVANT.echelle, sortie), 3)})`,
				);
				const verdict = Math.max(0, juge);
				poser(coche, `scale(${n(verdict, 3)})`, juge > 0.02 ? 1 : 0);
				poser(video.pastille, `scale(${n(Math.max(0, sortie), 3)})`, sortie > 0.02 ? 1 : 0);
				poser(pleine, `scaleY(${n(borner(juge), 3)})`);
				return;
			}
			const ecartee = borner(juge);
			poser(element, `translate3d(${n(x)}em, ${n(y)}em, ${n(z - ECARTEE.recul * ecartee)}em) rotate(${n(tour)}deg) scale(${n(echelle * melanger(1, ECARTEE.echelle, ecartee), 3)})`);
			poser(video.voile, undefined, melanger(ECARTEE.voile * ecartee, ECARTEE.voileAuFond, borner(recul)));
		},
	};
}

// hauteurs : le pied de chaque vidéo au-dessus du sol, en em ; retenues : lesquelles passent le seuil ; fois : le
// nombre de leur pastille.
export function creerMur({hauteurs, retenues, fois}) {
	const nombreDevant = retenues.filter(Boolean).length;
	const places = placerRang(retenues);
	let devant = 0;
	return hauteurs.map((hauteur, k) =>
		creerCarte({k, total: hauteurs.length, hauteur, x: places[k], rangDevant: retenues[k] ? devant++ : null, nombreDevant, fois}),
	);
}
