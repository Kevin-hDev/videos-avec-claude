// Le rail des 6 étapes et son cadenas. Seul module à écrire dans l'élément .rail. Chaque segment se remplit avec le
// défilement de son étape et passe au vert quand elle est finie. Le cadenas reste fermé et noir pendant les six
// étapes, brille quand la sixième s'achève, et s'ouvre au milieu du volet vers le catalogue, en même temps que le
// cadenas géant : l'anse saute avec un petit dépassement, le vert monte dans le corps. Son état suit la hauteur de
// défilement (une page rechargée en plein catalogue le trouve ouvert) ; seul le geste se joue dans le temps.
import {adoucie, avancee, bosse, borner, ressort} from '../moteur/courbes.js';
import {CADENAS, COULEURS, DUREES, RESSORTS} from '../valeurs.js';

const SURSAUT = 0.22; // part d'agrandissement d'un segment qui vient de se valider
const MONTEE = 0.07; // secondes
const GESTE = 1.1; // secondes : au-delà, le geste du cadenas est fini et la feuille de style tient son état
const ANSE = {levee: 4, rotation: -28}; // l'anse ouverte, en unités du dessin et en degrés (styles/rail.css)
const DELAI_VERT = 0.06; // secondes

export function creerRail(controleur) {
	const rail = document.querySelector('.rail');
	const cadenas = rail.querySelector('.rail__cadenas');
	const dessin = cadenas.querySelector('.cadenas');
	const anse = dessin.querySelector('.cadenas__anse');
	const vert = dessin.querySelector('.cadenas__corps--ouvert');
	const anneau = rail.querySelector('.rail__anneau');
	const segments = [...rail.querySelectorAll('.rail__segment')].map((lien) => ({
		lien,
		barre: lien.querySelector('.rail__barre'),
		plein: lien.querySelector('.rail__plein'),
		chiffre: lien.querySelector('.rail__barre > .rail__chiffre'),
		plan: controleur.plans.find((plan) => plan.etape === Number(lien.dataset.etape)),
		part: -1,
		fini: null,
		courant: null,
		sursaut: -Infinity,
		chiffreVisible: null,
		cible: null,
	}));
	const portail = controleur.plans.find((plan) => plan.type === 'portail');
	const derniere = segments[segments.length - 1].plan;
	let ouvert = null;
	let geste = -Infinity;
	let brille = null;
	let eclat = -Infinity;
	let bande = null;

	// Où se trouve chaque segment à l'écran. Lu par offsetLeft/offsetTop, que les transformations ne faussent pas.
	function mesurer() {
		for (const segment of segments) {
			let x = 0;
			let y = 0;
			for (let e = segment.barre; e && e !== rail; e = e.offsetParent) {
				x += e.offsetLeft;
				y += e.offsetTop;
			}
			segment.cible = {x, y, largeur: segment.barre.offsetWidth, hauteur: segment.barre.offsetHeight, corps: parseFloat(getComputedStyle(segment.chiffre).fontSize)};
		}
	}

	function declencherEclat(t) {
		eclat = t;
	}

	// Le geste du cadenas, posé en style le temps qu'il dure ; ensuite la classe rail__cadenas--courant tient l'état.
	function jouerGeste(t) {
		const ecoule = t - geste;
		if (ecoule >= GESTE) {
			if (geste > -Infinity) {
				geste = -Infinity;
				anse.style.transform = '';
				vert.style.transform = '';
			}
			return;
		}
		const levee = ouvert ? ressort(ecoule, RESSORTS.elan) : 1 - ressort(ecoule, RESSORTS.pose);
		const plein = ouvert ? adoucie(avancee(ecoule, DELAI_VERT, DELAI_VERT + DUREES.valide)) : 1 - adoucie(avancee(ecoule, 0, DUREES.valide));
		anse.style.transform = `translateY(${(-ANSE.levee * levee).toFixed(2)}px) rotate(${(ANSE.rotation * levee).toFixed(2)}deg)`;
		vert.style.transform = `scaleY(${plein.toFixed(3)})`;
	}

	function suivre(plans, t, dt, y) {
		for (const segment of segments) {
			const {etat} = segment.plan;
			const part = etat.entree < 1 ? 0 : etat.p;
			if (part !== segment.part) {
				segment.part = part;
				segment.plein.style.transform = `scaleX(${part.toFixed(4)})`;
			}
			const fini = etat.p >= 1;
			if (fini !== segment.fini) {
				if (fini && segment.fini !== null) segment.sursaut = t;
				segment.fini = fini;
				segment.lien.classList.toggle('rail__segment--fini', fini);
			}
			const courant = etat.entree >= 0.5 && etat.sortie < 0.5;
			if (courant !== segment.courant) {
				segment.courant = courant;
				if (courant) segment.lien.setAttribute('aria-current', 'step');
				else segment.lien.removeAttribute('aria-current');
			}
			const ecoule = t - segment.sursaut;
			if (ecoule < 1.2) segment.barre.style.transform = `scale(${(1 + SURSAUT * bosse(ecoule, MONTEE, RESSORTS.claque)).toFixed(4)})`;
			else if (segment.sursaut > -Infinity) {
				segment.sursaut = -Infinity;
				segment.barre.style.transform = '';
			}
		}

		// Ouvert dès le milieu du volet vers le catalogue. Au premier passage (page qui démarre), l'état se pose sans
		// geste ; ensuite chaque franchissement joue le geste, et l'ouverture éclate.
		const veutOuvert = portail.etat.entree >= 0.5;
		if (veutOuvert !== ouvert) {
			if (ouvert !== null) {
				geste = t;
				if (veutOuvert) declencherEclat(t);
			}
			ouvert = veutOuvert;
			cadenas.classList.toggle('rail__cadenas--courant', ouvert);
		}
		jouerGeste(t);

		// Il brille, fermé, quand la sixième étape s'achève : la promesse est à portée.
		const veutBriller = !ouvert && derniere.etat.p >= CADENAS.seuilBrille;
		if (veutBriller !== brille) {
			if (veutBriller && brille !== null) declencherEclat(t);
			brille = veutBriller;
			if (!brille) dessin.style.filter = '';
		}
		if (brille) {
			const rayon = CADENAS.brilleRayon * (0.6 + 0.4 * Math.sin((2 * Math.PI * t) / CADENAS.brillePeriode));
			dessin.style.filter = `drop-shadow(0 0 ${(rayon * 0.3).toFixed(1)}px ${COULEURS.accent}) drop-shadow(0 0 ${rayon.toFixed(1)}px ${COULEURS.accent})`;
		}

		const depuis = t - eclat;
		if (depuis < 0.9) {
			const part = borner(depuis / 0.6);
			anneau.style.transform = `scale(${(0.45 + 1.25 * (1 - (1 - part) ** 3)).toFixed(3)})`;
			anneau.style.opacity = (0.95 * (1 - part)).toFixed(3);
			dessin.style.transform = `scale(${(1 + 0.3 * bosse(depuis, MONTEE, RESSORTS.claque)).toFixed(4)})`;
		} else if (eclat > -Infinity) {
			eclat = -Infinity;
			anneau.style.opacity = '';
			dessin.style.transform = '';
		}

		// Sur les plans épinglés rien ne défile sous le rail. Dès que le portail part avec la page, son texte passe
		// dessous : la bande revient à cet instant, et reste sous le catalogue.
		const avecBande = y > portail.fin;
		if (avecBande !== bande) {
			bande = avecBande;
			rail.classList.toggle('rail--sans-bande', !avecBande);
		}
	}

	controleur.suivre(suivre);

	return {
		mesurer,
		// La place d'un segment à l'écran : {x, y, largeur, hauteur, corps} en pixels. n de 1 à 6.
		cible: (n) => segments[n - 1].cible,
		// Le chiffre d'un segment : posé par la tuile d'étape qui vient s'y ranger (js/entete).
		chiffre(n, visible, t) {
			const segment = segments[n - 1];
			if (visible === segment.chiffreVisible) return;
			if (visible && segment.chiffreVisible === false) segment.sursaut = t;
			segment.chiffreVisible = visible;
			segment.chiffre.style.opacity = visible ? '' : '0';
		},
	};
}

