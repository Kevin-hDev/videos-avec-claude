// Le portail du catalogue, dernier plan épinglé : trois nombres tirés du fichier qui roulent, et le mur de tous les
// outils. Le mur est déjà posé quand le cadenas géant le découvre : aucune image vide derrière lui. Quand le cadenas
// s'ouvre, une onde parcourt le mur, rangée du bas d'abord : chaque tuile fait un petit saut et se repose en claquant ;
// posées, elles respirent, chacune à son rythme. Le mur est rangé dans l'ordre de la liste du catalogue : au défilement
// suivant, chaque tuile descend vers sa carte (js/catalogue/passage.js, qui tient la case de chaque tuile ; ce module
// n'en anime que l'encre). Le mur tient entier dans la scène (un carré de 100 em) : aucune tuile n'est coupée.
import {passage} from '../catalogue/passage.js';
import {rangerParCategorie} from '../catalogue/rangement.js';
import {creerCompteur, rouler} from '../moteur/compteur.js';
import {bosse, onde} from '../moteur/courbes.js';
import {creerDeclencheur} from '../moteur/declencheur.js';
import {n, poser} from '../moteur/style.js';
import {creerTuileOutil} from '../pieces/cartes.js';
import {el} from '../pieces/element.js';
import {DUREES, RESSORTS, SCENE} from '../valeurs.js';

const COLONNES = 7;
const COTE = 11; // em : le côté d'une tuile, le même que .sp-case (styles/portail.css)
const ECART = 2; // em entre deux tuiles : sept tuiles font 89 em, le mur laisse de la place à son ombre
const ROULER = 0.7; // part du volet d'entrée à partir de laquelle les nombres roulent
const ONDE = 0.5; // part du volet d'entrée où passe l'onde : le cadenas s'ouvre au milieu de sa course
const CADENCE = DUREES.cadenceClaque * 0.6; // secondes entre deux tuiles que l'onde soulève
const SAUT = 2.2; // em : la hauteur du saut d'une tuile soulevée par l'onde
const SOUFFLE = 0.45; // em : l'amplitude de la respiration d'une tuile posée

function creerComptes(liste, donnees) {
	const gratuits = donnees.outils.filter((outil) => outil.tarif === 'gratuit').length;
	const lignes = [
		[donnees.outils.length, donnees.outils.length > 1 ? 'outils' : 'outil'],
		[gratuits, gratuits > 1 ? 'gratuits' : 'gratuit'],
		[donnees.categories.length, 'catégories'],
	];
	return lignes.map(([valeur, unite]) => {
		const compteur = creerCompteur();
		compteur.regler(valeur);
		liste.append(el('div', {classe: 'portail__compte'}, [el('dd', {}, [compteur.element]), el('dt', {texte: unite})]));
		return compteur;
	});
}

// La place de chaque tuile dans le mur, centré dans la scène ; la dernière rangée, si elle n'est pas pleine, est
// centrée elle aussi.
function placerMur(outils) {
	const rangees = Math.ceil(outils.length / COLONNES);
	const pas = COTE + ECART;
	const haut = (SCENE.hauteur - (rangees * pas - ECART)) / 2;
	return outils.map((outil, rang) => {
		const rangee = Math.floor(rang / COLONNES);
		const colonne = rang % COLONNES;
		const dansRangee = Math.min(COLONNES, outils.length - rangee * COLONNES);
		const gauche = (SCENE.largeur - (dansRangee * pas - ECART)) / 2;
		// Ordre de l'onde : la rangée du bas d'abord, de gauche à droite.
		const ordre = (rangees - 1 - rangee) * COLONNES + colonne;
		return {outil, rangee, colonne, ordre, x: gauche + colonne * pas, y: haut + rangee * pas};
	});
}

export function creerPortail(section, donnees) {
	const compteurs = creerComptes(section.querySelector('[data-comptes]'), donnees);
	const scene = section.querySelector('[data-scene]');
	const outils = rangerParCategorie(donnees).flatMap((groupe) => groupe.outils);
	const tuiles = placerMur(outils).map((place) => {
		const encre = el('div', {classe: 'sp-encre'}, [creerTuileOutil(place.outil, {nom: false})]);
		const element = el('div', {classe: 'sp-case', style: `left:${n(place.x)}em;top:${n(place.y)}em`}, [encre]);
		return {...place, element, encre};
	});
	scene.append(el('div', {classe: 'sp-mur'}, tuiles.map((tuile) => tuile.element)));
	passage().poserMur({
		section,
		plateau: section.querySelector('.plan__plateau'),
		scene,
		cases: tuiles.map(({outil, element, rangee, colonne}) => ({id: outil.id, element, rangee, colonne})),
		rangees: Math.ceil(tuiles.length / COLONNES),
		colonnes: COLONNES,
	});
	const vague = creerDeclencheur(ONDE);
	let roule = false;

	return {
		image({t, entree, fige}) {
			const ecoule = vague.ecoule({p: entree, t, fige});
			for (const tuile of tuiles) {
				const saut = fige ? 0 : SAUT * bosse(ecoule - tuile.ordre * CADENCE, DUREES.cadenceClaque * 2, RESSORTS.claque);
				const souffle = fige ? 0 : onde(t, tuile.ordre) * SOUFFLE;
				poser(tuile.encre, `translate3d(0, ${n(souffle - saut)}em, 0)`);
			}
			if (!fige && !roule && entree >= ROULER) {
				roule = true;
				rouler(compteurs);
			}
		},
		sortir() {
			roule = false;
		},
	};
}
