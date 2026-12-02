// Les tuiles de l'en-tête. À l'ouverture, les tuiles d'outils sortent de derrière la carte « le lien ». Au
// défilement, chacune à son seuil : la septième tombe hors de l'écran ; les six autres se retournent l'une après
// l'autre, vues par la tranche, et deviennent les six tuiles d'étape, chiffre et nom, en glissant vers leur place dans
// la grille ; enfin chaque tuile d'étape part, à son tour, vers son segment du rail (envol.js), et celles de sa colonne
// montent prendre la place vide. Chacune part donc de la rangée du haut, et la place libérée en bas revient à
// « 6 ÉTAPES », qui grandit d'autant (image() rend cette part) : l'écran ne se vide jamais. Sans données (outils.json
// en retard), une tuile d'étape n'a pas de dos : elle claque directement à sa place.
import {acceleree, adoucie, avancee, douce, ressort} from '../moteur/courbes.js';
import {n, poser} from '../moteur/style.js';
import {DUREES, RESSORTS} from '../valeurs.js';
import {positionEnVol} from './envol.js';

// Secondes, dans le geste d'une tuile qui se retourne : le trajet, le demi-tour, la montée de son nom.
const RETOURNE = {tour: [0.02, 0.36], nom: [0.32, 0.5]};
const CHUTE = {duree: 0.55, tourne: 34}; // la septième tuile : secondes, degrés
const VOL = {duree: 0.5, nom: 0.12}; // secondes
// Secondes, depuis le départ de la tuile du dessus : le retard laisse celle qui part s'éloigner et rétrécir avant que
// la suivante monte ; « 6 ÉTAPES » grandit sur une durée un peu plus longue, pour rester derrière les tuiles qui montent.
const TASSE = {retard: 0.18, duree: 0.42, texte: 0.5};
// Le ressort d'une tuile qui arrive ne la porte pas au-delà de sa place : une tuile de bord sortirait de l'écran. Il
// ne garde que tant de son dépassement, en taille.
const DEPASSE = 0.4;
const COURSE_NOM = 115; // %, d'où monte le nom d'une tuile dans son cache
const OUTIL_TOURNE = 16; // degrés : un outil sort de derrière la carte en se redressant
const CALME = 5; // le flottement d'une tuile s'éteint dans le premier cinquième de son vol
// Posée après le déplacement : la perspective part du milieu de la tuile là où elle est. Posée avant, elle partirait
// de sa place d'arrivée, et le bord d'une tuile encore près de son outil, au bord de l'écran, serait projeté hors de lui.
const PERSPECTIVE = 'perspective(150em)';

