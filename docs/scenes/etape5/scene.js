// Étape 5, le montage en code : chaque ligne écrite dans la fenêtre de code pose une couche dans la vidéo, vue en
// volume, couches écartées. Les couches se resserrent en une image, la table de montage se déplie, et le défilement
// devient la tête de lecture : les mots et les logos arrivent à l'instant où la voix les dit. Puis la table bascule
// en terminal et la commande de rendu du guide s'y tape. La vidéo plonge dans le terminal, le fichier se remplit,
// et la vidéo rendue en jaillit en tournant, à pleine taille, pendant que le terminal recule sous le choc : c'est le
// point fort de la page. Suit le contrat de js/etapes/registre.js ; tout ce qui est affiché vient de
// guide/05-montage.md.
import {avancee, borner, bosse, douce, flottement, melanger, onde} from '../../js/moteur/courbes.js';
import {creerDeclencheur} from '../../js/moteur/declencheur.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerCoche} from '../../js/pieces/badge.js';
import {el} from '../../js/pieces/element.js';
import {DUREES, RESSORTS} from '../../js/valeurs.js';
import {creerCouches} from './couches.js';
import {creerEditeur} from './editeur.js';
import {creerPile} from './pile.js';
import {creerRendu} from './rendu.js';
import {creerTable} from './table.js';

// La fenêtre et la vidéo sont en place dès que le volet d'entrée commence à découvrir le plan : elles finissent leur
// arrivée (ARRIVEE) pendant qu'il passe, sans jamais laisser l'écran vide derrière le chiffre géant.
const ARRIVER = 0.8; // part du volet d'entrée où le format roule : le chiffre géant a alors dégagé la vidéo
// Le volet d'entrée compte pour AMORCE en part de p : la première ligne s'écrit pendant que le chiffre passe (« fil » va
// de -AMORCE, volet fermé, à p).
const AMORCE = 0.08;
// Une ligne : elle s'écrit pendant « duree », sa feuille germe à son bout à partir de « germe », puis s'envole à « pose ».
// En part du fil.
const ECRIRE = {debut: -0.045, pas: 0.07, duree: 0.04, germe: 0.016, pose: 0.042};
const TASSER = 0.385; // la pile commence à se tasser sous le pouce, avant de se resserrer d'un coup
const RESSERRER = 0.42;
const REMBOBINER = 0.445;
const LIRE = [0.46, 0.68];
const RENDRE = 0.7;
const TAPER = [0.72, 0.835];
const PLONGER = [0.845, 0.875]; // la vidéo descend derrière le bord du terminal
const REMPLIR = [0.875, 0.925];
const JAILLIR = 0.93; // la vidéo rendue sort du terminal ; la coche tombe juste après

