// La liste du catalogue, une fois outils.json lu : les cartes rangées par catégorie, les filtres, la fiche ouverte et
// l'arrivée par une adresse « #outil-… ». Un filtre ou une fiche réagence la grille en mouvement (glissement.js) ; le
// compte d'une catégorie finit de rouler quand sa dernière carte se pose. Page vivante, les cartes arrivent du mur du
// portail (passage.js) et les titres se lèvent à leur entrée (arrivee.js).
import {maintenant} from '../moteur/boucle.js';
import {creerCompteur} from '../moteur/compteur.js';
import {decaler} from '../moteur/defilement.js';
import {el} from '../pieces/element.js';
import {DUREES} from '../valeurs.js';
import {creerCartes} from './carte.js';
import {creerFiltres} from './filtres.js';
import {creerObjet} from './objets.js';
import {passage} from './passage.js';
import {rangerParCategorie} from './rangement.js';
import {creerRetournement} from './retournement.js';
import {creerTuile} from './tuile.js';

const ANCRE = /^#outil-([a-z0-9-]{1,40})$/;
// Le compte d'une catégorie roule au moins ce temps après un filtre, même si ses cartes n'ont pas bougé : celles qui
// sortent tombent encore.
const ROULEMENT_MIN = DUREES.bloc * 2;

const pluriel = (nombre) => `${nombre} outil${nombre > 1 ? 's' : ''}`;

function creerGroupe(categorie, membres) {
	const compteur = creerCompteur();
	const titre = el('h3', {classe: 'groupe__nom', texte: categorie.nom});
	const compte = el('span', {classe: 'groupe__compte'}, [compteur.element]);
	const resume = categorie.resume ? el('p', {classe: 'groupe__resume', texte: categorie.resume}) : null;
	const tete = el('header', {classe: 'groupe__tete'}, [titre, compte, resume]);
	const section = el('section', {classe: 'groupe'}, [tete, el('ul', {classe: 'grille'}, membres.map((tuile) => tuile.element))]);
	return {membres, compteur, tete, titre, compte, resume, section, gardes: 0};
}

