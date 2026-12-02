// Les six étapes : la ligne des liens sous chaque scène (le compte de ses outils, lus dans outils.json par leur champ
// « etapes ») et sa scène.
import {outilsDeLEtape} from '../donnees/outils.js';
import {el} from '../pieces/element.js';
import {monterScene} from './registre.js';

// Le lien vers les outils de l'étape : écrit dans index.html (sans JavaScript, il mène au catalogue, qui renvoie au
// tableau sur GitHub), il prend ici leur nombre et ouvre le catalogue réduit à l'étape. Sans aucun outil pour l'étape
// (fichier vide), il garde son texte et son adresse : « 0 outil » ou un catalogue réduit à rien ne diraient rien.
function garnirLienOutils(lien, etape, outils, voirEtape) {
	const nombre = outils.length;
	if (!nombre) return;
	lien.replaceChildren(nombre > 1 ? `Les ${nombre} outils de l'étape` : "L'outil de l'étape", el('span', {classe: 'masque', texte: ` ${etape}, dans le catalogue`}));
	lien.addEventListener('click', (evenement) => {
		evenement.preventDefault();
		voirEtape(etape);
	});
}

// sections : les sections d'étape ; voirEtape(numero) : montre dans le catalogue les outils d'une étape. Rend, pour
// chaque étape, l'acteur de sa scène (voir registre.js).
export async function garnirEtapes(sections, donnees, voirEtape) {
	return Promise.all(
		sections.map(async (section) => {
			const etape = Number(section.dataset.etape);
			const outils = outilsDeLEtape(donnees, etape);
			garnirLienOutils(section.querySelector('[data-outils-etape]'), etape, outils, voirEtape);
			const scene = await monterScene({racine: section.querySelector('[data-scene]'), etape, outils, donnees});
			return {section, etape, scene};
		}),
	);
}
