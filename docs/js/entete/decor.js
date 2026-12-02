// Les objets de la scène d'ouverture : le champ où s'écrit le commentaire et la pastille « GIVE ME MORE » (déjà dans
// index.html, où ils jouent en CSS dès la première image), la carte « le lien » (js/pieces/carteLien.js), les tuiles
// d'outils autour d'elle, puis les six tuiles d'étape. Une tuile d'étape a deux faces : son dos est la tuile d'outil
// qu'elle remplace, sa face porte son chiffre et son nom. Ce module fabrique et pose les places ;
// js/entete/composition.js et places.js disent où, js/entete/entete.js fait bouger.
import {creerTuileOutil} from '../pieces/cartes.js';
import {creerCarteLien, ENTOURAGE} from '../pieces/carteLien.js';
import {el} from '../pieces/element.js';

const enEm = (valeur) => `${valeur.toFixed(2)}em`;

function creerTuilesEtape(noms) {
	return noms.map((nom, rang) => {
		const dos = el('span', {classe: 'ent-etape__dos'});
		const fond = el('span', {classe: 'ent-etape__fond'});
		const chiffre = el('span', {classe: 'ent-etape__chiffre', texte: String(rang + 1)});
		const libelle = el('span', {classe: 'ent-etape__nom', texte: nom});
		const face = el('span', {classe: 'ent-etape__face'}, [fond, chiffre, el('span', {classe: 'ent-etape__cache'}, [libelle])]);
		const element = el('div', {classe: 'ent-etape'}, [dos, face]);
		// La place est posée par places.js à chaque mesure ; ces valeurs ne servent qu'avant la première.
		return {element, dos, face, fond, chiffre, libelle, rang, avecDos: false, place: {x: 0, y: 0, largeur: 28, hauteur: 30}};
	});
}

// noms : le nom court de chaque étape, lu dans index.html (data-court).
export function creerDecor(scene, noms) {
	const champ = scene.querySelector('.ent-commentaire');
	const pastille = scene.querySelector('.ent-pastille');
	if (!champ || !pastille) throw new Error("index.html : le champ ou la pastille de l'en-tête manque.");
	const lien = creerCarteLien();
	const carte = el('div', {classe: 'ent-carte'}, [lien.element]);
	const cadreOutils = el('div', {classe: 'ent-outils'});
	const etapes = creerTuilesEtape(noms);
	// Derrière tout, les outils ; puis la carte ; devant, les tuiles d'étape, posées de la sixième à la première :
	// celle qui part la première vers le rail passe ainsi par-dessus les autres.
	scene.prepend(cadreOutils);
	scene.append(carte, ...etapes.map((etape) => etape.element).reverse());

	const outils = [];
	let places = [];

	function placerOutil(outil) {
		const place = places[outil.rang];
		outil.place = place ?? null;
		outil.element.hidden = !place;
		if (!place) return;
		Object.assign(outil.element.style, {left: enEm(place.x), top: enEm(place.y)});
		outil.element.style.setProperty('--ent-cote', enEm(place.cote));
	}

	return {
		champ,
		pastille,
		lien,
		carte,
		etapes,
		outils,
		// composition : ce que rend composition.js. La carte prend sa taille par sa police, posée sur elle et non sur sa
		// place : la place se compte en em de la scène.
		placer(composition) {
			const {x, y, echelle} = composition.carte;
			Object.assign(carte.style, {left: enEm(x), top: enEm(y)});
			lien.element.style.fontSize = `${echelle}em`;
			places = composition.outils;
			outils.forEach(placerOutil);
			lien.mesurer();
		},
		// Les tuiles d'outils arrivent avec les données, choisies par carteLien.js. Les six premières deviennent le dos
		// des tuiles d'étape.
		poserOutils(liste) {
			for (const donnee of liste.slice(outils.length, ENTOURAGE)) {
				const rang = outils.length;
				const element = el('div', {classe: 'ent-outil'}, [creerTuileOutil(donnee, {nom: false})]);
				cadreOutils.append(element);
				const outil = {element, rang, place: null};
				outils.push(outil);
				placerOutil(outil);
				const etape = etapes[rang];
				if (etape) {
					etape.dos.replaceChildren(creerTuileOutil(donnee, {nom: false}));
					etape.avecDos = true;
				}
			}
		},
	};
}