// gestes : {chute, retournes: [6], envols: [6]} (geste.js).
export function creerTuiles({decor, rail, gestes}) {
	let vols = [];
	let centreCarte = {x: 50, y: 50};
	let chute = 80; // em : de la place d'une tuile jusque sous le bas de l'écran
	let grille = {colonnes: 3, rangees: 2, pas: {x: 32, y: 34}}; // places.js, en em de la scène

	// Le demi-tour d'une tuile d'étape : son dos (l'outil) jusqu'à la tranche, puis sa face.
	function retourner(etape, angle) {
		const face = angle >= 90;
		poser(etape.dos, undefined, face ? 0 : 1);
		poser(etape.face, undefined, face ? 1 : 0);
		return face ? angle - 180 : angle;
	}

	// tOutils : secondes depuis le départ des outils de derrière la carte.
	function peindreOutils(tOutils, flotte) {
		decor.outils.forEach((outil, k) => {
			if (!outil.place) return;
			const sortie = ressort(tOutils - k * DUREES.cadenceClaque, RESSORTS.elan);
			const relais = k < gestes.retournes.length ? gestes.retournes[k].part((s) => (s > 0 ? 1 : 0)) : 0;
			const tombe = k >= gestes.retournes.length ? gestes.chute.part((s) => acceleree(avancee(s, 0, CHUTE.duree))) : 0;
			if (relais > 0 || tombe >= 1) return poser(outil.element, undefined, 0);
			const part = Math.max(0, sortie);
			const f = flotte(10 + k);
			const dx = (centreCarte.x - outil.place.x) * (1 - part);
			const dy = (centreCarte.y - outil.place.y) * (1 - part) + tombe * chute;
			const tour = (1 - part) * (k % 2 ? OUTIL_TOURNE : -OUTIL_TOURNE) + tombe * CHUTE.tourne;
			poser(
				outil.element,
				`translate3d(calc(${n(f.x * part)}px + ${n(dx)}em), calc(${n(f.y * part)}px + ${n(dy)}em), 0) rotate(${n(tour)}deg) scale(${n(part, 3)})`,
				part > 0.03 ? 1 : 0,
			);
		});
	}

	// De combien de rangées une tuile est montée : une par tuile partie au-dessus d'elle dans sa colonne.
	const audessus = (etape) => decor.etapes.filter((autre) => autre.colonne === etape.colonne && autre.rangee < etape.rangee);
	const montee = (etape) => audessus(etape).reduce((somme, autre) => somme + gestes.envols[autre.rang].part((s) => adoucie(avancee(s, TASSE.retard, TASSE.retard + TASSE.duree))), 0);

	// La part de la grille rendue à « 6 ÉTAPES » : les rangées vidées dans toutes les colonnes, sans dépasser.
	function liberation() {
		const parColonne = Array.from({length: grille.colonnes}, () => 0);
		for (const etape of decor.etapes) {
			parColonne[etape.colonne] += gestes.envols[etape.rang].part((s) => adoucie(avancee(s, TASSE.retard, TASSE.retard + TASSE.texte)));
		}
		return Math.min(...parColonne) / grille.rangees;
	}

	function peindreEtapes(vue, flotte) {
		const {t, fige} = vue;
		decor.etapes.forEach((etape, k) => {
			const v = gestes.envols[k].part((s) => douce(avancee(s, 0, VOL.duree)));
			const rangee = v >= 1;
			rail.chiffre?.(k + 1, fige || rangee, t);
			const s = gestes.retournes[k].part((x) => x);
			if (rangee || fige || s <= 0) return poser(etape.element, undefined, 0);

			const outil = decor.outils[k];
			const avecDos = etape.avecDos && outil?.place;
			const {place} = etape;
			// Le trajet : depuis la tuile d'outil (son milieu, son côté) jusqu'à sa place ; sans dos, sur place. Le vol
			// part de la rangée du haut (entete.js le mesure de là), où la tuile est montée entre-temps.
			const trajet = Math.max(0, ressort(s, RESSORTS.elan));
			const depuis = avecDos
				? {x: outil.place.x - (place.x + place.largeur / 2), y: outil.place.y - (place.y + place.hauteur / 2), echelle: outil.place.cote / place.largeur}
				: {x: 0, y: 0, echelle: 0.4};
			const reste = 1 - Math.min(1, trajet);
			const monte = montee(etape) * grille.pas.y;
			const echelle = trajet > 1 ? 1 + (trajet - 1) * DEPASSE : depuis.echelle * reste + trajet;
			const angle = retourner(etape, avecDos ? 180 * douce(avancee(s, ...RETOURNE.tour)) : 180);

			const calme = 1 - Math.min(1, v * CALME);
			const f = flotte(20 + k);
			const vole = positionEnVol(vols[k], v);
			poser(
				etape.element,
				`translate3d(calc(${n(vole.dx + f.x * calme)}px + ${n(depuis.x * reste)}em), calc(${n(vole.dy + f.y * calme)}px + ${n(depuis.y * reste - monte)}em), 0) ${PERSPECTIVE} rotateY(${n(angle)}deg) scale(${n(echelle * vole.echelle, 4)})`,
				1,
			);
			const nom = adoucie(avancee(s, ...RETOURNE.nom));
			const cache = gestes.envols[k].part((x) => adoucie(avancee(x, 0, VOL.nom)));
			poser(etape.libelle, `translate3d(0, ${n((1 - nom * (1 - cache)) * COURSE_NOM)}%, 0)`);
		});
	}

	return {
		// vols : le trajet de chaque tuile vers le rail (envol.js), depuis la rangée du haut ; centre : le milieu de la
		// carte, en em ; jusquEnBas : em de la carte jusque sous le bas de l'écran ; forme : la grille (places.js).
		mesurer({vols: trajets, centre, jusquEnBas, forme}) {
			vols = trajets;
			centreCarte = centre;
			chute = jusquEnBas;
			grille = forme;
		},
		// Rend la part de la grille rendue à « 6 ÉTAPES », de 0 à 1.
		image(vue, tOutils, flotte) {
			peindreOutils(tOutils, flotte);
			peindreEtapes(vue, flotte);
			return vue.fige ? 0 : liberation();
		},
	};
}
