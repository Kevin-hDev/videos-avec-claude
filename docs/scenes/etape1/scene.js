// Étape 1, installer les outils : un carton s'ouvre, les outils de l'étape y tombent un par un à mesure qu'on défile,
// le carton se referme, un terminal se déplie au-dessus et vérifie trois d'entre eux, puis le carton se scotche. Les
// rabats se ferment avant que le terminal arrive : ouverts, ils montaient jusque sous lui. Suit le contrat de
// js/etapes/registre.js. Les commandes du terminal sont celles du guide (guide/01-installer-les-outils.md) ; la
// scène ne montre aucune réponse inventée, seulement la coche.
import {avancee, bosse, borner, flottement, melanger, onde} from '../../js/moteur/courbes.js';
import {creerDeclencheur} from '../../js/moteur/declencheur.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerBadge, creerCoche} from '../../js/pieces/badge.js';
import {creerTuileOutil} from '../../js/pieces/cartes.js';
import {el} from '../../js/pieces/element.js';
import {creerLigneTerminal, creerTerminal} from '../../js/pieces/fenetres.js';
import {DUREES, RESSORTS} from '../../js/valeurs.js';
import {creerCarton} from './carton.js';

const COMMANDES = ['claude --version', 'node --version', 'ffmpeg -version'];
const TUILES_MAX = 7;
// Où les tuiles attendent, au-dessus du carton (centres, en em), puis où elles tombent.
const ATTENTE = [{x: 14, y: 10}, {x: 38, y: 10}, {x: 62, y: 10}, {x: 86, y: 10}, {x: 26, y: 28}, {x: 50, y: 28}, {x: 74, y: 28}];
const CHUTE = {x: 50, y: 79, ecart: 3.4, echelle: 0.8};
const PIVOT = {milieu: -20, amplitude: 8}; // degrés
const DEPLIE = {angle: -88, chute: 6}; // degrés, em : le terminal se déplie depuis son bord haut en descendant un peu
const FLOTTE = 0.8; // em : le flottement du carton et des tuiles, en em comme tout le reste de la scène
const OMBRE_RESPIRE = 0.02; // ce qu'une ombre perd de largeur par em dont son objet s'éloigne du sol

// Le carton s'ouvre et les tuiles claquent à leur place pendant que le volet d'entrée découvre le plan, en part de
// « entree » : quand le chiffre géant passe, la scène est déjà pleine, pas un carton seul sous un grand vide.
const OUVRIR = 0.12;
const ARRIVEE = 0.22;
// Le défilement de l'étape, en part de p.
const TOMBER = [0.14, 0.52];
const FERMER = 0.56;
const TERMINAL = 0.62;
const SCOTCHER = 0.84;
const ENTRE_LIGNES = 0.62; // secondes entre deux commandes
// Secondes entre le ruban et le badge : le badge claque quand le ruban finit de se poser. À 0,8 s, il n'était encore
// qu'un trait vert quand on arrivait au bout de l'étape (critique du 02/12, scene1-390, rangée 2, image 8).
const APRES_RUBAN = 0.35;

