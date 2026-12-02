// Le rendu : le terminal où se tape la commande du guide, et le fichier qu'elle écrit, posé sur la barre du terminal.
// La commande est celle du chapitre 5, partie 7, caractère pour caractère ; elle est seulement coupée aux espaces
// pour tenir dans la fenêtre, et l'invite ne figure que sur sa première ligne : c'est une seule commande.
// Le terminal porte deux transformations : sa bascule (la table de montage devient lui) et son recul (il se tasse
// quand la vidéo rendue jaillit de lui) ; le fichier, posé sur sa barre, recule avec lui.
import {n, poser} from '../../js/moteur/style.js';
import {creerBadge} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {creerLigneTerminal, creerTerminal} from '../../js/pieces/fenetres.js';
import {barreAllumee} from './partition.js';

const COMMANDE = ['npx remotion render', 'src/index.ts <Composition>', 'out/video.mp4', '--image-format=png', '--color-space=bt709'];
// Le fichier rendu : le troisième mot de la commande.
const FICHIER = COMMANDE[2];
const LETTRES = COMMANDE.reduce((somme, ligne) => somme + ligne.length, 0);

export function creerRendu() {
	const terminal = creerTerminal();
	let avant = 0;
	const lignes = COMMANDE.map((texte, k) => {
		const ligne = creerLigneTerminal(k === 0 ? '>' : ' ');
		terminal.corps.append(ligne.element);
		const debut = avant;
		avant += texte.length;
		return {...ligne, complet: texte, debut, ecrites: -1};
	});

	const plein = el('span', {classe: 's5-fichier__plein'}, [creerBadge(FICHIER, 'vert')]);
	const cache = el('span', {classe: 's5-fichier__cache'}, [plein]);
	const fichier = el('div', {classe: 's5-fichier'}, [creerBadge(FICHIER, 'papier'), cache]);
	const recul = el('div', {classe: 's5-terminal__recul'}, [el('div', {classe: 's5-terminal__taille'}, [terminal.element]), fichier]);

	return {
		terminal: el('div', {classe: 's5-terminal'}, [recul]),
		recul,
		fichier,
		// frappe : la part de la commande déjà tapée, de 0 à 1.
		taper(frappe, {t, fige}) {
			const tapees = Math.round(frappe * LETTRES);
			for (const ligne of lignes) {
				const ecrites = Math.min(ligne.complet.length, Math.max(0, tapees - ligne.debut));
				if (ecrites !== ligne.ecrites) {
					ligne.ecrites = ecrites;
					ligne.texte.textContent = ligne.complet.slice(0, ecrites);
				}
				const fin = ligne.debut + ligne.complet.length;
				const active = tapees >= ligne.debut && (tapees < fin || fin === LETTRES);
				poser(ligne.barre, undefined, active && !fige && barreAllumee(t) ? 1 : 0);
			}
		},
		// part : ce que le rendu a déjà écrit du fichier, de 0 à 1. Le badge vert recouvre le badge de papier.
		remplir(part) {
			const reste = (1 - part) * 100;
			poser(cache, `translate3d(${n(-reste)}%, 0, 0)`);
			poser(plein, `translate3d(${n(reste)}%, 0, 0)`);
		},
	};
}
