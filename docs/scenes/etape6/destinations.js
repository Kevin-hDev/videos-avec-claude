// Les deux réseaux : un câble sort de la case de demain, se sépare en deux, et une copie de la vidéo glisse le long
// de chaque branche jusqu'à la fente de sa plaque. Chaque plaque porte le logo de son réseau dès qu'il est chargé, et
// son nom écrit tant qu'il ne l'est pas (ou s'il manque). Tout vit dans le repère du semainier (mesures.js) : les
// plaques pendent sous son bord, dans le même plan.
import {traceLogo} from '../../js/donnees/logos.js';
import {avancee, borner, melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerCoche} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {creerLogo} from '../../js/pieces/logo.js';
import {creerVideo} from '../../js/pieces/video.js';
import {DUREES} from '../../js/valeurs.js';
import {creerMot, leverMot, partTexte} from './cache.js';
import {boite, CASE, centreCase, DEMAIN, PLATEAU, VIDEO} from './mesures.js';
import {creerTrajet} from './mouvements.js';

// « sur Instagram en Reel et sur TikTok », avec un titre pour TikTok (guide/06-publier.md, partie 4). Le logo et la
// couleur de chaque marque sont ceux de docs/logos (Simple Icons 16.38.1, voir LICENCES.md) : des données, comme les
// champs « logo » et « couleur » de outils.json, qui ne listent pas ces deux réseaux.
export const RESEAUX = [
	{nom: 'Instagram', logo: 'instagram', couleur: '#FF0069', detail: 'Reel', cote: -1},
	{nom: 'TikTok', logo: 'tiktok', couleur: '#000000', detail: 'avec un titre', cote: 1},
];
const PLAQUE = {l: 40, h: 19, sous: 7.5, ecart: 2.5, z: 1}; // sous : l'écart entre le bord du semainier et les plaques
const HAUT = PLATEAU.h / 2 + PLAQUE.sous;
// La fente où se range la copie, du côté du milieu, à « bord » du bord de sa plaque ; « jeu » la sépare du texte.
const FENTE = {l: 8.6, h: 15.4, bord: 2.3, jeu: 1.9, taille: 0.8};
const PRISE = {l: 3.2, h: 1.5, entre: 0.1};
const CABLE = {epaisseur: 0.9, fourche: PLATEAU.h / 2 + 3.6, z: 0.25};
const COPIE = {z: 1.6, penche: 7};

const barre = (sens, x, y, l, h) => el('span', {classe: `s6-cable s6-cable--${sens}`, style: boite(x, y, l, h)});

function creerPlaque(reseau) {
	const {nom, detail, cote} = reseau;
	const sens = cote < 0 ? 'gauche' : 'droite';
	// Le milieu de la fente, compté depuis le bord gauche de la plaque.
	const milieu = cote < 0 ? PLAQUE.l - FENTE.bord - FENTE.l / 2 : FENTE.bord + FENTE.l / 2;
	const nomMot = creerMot(nom, 's6-plaque__nom');
	const detailMot = creerMot(detail, 's6-plaque__detail');
	const coche = el('span', {classe: 's6-plaque__coche'}, [creerCoche()]);
	const place = boite(cote < 0 ? -PLAQUE.ecart - PLAQUE.l : PLAQUE.ecart, HAUT, PLAQUE.l, PLAQUE.h);
	const element = el('div', {classe: `s6-plaque s6-plaque--${sens}`, style: `${place};--s6-fente:${FENTE.bord + FENTE.l + FENTE.jeu}em`}, [
		el('span', {classe: 's6-plaque__prise', style: boite(milieu - PRISE.l / 2, PRISE.entre - PRISE.h, PRISE.l, PRISE.h)}),
		el('span', {classe: 's6-plaque__fente', style: boite(milieu - FENTE.l / 2, (PLAQUE.h - FENTE.h) / 2, FENTE.l, FENTE.h)}),
		el('span', {classe: 's6-plaque__textes'}, [nomMot.element, detailMot.element]),
		coche,
	]);
	return {
		element,
		coche,
		nomMot,
		detailMot,
		// Le logo prend la place du nom, dans la même boîte de hauteur fixe : rien ne bouge autour quand il arrive, et
		// sa montée derrière le cache continue, puisqu'il est posé dans l'encre du mot.
		poserLogo() {
			if (!traceLogo(reseau.logo)) return;
			nomMot.encre.replaceChildren(creerLogo(reseau));
			nomMot.element.classList.add('s6-plaque__nom--logo');
		},
	};
}

