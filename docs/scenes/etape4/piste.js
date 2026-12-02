// La piste de la voix : le dos de la feuille du script. Elle se relève quand la feuille bascule, avec l'onde du texte
// en pâle (chaque barre est haute comme les lettres de son bout de ligne, basse sur les espaces) et l'onglet du
// fichier du script. Chaque source redit le texte : ses barres se dressent une à une, à son propre dessin. Puis
// la tête de lecture écoute la piste d'un bout à l'autre, l'onglet prend le nom du fichier de la voix, et la coche
// claque. Les dessins sont des formes : ils ne mesurent rien.
// L'onglet et la coche forment une seconde couche (dessus), posée au même endroit mais au-dessus des brins : la voix
// qui arrive passe sous le nom du fichier, et ne le barre plus.
import {adoucie, avancee, bosse, melanger, onde} from '../../js/moteur/courbes.js';
import {creerDeclencheur} from '../../js/moteur/declencheur.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerCoche} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {COURSE_MOT, DUREES, RESSORTS} from '../../js/valeurs.js';
import {PAROLE} from './prises.js';

// Les noms que le guide donne aux deux fichiers (guide/04-script-et-voix.md, parties 2 et 3).
const FICHIERS = ['voix/texte.txt', 'voix/voix.wav'];
// En em de la scène.
const CARTE = {l: 92, h: 24, bord: 3.4, creux: 2.8};
const BARRE = {l: 0.8, h: 15, marge: 2.2};
export const PALE = 0.34; // opacité d'une barre qui n'est pas encore redite
const ECOUTE = {portee: 11, gain: 0.45}; // les barres gonflent sous la tête qui les écoute
const FRISSON = 0.32; // ce que gagne une barre quand le frisson de la coche passe sur elle
const NOM = {retard: DUREES.cadenceClaque * 2, montee: DUREES.bloc, saut: -2.4}; // secondes, puis em du saut de l'onglet
// Le nom du fichier monte derrière son cache quand la piste est presque relevée : plus tôt, écrasé par la perspective,
// il se lisait trop petit.
const LEVER = [0.62, 0.92];
const SILLON = CARTE.l - 2 * CARTE.bord;

// Dépasse un peu sa place avant de s'y poser, en suivant le défilement (et non le temps, comme un ressort).
const elan = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;

// L'onde du texte : chaque ligne coupée en « parLigne » bouts égaux ; une barre est haute comme la part de lettres de
// son bout. Une ligne finit en retombant : la voix respire entre deux lignes.
function formeDuTexte(texte, parLigne) {
	return texte.flatMap((ligne) =>
		Array.from({length: parLigne}, (_, j) => {
			const bout = ligne.slice(Math.floor((j * ligne.length) / parLigne), Math.floor(((j + 1) * ligne.length) / parLigne));
			const lettres = bout.replace(/[\s,.]/g, '').length / Math.max(1, bout.length);
			const souffle = Math.sin((Math.PI * (j + 0.5)) / parLigne) ** 0.5;
			return 0.16 + 0.84 * lettres * (0.45 + 0.55 * souffle);
		}),
	);
}

// Le dessin d'une source : l'onde du texte, avec le grain de cette voix-là.
const dessin = (forme, graine) =>
	forme.map((hauteur, k) => {
		const grain = 0.5 + 0.5 * Math.sin(k * (1.3 + graine * 0.41) + graine * 2.1) * Math.cos(k * 0.47 + graine * 1.3);
		return Math.min(1, 0.1 + hauteur * (0.55 + 0.6 * grain));
	});

