// Les filtres du catalogue : un menu pour la catégorie, un menu pour l'étape, des tuiles à enfoncer pour le prix et pour
// la place de l'outil. Ce module tient le choix du visiteur et prévient le catalogue quand il change ; il ne touche
// pas aux cartes. À partir de 768 px de large, les tuiles tiennent dans la barre collée sous le rail, sur deux lignes ;
// en dessous, la barre ne garde qu'un bouton « Filtres », qui ouvre une feuille montant du bas (feuille.js) : les
// mêmes tuiles y passent, aucune n'est coupée par le bord de l'écran. Aucun composant du système : des boutons, le
// menu de menu.js et la feuille.
import {creerBadgeTarif} from '../pieces/badge.js';
import {el, icone} from '../pieces/element.js';
import {creerFeuille} from './feuille.js';
import {ouvrirMenu} from './menu.js';

const CHEVRON = 'M6 9l6 6 6-6';
const CURSEURS = 'M4 7h9M17 7h3M15 4v6M4 17h3M11 17h9M9 14v6';
// Le même seuil que styles/filtres.css : en dessous, les tuiles ne tiennent pas sur deux lignes.
const LARGE = '(min-width: 768px)';

// etapes : [{numero, nom}], les six étapes de la page. anime : faux quand le visiteur a demandé moins de mouvement.
export function creerFiltres(barre, donnees, etapes, quandChange, {anime}) {
	const choix = {categorie: null, etape: null, tarifs: new Set(), statuts: new Set()};
	const compte = (test) => donnees.outils.filter(test).length;
	const pluriel = (nombre) => `${nombre} outil${nombre > 1 ? 's' : ''}`;
	const remise = el('button', {classe: 'filtre-remise', type: 'button', hidden: true, texte: 'Tout afficher'});
	const menus = new Set(); // menus ouverts : la feuille les ferme avec elle

	// Un filtre à un seul choix : une tuile qui ouvre le menu et dit le choix en cours. Les identifiants des options
	// sont des textes, comme le menu les rend.
	function menuFiltre({terme, toutes, options, lire, ecrire}) {
		const valeur = el('span', {classe: 'filtre-menu__valeur'});
		const bouton = el('button', {classe: 'filtre-menu', type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false'}, [
			el('span', {classe: 'filtre-menu__terme', texte: terme}),
			valeur,
			icone(CHEVRON, 'filtre-menu__chevron'),
		]);
		let menu = null;
		bouton.addEventListener('click', () => {
			if (menu) return menu.fermer(false);
			menu = ouvrirMenu({
				ancre: bouton,
				etiquette: terme,
				options: [{id: null, nom: toutes, detail: pluriel(donnees.outils.length)}, ...options],
				choisi: lire(),
				quandChoisi(id) {
					ecrire(id);
					publier();
				},
				quandFerme() {
					menus.delete(menu);
					menu = null;
				},
			});
			menus.add(menu);
		});
		bouton.addEventListener('keydown', (evenement) => {
			if (evenement.key === 'ArrowDown' && !menu) {
				evenement.preventDefault();
				bouton.click();
			}
		});
		return {
			bouton,
			peindre() {
				valeur.textContent = options.find((option) => option.id === lire())?.nom ?? '';
				bouton.toggleAttribute('data-choisi', lire() !== null);
			},
		};
	}

	const categories = menuFiltre({
		terme: 'Catégorie',
		toutes: 'Toutes les catégories',
		options: donnees.categories.map((categorie) => ({id: categorie.id, nom: categorie.nom, detail: pluriel(compte((outil) => outil.categorie === categorie.id))})),
		lire: () => choix.categorie,
		ecrire(id) {
			choix.categorie = id;
		},
	});
	const parEtape = menuFiltre({
		terme: 'Étape',
		toutes: 'Toutes les étapes',
		options: etapes.map(({numero, nom}) => ({id: String(numero), nom: `${numero} : ${nom}`, detail: pluriel(compte((outil) => outil.etapes.includes(numero)))})),
		lire: () => (choix.etape === null ? null : String(choix.etape)),
		ecrire(id) {
			choix.etape = id === null ? null : Number(id);
		},
	});

	// Un filtre à plusieurs choix : son nom, puis une tuile par valeur, qui s'enfonce quand elle est choisie. Le nom est
	// dit au lecteur d'écran par l'étiquette du groupe. vert(entree) : la tuile choisie passe au vert plutôt qu'à l'orange.
	function pastilles(nom, terme, entrees, ensemble, vert = () => false) {
		const boutons = entrees.map((entree) => {
			const bouton = el('button', {classe: vert(entree) ? 'pastille pastille--vert' : 'pastille', type: 'button', 'aria-pressed': 'false', texte: entree.nom});
			bouton.addEventListener('click', () => {
				if (ensemble.has(entree.id)) ensemble.delete(entree.id);
				else ensemble.add(entree.id);
				publier();
			});
			return {bouton, id: entree.id};
		});
		return {
			groupe: el('div', {classe: 'filtres__groupe', role: 'group', 'aria-label': nom}, [el('span', {classe: 'filtres__terme', 'aria-hidden': 'true', texte: terme}), ...boutons.map((b) => b.bouton)]),
			peindre: () => boutons.forEach(({bouton, id}) => bouton.setAttribute('aria-pressed', String(ensemble.has(id)))),
		};
	}
	// Un prix est vert quand son badge l'est (js/pieces/badge.js, seul à en décider) : « Gratuit ».
	const tarifs = pastilles('Prix', 'Prix', donnees.tarifs, choix.tarifs, (tarif) => creerBadgeTarif(tarif).classList.contains('badge--vert'));
	const statuts = pastilles('Place de l\'outil', 'Place', donnees.statuts, choix.statuts);
	const tuiles = el('div', {classe: 'filtres__tuiles'}, [
		el('div', {classe: 'filtres__ligne'}, [el('div', {classe: 'filtres__menus'}, [categories.bouton, parEtape.bouton]), tarifs.groupe]),
		el('div', {classe: 'filtres__ligne'}, [statuts.groupe, remise]),
	]);

	// Sur un téléphone : le bouton qui ouvre la feuille, et le nombre de filtres choisis.
	const nombre = el('span', {classe: 'filtres__nombre', hidden: true});
	const ouvrir = el('button', {classe: 'filtres__ouvrir', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false'}, [icone(CURSEURS, 'filtres__curseurs'), el('span', {texte: 'Filtres'}), nombre]);
	const voir = el('button', {classe: 'bouton bouton--accent feuille__voir', type: 'button'});
	const feuille = creerFeuille({
		titre: 'Filtres',
		pied: [voir],
		declencheur: ouvrir,
		quandFerme() {
			[...menus].forEach((menu) => menu.fermer(false));
			if (!differe) return;
			differe = false;
			quandChange();
		},
		anime,
	});
	ouvrir.addEventListener('click', () => feuille.ouvrir());
	voir.addEventListener('click', () => feuille.fermer());
	const ligne = el('div', {classe: 'filtres'}, [ouvrir]);
	const large = window.matchMedia(LARGE);
	function ranger() {
		if (large.matches) {
			feuille.fermer({rendre: false, aussitot: true});
			ligne.append(tuiles);
		} else feuille.corps.append(tuiles);
	}
	large.addEventListener('change', ranger);

	const nombreChoisis = () => (choix.categorie !== null) + (choix.etape !== null) + choix.tarifs.size + choix.statuts.size;
	const actifs = () => nombreChoisis() > 0;

	function peindre() {
		categories.peindre();
		parEtape.peindre();
		tarifs.peindre();
		statuts.peindre();
		remise.hidden = !actifs();
		const n = nombreChoisis();
		nombre.hidden = n === 0;
		nombre.textContent = String(n);
		ouvrir.setAttribute('aria-label', n ? `Filtres, ${n} choisi${n > 1 ? 's' : ''}` : 'Filtres');
	}
	// Sous la feuille, la liste ne change qu'à sa fermeture : le visiteur voit les cartes se réagencer, au lieu de les
	// retrouver déjà rangées. Le bouton du pied annonce tout de suite le nombre d'outils gardés.
	let differe = false;
	function publier() {
		peindre();
		if (!feuille.ouverte()) return quandChange();
		differe = true;
		compter(donnees.outils.filter(garde).length);
	}
	function compter(total) {
		voir.textContent = total ? `Voir ${total > 1 ? `les ${total} outils` : 'l\'outil'}` : 'Fermer';
	}
	const garde = (outil) =>
		(choix.categorie === null || outil.categorie === choix.categorie) &&
		(choix.etape === null || outil.etapes.includes(choix.etape)) &&
		(choix.tarifs.size === 0 || choix.tarifs.has(outil.tarif)) &&
		(choix.statuts.size === 0 || choix.statuts.has(outil.statut));

	barre.replaceChildren(ligne);
	barre.hidden = false;
	ranger();
	peindre();

	function vider() {
		choix.categorie = null;
		choix.etape = null;
		choix.tarifs.clear();
		choix.statuts.clear();
	}
	function remettre() {
		vider();
		publier();
	}
	remise.addEventListener('click', remettre);

	return {
		// Vrai si l'outil passe les filtres choisis.
		garde,
		actifs,
		remettre,
		// Le nombre d'outils gardés, que le bouton du pied de la feuille annonce.
		compter,
		// Ne garde que les outils d'un prix, tout autre filtre levé.
		voirTarif(id) {
			vider();
			choix.tarifs.add(id);
			publier();
		},
		// Ne garde que les outils d'une étape, tout autre filtre levé. Un numéro inconnu ne change rien.
		voirEtape(numero) {
			if (!etapes.some((etape) => etape.numero === numero)) return;
			vider();
			choix.etape = numero;
			publier();
		},
	};
}
