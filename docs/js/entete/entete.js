// L'ouverture de la page et sa transformation au défilement. Dans le temps (ouverture.js) : le commentaire s'écrit et
// bascule en pastille (en CSS), puis la carte « le lien » arrive par son en-tête seul, son cadenas s'ouvre, son corps
// se déplie avec ses lignes cochées, les outils se déploient autour.
//
// Au défilement, une suite de gestes, chacun lancé par son seuil et joué jusqu'au bout dans le temps (geste.js) : la
// pastille bascule, la carte se replie sur son en-tête, le titre sort par le haut, la septième tuile tombe, l'en-tête de
// la carte tombe quand la première tuile se retourne, et les six se retournent une à une en tuiles d'étape (tuiles.js), « 6 ÉTAPES » monte sous elles (texte.js), puis elles partent
// une à une vers le rail (envol.js) ; « 6 ÉTAPES » grandit dans la place qu'elles libèrent. Les seuils sont échelonnés
// sur tout le défilement de l'en-tête : qui défile voit toujours un geste en cours, et un arrêt ne fige rien à
// mi-course. Seule l'approche finale suit le défilement pas à pas : « 6 ÉTAPES », qui remplit l'écran, avance encore
// un peu vers nous jusqu'au volet de l'étape 1, pour qu'aucune image ne reste immobile.
import {acceleree, adoucie, avancee, bosse, douce, flottement, ressort} from '../moteur/courbes.js';
import {n, poser} from '../moteur/style.js';
import {choisirEntourage} from '../pieces/carteLien.js';
import {RESSORTS} from '../valeurs.js';
import {composer} from './composition.js';
import {creerDecor} from './decor.js';
import {mesurerVols} from './envol.js';
import {creerGeste} from './geste.js';
import {creerOuverture, OUVERTURE} from './ouverture.js';
import {placerTuiles} from './places.js';
import {creerTexte} from './texte.js';
import {creerTuiles} from './tuiles.js';

// En part du plan. Les tuiles se retournent avant 0,4, assez serrées pour qu'un défilement repris après un arrêt en
// lance une aussitôt ; elles partent entre 0,46 et 0,86 : l'envol finit avec le plan, et « 6 ÉTAPES » a rempli l'écran
// quand le volet de l'étape 1 arrive, vers 0,95.
const SEUILS = {
	pastille: 0.05,
	repli: 0.07,
	titre: 0.1,
	chute: 0.14,
	retournes: [0.165, 0.2025, 0.24, 0.2775, 0.315, 0.3525],
	six: 0.39,
	envols: [0.46, 0.54, 0.62, 0.7, 0.78, 0.86],
};
const APPROCHE = [0.86, 1]; // « 6 ÉTAPES » avance vers nous entre ces deux parts du plan, pas à pas avec le défilement
// Secondes.
const PASTILLE = 0.14; // la pastille bascule de chant
const REPLI = {corps: 0.28, chute: 0.42, tourne: -9}; // la carte se replie ; son en-tête tombe ensuite en penchant (degrés)
const CARTE_VOL = 0.3; // l'en-tête de la carte, du bas de l'écran à sa place
const DEPLIE = 0.5; // le corps de la carte se déplie
const CLAQUE = {montee: 0.05, ecrase: 0.07, elargit: 0.05, pastille: 1.2}; // la carte se pose : écrasement, en part ; secousse de la pastille, en em
const BASCULE_PASTILLE = {angle: 88, levee: 6}; // la pastille part de chant (le même angle que ent-bascule, entete-champ.css), levée de tant d'em
const SOUS_ECRAN = 6; // em sous le bas de l'écran, d'où part la carte et où finit ce qui tombe
const PERSPECTIVE = 'perspective(150em)';