// Les trois cadrages, en em de la scène : on écrit, on lit, on rend. La fenêtre de code garde sa taille jusqu'au bout :
// ses mots restent lisibles.
// Elle ne descend jamais sous 1 : ses numéros et ses mots tombaient sous 12 px sur un téléphone de 360.
const EDITEUR = [{x: 2, y: 8, echelle: 1.06}, {x: 3, y: 12, echelle: 1}, {x: 2, y: 4, echelle: 1}];
// La pile tourne le dos à la fenêtre de code : ses feuilles s'étagent vers la droite, sans jamais la recouvrir. Le
// troisième cadrage est celui où elle attend pendant qu'on tape la commande.
const PILE = [
	{x: 68.5, y: 54, echelle: 1.1, bascule: -8, tour: 30},
	{x: 68, y: 34, echelle: 0.88, bascule: -2, tour: 9},
	{x: 75, y: 26, echelle: 0.72, bascule: -2, tour: 6}, // 0,72 : son titre et son format gardent 12 px sur un téléphone de 360
];
// Dans le terminal, puis sa place finale : debout au-dessus du coin du terminal reculé, entière (son bas passait
// derrière lui et la vidéo finie se lisait coupée), sans cacher la commande.
const DEDANS = {x: 52, y: 78, echelle: 0.6};
const RENDUE = {x: 80, y: 31, echelle: 0.84, bascule: -3, tour: -8, saut: 22, vrille: 360}; // saut : em de son arc
// D'où part chaque feuille : le bord droit de la fenêtre, à la hauteur de sa ligne de code, dans le premier cadrage.
// En em dans le repère de la pile, donc penché et grossi par elle : réglé à l'œil sur les images du contrôle.
const DEPART = {x: -19.8, y: -29.15, dx: -3.3, dy: 4.37};
const ECART = {large: 4.2, tasse: 2.4, serre: 0.3}; // em entre deux feuilles
const ORBITE = 8; // degrés que la pile tourne pendant qu'on écrit
// D'où entrent la fenêtre (em) et le cadre (degrés, taille) pendant que le volet d'entrée les découvre : un petit
// trajet, ils sont déjà là en grand.
const ARRIVEE = {glisse: -4, tour: 18, echelle: 0.9};
// D'où la table se déplie : de sous la pile, petite et vue par la tranche.
const DEPLI = {x: 14, y: -22, angle: 84, vrille: -10, echelle: 0.4};
const BASCULE = {recul: 320, course: 4}; // la table devient le terminal : em de recul du point de vue, em de trajet
// Le recul du terminal : son coin haut gauche va de (4 ; 46,4) à (2 ; 58) et il se tasse à 0,8 ; la commande se lit
// encore à 13 px sur un téléphone de 390.
const RECUL = {x: -2, y: 11.6, echelle: 0.84}; // 0,84 : la commande garde 12 px sur un téléphone de 360
const CHOC = {plonge: 1.4, jaillit: 3}; // em dont la caméra descend quand la vidéo entre, puis sort du terminal
const FLOTTE = 0.8; // em
const LOGOS = ['remotion', 'ffmpeg', 'nodejs'];

const entre = (cadrages, cle, lu, rendu) => melanger(melanger(cadrages[0][cle], cadrages[1][cle], lu), cadrages[2][cle], rendu);
// Une bande s'allume par la gauche à l'entrée de sa plage et se retire à sa sortie.
const dansLaPlage = (lecture, plage) => (plage ? avancee(lecture, plage[0], plage[0] + 0.03) * (1 - avancee(lecture, plage[1], plage[1] + 0.03)) : 0);

