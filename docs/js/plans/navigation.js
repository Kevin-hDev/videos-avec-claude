// Arriver sur un plan épinglé. Le haut de son conteneur est le début de son volet d'entrée : un lien, le rail, le
// clavier ou une adresse avec « # » doivent arriver à sa position de repos, plan posé. La marge d'ancre de
// styles/plans.css y mène le navigateur tout seul ; ce module ajoute le défilement doux des liens, l'adresse tenue à
// jour, et le plan rogné qui reçoit le focus. Le défilement reste celui du navigateur.
import {allerA} from '../moteur/defilement.js';

// Un navigateur d'avant 2022 ne connaît pas « :focus-visible » : chez lui, tout focus compte comme venu du clavier.
const AU_CLAVIER = CSS.supports('selector(:focus-visible)') ? ':focus-visible' : ':focus';

export function brancherNavigation(controleur) {
	const parId = new Map(controleur.plans.map((plan) => [plan.section.id, plan]));
	const planDe = (adresse) => parId.get(decodeURIComponent(adresse.slice(1))) ?? null;
	const pose = (plan) => !plan.hors && plan.etat.entree >= 1 && plan.etat.sortie <= 0;

	document.addEventListener('click', (evenement) => {
		const lien = evenement.target.closest?.('a[href^="#"]');
		if (!lien || evenement.defaultPrevented || evenement.metaKey || evenement.ctrlKey) return;
		const plan = planDe(lien.getAttribute('href'));
		if (!plan) return;
		evenement.preventDefault();
		history.pushState(null, '', lien.getAttribute('href'));
		allerA(controleur.repos(plan));
	});

	// Au clavier, le focus peut tomber dans un plan rogné (il reste atteignable exprès) : la page vient sur lui.
	document.addEventListener('focusin', (evenement) => {
		const cible = evenement.target;
		if (!(cible instanceof Element) || !cible.matches(AU_CLAVIER)) return;
		const section = cible.closest('[data-plan]');
		const plan = section ? parId.get(section.id) : null;
		if (plan && !pose(plan)) allerA(controleur.repos(plan), false);
	});

	const suivreAdresse = () => {
		const plan = location.hash.length > 1 ? planDe(location.hash) : null;
		if (plan) allerA(controleur.repos(plan), false);
	};
	window.addEventListener('hashchange', suivreAdresse);
	suivreAdresse();
}

// Un lien vers l'adresse où l'on est déjà ne déclenche pas « hashchange » : le navigateur saute à l'ancre, mais ce qui
// suit l'adresse (la fiche d'un outil, js/catalogue) ne réagit pas au second clic sur un même nom. Le changement est
// rejoué pour tous ces modules à la fois, avec ou sans mouvement, et après le clic comme le fait le navigateur : le
// clic hors d'une fiche ouverte la referme d'abord (js/catalogue/carte.js), l'adresse la rouvre ensuite. Un clic déjà
// pris en charge (un plan, ci-dessus) n'est pas rejoué.
export function rejouerLaMemeAdresse() {
	document.addEventListener('click', (evenement) => {
		const lien = evenement.target.closest?.('a[href^="#"]');
		if (!lien || evenement.metaKey || evenement.ctrlKey || lien.getAttribute('href') !== location.hash) return;
		setTimeout(() => {
			if (!evenement.defaultPrevented) window.dispatchEvent(new HashChangeEvent('hashchange', {oldURL: location.href, newURL: location.href}));
		});
	});
}
