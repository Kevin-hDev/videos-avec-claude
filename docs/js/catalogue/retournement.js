// Le retournement d'une carte du catalogue : la face d'avant pivote jusqu'à n'être plus que sa tranche, puis la face
// d'après pivote depuis sa tranche et se pose avec l'élan de la vidéo. En s'ouvrant, la carte grandit en fiche pendant
// ce second temps ; en se fermant, la fiche se resserre sur la place de la carte pendant le premier. Une carte qui
// change de rangée en s'ouvrant (elle prend toute la largeur) glisse aussi de son ancienne place à la nouvelle. Seul
// module à écrire transform et clip-path sur les articles (glissement.js tient les cases qui les portent). La face
// d'avant est une copie inerte (copie.js) ; les places sont lues dans le gestionnaire du clic, jamais dans la boucle.
import {abonner, maintenant} from '../moteur/boucle.js';
import {acceleree, adoucie, avancee, dureeRessort, melanger, ressort} from '../moteur/courbes.js';
import {DUREES, RESSORTS} from '../valeurs.js';
import {copier} from './copie.js';

const PERSPECTIVE = 1600; // pixels : assez loin pour qu'une carte large ne se déforme pas à mi-course
const DEMI_TOUR = 90; // degrés : la face vue par la tranche
const DUREE_BASCULE = DUREES.bloc * 0.6; // premier temps : la face d'avant jusqu'à sa tranche
const DUREE_CROISSANCE = DUREES.bloc * 1.2; // second temps : la carte qui grandit depuis la place de la tuile
const DUREE_POSE = dureeRessort(RESSORTS.elan);

const vers = (de, a, part) => ({
	left: melanger(de.left, a.left, part),
	top: melanger(de.top, a.top, part),
	right: melanger(de.right, a.right, part),
	bottom: melanger(de.bottom, a.bottom, part),
});
// La part commune de deux places ; quand elles ne se touchent pas (la carte change de rangée), la première.
function milieuDe(a, b) {
	const part = {left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom)};
	return part.right > part.left && part.bottom > part.top ? part : a;
}

// Pose sur « element » (dont la boîte est « boite ») son coin haut gauche, de la taille de « region », à la place de
// « region », pivoté de « angle » autour de son milieu : la tête de la carte reste lisible pendant qu'elle grandit ou
// se resserre. Tout est en pixels de l'écran au moment du clic ; la page peut défiler ensuite, l'élément avec elle.
function peindre(element, boite, region, angle) {
	const largeur = region.right - region.left;
	const hauteur = region.bottom - region.top;
	const cx = region.left - boite.left + largeur / 2;
	const cy = region.top - boite.top + hauteur / 2;
	element.style.clipPath = `inset(0px ${(boite.right - boite.left - largeur).toFixed(1)}px ${(boite.bottom - boite.top - hauteur).toFixed(1)}px 0px)`;
	element.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) perspective(${PERSPECTIVE}px) rotateY(${angle.toFixed(2)}deg) translate(${(-largeur / 2).toFixed(1)}px, ${(-hauteur / 2).toFixed(1)}px)`;
}

export function creerRetournement(zone) {
	let enCours = [];
	let rendre = null;

	function image(t) {
		enCours = enCours.filter((tour) => {
			const premier = avancee(t, tour.depart, tour.depart + DUREE_BASCULE);
			if (tour.face) {
				if (premier >= 1) {
					tour.face.boite.remove();
					tour.face = null;
				} else peindre(tour.face.boite, tour.avant, vers(tour.avant, tour.milieu, adoucie(premier)), DEMI_TOUR * acceleree(premier));
			}
			if (!tour.dos) return tour.face !== null;
			const ecoule = t - tour.depart - DUREE_BASCULE;
			if (ecoule >= DUREE_POSE) {
				tour.dos.style.transform = '';
				tour.dos.style.clipPath = '';
				return false;
			}
			const angle = -DEMI_TOUR * (1 - ressort(ecoule, RESSORTS.elan));
			peindre(tour.dos, tour.apres, vers(tour.milieu, tour.apres, adoucie(avancee(ecoule, 0, DUREE_CROISSANCE))), angle);
			return true;
		});
		if (enCours.length === 0 && rendre) {
			rendre();
			rendre = null;
		}
	}

	return {
		// Avant le changement : la face actuelle de l'article, copiée à sa place. Rend ce qu'il faut garder pour jouer().
		saisir(article) {
			// Un retournement encore en cours sur cet article s'arrête là : on repart de sa place de mise en page.
			for (const tour of enCours.filter((autre) => autre.dos === article)) tour.face?.boite.remove();
			enCours = enCours.filter((autre) => autre.dos !== article);
			article.style.transform = '';
			article.style.clipPath = '';
			const avant = article.getBoundingClientRect();
			const face = copier(zone, article, {rect: avant, origine: zone.getBoundingClientRect(), classe: 'retourne', habit: 'tuile'});
			return {avant, face};
		},
		// Après le changement. article : l'article à sa nouvelle place, ou null quand seule la face d'avant doit partir
		// (la carte qu'un filtre referme : la tuile, elle, glisse avec les autres).
		jouer({avant, face}, article) {
			const apres = article ? article.getBoundingClientRect() : avant;
			const tour = {depart: maintenant(), avant, apres, face, dos: article, milieu: article ? milieuDe(avant, apres) : avant};
			// La face d'après est déjà sur sa tranche pendant le premier temps : on ne la voit pas avant son tour.
			enCours.push(tour);
			image(tour.depart);
			if (!rendre) rendre = abonner(image);
		},
	};
}