// texte : les lignes du script ; parLigne : barres par ligne ; seuils : à quel défilement le fichier est nommé, puis coché.
export function creerPiste({prises, texte, parLigne, seuils}) {
	const forme = formeDuTexte(texte, parLigne);
	const nombre = forme.length;
	const dessins = Array.from({length: prises.nombre}, (_, m) => dessin(forme, m + 1));
	const fente = (k) => BARRE.marge + (k * (SILLON - 2 * BARRE.marge)) / (nombre - 1);
	const barres = Array.from({length: nombre}, (_, k) => el('span', {classe: 's4-barre', style: `left:${fente(k).toFixed(3)}em`}));
	const lecture = el('span', {classe: 's4-lecture'});
	const encres = FICHIERS.map((nom) => el('span', {classe: 's4-nom__encre', texte: nom}));
	const onglet = el('div', {classe: 's4-etiquette'}, [el('span', {classe: 's4-nom'}, encres)]);
	const coche = el('span', {classe: 's4-valide'}, [creerCoche()]);
	const carte = el('div', {classe: 's4-piste__carte'}, [el('div', {classe: 's4-sillon'}, [...barres, lecture])]);
	const variables = `--l:${CARTE.l}em;--h:${CARTE.h}em;--bord:${CARTE.bord}em;--creux:${CARTE.creux}em;--barre-l:${BARRE.l}em;--barre-h:${BARRE.h}em`;
	const element = el('div', {classe: 's4-piste', style: variables}, [carte]);
	const dessus = el('div', {classe: 's4-piste', style: variables}, [onglet, coche]);
	const pose = {x: 0, y: 0, echelle: 1};
	const nomme = creerDeclencheur(seuils.nommer, RESSORTS.pose);
	const valide = creerDeclencheur(seuils.cocher, RESSORTS.claque);

	return {
		element,
		dessus,
		// etat : le défilement lissé (p) et le temps (t). x, y, echelle : la carte dans la scène. releve : de 0 (vue par
		// la tranche, cachée) à 1 (face à nous). curseur : la tête de lecture, de 0 à 1 le long du sillon. ecoute : de 0
		// à 1, la tête écoute ce qu'elle survole. parle : de 0 à 1, une source est en train de parler.
		regler(etat, {x, y, echelle, releve, vie, curseur, ecoute, parle}) {
			const {p: q, t} = etat;
			const nomDepuis = nomme.ecoule(etat);
			const franchi = valide.ecoule(etat);
			// La coche attend que le nom soit monté, même quand un défilement rapide franchit les deux seuils d'un coup.
			// Arrivé plus bas dans la page, tout est joué depuis toujours (durées infinies) : il n'y a rien à attendre.
			const attente = Number.isFinite(franchi) ? Math.max(0, NOM.retard + NOM.montee - (nomDepuis - franchi)) : 0;
			const cocheDepuis = franchi - attente;
			const claque = cocheDepuis > 0 ? bosse(cocheDepuis, DUREES.cadenceClaque, RESSORTS.claque) : 0;
			Object.assign(pose, {x, y, echelle: echelle * (1 + 0.035 * claque)});
			// Elle se relève dans le sens où la feuille a basculé : la feuille et la piste sont les deux faces d'une carte.
			const place = `translate3d(${n(x)}em, ${n(y)}em, 0) perspective(160em) rotateX(${n(-90 * (1 - releve), 2)}deg) scale(${n(pose.echelle, 4)})`;
			poser(element, place, releve > 0.01 ? 1 : 0);
			poser(dessus, place, releve > 0.01 ? 1 : 0);

			const m = prises.courante(q);
			const efface = m < 0 ? 0 : prises.efface(m, q);
			barres.forEach((barre, k) => {
				const loin = (k - curseur * (nombre - 1)) / ECOUTE.portee;
				// Quand la coche claque, un frisson part de son coin et court le long de l'onde.
				const frisson = cocheDepuis > 0 ? FRISSON * bosse(cocheDepuis - ((nombre - 1 - k) * DUREES.valide) / nombre, DUREES.cadenceClaque, RESSORTS.claque) : 0;
				const muette = forme[k] * avancee(releve, 0.35 + (0.5 * k) / nombre, 0.5 + (0.5 * k) / nombre);
				if (m < 0) return poser(barre, `scaleY(${n(muette, 3)})`, PALE);
				const posee = prises.posee(m, k, q);
				const avant = (m > 0 ? dessins[m - 1][k] : muette) * (1 - 0.25 * efface);
				const vivante = 1 + vie * (0.05 + 0.3 * parle * Math.min(1, posee)) * onde(t, k, PAROLE) + ECOUTE.gain * ecoute * Math.exp(-loin * loin * 8) + frisson;
				const hauteur = melanger(avant, dessins[m][k], elan(posee)) * vivante;
				const pale = m > 0 ? 1 - (1 - PALE) * efface : PALE;
				poser(barre, `scaleY(${n(Math.max(0, hauteur), 3)})`, melanger(pale, 1, Math.min(1, posee * 3)));
			});
			poser(lecture, `translate3d(${n(fente(curseur * (nombre - 1)))}em, 0, 0)`, m < 0 ? 0 : 1);

			// Le nom du script sort par le haut, celui de la voix monte derrière lui ; l'onglet sautille au passage. Un nom
			// rangé sous son cache est éteint : caché ou non, la page ne doit garder aucun texte trop petit allumé.
			const leve = adoucie(avancee(releve, ...LEVER));
			const monte = adoucie(avancee(nomDepuis - NOM.retard, 0, NOM.montee));
			poser(onglet, `translate3d(0, ${n(NOM.saut * Math.sin(Math.PI * monte))}em, 0)`);
			poser(encres[0], `translate3d(0, ${n((1 - leve - monte) * COURSE_MOT)}%, 0)`, leve > 0 && monte < 1 ? 1 : 0);
			poser(encres[1], `translate3d(0, ${n((1 - monte) * COURSE_MOT)}%, 0)`, monte > 0 ? 1 : 0);
			poser(coche, `scale(${n(Math.max(0, valide.valeur(etat, attente)), 3)})`);
		},
		// Le centre de la fente k, en em de la scène : là où arrive le brin k.
		fente: (k) => ({x: pose.x + (fente(k) + CARTE.bord - CARTE.l / 2) * pose.echelle, y: pose.y}),
		// La barre que devient le brin k dans la prise m : {l, h} en em de la scène.
		barre: (m, k) => ({l: BARRE.l * pose.echelle, h: BARRE.h * dessins[m][k] * pose.echelle}),
		// La barre k de l'onde pâle du texte, avant toute prise : {l, h} en em de la scène.
		muette: (k) => ({l: BARRE.l * pose.echelle, h: BARRE.h * forme[k] * pose.echelle}),
	};
}
