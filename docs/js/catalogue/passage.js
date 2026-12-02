// Le passage du mur du portail à la liste du catalogue, piloté par le défilement. Le mur est rangé dans l'ordre de la
// liste (rangement.js). Pendant le défilement qui suit le mur posé, ses rangées partent l'une après l'autre, celle du
// bas d'abord : chaque tuile est la tuile d'application de sa carte, qui quitte la place du mur et descend jusqu'à sa
// place dans la carte ; posée, la carte se déroule depuis elle (deroule.js). Une carte trop bas pour être vue à ce
// moment-là reçoit sa tuile hors de l'écran, qui y file en tombant, et se déroule quand elle entre à l'écran.
// Tout est une fonction de la position de défilement : remonter rejoue le passage à l'envers et refait le mur, et
// une arrivée par un saut (une adresse, le clavier, un lien) trouve les cartes posées. Seul module à écrire la
// transformation des tuiles d'application des cartes, et celle des cases du mur (js/etapes/portail.js en anime
// l'encre). Les places sont mesurées hors de la boucle (à l'arrivée des cartes et du mur, et quand la mise en page
// change), jamais dans la boucle. Ce module n'est pas appelé quand le visiteur a demandé moins de mouvement.
import {abonner} from '../moteur/boucle.js';
import {acceleree, borner, douce, melanger} from '../moteur/courbes.js';
import {positionDefilement} from '../moteur/defilement.js';
import {poser} from '../moteur/style.js';
import {creerDeroule} from './deroule.js';

const DEBUT = 0.3; // part du chemin entre le repos du portail et la fin de son épinglage où part la première rangée
const ECRAN_FIN = 0.55; // la dernière rangée est posée quand la première carte arrive à cette part de l'écran
const FENETRE_MIN = 0.45; // en hauteurs d'écran : le passage ne se joue jamais plus vite
const TRAJET = 0.36; // part de la fenêtre que dure le trajet d'une tuile
const PAS_RANGEE = 8; // une rangée part 8 pas après la précédente, une tuile 1 pas après sa voisine de gauche
const SOUS_ECRAN = 60; // pixels sous le bas de l'écran où file une tuile dont la carte est encore loin
const DERIVE = 0.35; // part du chemin vers sa colonne que fait une tuile qui tombe
const PENTE = 9; // degrés dont bascule une tuile qui tombe
const MARGE_POSE = 8; // pixels gardés sous une tuile qui se pose en bas de l'écran
const VUE = 0.94; // une carte se déroule quand son haut passe cette part de l'écran
const VOL = 'catalogue__zone--vol';

// La place d'un élément dans un ancêtre positionné, sans les transformations : la somme des décalages de mise en page.
function decalage(element, ancetre) {
	let x = 0;
	let y = 0;
	for (let e = element; e && e !== ancetre; e = e.offsetParent) {
		x += e.offsetLeft;
		y += e.offsetTop;
	}
	return {x, y};
}

