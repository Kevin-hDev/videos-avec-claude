// Une carte du catalogue qui se déroule depuis sa tuile d'application : son papier s'allonge depuis la tuile jusqu'à
// sa largeur, avec l'élan de la vidéo, puis le nom, le rôle, les marques et le signe montent chacun derrière son
// propre bord bas, sans rebond (les mots n'ont jamais d'élan). Rien n'y passe par la transparence. Ce module est le
// seul à écrire sur le papier et les textes d'une carte ; passage.js lui dit quand une carte se cache ou se déroule.
// La carte cachée porte la classe « passage-attend » (styles/tuile.css) : elle ne montre que sa tuile d'application.
import {adoucie, avancee, dureeRessort, melanger, ressort} from '../moteur/courbes.js';
import {DUREES, RESSORTS} from '../valeurs.js';

const CACHEE = 'passage-attend';
const OMBRE = 48; // pixels laissés à l'ombre du papier quand il a fini de s'allonger
const MARGE_TEXTE = '0.4em'; // ce que le cache d'un texte laisse dépasser sur les côtés (accents, ombre d'un badge)
// Secondes après le départ où chaque texte commence à monter : le papier a déjà pris une bonne part de sa largeur.
// Plus tard, une rangée de cartes qui entre à l'écran se lit comme des cartes blanches restées vides.
const RETARD_NOM = DUREES.bloc * 0.35;
const ECART_TEXTES = DUREES.ecartMots;
const DUREE = Math.max(dureeRessort(RESSORTS.elan), RETARD_NOM + 3 * ECART_TEXTES + DUREES.bloc);

const montee = (element, part) => {
	if (part >= 1) {
		element.style.transform = '';
		element.style.clipPath = '';
		return;
	}
	const reste = ((1 - part) * 100).toFixed(1);
	element.style.transform = `translate3d(0, ${reste}%, 0)`;
	element.style.clipPath = `inset(-${MARGE_TEXTE} -${MARGE_TEXTE} ${reste}% -${MARGE_TEXTE})`;
};

// Le papier, de la place de la tuile d'application (part 0) à toute la carte et son ombre (part 1 et au-delà).
function papier(carte, part) {
	const {logo, largeur, hauteur, rayonLogo, rayonCarte} = carte.boite;
	const vers = (debut) => melanger(debut, -OMBRE, part).toFixed(1);
	const rayon = melanger(rayonLogo, rayonCarte, Math.min(1, part)).toFixed(1);
	carte.pieces.fond.style.clipPath = `inset(${vers(logo.y)}px ${vers(largeur - logo.x - logo.cote)}px ${vers(hauteur - logo.y - logo.cote)}px ${vers(logo.x)}px round ${rayon}px)`;
}

const textes = (carte) => [carte.pieces.nom, carte.pieces.role, carte.pieces.marques, carte.pieces.signe];

// Une carte : {element (le <li>), pieces: {fond, nom, role, marques, signe}, boite: {logo: {x, y, cote}, largeur,
// hauteur, rayonLogo, rayonCarte}, etat}. etat : 'cachee', 'deroule' ou 'posee'.
export function creerDeroule() {
	const enCours = new Map(); // carte -> instant de départ

	function ecrire(carte, ecoule) {
		papier(carte, ressort(ecoule, RESSORTS.elan));
		textes(carte).forEach((texte, rang) => {
			const debut = RETARD_NOM + rang * ECART_TEXTES;
			montee(texte, adoucie(avancee(ecoule, debut, debut + DUREES.bloc)));
		});
	}

	function poser(carte) {
		enCours.delete(carte);
		carte.etat = 'posee';
		carte.element.classList.remove(CACHEE);
		carte.pieces.fond.style.clipPath = '';
		for (const texte of textes(carte)) montee(texte, 1);
	}

	return {
		// Ne montre plus que la tuile d'application : la carte attend son tour, ou repart vers le mur.
		cacher(carte) {
			if (carte.etat === 'cachee') return;
			enCours.delete(carte);
			carte.etat = 'cachee';
			carte.element.classList.add(CACHEE);
			carte.pieces.fond.style.clipPath = '';
			for (const texte of textes(carte)) montee(texte, 1);
		},
		// Déroule la carte à partir de l'instant t ; « tout de suite » la pose sans mouvement (clavier, fiche ouverte).
		derouler(carte, t, toutDeSuite = false) {
			if (carte.etat !== 'cachee') return;
			if (toutDeSuite) return poser(carte);
			carte.etat = 'deroule';
			ecrire(carte, 0);
			carte.element.classList.remove(CACHEE);
			enCours.set(carte, t);
		},
		poser(carte) {
			if (carte.etat !== 'posee') poser(carte);
		},
		image(t) {
			for (const [carte, depart] of enCours) {
				if (t - depart >= DUREE) poser(carte);
				else ecrire(carte, t - depart);
			}
		},
		actif: () => enCours.size > 0,
	};
}
