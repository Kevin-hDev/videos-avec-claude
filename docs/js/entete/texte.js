// Le texte de l'en-tête quand on défile. Les mots du titre et la ligne d'accueil sortent par le haut derrière leur
// cache. « 6 ÉTAPES » monte ensuite derrière le sien, au bas de l'écran, sous les six tuiles, et son 6 roule. À mesure
// que les tuiles partent vers le rail, il grandit dans la place qu'elles libèrent, jusqu'à remplir l'écran : c'est
// l'image que le volet de l'étape 1 vient couvrir. Il est fait de deux pièces, le chiffre et le mot, pour passer d'une
// ligne à deux (le 6 géant au-dessus du mot) sans recomposer le texte ; js/entete/dessinSix.js dit où est chacune.
//
// Chaque pièce a la police de sa plus grande taille et se réduit par transformation : agrandie, une petite police
// deviendrait floue.
import {creerCompteur} from '../moteur/compteur.js';
import {acceleree, adoucie, avancee} from '../moteur/courbes.js';
import {n, poser} from '../moteur/style.js';
import {el} from '../pieces/element.js';
import {COURSE_MOT} from '../valeurs.js';
import {dessinerSix, ESSAI, poserSix} from './dessinSix.js';

// Secondes, depuis le seuil du geste qui les porte.
const ECART_MOTS = 0.035;
const DUREE_SORTIE = 0.16;
const DUREE_SIX = 0.24;
const ECART_TUILES = 16; // pixels entre les tuiles et « 6 ÉTAPES »
const RANGEMENT = 40; // pixels au-dessus de l'écran où le titre sorti est rangé
// L'approche finale : le dessin final grandit encore d'autant autour de son milieu. 4 % sur un téléphone, c'est sept
// pixels de chaque côté, moins que la marge de la page : rien ne déborde.
const AVANCE = 0.04;

function creerPiece(contenu, classe) {
	const encre = el('span', {classe: 'ent-six__encre'}, contenu);
	return {element: el('span', {classe: `ent-six__piece ${classe}`}, [encre]), encre};
}

export function creerTexte({plateau, tete, nombre}) {
	const encres = [...tete.querySelectorAll('.mot__encre, .entete__accroche-encre')];
	const compteur = creerCompteur();
	compteur.regler(nombre);
	const pieces = {chiffre: creerPiece([compteur.element], 'ent-six__chiffre'), mot: creerPiece([el('span', {texte: 'étapes'})], 'ent-six__mot')};
	const six = el('p', {classe: 'ent-six', 'aria-hidden': 'true'}, [pieces.chiffre.element, pieces.mot.element]);
	plateau.insertBefore(six, plateau.querySelector('.plan__scene'));
	let rangement = 0;
	let dessin = null; // dessinSix.js, en pixels du plateau
	let roule = false;
	let sortiEnCours = false;

	return {
		// Lit la mise en page (hors de la boucle). Rend la place libre pour les tuiles, au-dessus de « 6 ÉTAPES », en
		// pixels de l'écran ; null si rien n'est mesurable.
		mesurer() {
			const style = getComputedStyle(plateau);
			const libre = {
				gauche: tete.offsetLeft,
				largeur: tete.offsetWidth,
				haut: parseFloat(style.paddingTop) || 0,
				hauteur: plateau.clientHeight - (parseFloat(style.paddingTop) || 0) - (parseFloat(style.paddingBottom) || 0),
			};
			const bords = getComputedStyle(six);
			const gaucheEcran = parseFloat(bords.paddingLeft) || 0;
			const ecran = {gauche: gaucheEcran, largeur: six.clientWidth - gaucheEcran - (parseFloat(bords.paddingRight) || 0)};
			for (const piece of Object.values(pieces)) piece.element.style.fontSize = `${ESSAI}px`;
			const larg = {chiffre: pieces.chiffre.encre.offsetWidth, mot: pieces.mot.encre.offsetWidth};
			if (!(larg.chiffre > 0) || !(larg.mot > 0) || !(libre.largeur > 0) || !(libre.hauteur > 0)) return null;
			rangement = tete.offsetTop + tete.offsetHeight + RANGEMENT;
			dessin = dessinerSix({libre, ecran, larg, auMilieu: getComputedStyle(tete).textAlign === 'center'});
			for (const [nom, piece] of Object.entries(pieces)) {
				const {x, y, taille} = dessin.arrivee[nom];
				Object.assign(piece.element.style, {left: `${n(x, 1)}px`, top: `${n(y, 1)}px`, fontSize: `${n(taille * (1 + AVANCE), 1)}px`});
			}
			const boite = plateau.getBoundingClientRect();
			return {left: boite.left + libre.gauche, top: boite.top + libre.haut, width: libre.largeur, height: dessin.depart.chiffre.y - ECART_TUILES - libre.haut};
		},

		// sortie : le geste qui fait sortir le titre ; monte : celui de « 6 ÉTAPES » ; croissance : de 0 (sous les
		// tuiles) à 1 (il remplit l'écran), la place rendue par les tuiles ; approche : de 0 à 1, liée au défilement.
		image({t, fige}, sortie, monte, croissance, approche) {
			let sortis = true;
			encres.forEach((encre, rang) => {
				const part = fige ? 0 : sortie.part((s) => acceleree(avancee(s, 0, DUREE_SORTIE)), rang * ECART_MOTS);
				if (part < 1) sortis = false;
				// Au repos, la place revient aux animations CSS de la montée : aucune transformation écrite.
				poser(encre, part > 0 ? `translate3d(0, ${n(-part * COURSE_MOT)}%, 0)` : '');
			});
			// Un titre qui sort pendant sa montée CSS (défilement dès l'arrivée) : la montée finit d'un coup, la sortie
			// part de là.
			const sort = !fige && sortie.ecoule > 0;
			if (sort && !sortiEnCours) for (const animation of tete.getAnimations({subtree: true})) animation.finish();
			sortiEnCours = sort;
			// Sorti, le titre est rangé au-dessus de l'écran : plus rien n'en dépasse de ses caches, une pression longue
			// ne sélectionne pas un titre invisible, et un lecteur d'écran le lit toujours.
			poser(tete, sortis && !fige ? `translate3d(0, ${-rangement}px, 0)` : '');

			const levee = fige ? 0 : monte.part((s) => adoucie(avancee(s, 0, DUREE_SIX)));
			if (levee > 0 && !roule) {
				compteur.armer();
				compteur.lancer(t);
			}
			roule = levee > 0;
			compteur.image(t);
			const g = fige ? 0 : croissance;
			const ici = dessin && poserSix(dessin, g, 1 + AVANCE * g * (fige ? 0 : approche));
			for (const [nom, piece] of Object.entries(pieces)) {
				poser(piece.encre, levee >= 1 ? '' : `translate3d(0, ${n((1 - levee) * COURSE_MOT)}%, 0)`);
				if (!ici) continue;
				const {x, y, taille} = ici[nom];
				const a = dessin.arrivee[nom];
				poser(piece.element, `translate3d(${n(x - a.x)}px, ${n(y - a.y)}px, 0) scale(${n(taille / (a.taille * (1 + AVANCE)), 4)})`);
			}
		},
	};
}
