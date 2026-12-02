// LE CONTRAT D'UNE SCÈNE
//
// Une scène est le dessin animé d'une étape, dans le cadre que son plan lui réserve. Son auteur n'écrit que dans le
// dossier de sa scène, et ne touche à aucun autre fichier :
//
//   docs/scenes/etape<N>/scene.js    le module de la scène. S'il porte plus d'une responsabilité, il se découpe en
//                                    modules voisins du même dossier, qu'il importe (etape1/carton.js).
//   docs/scenes/etape<N>/scene.css   ses styles, déjà reliés dans index.html. Une feuille qui porte plusieurs pièces
//                                    se découpe en feuilles voisines, une par pièce (etape5/terminal.css), chacune
//                                    reliée dans index.html juste après scene.css. (Règle assouplie le 02/12 : une
//                                    feuille unique montait à 700 lignes.)
//
// 1. Ce que le module exporte
//
//      export function creerScene({racine, etape, outils, donnees}) { … return {image(etat) { … }}; }
//
//    racine   l'élément .scene, vide : un carré de 100 em de côté. Son em change avec l'écran (3 à 7 px), donc tout
//             se dessine en em (positions, tailles, polices, rayons) et jamais en px.
//    etape    le numéro de l'étape, de 1 à 6.
//    outils   les outils de cette étape, déjà vérifiés (js/donnees/outils.js) : {id, nom, role, tarif, logo, …}.
//    donnees  tout le fichier : {outils, categories, statuts, tarifs, depot, verifieLe}.
//
//    creerScene fabrique ses éléments une fois (js/pieces/element.js : el, svg ; jamais innerHTML) et rend un objet
//    avec image(etat), et sortir() si elle a quelque chose à remettre à zéro quand son plan quitte l'écran.
//
// 2. Ce que reçoit image(etat), à chaque image tant que le plan est à l'écran, et jamais sinon
//
//      p        l'avancement du défilement dans l'étape, de 0 à 1. La scène en est une fonction : remonter la page
//               la rejoue à l'envers, arriver au milieu la trouve dans le bon état.
//      t, dt    le temps de la page et l'écart depuis l'image précédente, en secondes : pour ce qui vit au repos
//               (flottement, curseur qui clignote) et pour les ressorts.
//      entree   de 0 à 1 pendant que le volet d'entrée découvre le plan ; sortie, de même pour le volet de sortie.
//      vitesse  pixels défilés depuis l'image précédente.
//      fige     vrai quand le visiteur a demandé moins de mouvement : image() est alors appelée une seule fois, avec
//               p = 1 et t = 0, et doit poser un état final composé et lisible, sans rien qui dépende du temps.
//
// 3. Ce qui est interdit
//
//    Aucun requestAnimationFrame, setTimeout, setInterval, écouteur de défilement, animation ou transition CSS : la
//    page n'a qu'une boucle, qui appelle image(). On n'anime que transform, opacity et clip-path, par
//    js/moteur/style.js (poser), et on ne lit jamais la mise en page dans image() (pas de getBoundingClientRect,
//    offsetWidth, getComputedStyle). Aucune requête, aucune police ni image venue d'ailleurs.
//
// 4. Ce qui se réutilise, sans le redessiner
//
//    js/pieces/     cartes.js (creerTuileOutil, creerCarteOutil), logo.js, badge.js (creerBadge, creerBadgeTarif,
//                   creerCoche), fenetres.js (creerTerminal, creerLigneTerminal, creerFenetre), saisie.js (creerChamp,
//                   creerCurseur, creerTelephone), video.js (creerVideo : la vidéo verticale, la même dans toutes les
//                   scènes), cadenas.js, element.js.
//    js/moteur/     courbes.js (ressort, bosse, flottement, avancee, douce…), declencheur.js (un ressort qui part
//                   quand p franchit un seuil, et qui reste juste à l'envers et en « fige »), compteur.js (un nombre
//                   qui roule), style.js (poser, n).
//    js/valeurs.js  RESSORTS, DUREES, FLOTTEMENT ; et dans le CSS, les variables de styles/valeurs.css : aucune
//                   couleur, durée ni ressort écrit en dur dans une scène.
//
// 5. Les styles
//
//    Toutes les classes d'une scène commencent par « s<N>- » (s1-carton, s4-onde…). Une scène ne redéfinit aucune
//    classe des pièces communes : elle les pose dans un élément à elle, qui porte la place et la taille (font-size).
//
// 6. La vérité
//
//    Un nombre affiché vient des données ou du guide, avec son unité. Une commande montrée existe dans le guide. Les
//    applications du décor restent génériques : aucun écran de produit recopié, aucun compte, aucun nom de personne.
//
// Une scène absente, ou qui échoue, est remplacée par la scène par défaut (sceneDefaut.js) et l'erreur part dans la
// console : une étape n'a jamais de cadre vide.
import {creerScene as creerSceneParDefaut} from './sceneDefaut.js';

export async function monterScene(contexte) {
	const {racine, etape} = contexte;
	let fabrique = creerSceneParDefaut;
	try {
		const module = await import(`../../scenes/etape${etape}/scene.js`);
		if (typeof module.creerScene !== 'function') throw new Error('creerScene manque');
		fabrique = module.creerScene;
	} catch (erreur) {
		console.error(`Scène de l'étape ${etape} illisible, scène par défaut affichée :`, erreur);
	}

	const remplacer = () => {
		racine.replaceChildren();
		return creerSceneParDefaut(contexte);
	};
	let scene;
	try {
		scene = fabrique(contexte);
		if (!scene || typeof scene.image !== 'function') throw new Error('creerScene doit rendre {image(etat)}');
	} catch (erreur) {
		console.error(`Scène de l'étape ${etape} en erreur à la fabrication, scène par défaut affichée :`, erreur);
		scene = remplacer();
	}

	return {
		image(etat) {
			try {
				scene.image(etat);
			} catch (erreur) {
				console.error(`Scène de l'étape ${etape} en erreur, scène par défaut affichée :`, erreur);
				scene = remplacer();
				scene.image(etat);
			}
		},
		sortir() {
			scene.sortir?.();
		},
	};
}