function creerReseau(reseau) {
	const {cote} = reseau;
	const r = CABLE.epaisseur / 2;
	const x = cote * (PLAQUE.ecart + FENTE.bord + FENTE.l / 2);
	return {
		cote,
		bras: barre(cote < 0 ? 'gauche' : 'droite', Math.min(0, x) - r, CABLE.fourche - r, Math.abs(x) + CABLE.epaisseur, CABLE.epaisseur),
		chute: barre('bas', x - r, CABLE.fourche - r, CABLE.epaisseur, HAUT - CABLE.fourche + r),
		plaque: creerPlaque(reseau),
		copie: el('span', {classe: 's6-copie'}, [el('span', {classe: 's6-copie__face'}, [creerVideo(VIDEO).element])]),
		trajet: creerTrajet([centreCase(DEMAIN), {x: 0, y: CABLE.fourche}, {x, y: CABLE.fourche}, {x, y: HAUT + PLAQUE.h / 2}]),
	};
}

export function creerDestinations() {
	const r = CABLE.epaisseur / 2;
	const basCase = CASE.haut + CASE.h;
	const tige = barre('bas', -r, basCase, CABLE.epaisseur, CABLE.fourche - basCase + r);
	const reseaux = RESEAUX.map(creerReseau);

	return {
		elements: [tige, ...reseaux.flatMap(({bras, chute, plaque, copie}) => [bras, chute, plaque.element, copie])],
		// À appeler une fois les logos chargés (js/donnees/logos.js).
		poserLogos: () => reseaux.forEach(({plaque}) => plaque.poserLogo()),
		// cable : le câble tiré par le défilement, de 0 à 1 ; puis, par réseau : sort (ressort de la plaque), ecoule
		// (secondes depuis qu'elle est sortie), glisse (la copie le long du câble, de 0 à 1), valide (ressort de la coche).
		regler({cable, reseaux: avancees}) {
			poser(tige, `translateZ(${CABLE.z}em) scaleY(${n(avancee(cable, 0, 0.3), 3)})`);
			reseaux.forEach(({cote, bras, chute, plaque, copie, trajet}, k) => {
				const {sort, ecoule, glisse, valide} = avancees[k];
				poser(bras, `translateZ(${CABLE.z}em) scaleX(${n(avancee(cable, 0.3, 0.7), 3)})`);
				poser(chute, `translateZ(${CABLE.z}em) scaleY(${n(avancee(cable, 0.7, 1), 3)})`);
				poser(plaque.element, `translateZ(${PLAQUE.z}em) scale(${n(Math.max(0, sort), 3)})`, sort > 0.02 ? 1 : 0);
				leverMot(plaque.nomMot, partTexte(ecoule, 0, sort));
				leverMot(plaque.detailMot, partTexte(ecoule, DUREES.ecartMots * 2, sort));
				poser(plaque.coche, `scale(${n(Math.max(0, valide), 3)})`);
				const ou = trajet(glisse);
				// La copie sort de sous la vidéo posée, et penche dans le sens de sa course le long du câble.
				const penche = cote * COPIE.penche * Math.sin(Math.PI * borner(glisse));
				const taille = melanger(1, FENTE.taille, avancee(glisse, 0.5, 1));
				poser(copie, `translate3d(${n(ou.x)}em, ${n(ou.y)}em, ${COPIE.z}em) rotate(${n(penche)}deg) scale(${n(taille, 3)})`, glisse > 0.001 ? 1 : 0);
			});
		},
	};
}
