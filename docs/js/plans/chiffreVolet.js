// Le chiffre d'étape du volet : un aplat orange en Anton géant, sans contour. Lancé, il s'étire dans le sens de sa
// course et deux copies floues prennent le relais de ses bords : l'une, dessous, adoucit le chiffre ; l'autre s'étire
// derrière lui en traîne et s'éteint vers sa queue. Leur flou est fixe, seuls l'étirement et l'opacité changent à
// chaque image. Le chiffre ou sa copie floue reste toujours opaque au cœur du trait, là où passe la couture.
import {borner} from '../moteur/courbes.js';
import {VOLET} from '../valeurs.js';
import {lireEncre} from './encre.js';

const SENS_ENCRE = {monte: 'colonnes', file: 'lignes'};
const OPACITE_TRAINE = 0.85;
const FONDU_CHIFFRE = 0.55; // ce que perd le chiffre net à pleine vitesse, quand sa copie floue est déjà pleine

export function creerChiffre(texte) {
	const element = document.createElement('div');
	element.className = 'volet volet--chiffre';
	const copie = (classe) => {
		const span = document.createElement('span');
		span.className = classe;
		span.textContent = texte;
		return span;
	};
	const traine = copie('volet__traine');
	const flou = copie('volet__flou');
	const glyphe = copie('volet__glyphe');
	const ligne = document.createElement('i'); // posé sur la ligne de base : sa position la donne
	ligne.className = 'volet__ligne';
	glyphe.append(ligne);
	element.append(traine, flou, glyphe);

	const encres = {};
	let geometrie = null;
	let orientation = null;
	let dernier = {};

	// Les tronçons d'encre se lisent avec la vraie police : recalculés quand elle arrive.
	document.fonts?.addEventListener('loadingdone', () => {
		for (const sens of Object.keys(encres)) delete encres[sens];
	});

	function encre(sens) {
		encres[sens] ??= lireEncre(texte, getComputedStyle(glyphe).fontFamily, SENS_ENCRE[sens]);
		return encres[sens];
	}

	// Lit la mise en page (appelé à la mesure des plans, jamais dans la boucle).
	function mesurer({hauteur, sens}) {
		const {boite, chemin} = encre(sens);
		const taille = sens === 'file' ? (VOLET.couverture * hauteur) / boite.hauteur : VOLET.taille * hauteur;
		for (const span of [traine, flou, glyphe]) span.style.fontSize = `${taille.toFixed(1)}px`;
		const base = ligne.offsetTop;
		const x0 = boite.gauche * taille;
		const y0 = base + boite.haut * taille;
		const w = boite.largeur * taille;
		const h = boite.hauteur * taille;
		for (const span of [traine, flou, glyphe]) {
			span.style.left = `${(-(x0 + w / 2)).toFixed(1)}px`;
			span.style.top = `${(-(y0 + h / 2)).toFixed(1)}px`;
		}
		flou.style.filter = `blur(${(VOLET.flouBord * taille).toFixed(1)}px)`;
		traine.style.filter = `blur(${(VOLET.flouTraine * taille).toFixed(1)}px)`;
		const avance = glyphe.offsetWidth;
		geometrie = {sens, x0, y0, w, h, taille, avance, chemin: chemin.map(([u, v]) => [(u - 0.5) * w, (v - 0.5) * h])};
		orientation = null;
		dernier = {};
		forme.boite = {largeur: w, hauteur: h};
	}

	// Le bord qui mène la course : celui d'où partent l'étirement et la traîne, et vers lequel la traîne reste pleine.
	function orienter(signe) {
		const {sens, x0, y0, w, h, taille, avance} = geometrie;
		const cle = `${sens}${signe}`;
		if (cle === orientation) return;
		orientation = cle;
		const monte = sens === 'monte';
		const tete = monte ? (signe > 0 ? y0 : y0 + h) : signe > 0 ? x0 : x0 + w;
		const origine = monte ? `${(x0 + w / 2).toFixed(1)}px ${tete.toFixed(1)}px` : `${tete.toFixed(1)}px ${(y0 + h / 2).toFixed(1)}px`;
		for (const span of [traine, flou, glyphe]) span.style.transformOrigin = origine;
		// La traîne reste pleine sur la moitié avant du chiffre, puis s'éteint jusqu'au bout de sa boîte.
		const boiteLongueur = monte ? taille : avance;
		const plein = (monte ? (signe > 0 ? y0 + h / 2 : boiteLongueur - y0 - h / 2) : signe > 0 ? x0 + w / 2 : boiteLongueur - x0 - w / 2) / boiteLongueur;
		const vers = monte ? (signe > 0 ? 'to bottom' : 'to top') : signe > 0 ? 'to right' : 'to left';
		const masque = `linear-gradient(${vers}, #000 ${(plein * 100).toFixed(1)}%, transparent 100%)`;
		traine.style.maskImage = masque;
		traine.style.webkitMaskImage = masque;
	}

	function ecrire(span, cle, transform, opacite) {
		const valeur = `${transform}|${opacite}`;
		if (dernier[cle] === valeur) return;
		dernier[cle] = valeur;
		span.style.transform = transform;
		span.style.opacity = opacite;
	}

	const forme = {
		element,
		boite: {largeur: 0, hauteur: 0},
		mesurer,
		// x, y : où tombe le milieu de l'encre à l'écran ; vitesse : en pixels par seconde, positive quand le volet
		// avance (monte, ou file vers la gauche). Rend la couture, en points de l'écran, dans l'ordre de son tracé.
		poser({x, y, vitesse}) {
			const {sens, w, h, chemin} = geometrie;
			const monte = sens === 'monte';
			const signe = vitesse < 0 ? -1 : 1;
			orienter(signe);
			const longueur = monte ? h : w;
			const traineMax = VOLET.traineMax * longueur;
			const queue = Math.min(traineMax, (Math.abs(vitesse) / 60) * VOLET.traine);
			const elan = queue / traineMax;
			const etire = 1 + VOLET.etirement * elan;
			const echelle = (s) => (monte ? `scale(1, ${s.toFixed(4)})` : `scale(${s.toFixed(4)}, 1)`);
			element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
			ecrire(glyphe, 'glyphe', echelle(etire), (1 - FONDU_CHIFFRE * borner((elan - 1 / 3) * 1.5)).toFixed(3));
			ecrire(flou, 'flou', echelle(etire), borner(elan * 3).toFixed(3));
			ecrire(traine, 'traine', echelle(1 + queue / longueur), (OPACITE_TRAINE * borner(elan * 2.5)).toFixed(3));

			const tete = (-signe * longueur) / 2;
			return chemin.map(([a, b]) => (monte ? [x + a, y + tete + (b - tete) * etire] : [x + tete + (a - tete) * etire, y + b]));
		},
	};
	return forme;
}
