// La feuille du script, en couches : deux pages dessous, la page écrite, et la plume au-dessus (la tuile de Claude,
// qui tape les lignes une à une puis se range dans le coin). Puis la feuille bascule par la tranche : de l'autre côté,
// c'est la piste de la voix (piste.js) qui se relève.
// Le texte écrit est celui de la page, mot pour mot : son titre (index.html, <h1>) et sa phrase d'accroche
// (.entete__chapeau). Il n'affirme rien que la page ne dise déjà, et ne reprend pas la phrase écrite au-dessus de la
// scène. Il est coupé aux espaces pour tenir dans la feuille.
import {avancee, douce, melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerTuileOutil} from '../../js/pieces/cartes.js';
import {el} from '../../js/pieces/element.js';

// Le nom que le guide donne au fichier du script (guide/04-script-et-voix.md, « 2. Le script »).
const FICHIER = 'voix/texte.txt';
export const TEXTE = ['Tes vidéos courtes,', 'montées par Claude.', 'Six étapes, du premier', 'outil installé à la', 'vidéo programmée.'];
// En em de la scène, la feuille à sa plus grande taille.
const PAGE = {l: 86, h: 70, marge: 8.5};
const TAILLE = 5; // em : le texte se lit à 16 px au moins, même sur un téléphone de 360 de large (em de 3,28 px)
const AVANCE = 0.6; // largeur d'un caractère de JetBrains Mono, en part de sa taille : la longueur d'une ligne s'en déduit
const PREMIERE = 24;
const INTERLIGNE = 9.4;
// La plume tape en avançant devant la barre de saisie, dans la ligne qu'elle écrit : ce qui est à sa droite n'est pas
// encore tapé, et la tuile (10 em, feuille.css) tient entre le bas des lettres de la ligne du dessus et le haut de
// celles du dessous. Au-dessus de la ligne, elle cachait la ligne d'avant (« monté[tuile]ar Claude »).
// devant : em entre la barre et son centre ; frappe : em de chaque petit saut ; descente : part du passage à la ligne
// où elle descend, avant de glisser au début de la suivante, encore vide ; sortie : x où elle remonte vers son coin,
// à droite de la ligne la plus longue.
const PLUME = {devant: 7.4, frappe: 0.8, griffe: 4, descente: 0.35, sortie: 82, coin: {x: 78, y: 8, angle: 9, echelle: 0.82}};
const BASCULE = 9; // degrés : la feuille penche vers la plume tant qu'elle est grande
const LARGEURS = TEXTE.map((ligne) => ligne.length * AVANCE * TAILLE);
const TAPE = 6 / 7; // part du temps d'une ligne où elle se tape ; le reste, la plume passe à la suivante

export const LIGNES = TEXTE.length;

const hauteurLigne = (rang) => PREMIERE + rang * INTERLIGNE;

// Après « s » lignes tapées : la barre de saisie (x, y, depuis le coin haut gauche de la page) et la part tapée de la
// ligne en cours. Pendant le passage à la ligne, la barre attend déjà au début de la suivante.
function saisieA(s) {
	const k = Math.min(LIGNES - 1, Math.floor(s));
	const u = s - k;
	if (u <= TAPE || k === LIGNES - 1) {
		const tape = Math.min(1, u / TAPE);
		return {x: PAGE.marge + LARGEURS[k] * tape, y: hauteurLigne(k), tape, passe: 0};
	}
	return {x: PAGE.marge, y: hauteurLigne(k + 1), tape: 1, passe: (u - TAPE) / (1 - TAPE)};
}

// Le centre de la plume après « s » lignes tapées. Pour passer à la ligne, elle descend d'abord à droite du texte, puis
// glisse le long de la ligne suivante, encore vide : elle ne passe jamais sur une lettre tapée.
function plumeA(s) {
	const k = Math.min(LIGNES - 1, Math.floor(s));
	const u = s - k;
	if (u <= TAPE || k === LIGNES - 1) return {x: PAGE.marge + LARGEURS[k] * Math.min(1, u / TAPE) + PLUME.devant, y: hauteurLigne(k)};
	const part = (u - TAPE) / (1 - TAPE);
	const descend = douce(avancee(part, 0, PLUME.descente));
	const glisse = douce(avancee(part, PLUME.descente, 1));
	return {x: melanger(PAGE.marge + LARGEURS[k], PAGE.marge, glisse) + PLUME.devant, y: melanger(hauteurLigne(k), hauteurLigne(k + 1), descend)};
}

// Du bout du texte au coin haut droit de la feuille : à droite le long de la dernière ligne, vide à sa droite, puis
// tout droit vers le haut, à droite de la ligne la plus longue, puis un pas à gauche jusqu'au coin.
function versLeCoin(depart, range) {
	const droite = douce(avancee(range, 0, 0.25));
	const monte = douce(avancee(range, 0.25, 0.8));
	const pose = douce(avancee(range, 0.8, 1));
	return {x: melanger(melanger(depart.x, PLUME.sortie, droite), PLUME.coin.x, pose), y: melanger(depart.y, PLUME.coin.y, monte)};
}

