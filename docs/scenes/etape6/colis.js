// La vidéo finie, celle de toutes les scènes (js/pieces/video.js), avec son épaisseur et l'étiquette de son adresse
// publique. Elle attend devant nous, plonge vers la case de demain et s'y pose : sa place se calcule dans le repère
// de la scène, d'où elle part, jusqu'à coïncider avec celui du semainier, où elle arrive.
import {avancee, borner, douce, melanger, onde} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el, icone} from '../../js/pieces/element.js';
import {creerLogo} from '../../js/pieces/logo.js';
import {creerVideo} from '../../js/pieces/video.js';
import {DUREES} from '../../js/valeurs.js';
import {creerMot, leverMot, partTexte} from './cache.js';
import {centreCase, DEMAIN, versScene, VIDEO} from './mesures.js';

// Même tracé que le maillon de la carte « le lien » de l'en-tête (js/entete/decor.js), qui ne l'exporte pas.
const MAILLON = 'M10.2 13.8a3.6 3.6 0 0 0 5.1 0l3-3a3.6 3.6 0 0 0-5.1-5.1l-1 1M13.8 10.2a3.6 3.6 0 0 0-5.1 0l-3 3a3.6 3.6 0 0 0 5.1 5.1l1-1';
// Les poses de la vidéo, dans le repère de la scène (em, degrés). Elle est dessinée à sa plus grande taille et ne
// fait que rapetisser : agrandie, elle serait floue.
const DEVANT = {x: 14, y: -17, z: 18, lacet: -14, taille: 1};
const ATTENTE = {x: 21, y: 26, z: 22, lacet: -9, taille: 0.68};
const POSEE = {z: 0.5, taille: 0.38, envol: 2.2, grossit: 0.12}; // 0,38 : 10,3 em de large, dans une case de 11 (mesures.js)
// Tant que le plan n'est pas découvert, elle est un peu en retrait et de biais : elle vient se placer face à nous.
// Plus loin, elle était minuscule derrière le chiffre géant.
const LOIN = {z: -30, lacet: -32};
const VOL = {monte: 7, avance: 12, roulis: 9};
const HOULE = {y: 1.1, lacet: 5, roulis: 1.4, posee: 0.35};
const ECRASE = {l: 0.08, h: 0.12};
// L'étiquette sort de la vidéo (son bout collé est à « attache » du disque) et se colle de travers ; puis sa bande
// se roule jusqu'à son disque (il en reste « roulee », cachée derrière lui), et le disque va se poser sur le coin de
// la vidéo, à « coin » de là.
const ETIQUETTE = {penche: -5, battement: 16, z: 1.4, attache: 40, coin: {x: 33, y: -4.5}, roulee: {l: 0.08, h: 0.5}};

function creerEtiquette(treg) {
	const titre = creerMot('adresse publique', 's6-etiquette__titre');
	const detail = creerMot([treg && creerLogo(treg), el('span', {texte: 'treg host · 7 jours'})], 's6-etiquette__detail');
	const bande = el('span', {classe: 's6-etiquette__bande'}, [titre.element, detail.element]);
	const disque = el('span', {classe: 's6-etiquette__disque'}, [icone(MAILLON, 's6-etiquette__maillon')]);
	return {element: el('div', {classe: 's6-etiquette'}, [bande, disque]), bande, titre, detail};
}