export function creerEntete({plan, rail, noms}) {
	const scene = plan.section.querySelector('[data-scene]');
	const tete = plan.plateau.querySelector('.plan__tete');
	const decor = creerDecor(scene, noms);
	const texte = creerTexte({plateau: plan.plateau, tete, nombre: noms.length});
	const ouverture = creerOuverture({section: plan.section, champ: decor.champ});
	const gestes = {
		pastille: creerGeste(SEUILS.pastille),
		repli: creerGeste(SEUILS.repli),
		titre: creerGeste(SEUILS.titre),
		chute: creerGeste(SEUILS.chute),
		six: creerGeste(SEUILS.six),
		retournes: SEUILS.retournes.map((seuil) => creerGeste(seuil)),
		envols: SEUILS.envols.map((seuil) => creerGeste(seuil)),
	};
	const tous = [gestes.pastille, gestes.repli, gestes.titre, gestes.chute, gestes.six, ...gestes.retournes, ...gestes.envols];
	const tuiles = creerTuiles({decor, rail, gestes});
	let departCarte = 60; // em sous sa place : la carte part du bas de l'écran
	let chuteCarte = 80; // em de sa place jusque sous le bas de l'écran
	let ti = -Infinity; // secondes de l'ouverture
	let arriveeOutils = -Infinity;
	placerTuiles(decor.etapes);

	// Lit la mise en page. Appelé quand la page ou la scène change de taille et quand une police arrive, jamais dans la
	// boucle.
	function mesurer() {
		const cadre = scene.getBoundingClientRect();
		const u = parseFloat(getComputedStyle(scene).fontSize);
		if (!(u > 0) || !(cadre.width > 0)) return;
		const forme = getComputedStyle(scene).getPropertyValue('--ent-forme').trim();
		const pastille = {y: decor.pastille.offsetTop / u, hauteur: decor.pastille.offsetHeight / u};
		const largeurCarte = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--carte-lien-largeur'));
		if (!(largeurCarte > 0)) return;
		const composition = composer({largeur: cadre.width / u, hauteur: cadre.height / u, pastille, nom: forme, largeurCarte});
		decor.placer(composition);
		const {carte} = composition;
		const bas = (window.innerHeight - cadre.top) / u + SOUS_ECRAN;
		departCarte = Math.max(30, bas - carte.y);
		chuteCarte = Math.max(30, bas - carte.y);
		const cibles = decor.etapes.map((etape) => rail.cible?.(etape.rang + 1) ?? null);
		const grille = placerTuiles(decor.etapes, {cadre, zone: texte.mesurer(), u});
		// Chaque tuile part de la rangée du haut, où elle est montée quand celles du dessus sont parties (tuiles.js).
		const departs = decor.etapes.map((etape) => ({place: {...etape.place, y: etape.place.y - etape.rangee * grille.pas.y}}));
		tuiles.mesurer({
			vols: mesurerVols({etapes: departs, cibles, cadre, u, largeurEcran: document.documentElement.clientWidth}),
			centre: {x: carte.x + carte.largeur / 2, y: carte.y + carte.hauteur / 2},
			jusquEnBas: bas - carte.y,
			forme: grille,
		});
	}
	document.fonts?.addEventListener('loadingdone', mesurer);

	function image(etat) {
		const {t, fige} = etat;
		// À plat, la scène reste sur son premier tableau : la pastille, la carte dépliée, les outils. Rien d'autre ne la
		// mesure alors (principal.js ne branche mesurer qu'en mode vivant), et image n'est appelée qu'au départ et à
		// l'arrivée des outils, jamais dans une boucle : elle mesure elle-même. Sans cela, la carte restait au coin de la
		// scène, sur la pastille, et les outils sans place.
		if (fige) mesurer();
		const vue = {p: fige ? 0 : etat.p, t, fige};
		for (const g of tous) g.suivre(vue);
		ti = ouverture.image({dt: etat.dt, p: vue.p, fige, suivant: gestes.pastille.ecoule > 0});
		const flotte = (graine) => (fige ? {x: 0, y: 0} : flottement(t, graine));

		// L'en-tête de la carte arrive du bas de l'écran, vite, puis claque en se posant ; la pastille en reçoit la
		// secousse.
		const vole = adoucie(avancee(ti - OUVERTURE.carte, 0, CARTE_VOL));
		const claque = bosse(ti - OUVERTURE.carte - CARTE_VOL + CLAQUE.montee, CLAQUE.montee, RESSORTS.claque);

		const bascule = gestes.pastille.part((s) => acceleree(avancee(s, 0, PASTILLE)));
		const fp = flotte(1);
		poser(
			decor.pastille,
			`${PERSPECTIVE} translate3d(${n(fp.x)}px, calc(${n(fp.y)}px - ${n(bascule * BASCULE_PASTILLE.levee + claque * CLAQUE.pastille)}em), 0) rotateX(${n(bascule * BASCULE_PASTILLE.angle)}deg)`,
			bascule >= 1 ? 0 : 1,
		);

		// La carte : son corps se déplie à l'ouverture et se replie au premier geste ; son en-tête reste au milieu des outils
		// jusqu'à ce que la première tuile se retourne, puis tombe hors de l'écran. La scène n'est jamais vide entre les
		// deux.
		const replie = gestes.repli.part((s) => adoucie(avancee(s, 0, REPLI.corps)));
		const tombe = gestes.retournes[0].part((s) => acceleree(avancee(s, 0, REPLI.chute)));
		const deplie = adoucie(avancee(ti, OUVERTURE.deplie, OUVERTURE.deplie + DEPLIE)) * (1 - replie);
		decor.lien.poser({deplie, ouverture: Math.max(0, ressort(ti - OUVERTURE.cadenas, RESSORTS.claque))});
		const fc = flotte(2);
		const y = (1 - vole) * departCarte + tombe * chuteCarte;
		poser(
			decor.carte,
			`translate3d(${n(fc.x)}px, calc(${n(fc.y)}px + ${n(y)}em), 0) rotate(${n(tombe * REPLI.tourne)}deg) scale(${n(1 + CLAQUE.elargit * claque, 4)}, ${n(1 - CLAQUE.ecrase * claque, 4)})`,
			ti >= OUVERTURE.carte && tombe < 1 ? 1 : 0,
		);

		// Les outils partent de derrière la carte à leur heure, ou dès leur arrivée si elle est passée.
		const liberee = tuiles.image(vue, fige ? Infinity : ti - Math.max(OUVERTURE.outils, arriveeOutils), flotte);
		texte.image(vue, gestes.titre, gestes.six, liberee, douce(avancee(vue.p, ...APPROCHE)));
	}

	return {
		image,
		mesurer,
		// Hors de l'écran, l'en-tête laisse dans le rail les six chiffres rangés. L'instant « -Infinity » dit au rail
		// que ce n'est pas un événement : pas de sursaut.
		sortir() {
			decor.etapes.forEach((etape) => rail.chiffre?.(etape.rang + 1, true, -Infinity));
		},
		// Les outils arrivent avec les données : ceux que la vidéo nomme d'abord. Ils se déploient dès leur arrivée si
		// l'ouverture est déjà passée.
		poserOutils(outils) {
			decor.poserOutils(choisirEntourage(outils));
			arriveeOutils = ti;
		},
	};
}