function creerLigne(texte, k) {
	const encre = el('span', {classe: 's4-ligne__encre', texte});
	const cache = el('span', {classe: 's4-ligne__cache'}, [encre]);
	return {element: el('span', {classe: 's4-ligne', style: `top:${hauteurLigne(k)}em`}, [cache]), cache, encre, lettres: texte.length};
}

// claude : l'outil « claude-code » des données, ou rien (la feuille s'écrit alors sans plume).
export function creerFeuille(claude) {
	const regles = TEXTE.map((_, k) => el('span', {classe: 's4-regle', style: `top:${hauteurLigne(k) + TAILLE * 0.62}em`}));
	const lignes = TEXTE.map(creerLigne);
	const onglet = el('span', {classe: 's4-onglet'}, [el('span', {texte: FICHIER})]);
	const saisie = el('span', {classe: 's4-saisie'});
	const dessous = [el('div', {classe: 's4-page s4-page--dessous'}), el('div', {classe: 's4-page s4-page--dessous'})];
	const dessus = el('div', {classe: 's4-page s4-page--dessus'}, [onglet, ...regles, ...lignes.map((ligne) => ligne.element), saisie]);
	const plume = claude ? el('span', {classe: 's4-plume'}, [creerTuileOutil(claude, {nom: false})]) : null;
	const plan = el('div', {classe: 's4-feuille__plan'}, [...dessous, dessus]);
	const element = el('div', {classe: 's4-feuille', style: `--l:${PAGE.l}em;--h:${PAGE.h}em;--marge:${PAGE.marge}em;--s4-taille:${TAILLE}em`}, [plan]);
	if (plume) dessus.append(plume);

	return {
		element,
		// x, y, echelle, angle : la feuille dans la scène. penche : degrés vers l'arrière. relief : 1 quand elle est
		// grande et penche vers la plume, 0 à plat. ecrit : lignes tapées (0 à LIGNES). rangee : 0 la plume écrit, 1 elle
		// est rangée. bascule : de 0 (face à nous) à 1 (vue par la tranche, puis cachée). battement : vrai quand la barre
		// de saisie est allumée.
		regler({x, y, echelle, angle, penche, relief, ecrit, rangee, bascule, battement}) {
			poser(element, `translate3d(${n(x)}em, ${n(y)}em, 0) rotate(${n(angle)}deg) scale(${n(echelle, 4)})`, bascule < 1 ? 1 : 0);

			const ecriture = Math.min(ecrit, LIGNES - 1 + TAPE);
			const pointe = saisieA(ecriture);
			const vers = {x: pointe.x / PAGE.l - 0.5, y: pointe.y / PAGE.h - 0.5};
			poser(plan, `rotateX(${n(penche - relief * BASCULE * 0.6 * vers.y + 90 * bascule)}deg) rotateY(${n(relief * BASCULE * vers.x)}deg)`);
			dessous.forEach((page, k) => {
				const sens = k ? -1 : 1;
				poser(page, `translate3d(${n(sens * 1.2)}em, ${n(1.2 + k)}em, ${-2 - 2 * k}em) rotate(${n(sens * (1.5 + 1.7 * relief))}deg)`);
			});
			// Chaque ligne se tape lettre à lettre derrière son cache, qui avance pendant que le texte reste en place. Le
			// texte et le nom du fichier s'effacent dans la seconde moitié de la bascule : écrasés par la perspective, ils
			// se lisaient en barres.
			const encre = 1 - avancee(bascule, 0.45, 0.8);
			lignes.forEach((ligne, k) => {
				const tapees = k < Math.floor(ecriture) ? ligne.lettres : k === Math.floor(ecriture) ? Math.round(pointe.tape * ligne.lettres) : 0;
				const reste = (1 - tapees / ligne.lettres) * 100;
				poser(ligne.cache, `translate3d(${n(-reste)}%, 0, 0)`);
				poser(ligne.encre, `translate3d(${n(reste)}%, 0, 0)`, encre);
			});
			poser(onglet, undefined, encre);
			poser(saisie, `translate3d(${n(pointe.x)}em, ${n(pointe.y)}em, 0)`, battement && ecrit < LIGNES - 1 + TAPE ? 1 : 0);

			if (plume) {
				const range = douce(rangee);
				// La plume tape : elle sautille à chaque lettre, et penche d'un côté puis de l'autre le long de la ligne.
				const tape = (1 - range) * (pointe.passe > 0 ? 0 : 1);
				const frappe = tape * PLUME.frappe * Math.abs(Math.sin(ecriture * 60));
				const griffe = tape * PLUME.griffe * Math.sin(ecriture * 9);
				const ou = versLeCoin(plumeA(ecriture), range);
				// Quand la feuille bascule, la plume rentre dans son coin.
				const rentre = 1 - avancee(bascule, 0, 0.35);
				poser(plume, `translate3d(${n(ou.x)}em, ${n(ou.y - frappe)}em, 3em) rotate(${n(griffe + PLUME.coin.angle * range)}deg) scale(${n(melanger(1, PLUME.coin.echelle, range) * rentre, 3)})`);
			}
		},
	};
}
