// La commande du guide dans un terminal, puis le terminal se retourne : son dos dit ce que la commande fabrique, dans
// les mots du guide (guide/03, partie 1 : « 24 vignettes par image, 2 par seconde de vidéo »).
import {creerCompteur} from '../../js/moteur/compteur.js';
import {borner, douce, melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {creerLigneTerminal, creerTerminal} from '../../js/pieces/fenetres.js';
import {creerLogo} from '../../js/pieces/logo.js';
import {VIGNETTES} from './geometrie.js';

// La commande du guide, lettre pour lettre, sur trois lignes pour tenir dans la fenêtre. cle : les deux réglages que
// la scène montre ensuite (2 images par seconde, une grille de 8 sur 3).
const LIGNES = [
	[{texte: 'ffmpeg -v error -i video.mp4'}],
	[{texte: '-vf "'}, {texte: 'fps=2', cle: true}, {texte: ',scale=270:480,'}, {texte: 'tile=8x3', cle: true}, {texte: '"'}],
	[{texte: 'planche-%02d.jpg'}],
];
const UNITE = 'vignettes';
const CADENCE = '2 par seconde';
const PLACE = {x: 50, terminal: 78, fiche: 94.6}; // le milieu de la pièce, en em de la scène
const BATTEMENTS = 2.5; // de la barre de saisie, par seconde

// outil : ffmpeg, tel que le donnent les données de l'étape ; sans lui, la fiche n'a pas de logo.
export function creerCommande(outil) {
	const terminal = creerTerminal('terminal');
	const morceaux = [];
	let total = 0;
	const lignes = LIGNES.map((parts, rang) => {
		const ligne = creerLigneTerminal(rang === 0 ? '$' : ' ');
		for (const {texte, cle} of parts) {
			const element = el('span', {classe: cle ? 's3-cle' : null});
			ligne.texte.append(element);
			morceaux.push({texte, element, debut: total});
			total += texte.length;
		}
		terminal.corps.append(ligne.element);
		return {barre: ligne.barre, fin: total};
	});

	const compteur = creerCompteur();
	compteur.regler(VIGNETTES);
	const fiche = el('div', {classe: 's3-fiche'}, [
		outil && creerLogo(outil),
		el('span', {classe: 's3-fiche__mesure'}, [compteur.element, el('span', {texte: UNITE})]),
		el('span', {classe: 's3-fiche__filet'}),
		el('span', {classe: 's3-fiche__mesure', texte: CADENCE}),
	]);
	const pivot = el('div', {classe: 's3-bascule'}, [
		el('div', {classe: 's3-commande__face'}, [el('div', {classe: 's3-terminal'}, [terminal.element])]),
		el('div', {classe: 's3-commande__face s3-commande__face--dos'}, [fiche]),
	]);
	const element = el('div', {classe: 's3-pose s3-commande'}, [pivot]);

	let ecrites = -1;
	let roule = null; // null : jamais évalué

	return {
		element,
		// ecrit : la part de la commande déjà tapée. bascule : de 0 (le terminal) à 1 (la fiche). compte : vrai dès
		// que la fiche se montre, son nombre roule alors jusqu'à sa valeur. flotte : en em. penche : en degrés.
		regler({ecrit, bascule, compte, flotte, penche, t, fige}) {
			const combien = Math.round(borner(ecrit) * total);
			if (combien !== ecrites) {
				ecrites = combien;
				for (const morceau of morceaux) morceau.element.textContent = morceau.texte.slice(0, borner(combien - morceau.debut, 0, morceau.texte.length));
			}
			const enCours = Math.max(0, lignes.findIndex((ligne) => combien < ligne.fin));
			const active = combien < total ? enCours : lignes.length - 1;
			const allumee = !fige && (combien < total || Math.floor(t * BATTEMENTS) % 2 === 0);
			lignes.forEach((ligne, rang) => poser(ligne.barre, undefined, allumee && rang === active ? 1 : 0));

			const tour = douce(bascule);
			poser(element, `translate3d(${PLACE.x}em, ${n(melanger(PLACE.terminal, PLACE.fiche, tour) + flotte)}em, 0) rotate(${n(penche)}deg)`);
			poser(pivot, `rotateX(${n(-180 * tour, 1)}deg)`);

			if (fige || (roule === null && compte)) compteur.poser(); // arrivé plus bas dans la page : déjà compté
			else if (compte && !roule) compteur.lancer(t);
			else if (!compte && roule !== false) compteur.armer();
			roule = compte;
			compteur.image(t);
		},
	};
}
