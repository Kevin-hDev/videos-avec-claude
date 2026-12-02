// Le menu flottant d'un filtre à un seul choix (catégorie, étape). Ce n'est pas un composant du système : il suit
// le thème, se pilote au clavier (flèches, Début, Fin, Entrée, Échap) et vit dans la couche fixe de la page, hors de
// tout conteneur qui le rognerait. Il reste entièrement dans l'écran : s'il est trop haut, c'est lui qui défile.
import {abonner, maintenant} from '../moteur/boucle.js';
import {adoucie, avancee, ressort} from '../moteur/courbes.js';
import {el} from '../pieces/element.js';
import {DUREES, RESSORTS} from '../valeurs.js';

const ECART = 6; // pixels entre le bouton et le menu
const BORD = 8; // pixels gardés avec les bords de l'écran
const ARRIVEE = 0.45; // secondes
const DEPLIE = DUREES.bloc;

// options : [{id, nom, detail}] ; choisi : l'id coché ; quandChoisi(id) ; quandFerme().
export function ouvrirMenu({ancre, etiquette, options, choisi, quandChoisi, quandFerme}) {
	const couche = document.querySelector('[data-couche]');
	const boutons = options.map((option) =>
		el('button', {classe: 'menu__option', type: 'button', role: 'menuitemradio', 'aria-checked': String(option.id === choisi), tabindex: '-1', 'data-id': option.id ?? ''}, [
			el('span', {classe: 'menu__coche', 'aria-hidden': 'true'}),
			el('span', {classe: 'menu__nom', texte: option.nom}),
			el('span', {classe: 'menu__detail', texte: option.detail}),
		]),
	);
	const menu = el('div', {classe: 'menu', role: 'menu', 'aria-label': etiquette}, boutons);
	couche.append(menu);

	let enBas = true;

	// Lu ici, à l'ouverture et quand la page bouge : jamais dans la boucle.
	function placer() {
		const rect = ancre.getBoundingClientRect();
		const largeur = menu.offsetWidth;
		const dessous = window.innerHeight - rect.bottom - ECART - BORD;
		const dessus = rect.top - ECART - BORD;
		enBas = dessous >= Math.min(menu.scrollHeight, 220) || dessous >= dessus;
		menu.style.maxHeight = `${Math.max(120, enBas ? dessous : dessus)}px`;
		menu.style.left = `${Math.min(Math.max(BORD, rect.left), Math.max(BORD, window.innerWidth - largeur - BORD))}px`;
		menu.style.top = enBas ? `${rect.bottom + ECART}px` : '';
		menu.style.bottom = enBas ? '' : `${window.innerHeight - rect.top + ECART}px`;
		menu.style.transformOrigin = enBas ? '24px 0' : '24px 100%';
	}

	// Le menu se déplie depuis son bouton : son bord libre descend (ou monte) derrière un cache, sans transparence.
	const depart = maintenant();
	const finArrivee = abonner((t) => {
		const part = ressort(t - depart, RESSORTS.elan);
		const cache = `${(Math.max(0, 1 - adoucie(avancee(t, depart, depart + DEPLIE))) * 100).toFixed(1)}%`;
		menu.style.transform = `scale(${(0.96 + 0.04 * part).toFixed(4)})`;
		menu.style.clipPath = enBas ? `inset(0 0 ${cache} 0 round var(--rayon-carte))` : `inset(${cache} 0 0 0 round var(--rayon-carte))`;
		if (t - depart > ARRIVEE) {
			menu.style.transform = '';
			menu.style.clipPath = '';
			finArrivee();
		}
	});

	let ouvert = true;
	function fermer(rendreFocus) {
		if (!ouvert) return;
		ouvert = false;
		finArrivee();
		document.removeEventListener('pointerdown', dehors, true);
		window.removeEventListener('scroll', placer);
		window.removeEventListener('resize', placer);
		menu.remove();
		ancre.setAttribute('aria-expanded', 'false');
		if (rendreFocus) ancre.focus();
		quandFerme();
	}
	function dehors(evenement) {
		if (!menu.contains(evenement.target) && !ancre.contains(evenement.target)) fermer(false);
	}

	const viser = (rang) => boutons[(rang + boutons.length) % boutons.length].focus();
	menu.addEventListener('keydown', (evenement) => {
		const rang = boutons.indexOf(document.activeElement);
		const touches = {ArrowDown: () => viser(rang + 1), ArrowUp: () => viser(rang - 1), Home: () => viser(0), End: () => viser(-1), Escape: () => fermer(true)};
		if (evenement.key === 'Tab') return fermer(false);
		if (!touches[evenement.key]) return;
		evenement.preventDefault();
		touches[evenement.key]();
	});
	menu.addEventListener('click', (evenement) => {
		const bouton = evenement.target.closest('.menu__option');
		if (!bouton) return;
		quandChoisi(bouton.dataset.id || null);
		fermer(true);
	});
	document.addEventListener('pointerdown', dehors, true);
	window.addEventListener('scroll', placer, {passive: true});
	window.addEventListener('resize', placer);

	ancre.setAttribute('aria-expanded', 'true');
	placer();
	(boutons.find((bouton) => bouton.getAttribute('aria-checked') === 'true') ?? boutons[0]).focus({preventScroll: true});
	return {fermer};
}
