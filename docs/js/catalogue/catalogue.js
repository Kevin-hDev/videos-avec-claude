// Le catalogue : tous les outils de outils.json, rangés par catégorie. Seul module à écrire dans la zone du
// catalogue, dont il tient les quatre états : en attente (attente.js), vide, en erreur, avec contenu (contenu.js).
// Chaque état autre que le contenu montre un objet (objets.js), sa phrase, et le moyen d'en sortir.
import {el} from '../pieces/element.js';
import {creerArrivee} from './arrivee.js';
import {creerAttente} from './attente.js';
import {montrerContenu} from './contenu.js';
import {creerGlissement} from './glissement.js';
import {creerObjet} from './objets.js';
import {creerTetes} from './tetes.js';

const CAUSES = {
	reseau: 'La liste des outils n\'a pas pu être chargée : la connexion est coupée ou trop lente.',
	format: 'La liste des outils est arrivée abîmée, la page ne peut pas la lire.',
};

// anime : faux quand le visiteur a demandé moins de mouvement. etapes : [{numero, nom}], pour le filtre par étape.
export function creerCatalogue({anime, etapes}) {
	const zone = document.querySelector('[data-catalogue]');
	const barre = document.querySelector('[data-filtres]');
	const glissement = anime ? creerGlissement(zone) : null;
	const tetes = anime ? creerTetes() : null;
	const arrivee = anime ? creerArrivee(zone, glissement, tetes) : null;
	// L'adresse du tableau des outils sur GitHub n'est écrite qu'une fois : dans le lien de repli d'index.html, que
	// la zone montre sans JavaScript. Elle est lue ici avant que la zone ne soit repeinte.
	const guide = zone.querySelector('.catalogue__sans-script a').href;
	const lienGuide = (texte) => el('a', {href: guide, texte});
	let arreterAttente = () => {};
	let contenu = null;

	function peindre(etat, enfants) {
		arreterAttente();
		arreterAttente = () => {};
		zone.dataset.etat = etat;
		zone.setAttribute('aria-busy', String(etat === 'attente'));
		zone.replaceChildren(...enfants.filter(Boolean));
	}

	function montrerAttente() {
		const attente = creerAttente({anime});
		peindre('attente', attente.elements);
		arreterAttente = attente.arreter;
	}

	function montrerVide() {
		const objet = creerObjet('vide', {anime});
		peindre('vide', [
			el('div', {classe: 'catalogue__panneau'}, [
				objet.element,
				el('p', {classe: 'catalogue__message', texte: 'La liste des outils est vide pour l\'instant.'}),
				el('p', {classe: 'catalogue__suite'}, ['Le tableau du guide reste lisible sur GitHub : ', lienGuide('tous les outils'), '.']),
			]),
		]);
		objet.jouer();
	}

	// La zone garde ce qu'elle montrait pendant un nouvel essai : seul le bouton dit qu'il est en cours.
	function montrerErreur(erreur, reessayer) {
		const cause = Object.hasOwn(CAUSES, erreur.cause) ? erreur.cause : 'reseau';
		const objet = creerObjet(cause, {anime});
		const bouton = el('button', {classe: 'bouton bouton--accent catalogue__action', type: 'button', texte: 'Réessayer'});
		bouton.addEventListener('click', () => {
			bouton.disabled = true;
			bouton.textContent = 'Nouvel essai…';
			reessayer();
		});
		peindre('erreur', [
			el('div', {classe: 'catalogue__panneau', role: 'alert'}, [
				objet.element,
				el('p', {classe: 'catalogue__message', texte: CAUSES[cause]}),
				el('p', {classe: 'catalogue__suite'}, ['Tu peux réessayer, ou lire la même liste sur GitHub : ', lienGuide('tous les outils, leurs prix et leurs licences'), '.']),
				bouton,
			]),
		]);
		objet.jouer();
		bouton.focus({preventScroll: true});
	}

	// Le bas de la barre de filtres une fois collée sous le rail : au-dessus, une carte serait cachée. La barre se
	// mesure à sa place collée, pas là où elle est : en arrivant par une adresse, elle est encore loin sous l'écran.
	const sousLaBarre = () => parseFloat(getComputedStyle(barre).top) + barre.offsetHeight + 10;

	montrerAttente();
	return {
		afficher(donnees) {
			if (!donnees.outils.length) return montrerVide();
			contenu = montrerContenu(donnees, {zone, barre, etapes, anime, glissement, tetes, arrivee, peindre, sousLaBarre});
		},
		echouer: montrerErreur,
		// Depuis la fin de page : ne montre que les outils d'un prix. Sans effet tant que la liste n'est pas affichée.
		voirTarif: (id) => contenu?.voirTarif(id),
		// Depuis le lien « Les N outils de l'étape » : ne montre que ses outils. Même réserve.
		voirEtape: (numero) => contenu?.voirEtape(numero),
	};
}
