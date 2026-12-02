// Le démarrage de la page. Deux modes, décidés avant la première image (index.html) : « vivant », plans épinglés et
// scènes qui suivent le défilement ; « à plat », quand le visiteur a demandé moins de mouvement : mêmes contenus,
// chaque scène posée dans son état final, aucune boucle.
import {creerCatalogue} from './catalogue/catalogue.js';
import {chargerLogos} from './donnees/logos.js';
import {chargerOutils} from './donnees/outils.js';
import {creerEntete} from './entete/entete.js';
import {garnirEtapes} from './etapes/etapes.js';
import {creerPortail} from './etapes/portail.js';
import {brancherFin, garnirFin} from './fin/fin.js';
import {animerFond} from './fond.js';
import {maintenant} from './moteur/boucle.js';
import {ramenerAuxPlans} from './plans/arret.js';
import {suivreEchelles} from './plans/echelle.js';
import {brancherNavigation, rejouerLaMemeAdresse} from './plans/navigation.js';
import {creerPlans} from './plans/plans.js';
import {creerTitrePlan} from './plans/titre.js';
import {creerRail, suivreRailAPlat} from './rail/rail.js';

const racine = document.documentElement;
const vivant = racine.classList.contains('vivant');
// L'état donné une seule fois à chaque scène quand rien ne bouge (voir js/etapes/registre.js).
const FIGE = Object.freeze({p: 1, t: 0, dt: 0, entree: 1, sortie: 0, vitesse: 0, fige: true});
const RAIL_A_PLAT = {mesurer() {}, cible: () => null, chiffre() {}};

const sectionsEtapes = [...document.querySelectorAll('[data-plan="etape"]')];
// Le numéro et le nom court de chaque étape, écrits une seule fois : dans index.html.
const etapes = sectionsEtapes.map((section) => ({numero: Number(section.dataset.etape), nom: section.dataset.court}));

function demarrer() {
	const sectionEntete = document.querySelector('[data-plan="entete"]');
	const noms = etapes.map((etape) => etape.nom);
	const scenes = [...document.querySelectorAll('[data-scene]')];
	rejouerLaMemeAdresse();

	if (!vivant) {
		const entete = creerEntete({plan: {section: sectionEntete, plateau: sectionEntete.querySelector('.plan__plateau')}, rail: RAIL_A_PLAT, noms});
		entete.image(FIGE);
		suivreEchelles(scenes);
		suivreRailAPlat();
		return {
			entete,
			jouer: (_section, acteur) => acteur.image(FIGE),
			rafraichir: () => entete.image(FIGE),
		};
	}

	const controleur = creerPlans();
	const planDe = new Map(controleur.plans.map((plan) => [plan.section, plan]));
	const rail = creerRail(controleur);
	const entete = creerEntete({plan: controleur.plans[0], rail, noms});
	controleur.jouer(controleur.plans[0], entete);
	for (const plan of controleur.plans.slice(1)) controleur.jouer(plan, creerTitrePlan(plan));
	controleur.apresMesure(rail.mesurer);
	controleur.apresMesure(entete.mesurer);
	suivreEchelles(scenes, controleur.mesurer);
	controleur.demarrer();
	brancherNavigation(controleur);
	ramenerAuxPlans(controleur);
	animerFond();
	return {
		entete,
		jouer: (section, acteur) => controleur.jouer(planDe.get(section), acteur),
		rafraichir() {},
	};
}

// Tout ce qui attend outils.json. Un échec n'a rien garni : « Réessayer », dans le catalogue, relance tout d'ici.
async function garnir(page, catalogue, relire = false) {
	let donnees;
	try {
		donnees = await chargerOutils({relire});
	} catch (erreur) {
		console.error('outils.json illisible :', erreur);
		catalogue.echouer(erreur, () => garnir(page, catalogue, true));
		return;
	}
	await chargerLogos(donnees.outils.map((outil) => outil.logo).filter(Boolean));
	catalogue.afficher(donnees);
	garnirFin(donnees, {anime: vivant, voirTarif: catalogue.voirTarif});
	page.entete.poserOutils(donnees.outils, maintenant());
	page.rafraichir();
	const sectionPortail = document.querySelector('[data-plan="portail"]');
	page.jouer(sectionPortail, creerPortail(sectionPortail, donnees));
	for (const {section, scene} of await garnirEtapes(sectionsEtapes, donnees, catalogue.voirEtape)) page.jouer(section, scene);
}

const page = demarrer();
const catalogue = creerCatalogue({anime: vivant, etapes});
brancherFin({anime: vivant});
racine.classList.add('pret');
garnir(page, catalogue).catch((erreur) => console.error('La page est restée sans ses outils :', erreur));
