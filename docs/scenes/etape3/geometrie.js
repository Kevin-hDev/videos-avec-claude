// La planche, en em de la scène (carré de 100) : seule source des mesures pour la feuille, les vignettes, le relevé
// des coupes, les cotes et le fichier. Sa grille est celle de la commande du guide : « tile=8x3 », 24 vignettes.
import {avancee, douce, melanger} from '../../js/moteur/courbes.js';

export const COLONNES = 8;
export const RANGEES = 3;
export const VIGNETTES = COLONNES * RANGEES;
export const FEUILLE = {x: 6, y: 10.5, largeur: 88, hauteur: 64};
export const PLI = FEUILLE.x + FEUILLE.largeur / 2; // la feuille se replie sur cette ligne
export const PAS = {x: 10.5, y: 20.5};
export const VIGNETTE = {largeur: 9.2, hauteur: (9.2 * 16) / 9};
export const SPECTRE = {ecart: 0.7, hauteur: 2.4}; // le spectre du son, sous chaque rangée
const BORD = {x: (FEUILLE.largeur - COLONNES * PAS.x) / 2, y: 2};

// Les plans de la vidéo décortiquée : la dernière vignette de chacun et l'habit de ses images (les options de
// js/pieces/video.js). L'habit change à chaque plan et pas d'une image à l'autre : on voit l'image changer là où le
// relevé pose ses coupes. Aucun plan ne finit en bout de rangée : chaque coupe tombe entre deux vignettes voisines.
// Le plan des vignettes 6 à 10 garde la composition « milieu » et ses trois traits : la cote des sous-titres les
// encadre (cotes.js).
export const PLANS = [
	{fin: 1, habit: {composition: 0}},
	{fin: 5, habit: {composition: 2, fond: 'sombre', image: 'rond'}},
	{fin: 10, habit: {composition: 1, fond: 'orange'}},
	{fin: 14, habit: {composition: 0, fond: 'rose', image: 'plein'}, zoom: true},
	{fin: 16, habit: {composition: 2, image: 'rond', marque: 'coeur'}},
	{fin: 20, habit: {composition: 1, fond: 'sombre', image: 'plein', soustitres: 2}},
	{fin: 23, habit: {composition: 0, fond: 'orange', image: 'rond', centres: true}},
];
export const COUPES = PLANS.slice(0, -1).map((plan) => plan.fin); // une coupe après chacune de ces vignettes
export const planDe = (k) => PLANS.findIndex((plan) => k <= plan.fin);
export const debutPlan = (rang) => (rang === 0 ? 0 : PLANS[rang - 1].fin + 1);

export const colonneDe = (k) => k % COLONNES;
export const rangeeDe = (k) => Math.floor(k / COLONNES);

// Le milieu de la vignette k.
export const centre = (k) => ({
	x: FEUILLE.x + BORD.x + PAS.x * (colonneDe(k) + 0.5),
	y: FEUILLE.y + BORD.y + VIGNETTE.hauteur / 2 + PAS.y * rangeeDe(k),
});

export const hautVignette = (k) => centre(k).y - VIGNETTE.hauteur / 2;
export const basSpectre = (k) => centre(k).y + VIGNETTE.hauteur / 2 + SPECTRE.ecart + SPECTRE.hauteur;

// La coupe qui suit la vignette k : entre elle et la suivante.
export const coupe = (k) => ({x: (centre(k).x + centre(k + 1).x) / 2, haut: hautVignette(k), bas: basSpectre(k)});

// Le cadre qui entoure les vignettes « de » à « a » d'une même rangée : son milieu et ses côtés.
const JEU = 0.7;
export function cadre(de, a = de) {
	const gauche = centre(de);
	const droite = centre(a);
	return {x: (gauche.x + droite.x) / 2, y: gauche.y, largeur: droite.x - gauche.x + VIGNETTE.largeur + 2 * JEU, hauteur: VIGNETTE.hauteur + 2 * JEU};
}
const zoome = PLANS.findIndex((plan) => plan.zoom);
export const CADRE_ZOOM = cadre(debutPlan(zoome), PLANS[zoome].fin);

// Le chemin qui passe par toutes les cases dans l'ordre de lecture, pour un rang à virgule de 0 à VIGNETTES - 1. En
// bout de rangée il descend d'abord, puis revient à gauche : il ne repasse pas sur les vignettes déjà posées.
export function chemin(rang) {
	const k = Math.min(VIGNETTES - 1, Math.max(0, Math.floor(rang)));
	const de = centre(k);
	const vers = centre(Math.min(VIGNETTES - 1, k + 1));
	const part = rang - k;
	if (de.y === vers.y) return {x: melanger(de.x, vers.x, douce(part)), y: de.y};
	return {x: melanger(de.x, vers.x, douce(avancee(part, 0.3, 1))), y: melanger(de.y, vers.y, douce(avancee(part, 0, 0.5)))};
}