// Le second argument est ce que catalogue.js partage avec la liste : la zone, la barre, les modules du mouvement
// (null quand le visiteur a demandé moins de mouvement), peindre(etat, enfants) et sousLaBarre(). Rend
// {voirTarif(id), voirEtape(numero)}.
export function montrerContenu(donnees, {zone, barre, etapes, anime, glissement, tetes, arrivee, peindre, sousLaBarre}) {
	const rangs = rangerParCategorie(donnees);
	const groupes = rangs.map(({categorie, outils}) => creerGroupe(categorie, outils.map((outil) => creerTuile(outil, donnees))));
	const tuiles = groupes.flatMap((groupe) => groupe.membres);
	const parId = new Map(tuiles.map((tuile) => [tuile.outil.id, tuile]));
	groupes.forEach((groupe) => tetes?.preparer(groupe));
	const bilan = el('p', {classe: 'catalogue__bilan', role: 'status'});
	const toutAfficher = el('button', {classe: 'bouton bouton--papier catalogue__action', type: 'button', texte: 'Tout afficher'});
	const carton = creerObjet('vide', {anime});
	const rien = el('div', {classe: 'catalogue__panneau', hidden: true}, [carton.element, el('p', {classe: 'catalogue__message', texte: 'Aucun outil ne correspond à ces filtres.'}), toutAfficher]);
	const ecartes = donnees.ecartes.length
		? el('p', {classe: 'catalogue__ecartes', texte: `${donnees.ecartes.length} entrée${donnees.ecartes.length > 1 ? 's' : ''} du fichier ${donnees.ecartes.length > 1 ? 'sont invalides et ne sont pas affichées' : 'est invalide et n\'est pas affichée'}.`})
		: null;
	if (ecartes) console.warn('outils.json, entrées écartées :', donnees.ecartes);
	const cases = [...tuiles.map((tuile) => tuile.element), rien];
	const arrivees = anime ? passage() : null;

	// Change la mise en page en faisant glisser les cartes, sauf celles d'« exclus » (la fiche qui se retourne). Le
	// compte d'une catégorie dont le nombre change finit de rouler quand sa dernière carte se pose.
	function enMouvement(changer, exclus = []) {
		if (!anime) {
			changer();
			return;
		}
		const vues = cases.filter((element) => !exclus.includes(element));
		const titres = groupes.filter((groupe) => !arrivee.attend(groupe.tete));
		const avant = glissement.photographier([...vues, ...titres.map((groupe) => groupe.tete)]);
		const comptes = new Map(titres.map((groupe) => [groupe, groupe.gardes]));
		changer();
		const releves = new Map();
		const poses = glissement.reagencer(avant, {
			cases: vues,
			titres: titres.map((groupe) => groupe.tete),
			relever: (tete, depart) => releves.set(tete, depart),
		});
		const t = maintenant();
		for (const groupe of titres) {
			if (groupe.section.hidden) continue;
			const fin = Math.max(t + ROULEMENT_MIN, ...groupe.membres.map((tuile) => poses.get(tuile.element) ?? 0));
			const chiffres = String(groupe.gardes).length;
			if (releves.has(groupe.tete)) tetes.lever(groupe.tete, releves.get(groupe.tete), {fin, chiffres});
			else if (comptes.get(groupe) !== groupe.gardes) tetes.rouler(groupe.tete, fin, chiffres);
		}
		arrivees?.mesurer();
	}

	const cartes = creerCartes({
		zone,
		retournement: anime ? creerRetournement(zone) : null,
		mouvement: enMouvement,
		liberer: (element) => arrivees?.liberer(element),
		libre: sousLaBarre,
	});

	function filtrer() {
		let total = 0;
		for (const groupe of groupes) {
			groupe.gardes = 0;
			for (const tuile of groupe.membres) {
				const garde = filtres.garde(tuile.outil);
				tuile.element.hidden = !garde;
				if (garde) groupe.gardes += 1;
			}
			groupe.section.hidden = groupe.gardes === 0;
			groupe.compteur.regler(groupe.gardes);
			total += groupe.gardes;
		}
		if (rien.hidden && total === 0) carton.jouer();
		rien.hidden = total > 0;
		bilan.textContent = filtres.actifs() ? `${pluriel(total)} sur ${donnees.outils.length}` : pluriel(total);
		filtres.compter(total);
	}

	const filtres = creerFiltres(barre, donnees, etapes, () => {
		enMouvement(() => {
			cartes.fermer();
			filtrer();
		});
		// Filtrer depuis le milieu de la liste, ou depuis la fin de page, ramène au début des résultats.
		const haut = zone.getBoundingClientRect().top - sousLaBarre();
		if (haut < 0) decaler(haut, anime);
	}, {anime});
	toutAfficher.addEventListener('click', () => filtres.remettre());

	function suivreAdresse(doux) {
		const trouve = ANCRE.exec(location.hash);
		const tuile = trouve ? parId.get(trouve[1]) : null;
		if (!tuile) return;
		if (!filtres.garde(tuile.outil)) filtres.remettre();
		if (cartes.ouverte() !== tuile) cartes.basculer(tuile, {cadre: false});
		decaler(cartes.placeDe(tuile.element).top - sousLaBarre(), doux && anime);
	}

	peindre('contenu', [bilan, ecartes, ...groupes.map((groupe) => groupe.section), rien]);
	filtrer();
	arrivee?.attendre(groupes);
	arrivees?.poserCartes(zone, tuiles);
	for (const tuile of tuiles) {
		tuile.tete.addEventListener('click', () => cartes.basculer(tuile));
		tuile.refermer.addEventListener('click', () => cartes.refermerVers(tuile));
	}
	window.addEventListener('hashchange', () => suivreAdresse(true));
	suivreAdresse(false);

	// Un filtre posé depuis ailleurs dans la page. Depuis plus bas (la fin de page), le filtre ramène déjà au début
	// des résultats ; depuis plus haut (une étape), la page y descend ici. Le clavier y est amené aussi, sur la
	// première carte gardée.
	function montrer(poserFiltre) {
		poserFiltre();
		const haut = zone.getBoundingClientRect().top - sousLaBarre();
		if (haut > 0) decaler(haut, anime);
		tuiles.find((tuile) => !tuile.element.hidden)?.tete.focus({preventScroll: true});
	}
	return {
		voirTarif: (id) => montrer(() => filtres.voirTarif(id)),
		voirEtape: (numero) => montrer(() => filtres.voirEtape(numero)),
	};
}
