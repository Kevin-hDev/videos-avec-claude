// La carte d'un outil dans le catalogue : sa tête (la tuile d'application de la vidéo, nom, rôle, prix, statut),
// toujours visible, et sa fiche, qui l'allonge sur toute la largeur de la liste quand on l'ouvre. Le papier de la carte
// est une couche à part (tuile__fond) : à l'arrivée, il s'allonge depuis la tuile d'application (passage.js). Tout
// texte vient de outils.json par textContent, les phrases par ecrireTexte ; les adresses ont été vérifiées à la lecture
// (https) et s'ouvrent sans donner la page d'origine au site visité.
import {ecrireDate} from '../donnees/dates.js';
import {ecrireTexte} from '../donnees/texte.js';
import {creerBadgeTarif} from '../pieces/badge.js';
import {creerTuileOutil} from '../pieces/cartes.js';
import {el, icone} from '../pieces/element.js';

const PLUS = 'M12 6v12M6 12h12';
const DEHORS = 'M9 5h10v10M19 5L6 18';

const lienDehors = (classe, texte, adresse) =>
	el('a', {classe, href: adresse, target: '_blank', rel: 'noopener noreferrer'}, [el('span', {texte}), icone(DEHORS, 'icone-dehors')]);

const hote = (adresse) => new URL(adresse).hostname.replace(/^www\./, '');

// sorte : 'detail' pour une mention courte (prix, licence, étapes, date), en lettres de code ; 'phrase' pour une
// phrase, en Instrument Serif. Un prix ou une licence de six mots ou plus est une phrase : en lettres de code, il
// tombait sous les 16 px que la page garde au texte courant.
const MOTS_D_UNE_PHRASE = 6;
const estPhrase = (valeur) => valeur.split(/\s+/).filter((mot) => /\p{L}/u.test(mot)).length >= MOTS_D_UNE_PHRASE;

function ligne(terme, valeur, sorte) {
	if (!valeur) return null;
	const genre = sorte === 'detail' && estPhrase(valeur) ? 'phrase' : sorte;
	return el('div', {classe: `fiche__ligne fiche__ligne--${genre}`}, [el('dt', {texte: terme}), el('dd', {}, ecrireTexte(valeur))]);
}

function creerFiche(outil, donnees, id, refermer) {
	const statut = donnees.statuts.find((entree) => entree.id === outil.statut);
	const etapes = outil.etapes.length ? `${outil.etapes.length > 1 ? 'Étapes' : 'Étape'} ${outil.etapes.join(', ')}` : null;
	return el('div', {classe: 'fiche', id, hidden: true}, [
		outil.detail && el('p', {classe: 'fiche__detail'}, ecrireTexte(outil.detail)),
		el('dl', {classe: 'fiche__lignes'}, [
			ligne('Prix', outil.prix, 'detail'),
			ligne('Licence', outil.licence, 'detail'),
			ligne('À savoir', outil.note, 'phrase'),
			ligne('Sert à', etapes, 'detail'),
			ligne('Place', statut.resume ? `${statut.nom} : ${statut.resume}` : statut.nom, 'phrase'),
			ligne('Vérifié le', outil.verifieLe && ecrireDate(outil.verifieLe), 'detail'),
		]),
		el('div', {classe: 'fiche__liens'}, [
			lienDehors('bouton bouton--accent fiche__lien', `Site officiel : ${hote(outil.lien)}`, outil.lien),
			...outil.liens.map((lien) => lienDehors('bouton bouton--papier fiche__lien', lien.nom, lien.url)),
			outil.guide && donnees.depot && lienDehors('bouton bouton--papier fiche__lien', 'Dans le guide', `${donnees.depot}/blob/main/${outil.guide}`),
		]),
		refermer,
	]);
}

// Rend {element (le <li> de la grille), article, tete, fiche, refermer, outil, pieces}. pieces : ce que l'arrivée
// anime (passage.js) : le papier, la tuile d'application, le nom, le rôle, les marques et le signe.
export function creerTuile(outil, donnees) {
	const tarif = donnees.tarifs.find((entree) => entree.id === outil.tarif);
	const statut = donnees.statuts.find((entree) => entree.id === outil.statut);
	const idNom = `nom-${outil.id}`;
	const idFiche = `fiche-${outil.id}`;
	const pieces = {
		fond: el('span', {classe: 'tuile__fond', 'aria-hidden': 'true'}),
		logo: creerTuileOutil(outil, {nom: false}),
		nom: el('span', {classe: 'tuile__nom', id: idNom, texte: outil.nom}),
		role: el('span', {classe: 'tuile__role'}, ecrireTexte(outil.role)),
		marques: el('span', {classe: 'tuile__marques'}, [creerBadgeTarif(tarif), el('span', {classe: 'tuile__statut', texte: statut.nom})]),
		signe: el('span', {classe: 'tuile__signe'}, [icone(PLUS, 'tuile__plus')]),
	};
	const tete = el('button', {classe: 'tuile__tete', type: 'button', 'aria-expanded': 'false', 'aria-controls': idFiche}, [
		pieces.logo,
		el('span', {classe: 'tuile__textes'}, [pieces.nom, pieces.role, pieces.marques]),
		pieces.signe,
	]);
	const refermer = el('button', {classe: 'bouton bouton--papier fiche__refermer', type: 'button', texte: 'Refermer la fiche'});
	const fiche = creerFiche(outil, donnees, idFiche, refermer);
	const article = el('article', {classe: 'tuile', id: `outil-${outil.id}`, 'aria-labelledby': idNom}, [pieces.fond, tete, fiche]);
	return {element: el('li', {classe: 'grille__case'}, [article]), article, tete, fiche, refermer, outil, pieces};
}