// À plat (« moins de mouvement ») : le rail dit où l'on est, d'un état à l'autre, sans rien remplir ni animer. Les
// étapes passées sont vertes et cochées, l'étape en cours est pleine et cerclée, et le cadenas, fermé jusque-là,
// s'ouvre une fois les six étapes passées. La partie « en cours » est celle qui traverse le milieu de l'écran.
export function suivreRailAPlat() {
	const rail = document.querySelector('.rail');
	const segments = [...rail.querySelectorAll('.rail__segment')];
	const cadenas = rail.querySelector('.rail__cadenas');
	const parties = [...document.querySelectorAll('main > section')];
	const auMilieu = new Set();

	function peindre(partie) {
		const etape = Number(partie.dataset.etape) || 0;
		const etapesPassees = etape ? etape - 1 : partie.dataset.plan === 'entete' ? 0 : segments.length;
		segments.forEach((lien, rang) => {
			lien.classList.toggle('rail__segment--fini', rang < etapesPassees);
			if (rang + 1 === etape) lien.setAttribute('aria-current', 'step');
			else lien.removeAttribute('aria-current');
		});
		cadenas.classList.toggle('rail__cadenas--courant', etapesPassees === segments.length);
	}

	const observateur = new IntersectionObserver(
		(entrees) => {
			for (const entree of entrees) {
				if (entree.isIntersecting) auMilieu.add(entree.target);
				else auMilieu.delete(entree.target);
			}
			// Entre deux parties, aucune ne traverse le milieu : le rail garde ce qu'il disait.
			const partie = parties.find((candidate) => auMilieu.has(candidate));
			if (partie) peindre(partie);
		},
		{rootMargin: '-45% 0px -45% 0px'},
	);
	for (const partie of parties) observateur.observe(partie);
}
