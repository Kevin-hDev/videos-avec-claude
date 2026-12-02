// L'arrêt en plein passage. Quand le visiteur cesse de défiler pendant qu'un chiffre géant ou le cadenas couvre
// l'écran, la page glisse d'elle-même jusqu'à un plan posé, au lieu de laisser le volet figé à mi-écran (critique du
// 02/12). Elle glisse dans le sens où le visiteur allait, et non vers le plan le plus proche : à la molette cran par
// cran, ou par petits coups de doigt, chaque arrêt tomberait avant la moitié du passage et la page le ramènerait en
// arrière à chaque fois, sans qu'il puisse jamais passer. En avant, elle s'arrête là où mènent le rail et les liens
// (controleur.repos) ; en arrière, sur la fin du plan qui partait.
//
// Le glissement est mené ici, image par image, et non confié au défilement doux du navigateur : Chrome ne l'arrête
// pas sous la molette et avale le cran du visiteur (essai du 02/12). Ainsi, au moindre geste (molette, doigt, bouton,
// touche), la page cesse simplement d'être menée, et le geste du visiteur s'applique seul. Rien ne part tant qu'un
// doigt ou un bouton est posé sur la page, ni après une touche du clavier, où le visiteur avance à son pas (une
// flèche, une page). Ce module n'existe qu'en mode vivant : à plat, rien ne passe.
import {borner, douce, melanger} from '../moteur/courbes.js';
import {allerA} from '../moteur/defilement.js';
import {ARRET} from '../valeurs.js';

export function ramenerAuxPlans(controleur) {
	let dernier = null; // la dernière position vue par la boucle
	let sens = 1; // celui du dernier mouvement du visiteur : 1 vers le bas de la page, -1 vers le haut
	let immobileDepuis = 0;
	let doigts = 0;
	let bouton = false; // souris ou stylet enfoncé (la barre de défilement tirée, par exemple)
	let clavier = false;
	let glissement = null; // {de, vers, depuis}

	const geste = () => {
		clavier = false;
		glissement = null;
	};
	const ecouter = (noms, fonction) => {
		for (const nom of noms) window.addEventListener(nom, fonction, {passive: true, capture: true});
	};
	ecouter(['wheel'], (evenement) => {
		geste();
		if (evenement.deltaY) sens = Math.sign(evenement.deltaY);
	});
	// Au doigt, le pointeur est annulé dès que le défilement démarre : seuls les évènements touch disent quand le
	// doigt quitte l'écran.
	ecouter(['touchstart', 'touchend', 'touchcancel'], (evenement) => {
		doigts = evenement.touches.length;
		if (evenement.type === 'touchstart') geste();
	});
	ecouter(['pointerdown'], (evenement) => {
		if (evenement.pointerType === 'touch') return;
		bouton = true;
		geste();
	});
	// Un bouton relâché hors de la fenêtre n'envoie pas de pointerup : le premier mouvement sans bouton le dit.
	ecouter(['pointerup', 'pointercancel', 'pointermove'], (evenement) => {
		if (evenement.pointerType !== 'touch' && !evenement.buttons) bouton = false;
	});
	ecouter(['keydown'], () => {
		clavier = true;
		glissement = null;
	});

	controleur.suivre((plans, t, _dt, y) => {
		if (glissement) {
			const part = borner((t - glissement.depuis) / ARRET.duree);
			allerA(melanger(glissement.de, glissement.vers, douce(part)), false);
			if (part >= 1) {
				dernier = glissement.vers;
				immobileDepuis = t;
				glissement = null;
			}
			return;
		}
		if (y !== dernier) {
			if (dernier !== null) sens = Math.sign(y - dernier);
			dernier = y;
			immobileDepuis = t;
			return;
		}
		if (doigts > 0 || bouton || clavier || t - immobileDepuis < ARRET.attente) return;
		const plan = plans.find((candidat) => candidat.rang > 0 && candidat.etat.entree > 0 && candidat.etat.entree < 1);
		if (!plan) return;
		// En arrière, un pixel avant le passage, arrondi vers le bas : allerA arrondit, et un demi-pixel de trop
		// laisserait le volet allumé.
		glissement = {de: y, vers: sens > 0 ? Math.ceil(controleur.repos(plan)) : Math.floor(plan.haut) - 1, depuis: t};
	});
}