export function creerScene({racine, outils}) {
	const choisis = outils.slice(0, TUILES_MAX);
	const carton = creerCarton();
	const ombre = el('div', {classe: 's1-ombre'});

	const tuiles = choisis.map((outil, k) => {
		const seuil = TOMBER[0] + ((TOMBER[1] - TOMBER[0]) * k) / Math.max(1, choisis.length - 1);
		return {
			element: el('div', {classe: 's1-tuile'}, [creerTuileOutil(outil, {nom: false})]),
			attente: ATTENTE[k],
			cible: {x: CHUTE.x + (k - (choisis.length - 1) / 2) * CHUTE.ecart, y: CHUTE.y},
			arrive: creerDeclencheur(ARRIVEE, RESSORTS.claque),
			tombe: creerDeclencheur(seuil, RESSORTS.pose),
		};
	});

	const terminal = creerTerminal('terminal');
	const lignes = COMMANDES.map((commande) => {
		const ligne = creerLigneTerminal('>');
		const coche = creerCoche();
		ligne.element.append(coche);
		terminal.corps.append(ligne.element);
		return {...ligne, coche, commande, ecrites: -1};
	});
	const cadreTerminal = el('div', {classe: 's1-terminal'}, [terminal.element]);
	const ombreTerminal = el('div', {classe: 's1-ombre s1-ombre--terminal'});
	const badge = el('div', {classe: 's1-badge'}, [creerBadge(`${outils.length} outils installés`, 'vert')]);
	racine.append(ombre, carton.fond, ...tuiles.map((tuile) => tuile.element), carton.devant, ombreTerminal, cadreTerminal, badge);

	const ouvre = creerDeclencheur(OUVRIR, RESSORTS.elan);
	const verifie = creerDeclencheur(TERMINAL, RESSORTS.elan);
	const ferme = creerDeclencheur(FERMER, RESSORTS.pose);
	const ruban = creerDeclencheur(SCOTCHER, RESSORTS.pose);
	const scotche = creerDeclencheur(SCOTCHER, RESSORTS.claque);

	return {
		image(etat) {
			const {t, fige} = etat;
			const f = fige ? {x: 0, y: 0} : flottement(t, 4, FLOTTE);
			const volet = {p: fige ? 1 : (etat.entree ?? 1), t, fige};

			// Les tuiles : elles claquent à leur place d'attente, puis tombent dans le carton, une par seuil.
			let tombees = 0;
			let choc = 0;
			tuiles.forEach((tuile, k) => {
				const pose = tuile.arrive.valeur(volet, k * DUREES.cadenceClaque);
				const chute = borner(tuile.tombe.valeur(etat));
				if (chute > 0.9) tombees += 1;
				choc += bosse(tuile.tombe.ecoule(etat) - 0.3, 0.05, RESSORTS.claque);
				const fl = fige ? {x: 0, y: 0} : flottement(t, 30 + k, FLOTTE);
				const libre = 1 - chute;
				const x = melanger(tuile.attente.x, tuile.cible.x, 1 - (1 - chute) ** 2) + fl.x * libre;
				const y = melanger(tuile.attente.y, tuile.cible.y, chute ** 2.2) - 5 * Math.sin(Math.PI * chute) * libre + fl.y * libre;
				poser(
					tuile.element,
					`translate3d(${n(x)}em, ${n(y)}em, 0) rotate(${n(chute * (k % 2 ? 14 : -14))}deg) scale(${n(Math.max(0, pose) * melanger(1, CHUTE.echelle, chute), 3)})`,
					pose <= 0.02 || chute >= 0.995 ? 0 : 1,
				);
			});

			// Le carton : il pivote lentement, s'ouvre au début, s'écrase un peu à chaque outil, se referme quand le
			// dernier est dedans, puis le ruban le scotche à la fin.
			const fermeture = borner(ferme.valeur(etat, 0.12));
			const fermetureCotes = borner(ferme.valeur(etat));
			const ouverture = ouvre.valeur(volet);
			carton.regler({
				pivot: PIVOT.milieu + (fige ? 0 : PIVOT.amplitude * onde(t, 3)),
				rabats: {long: ouverture * (1 - fermeture), cotes: ouvre.valeur(volet, 0.08) * (1 - fermetureCotes)},
				ruban: borner(ruban.valeur(etat)),
				ecrasement: 0.055 * choc - 0.05 * bosse(scotche.ecoule(etat) - 0.3, 0.06, RESSORTS.claque),
				x: f.x,
				y: f.y,
			});
			carton.tamponner(`${tombees} / ${tuiles.length}`);
			poser(ombre, `translate3d(${n(f.x)}em, 0, 0) scaleX(${n(1 - f.y * OMBRE_RESPIRE, 4)})`);

			// Le terminal : il se déplie au-dessus du carton fermé, son ombre sur le dessus. Puis une commande du guide
			// par ligne, écrite lettre par lettre, et sa coche.
			const entre = verifie.valeur(etat);
			poser(cadreTerminal, `perspective(220em) translate3d(0, ${n((1 - entre) * -DEPLIE.chute)}em, 0) rotateX(${n((1 - entre) * DEPLIE.angle, 1)}deg)`, entre > 0.01 ? 1 : 0);
			poser(ombreTerminal, `translate3d(${n(f.x)}em, 0, 0) scale(${n(borner(entre) * (1 - f.y * OMBRE_RESPIRE), 3)})`, borner(entre));
			const depuis = verifie.ecoule(etat) - 0.3;
			lignes.forEach((ligne, k) => {
				const debut = k * ENTRE_LIGNES;
				const ecrites = Math.round(borner((depuis - debut) / DUREES.frappe, 0, ligne.commande.length));
				if (ecrites !== ligne.ecrites) {
					ligne.ecrites = ecrites;
					ligne.texte.textContent = ligne.commande.slice(0, ecrites);
				}
				const finie = debut + ligne.commande.length * DUREES.frappe;
				const active = depuis >= debut && depuis < finie + 0.1;
				// La barre de saisie clignote sur la ligne en cours d'écriture.
				poser(ligne.barre, undefined, active && (fige || Math.floor(t * 2.5) % 2 === 0) ? 1 : 0);
				poser(ligne.coche, `scale(${n(Math.max(0, bosseDeValidation(depuis - finie - 0.12)), 3)})`);
			});

			// Scotché : le badge claque.
			const fini = scotche.valeur(etat, APRES_RUBAN);
			poser(badge, `scale(${n(Math.max(0, fini), 3)}) rotate(-4deg)`, avancee(fini, 0, 0.2));
		},
	};
}

// La coche d'une ligne claque quand sa commande est écrite, puis reste.
function bosseDeValidation(ecoule) {
	if (ecoule <= 0) return 0;
	return 1 + 0.35 * bosse(ecoule, 0.05, RESSORTS.claque);
}
