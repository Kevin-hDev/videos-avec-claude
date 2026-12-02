// Le semainier : une plaque épaisse à sept cases en creux, une par jour. Son épaisseur est un empilement de couches
// sous sa face : vu de biais, on voit sa tranche, coins arrondis compris. Ce qui est posé sur lui (panneau, drapeau,
// plaques des réseaux) est ajouté à son élément et bascule avec lui.
// Trois autres jours portent déjà une vidéo programmée : le semainier n'est jamais vu vide, et la nouvelle vient
// s'ajouter à la semaine. Les lettres des jours se tiennent debout face à nous : couchées dans le semainier vu de
// biais, elles s'écrasaient sous 12 px.
import {bosse, borner, onde} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerCoche} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {creerVideo} from '../../js/pieces/video.js';
import {DUREES, RESSORTS} from '../../js/valeurs.js';
import {APLOMB, boite, CASE, centreCase, DEMAIN, JOUR, JOURS, PAS_CASE, PLATEAU} from './mesures.js';

const ANNEAU = {marge: 0.9, souffle: 0.02, chute: 0.35}; // chute : part de sa taille en plus quand il arrive sur la première case
const OMBRE_VIDEO = {l: 17, h: 28, bas: 1.2};
// Les cases s'allument l'une après l'autre quand Metricool est branché, puis sous l'anneau qui passe.
const LUEUR = {anneau: 0.6, vague: 0.75};
// Les vidéos déjà programmées : leur jour, et leur habit (js/pieces/video.js), chacune différente de ses voisines.
const DEJA = [
	{jour: 0, video: {composition: 1, fond: 'rose', image: 'rond', soustitres: 2}},
	{jour: 2, video: {composition: 0, image: 'plein', soustitres: 1}},
	{jour: 5, video: {composition: 2, fond: 'orange', image: 'carre', soustitres: 2}},
];

function creerDeja(habit) {
	return el('span', {classe: 's6-deja'}, [creerVideo(habit).element, el('span', {classe: 's6-deja__coche'}, [creerCoche()])]);
}

export function creerPlateau() {
	const {l, h} = PLATEAU;
	const face = boite(-l / 2, -h / 2, l, h);
	const tranches = Array.from({length: PLATEAU.tranches}, (_, k) =>
		el('span', {classe: 's6-tranche', style: `${face};transform:translateZ(${-(k + 1) * PLATEAU.pas}em)`}),
	);
	// La case de demain se remplit de vert, du bas vers le haut, quand le tampon tombe : la vidéo est programmée.
	const validee = el('span', {classe: 's6-case__validee'});
	const cases = JOURS.map((jour, rang) => {
		const gauche = centreCase(rang).x - CASE.l / 2;
		const lueur = el('span', {classe: 's6-case__lueur'});
		const deja = DEJA.find((entree) => entree.jour === rang);
		return {
			lueur,
			element: el('span', {classe: 's6-case', style: boite(gauche, CASE.haut, CASE.l, CASE.h)}, [lueur, rang === DEMAIN && validee, deja && creerDeja(deja.video)]),
			jour: el('span', {classe: 's6-jour', style: boite(gauche, CASE.haut - JOUR.h, CASE.l, JOUR.h)}, [el('span', {texte: jour})]),
		};
	});
	const premiere = centreCase(0);
	const anneau = el('span', {
		classe: 's6-anneau',
		style: boite(premiere.x - CASE.l / 2 - ANNEAU.marge, CASE.haut - ANNEAU.marge, CASE.l + 2 * ANNEAU.marge, CASE.h + 2 * ANNEAU.marge),
	});
	const visee = centreCase(DEMAIN);
	const ombreVideo = el('span', {
		classe: 's6-ombre-video',
		style: boite(visee.x - OMBRE_VIDEO.l / 2, visee.y - OMBRE_VIDEO.h / 2 + OMBRE_VIDEO.bas, OMBRE_VIDEO.l, OMBRE_VIDEO.h),
	});
	const element = el('div', {classe: 's6-plateau'}, [
		el('span', {classe: 's6-sol'}),
		...tranches,
		el('span', {classe: 's6-dessus', style: face}),
		...cases.flatMap((c) => [c.element, c.jour]),
		ombreVideo,
		anneau,
	]);

	return {
		element,
		// camera : {angle, y} ; choix : où en est l'anneau, de la première case (0) à celle de demain (1) ; eveil :
		// secondes depuis le branchement ; portee : la vidéo au-dessus de sa case, de 0 (loin) à 1 (posée, puis soulevée) ;
		// remplie : la case de demain passée au vert, de 0 à 1 ; plante : le drapeau de demain, de 0 à 1 (sa lettre lui
		// cède la place : debout devant lui, elle cacherait son heure).
		regler({etat, camera, choix, eveil, portee, remplie, plante}) {
			poser(element, `translate3d(0, ${n(camera.y)}em, 0) rotateX(${n(camera.angle)}deg)`);
			const rang = choix * DEMAIN;
			const present = borner(choix * 12);
			cases.forEach(({lueur, jour}, k) => {
				const sousAnneau = borner(1 - Math.abs(rang - k)) * present;
				const vague = bosse(eveil - DUREES.mot - k * DUREES.cadenceClaque, DUREES.cadenceClaque, RESSORTS.retour);
				poser(lueur, undefined, borner(LUEUR.anneau * sousAnneau + LUEUR.vague * vague));
				const cede = k === DEMAIN ? borner(plante) : 0;
				poser(jour, `translateZ(0.1em) rotateX(${n(APLOMB - camera.angle)}deg) scale(${n(1 - cede, 3)})`, cede < 0.98 ? 1 : 0);
			});
			const souffle = etat.fige ? 0 : ANNEAU.souffle * onde(etat.t, 6);
			poser(anneau, `translate3d(${n(rang * PAS_CASE)}em, 0, 0.3em) scale(${n(1 + souffle + ANNEAU.chute * (1 - present), 3)})`, present);
			poser(ombreVideo, `translateZ(0.2em) scale(${n(0.8 + 0.2 * portee, 3)})`, portee);
			poser(validee, `scaleY(${n(borner(remplie), 3)})`);
		},
	};
}