function creerPassage() {
	const deroule = creerDeroule();
	const forces = new Set(); // cases posées hors du défilement (clavier, fiche) jusqu'au retour au portail
	// Vrai quand la page est passée sous le début du passage depuis la dernière carte posée : y revenir, c'est
	// retourner au portail. Un saut vers une carte (le focus fait défiler en douceur) part d'au-dessus sans y retourner.
	let passeSous = false;
	let mur = null;
	let zone = null;
	let cartes = [];
	let mesure = null;
	let dernier = null;
	let vol = false;

	function mesurer() {
		if (!mur || !zone) return;
		const defile = window.scrollY;
		const ecran = window.innerHeight;
		const section = mur.section.getBoundingClientRect();
		const haut = section.top + defile;
		const bas = haut + mur.section.offsetHeight;
		const fin = bas - mur.plateau.offsetHeight; // le plateau cesse d'être épinglé
		const repos = Math.min(fin, haut - (parseFloat(getComputedStyle(mur.section).scrollMarginTop) || 0));
		const gauche = mur.plateau.getBoundingClientRect().left;
		const z = zone.getBoundingClientRect();
		const origine = {x: z.left, y: z.top + defile};
		for (const carte of cartes) {
			const visible = carte.element.offsetParent !== null;
			const place = decalage(carte.caseMur, mur.plateau);
			carte.mur = {x: gauche + place.x, y: place.y, cote: carte.caseMur.offsetWidth};
			carte.visible = visible;
			if (!visible) continue;
			const logo = decalage(carte.pieces.logo, zone);
			const li = decalage(carte.element, zone);
			const dansCarte = decalage(carte.pieces.logo, carte.article);
			const cote = carte.pieces.logo.offsetWidth;
			carte.logo = {x: origine.x + logo.x, y: origine.y + logo.y, cote};
			carte.haut = origine.y + li.y;
			carte.bas = carte.haut + carte.element.offsetHeight;
			carte.boite = {
				logo: {x: dansCarte.x, y: dansCarte.y, cote},
				largeur: carte.article.offsetWidth,
				hauteur: carte.article.offsetHeight,
				rayonLogo: parseFloat(getComputedStyle(carte.pieces.logo).borderTopLeftRadius) || 0,
				rayonCarte: parseFloat(getComputedStyle(carte.pieces.fond).borderTopLeftRadius) || 0,
			};
		}
		const premiere = cartes.find((carte) => carte.visible);
		const finPassage = Math.min(bas - 0.05 * ecran, premiere ? premiere.haut - ECRAN_FIN * ecran : bas);
		let debut = repos + DEBUT * (fin - repos);
		if (finPassage - debut < FENETRE_MIN * ecran) debut = finPassage - FENETRE_MIN * ecran;
		const fenetre = finPassage - debut;
		const trajet = TRAJET * fenetre;
		const pas = (fenetre - trajet) / Math.max(1, (mur.rangees - 1) * PAS_RANGEE + (mur.colonnes - 1));
		for (const carte of cartes) {
			carte.depart = debut + ((mur.rangees - 1 - carte.rangee) * PAS_RANGEE + carte.colonne) * pas;
			carte.arrivee = carte.depart + trajet;
			// Posée à la vue, ou envoyée hors de l'écran : la place de sa tuile à l'instant où elle arrive le dit.
			carte.pose = carte.visible && carte.logo.y - carte.arrivee <= ecran - carte.logo.cote - MARGE_POSE;
		}
		mesure = {debut, fin, haut, ecran};
		dernier = null;
	}

	const plateauHaut = (y) => Math.max(mesure.haut - y, Math.min(0, mesure.fin - y));

	// La transformation de la tuile d'une carte, partie « part » de son trajet, à la position de défilement y.
	function enVol(carte, part, y) {
		const murX = carte.mur.x;
		const murY = plateauHaut(y) + carte.mur.y;
		const ici = {x: carte.logo.x, y: carte.logo.y - y};
		if (carte.pose) {
			const e = douce(part);
			const cote = melanger(carte.mur.cote, carte.logo.cote, e);
			return `translate3d(${(melanger(murX, ici.x, e) - ici.x).toFixed(1)}px, ${(melanger(murY, ici.y, e) - ici.y).toFixed(1)}px, 0) scale(${(cote / carte.logo.cote).toFixed(4)})`;
		}
		const e = acceleree(part);
		const x = melanger(murX, melanger(murX, ici.x, DERIVE), e);
		const yy = melanger(murY, Math.min(ici.y, mesure.ecran + SOUS_ECRAN), e);
		const pente = (carte.colonne % 2 ? -1 : 1) * PENTE * e;
		return `translate3d(${(x - ici.x).toFixed(1)}px, ${(yy - ici.y).toFixed(1)}px, 0) rotate(${pente.toFixed(2)}deg) scale(${(carte.mur.cote / carte.logo.cote).toFixed(4)})`;
	}

	function voir(element, visible, carte, cle) {
		if (carte[cle] === visible) return;
		carte[cle] = visible;
		element.style.visibility = visible ? '' : 'hidden';
	}

	// Une carte écartée par un filtre n'a pas de place où descendre : sa tuile tombe du mur et sort par le bas.
	function tomber(carte, y) {
		const part = borner((y - carte.depart) / (carte.arrivee - carte.depart));
		voir(carte.caseMur, part < 1, carte, 'vuMur');
		poser(carte.caseMur, part > 0 ? `translate3d(0, ${(acceleree(part) * mesure.ecran).toFixed(1)}px, 0)` : '');
	}

	function placer(carte, y, t) {
		if (!carte.visible) {
			tomber(carte, y);
			return false;
		}
		const force = forces.has(carte.element) || carte.article.classList.contains('tuile--carte');
		const part = force ? 1 : borner((y - carte.depart) / (carte.arrivee - carte.depart));
		voir(carte.caseMur, part <= 0, carte, 'vuMur');
		poser(carte.caseMur, '');
		voir(carte.pieces.logo, part > 0, carte, 'vuLogo');
		poser(carte.pieces.logo, part > 0 && part < 1 ? enVol(carte, part, y) : '');
		if (part < 1) deroule.cacher(carte);
		else if (carte.haut - y < VUE * mesure.ecran && carte.bas - y > 0) deroule.derouler(carte, t, force);
		return part > 0 && part < 1;
	}

	function image(t) {
		if (!mesure) return;
		const y = positionDefilement();
		if (y !== dernier) {
			dernier = y;
			if (y >= mesure.debut) passeSous = true;
			else if (passeSous) {
				passeSous = false;
				forces.clear();
			}
			let enRoute = false;
			for (const carte of cartes) if (placer(carte, y, t)) enRoute = true;
			if (enRoute !== vol) {
				vol = enRoute;
				zone.classList.toggle(VOL, vol);
			}
		}
		deroule.image(t);
	}

	function demarrer() {
		if (!mur || !zone || mesure) return;
		const parId = new Map(mur.cases.map((c) => [c.id, c]));
		cartes = cartes.filter((carte) => parId.has(carte.outil.id));
		for (const carte of cartes) {
			const {element, rangee, colonne} = parId.get(carte.outil.id);
			Object.assign(carte, {caseMur: element, rangee, colonne, etat: 'posee'});
		}
		mesurer();
		const observateur = new ResizeObserver(mesurer);
		for (const element of [zone, mur.section, mur.scene]) observateur.observe(element);
		window.addEventListener('resize', mesurer);
		// Le clavier n'attend pas : une carte qui reçoit le focus est posée aussitôt.
		zone.addEventListener('focusin', (evenement) => {
			const li = evenement.target.closest?.('.grille__case');
			if (li) liberer(li);
		});
		abonner(image);
	}

	function liberer(li) {
		forces.add(li);
		passeSous = Boolean(mesure) && positionDefilement() >= mesure.debut;
		const carte = cartes.find((c) => c.element === li);
		if (!carte || !mesure) return;
		voir(carte.caseMur, false, carte, 'vuMur');
		voir(carte.pieces.logo, true, carte, 'vuLogo');
		poser(carte.pieces.logo, '');
		deroule.poser(carte);
		dernier = null;
	}

	return {
		// Le mur : {section, plateau, scene, cases: [{id, element, rangee, colonne}], rangees, colonnes}.
		poserMur(donne) {
			mur = donne;
			demarrer();
		},
		// Les cartes du catalogue, dans l'ordre de la liste : celles que rend creerTuile (tuile.js).
		poserCartes(lieu, tuiles) {
			zone = lieu;
			cartes = tuiles.map((tuile) => ({...tuile}));
			demarrer();
		},
		// Pose une carte tout de suite, sans mouvement : celle qu'on ouvre ou qui reçoit le focus.
		liberer,
		// À appeler quand la liste vient de changer de mise en page (un filtre, une fiche) : les places sont relues.
		mesurer: () => mesure && mesurer(),
	};
}

let instance = null;

// Le passage de la page : le portail y pose son mur, le catalogue ses cartes ; il démarre quand il a les deux.
export const passage = () => (instance ??= creerPassage());
