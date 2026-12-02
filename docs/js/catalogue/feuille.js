// La feuille des filtres sur un téléphone : elle monte du bas de l'écran dans la couche fixe de la page, au-dessus de
// tout, sur un voile qui couvre la page. Ce n'est pas une boîte de dialogue du système : un élément role="dialog" que
// le clavier ne quitte pas tant qu'elle est ouverte (Tab y tourne en rond), qui se ferme par Échap, par sa croix, par
// le voile ou par le bouton de son pied, et rend le focus au bouton qui l'a ouverte. Elle monte avec l'élan de la
// vidéo et redescend par le bas de l'écran ; le voile est là ou n'est pas là, sans fondu.
import {abonner, maintenant} from '../moteur/boucle.js';
import {acceleree, avancee, dureeRessort, ressort} from '../moteur/courbes.js';
import {el, icone} from '../pieces/element.js';
import {DUREES, RESSORTS} from '../valeurs.js';

const CROIX = 'M6 6l12 12M18 6L6 18';
const MONTEE = dureeRessort(RESSORTS.elan);
const DESCENTE = DUREES.bloc;
const ATTEIGNABLES = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
let numero = 0;

// titre : le nom dit par le lecteur d'écran et écrit en tête ; pied : les éléments du bas ; declencheur : le bouton
// qui l'ouvre (aria-expanded, focus rendu) ; quandFerme() : appelé à chaque fermeture ; anime : faux quand le visiteur
// a demandé moins de mouvement, la feuille est alors posée et retirée d'un coup. Rend {corps, ouvrir(),
// fermer({rendre, aussitot}), ouverte()}.
export function creerFeuille({titre, pied, declencheur, quandFerme, anime}) {
	const couche = document.querySelector('[data-couche]');
	const id = `feuille-titre-${++numero}`;
	const croix = el('button', {classe: 'feuille__fermer', type: 'button', 'aria-label': `Fermer : ${titre}`}, [icone(CROIX, 'feuille__croix')]);
	const corps = el('div', {classe: 'feuille__corps'});
	const panneau = el('div', {classe: 'feuille__panneau', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id}, [
		el('div', {classe: 'feuille__tete'}, [el('h2', {classe: 'feuille__titre', id, texte: titre}), croix]),
		corps,
		el('div', {classe: 'feuille__pied'}, pied),
	]);
	const voile = el('div', {classe: 'feuille__voile'});
	const feuille = el('div', {classe: 'feuille'}, [voile, panneau]);
	let ouverte = false;
	let arreter = null;

	const glisser = (part) => (panneau.style.transform = `translate3d(0, ${(100 * part).toFixed(2)}%, 0)`);
	function jouer(image, duree, fin) {
		arreter?.();
		const depart = maintenant();
		image(0);
		arreter = abonner((t) => {
			const ecoule = t - depart;
			image(ecoule);
			if (ecoule < duree) return;
			arreter();
			arreter = null;
			fin?.();
		});
	}

	const atteignables = () => [...panneau.querySelectorAll(ATTEIGNABLES)].filter((element) => element.offsetParent !== null);

	function fermer({rendre = true, aussitot = false} = {}) {
		if (!ouverte) return;
		ouverte = false;
		declencheur.setAttribute('aria-expanded', 'false');
		document.removeEventListener('focusin', garder);
		quandFerme?.();
		const retirer = () => feuille.remove();
		if (aussitot || !anime) {
			arreter?.();
			retirer();
		} else jouer((ecoule) => glisser(acceleree(avancee(ecoule, 0, DESCENTE))), DESCENTE, retirer);
		if (rendre) declencheur.focus({preventScroll: true});
	}

	// Le focus qui sort de la feuille (un clic ailleurs, une tabulation du navigateur) y revient. Un menu ouvert depuis
	// la feuille vit à côté d'elle dans la couche : il garde le focus.
	function garder(evenement) {
		if (feuille.contains(evenement.target) || evenement.target.closest?.('.menu')) return;
		atteignables()[0]?.focus({preventScroll: true});
	}

	feuille.addEventListener('keydown', (evenement) => {
		if (evenement.key === 'Escape') {
			evenement.preventDefault();
			fermer();
			return;
		}
		if (evenement.key !== 'Tab') return;
		const liste = atteignables();
		if (!liste.length) return;
		const rang = liste.indexOf(document.activeElement);
		const suivant = evenement.shiftKey ? (rang <= 0 ? liste.length - 1 : rang - 1) : (rang + 1) % liste.length;
		evenement.preventDefault();
		liste[suivant].focus();
	});
	croix.addEventListener('click', () => fermer());
	voile.addEventListener('click', () => fermer());
	// La page ne défile pas sous le voile.
	for (const type of ['wheel', 'touchmove']) voile.addEventListener(type, (evenement) => evenement.preventDefault(), {passive: false});

	return {
		corps,
		ouvrir() {
			if (ouverte) return;
			ouverte = true;
			declencheur.setAttribute('aria-expanded', 'true');
			couche.append(feuille);
			if (anime) jouer((ecoule) => glisser(1 - ressort(ecoule, RESSORTS.elan)), MONTEE);
			else glisser(0);
			document.addEventListener('focusin', garder);
			(atteignables().find((element) => corps.contains(element)) ?? croix).focus({preventScroll: true});
		},
		fermer,
		ouverte: () => ouverte,
	};
}