export function creerScene({racine, outils}) {
	const outil = (id) => outils.find((candidat) => candidat.id === id);
	const couches = creerCouches(LOGOS.map(outil).filter(Boolean));
	const editeur = creerEditeur({mots: couches.map((couche) => couche.nom), auteur: outil('claude-code')});
	const pile = creerPile(couches, DEPART);
	const table = creerTable();
	const rendu = creerRendu();
	const coche = el('div', {classe: 's5-coche'}, [el('span', {classe: 's5-coche__taille'}, [creerCoche()])]);
	// La pile passe derrière le terminal : elle y plonge, puis en sort par son bord haut.
	const camera = el('div', {classe: 's5-camera'}, [editeur.element, table.element, ...pile.elements, rendu.terminal, coche]);
	racine.append(camera);

	const lignes = couches.map((_, k) => {
		const debut = ECRIRE.debut + k * ECRIRE.pas;
		return {debut, pose: creerDeclencheur(debut + ECRIRE.pose, RESSORTS.elan), faite: creerDeclencheur(debut + ECRIRE.pose, RESSORTS.claque)};
	});
	const resserre = creerDeclencheur(RESSERRER, RESSORTS.pose);
	const rembobine = creerDeclencheur(REMBOBINER, RESSORTS.pose);
	const rend = creerDeclencheur(RENDRE, RESSORTS.pose);
	const nomme = creerDeclencheur(PLONGER[1], RESSORTS.claque);
	const jaillit = creerDeclencheur(JAILLIR, RESSORTS.elan);
	const recule = creerDeclencheur(JAILLIR, RESSORTS.pose);
	const valide = creerDeclencheur(JAILLIR, RESSORTS.claque);

	return {
		image(etat) {
			const {p, t, fige} = etat;
			const vie = (graine) => (fige ? {x: 0, y: 0} : flottement(t, graine, FLOTTE));
			const souffle = (graine) => (fige ? 0 : onde(t, graine));

			// L'arrivée suit le volet d'entrée, pas p : la scène est déjà là quand le plan se pose.
			const present = fige ? 1 : douce(etat.entree);
			const fil = fige ? p : p + AMORCE * (etat.entree - 1);
			const suivi = {p: fil, t, fige};
			const lu = resserre.valeur(etat);
			const serre = borner(lu);
			const rendue = rend.valeur(etat);
			const lecture = avancee(p, LIRE[0], LIRE[1]);
			const avant = 1 - borner(rembobine.valeur(etat));
			const plonge = douce(avancee(p, ...PLONGER));
			const sortie = jaillit.valeur(etat);
			const dehors = borner(sortie);
			const coup = bosse(jaillit.ecoule(etat), DUREES.cadenceClaque, RESSORTS.claque);

			// La caméra : elle avance et penche à peine pendant toute l'étape, revient droite à la fin, et encaisse les
			// deux coups du rendu.
			const c = vie(51);
			const choc = CHOC.plonge * Math.sin(Math.PI * plonge) + CHOC.jaillit * coup;
			poser(camera, `translate3d(${n(c.x)}em, ${n(c.y + melanger(0.8, -0.4, p) + choc)}em, 0) rotate(${n(0.7 * Math.sin(2 * Math.PI * p))}deg) scale(${n(melanger(0.975, 1, p), 4)})`);

			// La fenêtre de code : une ligne par couche, écrite par le défilement.
			const ecrites = lignes.map(({debut}) => avancee(fil, debut, debut + ECRIRE.duree));
			const e = vie(8);
			poser(
				editeur.element,
				`translate3d(${n(entre(EDITEUR, 'x', lu, rendue) + e.x + (1 - present) * ARRIVEE.glisse)}em, ${n(entre(EDITEUR, 'y', lu, rendue) + e.y)}em, 0) rotate(${n((1 - present) * -2)}deg) scale(${n(entre(EDITEUR, 'echelle', lu, rendue), 3)})`,
			);
			editeur.ecrire({
				ecrites,
				faites: lignes.map(({faite}) => faite.valeur(suivi)),
				surlignees: ecrites.map((part, k) => Math.max(part > 0 && part < 1 ? 1 : 0, dansLaPlage(lecture, couches[k].plage))),
				t,
				fige,
			});

			// La pile : écartée et tournée tant qu'on écrit, resserrée et de face quand on lit, puis elle plonge dans le
			// terminal et en jaillit : elle monte haut en faisant un tour sur elle-même, et retombe à sa place finale.
			const f = vie(4);
			const orbite = melanger(ORBITE * avancee(p, 0, RESSERRER), melanger(2, -3, avancee(p, RESSERRER, 1)), serre) + melanger(3, 2, serre) * souffle(3);
			const pose = (cle) => entre(PILE, cle, lu, rendue);
			const plongee = (cle) => melanger(pose(cle), DEDANS[cle], plonge);
			const jaillie = (cle) => melanger(plongee(cle), RENDUE[cle], sortie);
			const arc = Math.sin(Math.PI * Math.min(1, dehors));
			pile.regler({
				x: jaillie('x') + f.x,
				// En hauteur, le ressort ne dépasse pas sa place : il la ferait sortir par le haut du cadre.
				y: melanger(plongee('y'), RENDUE.y, dehors) + f.y - RENDUE.saut * arc,
				bascule: melanger(pose('bascule'), RENDUE.bascule, dehors) + 1.5 * souffle(9),
				tour: melanger(pose('tour') + orbite + (1 - present) * ARRIVEE.tour, RENDUE.tour, dehors) + RENDUE.vrille * (1 - Math.min(1, sortie)) * (dehors > 0 ? 1 : 0),
				echelle: jaillie('echelle') * (1 + 0.04 * bosse(resserre.ecoule(etat) - DUREES.bloc, DUREES.cadenceClaque, RESSORTS.claque)) * melanger(ARRIVEE.echelle, 1, present),
				ecart: melanger(melanger(ECART.large * (1 + 0.05 * souffle(6) + 0.1 * avancee(p, 0, TASSER)), ECART.tasse, avancee(p, TASSER, RESSERRER)), ECART.serre, serre),
				presence: present,
				naissances: lignes.map(({debut}) => avancee(fil, debut + ECRIRE.germe, debut + ECRIRE.duree)),
				arrivees: lignes.map(({pose: posee}) => posee.valeur(suivi)),
				serre,
				// Entrée dans le terminal, elle est cachée derrière lui ; elle se tait encore pendant la première moitié de
				// son jaillissement, où elle est trop petite pour que son format garde 12 px.
				muette: plonge > 0.9 && dehors < 0.5,
			});
			// Le format roule à l'arrivée du cadre, une seule fois : relancé quand la vidéo sort du terminal, il affichait
			// des chiffres au hasard au moment fort de la scène.
			pile.compter({t, fige, vu: etat.entree >= ARRIVER});
			couches.forEach((couche, k) => couche.jouer({lecture, avant, depuis: lignes[k].pose.ecoule(suivi), t, fige}));

			// La table se déplie de sous la pile, puis bascule : vue par la tranche, elle laisse la place au terminal.
			const deplie = resserre.valeur(etat, DUREES.mot);
			const quart = borner(rendue) * 180;
			const b = vie(15);
			poser(
				table.element,
				`perspective(${BASCULE.recul}em) translate3d(${n((1 - deplie) * DEPLI.x + b.x)}em, ${n((1 - deplie) * DEPLI.y - rendue * BASCULE.course + b.y)}em, 0) rotateX(${n((1 - deplie) * DEPLI.angle + Math.min(quart, 90), 1)}deg) rotate(${n((1 - deplie) * DEPLI.vrille)}deg) scale(${n(melanger(DEPLI.echelle, 1, deplie), 3)})`,
				deplie > 0.02 && quart < 90 ? 1 : 0,
			);
			table.lire(lecture);
			poser(rendu.terminal, `perspective(${BASCULE.recul}em) translate3d(${n(b.x)}em, ${n((1 - rendue) * BASCULE.course + b.y)}em, 0) rotateX(${n(Math.max(quart, 90) - 180, 1)}deg)`, quart >= 90 ? 1 : 0);
			const r = recule.valeur(etat);
			poser(rendu.recul, `translate3d(${n(RECUL.x * r)}em, ${n(RECUL.y * r)}em, 0) scale(${n(melanger(1, RECUL.echelle, r), 4)})`);
			rendu.taper(avancee(p, ...TAPER), etat);

			// Le fichier : son nom claque sur la barre du terminal quand la vidéo y entre, puis il se remplit de vert.
			const nom = nomme.valeur(etat, DUREES.bloc);
			poser(rendu.fichier, `rotate(-3deg) scale(${n(Math.max(0, nom), 3)})`, nom > 0.02 ? 1 : 0);
			rendu.remplir(avancee(p, ...REMPLIR));
			const cocheValeur = valide.valeur(etat, DUREES.bloc * 1.5);
			poser(coche, `translate3d(${n(f.x)}em, ${n(f.y)}em, 0) rotate(${n((1 - cocheValeur) * -40)}deg) scale(${n(Math.max(0, cocheValeur), 3)})`, cocheValeur > 0.02 ? 1 : 0);
		},
	};
}