export function creerColis({treg}) {
	const video = creerVideo(VIDEO);
	const etiquette = creerEtiquette(treg);
	const element = el('div', {classe: 's6-colis'}, [el('span', {classe: 's6-colis__dos'}), el('span', {classe: 's6-colis__face'}, [video.element]), etiquette.element]);

	// colle : le ressort de l'étiquette ; ecoule : secondes depuis qu'elle est collée ; roule : sa bande roulée
	// jusqu'au disque, de 0 à 1 ; repli : le disque qui s'efface quand la vidéo s'envole, de 0 à 1.
	function reglerEtiquette({colle, ecoule, roule, repli}) {
		const serre = douce(avancee(roule, 0.3, 1));
		const penche = (ETIQUETTE.penche + ETIQUETTE.battement * (1 - colle)) * (1 - serre);
		const sortie = borner(colle);
		const x = ETIQUETTE.attache * (1 - sortie) + ETIQUETTE.coin.x * serre;
		const taille = Math.max(0, colle) * (1 - repli);
		poser(
			etiquette.element,
			`translate3d(${n(x)}em, ${n(ETIQUETTE.coin.y * serre)}em, ${ETIQUETTE.z}em) rotate(${n(penche)}deg) scale(${n(taille, 3)})`,
			colle > 0.02 && repli < 0.99 ? 1 : 0,
		);
		// Roulée, la bande tient tout entière derrière le disque : elle peut disparaître sans que rien ne change à l'œil.
		const {l, h} = ETIQUETTE.roulee;
		poser(etiquette.bande, `scale(${n(melanger(1, l, serre), 3)}, ${n(melanger(1, h, serre), 3)})`, serre < 0.99 ? 1 : 0);
		const leve = 1 - avancee(roule, 0, 0.3);
		leverMot(etiquette.titre, Math.min(partTexte(ecoule, DUREES.mot, colle), leve));
		leverMot(etiquette.detail, Math.min(partTexte(ecoule, DUREES.mot + DUREES.bloc, colle), leve));
	}

	return {
		element,
		// venue : du lointain (0) à sa place de départ (1) ; descente : de là (0) à la place où elle attend, plus bas
		// (1) ; vol : de l'attente (0) à sa case (1) ; envol : posée, elle se soulève un peu (ressort) ; coup : son
		// écrasement à l'atterrissage ; colle, ecoule, roule : l'étiquette (voir reglerEtiquette).
		regler({etat, camera, venue, descente, vol, envol, coup, colle, ecoule, roule}) {
			const {t, fige} = etat;
			const libre = 1 - vol;
			const loin = 1 - venue;
			const houle = (graine) => (fige ? 0 : onde(t, graine));
			const case_ = versScene(camera, {...centreCase(DEMAIN), z: POSEE.z + envol * (POSEE.envol + HOULE.posee * houle(9))});
			const arc = Math.sin(Math.PI * vol);
			const x = melanger(melanger(DEVANT.x, ATTENTE.x, descente), case_.x, vol);
			const y = melanger(melanger(DEVANT.y, ATTENTE.y, descente), case_.y, vol) - VOL.monte * arc + HOULE.y * houle(5) * libre;
			const z = melanger(melanger(DEVANT.z, ATTENTE.z, descente), case_.z, vol) + VOL.avance * arc + LOIN.z * loin;
			// Elle reste face à nous pendant le début du vol, puis se couche dans le plan du semainier.
			const bascule = camera.angle * douce(avancee(vol, 0.2, 0.95));
			const lacet = (melanger(DEVANT.lacet, ATTENTE.lacet, descente) + HOULE.lacet * houle(2)) * libre + LOIN.lacet * loin;
			const roulis = VOL.roulis * arc + HOULE.roulis * houle(8) * libre;
			const taille = melanger(melanger(DEVANT.taille, ATTENTE.taille, descente), POSEE.taille * (1 + POSEE.grossit * envol), douce(vol));
			const place = `translate3d(${n(x)}em, ${n(y)}em, ${n(z)}em) rotateX(${n(bascule)}deg) rotateY(${n(lacet)}deg) rotateZ(${n(roulis)}deg)`;
			poser(element, `${place} scale(${n(taille * (1 + ECRASE.l * coup), 3)}, ${n(taille * (1 - ECRASE.h * coup), 3)})`);

			// Les sous-titres de la vidéo changent de longueur : elle joue. Le décalage garde leur bord gauche en place.
			[...video.traits.children].forEach((trait, k) => {
				const part = 0.72 + 0.28 * houle(20 + 3 * k);
				poser(trait, `translateX(${n(-(1 - part) * 50, 1)}%) scaleX(${n(part, 3)})`);
			});

			reglerEtiquette({colle, ecoule, roule, repli: avancee(vol, 0.02, 0.3)});
		},
	};
}
