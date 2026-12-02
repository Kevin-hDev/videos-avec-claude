// La fenêtre où le montage s'écrit : une fenêtre générique des pièces communes, l'éditeur de personne. Chaque ligne
// est faite de traits (ce n'est pas du code qui prétend marcher) et d'un seul vrai mot : le nom de la couche qu'elle
// pose. Une ligne s'écrit par crans, derrière un cache qui avance, la barre de saisie à son bord.
import {n, poser} from '../../js/moteur/style.js';
import {creerTuileOutil} from '../../js/pieces/cartes.js';
import {el} from '../../js/pieces/element.js';
import {creerFenetre} from '../../js/pieces/fenetres.js';
import {barreAllumee} from './partition.js';

// Le fichier que nomme la commande de rendu du guide. Il est écrit sur une étiquette de la scène, posée sur la barre de
// la fenêtre : les onglets de la pièce commune sont trop petits pour se lire sur un téléphone.
const FICHIER = 'src/index.ts';
// Pour chaque ligne : son retrait et la largeur de ses traits, en em de la fenêtre.
const DESSINS = [
	{retrait: 0, traits: [2.1, 1.3]},
	{retrait: 0.8, traits: [1.4, 2.2]},
	{retrait: 0.8, traits: [0.7, 0.9]}, // la ligne du mot le plus long : ses traits sont courts pour qu'il tienne
	{retrait: 0.8, traits: [2.4, 1]},
	{retrait: 0, traits: [1.5, 1.9]},
];
const CRANS_PAR_TRAIT = 3;

function creerLigne(mot, rang) {
	const {retrait, traits} = DESSINS[rang % DESSINS.length];
	const encre = el('span', {classe: 's5-ligne__encre', style: `padding-left:${retrait}em`}, [
		...traits.map((largeur) => el('span', {classe: 's5-trait', style: `width:${largeur}em`})),
		el('span', {classe: 's5-ligne__mot', texte: mot}),
	]);
	const cache = el('span', {classe: 's5-ligne__cache'}, [encre]);
	const barre = el('span', {classe: 's5-ligne__barre'});
	const front = el('span', {classe: 's5-ligne__front'}, [barre]);
	const bande = el('span', {classe: 's5-ligne__bande'});
	const pastille = el('span', {classe: 's5-ligne__pastille', texte: String(rang + 1)});
	const element = el('div', {classe: 's5-ligne'}, [
		bande,
		el('span', {classe: 's5-ligne__rang'}, [el('span', {texte: String(rang + 1)}), pastille]),
		el('span', {classe: 's5-ligne__texte'}, [cache, front]),
	]);
	return {element, encre, cache, front, barre, bande, pastille, crans: traits.length * CRANS_PAR_TRAIT + mot.length};
}

// mots : le mot de chaque ligne. auteur : l'outil qui écrit, montré par sa tuile sur le coin de la fenêtre.
export function creerEditeur({mots, auteur}) {
	const lignes = mots.map(creerLigne);
	const fenetre = creerFenetre();
	fenetre.corps.append(el('div', {classe: 's5-code'}, lignes.map((ligne) => ligne.element)));
	const tuile = auteur ? el('div', {classe: 's5-editeur__auteur'}, [creerTuileOutil(auteur, {nom: false})]) : null;
	const element = el('div', {classe: 's5-editeur'}, [
		el('div', {classe: 's5-editeur__taille'}, [fenetre.element]),
		el('span', {classe: 's5-editeur__fichier'}, [el('span', {texte: FICHIER})]),
		tuile,
	]);

	return {
		element,
		// ecrites : la part écrite de chaque ligne. faites : sa pastille, de 0 à 1. surlignees : sa bande, de 0 à 1.
		ecrire({ecrites, faites, surlignees, t, fige}) {
			const enCours = ecrites.findIndex((part) => part < 1);
			lignes.forEach((ligne, k) => {
				const reste = (1 - Math.round(ecrites[k] * ligne.crans) / ligne.crans) * 100;
				poser(ligne.cache, `translate3d(${n(-reste)}%, 0, 0)`);
				poser(ligne.encre, `translate3d(${n(reste)}%, 0, 0)`);
				poser(ligne.front, `translate3d(${n(-reste)}%, 0, 0)`);
				poser(ligne.barre, undefined, k === enCours && (fige || barreAllumee(t)) ? 1 : 0);
				poser(ligne.pastille, `scale(${n(Math.max(0, faites[k]), 3)})`);
				poser(ligne.bande, `scaleX(${n(surlignees[k], 3)})`);
			});
			// La tuile de l'auteur tape : un petit coup à chaque cran écrit.
			const frappe = ecrites.reduce((somme, part, k) => somme + part * lignes[k].crans, 0);
			if (tuile) poser(tuile, `translate3d(0, ${n(-0.5 * Math.abs(Math.sin(Math.PI * frappe)))}em, 0) rotate(${n(6 + 5 * Math.sin(Math.PI * frappe))}deg)`);
		},
	};
}
