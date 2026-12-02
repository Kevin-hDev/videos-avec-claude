// Seul lecteur de docs/outils.json, qui fait foi sur la liste des outils. Tout est vérifié ici, une fois, à l'entrée :
// passé ce module, une donnée est propre et le reste de la page ne la revérifie plus. La lecture est tolérante : un
// champ inconnu est ignoré, un champ facultatif absent vaut null, un outil invalide est écarté et signalé.

const ID = /^[a-z0-9-]{1,40}$/;
const COULEUR = /^#[0-9A-Fa-f]{6}$/;
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const GUIDE = /^guide\/[a-z0-9-]{1,60}\.md$/;
const OUTILS_MAX = 200;
const LISTE_MAX = 12;
const TEXTE_MAX = 1200;
const ADRESSE_MAX = 300;
const DELAI = 10000; // millisecondes

// cause : 'reseau' (fichier injoignable) ou 'format' (fichier illisible). Le catalogue en tire son message.
export class ErreurDonnees extends Error {
	constructor(cause, message) {
		super(message);
		this.name = 'ErreurDonnees';
		this.cause = cause;
	}
}

const texte = (valeur, max = TEXTE_MAX) => (typeof valeur === 'string' && valeur.trim() ? valeur.trim().slice(0, max) : null);

function adresse(valeur) {
	if (typeof valeur !== 'string' || valeur.length > ADRESSE_MAX) return null;
	try {
		const url = new URL(valeur);
		return url.protocol === 'https:' ? url.href : null;
	} catch {
		return null; // attendu : une adresse mal écrite, l'entrée qui la porte est écartée par l'appelant
	}
}

function liste(valeur, nom) {
	if (!Array.isArray(valeur) || valeur.length === 0 || valeur.length > LISTE_MAX) throw new ErreurDonnees('format', `« ${nom} » manque.`);
	return valeur.map((entree) => {
		const id = entree && ID.test(entree.id) ? entree.id : null;
		const libelle = entree ? texte(entree.nom, 60) : null;
		if (!id || !libelle) throw new ErreurDonnees('format', `Une entrée de « ${nom} » est invalide.`);
		return {id, nom: libelle, resume: texte(entree.resume, 200)};
	});
}

// Rend l'outil vérifié, ou la raison de son refus (une chaîne).
function outil(brut, listes) {
	if (!brut || typeof brut !== 'object') return 'entrée vide';
	if (!ID.test(brut.id)) return 'identifiant invalide';
	const nom = texte(brut.nom, 60);
	const role = texte(brut.role, 300);
	const lien = adresse(brut.lien);
	if (!nom) return `${brut.id} : nom absent`;
	if (!role) return `${brut.id} : rôle absent`;
	if (!lien) return `${brut.id} : lien officiel absent ou pas en https`;
	for (const [champ, connus] of [['categorie', listes.categories], ['statut', listes.statuts], ['tarif', listes.tarifs]]) {
		if (!connus.some((entree) => entree.id === brut[champ])) return `${brut.id} : ${champ} inconnu`;
	}
	const etapes = Array.isArray(brut.etapes) ? [...new Set(brut.etapes.filter((n) => Number.isInteger(n) && n >= 1 && n <= 6))].sort() : [];
	const liens = (Array.isArray(brut.liens) ? brut.liens.slice(0, 6) : [])
		.map((entree) => ({nom: entree ? texte(entree.nom, 60) : null, url: entree ? adresse(entree.url) : null}))
		.filter((entree) => entree.nom && entree.url);
	return {
		id: brut.id,
		nom,
		role,
		lien,
		liens,
		etapes,
		categorie: brut.categorie,
		statut: brut.statut,
		tarif: brut.tarif,
		detail: texte(brut.detail),
		prix: texte(brut.prix, 400),
		licence: texte(brut.licence, 400),
		note: texte(brut.note, 600),
		logo: typeof brut.logo === 'string' && ID.test(brut.logo) ? brut.logo : null,
		couleur: typeof brut.couleur === 'string' && COULEUR.test(brut.couleur) ? brut.couleur : null,
		guide: typeof brut.guide === 'string' && GUIDE.test(brut.guide) ? brut.guide : null,
		verifieLe: typeof brut.verifie_le === 'string' && DATE.test(brut.verifie_le) ? brut.verifie_le : null,
	};
}

function verifier(brut) {
	if (!brut || typeof brut !== 'object' || !Array.isArray(brut.outils)) throw new ErreurDonnees('format', 'La liste « outils » manque.');
	const listes = {
		categories: liste(brut.categories, 'categories'),
		statuts: liste(brut.statuts, 'statuts'),
		tarifs: liste(brut.tarifs, 'tarifs'),
	};
	const outils = [];
	const ecartes = [];
	const vus = new Set();
	for (const entree of brut.outils.slice(0, OUTILS_MAX)) {
		const resultat = outil(entree, listes);
		if (typeof resultat === 'string') ecartes.push(resultat);
		else if (vus.has(resultat.id)) ecartes.push(`${resultat.id} : identifiant en double`);
		else {
			vus.add(resultat.id);
			outils.push(resultat);
		}
	}
	if (brut.outils.length > OUTILS_MAX) ecartes.push(`${brut.outils.length - OUTILS_MAX} outil(s) au-delà de la limite de ${OUTILS_MAX}`);
	const dates = outils.map((o) => o.verifieLe).filter(Boolean).sort();
	return {...listes, outils, ecartes, depot: adresse(brut.depot), verifieLe: dates.length ? dates[dates.length - 1] : null};
}

async function lire() {
	const arret = new AbortController();
	const minuterie = setTimeout(() => arret.abort(), DELAI);
	let reponse;
	try {
		reponse = await fetch(new URL('../../outils.json', import.meta.url), {signal: arret.signal, cache: 'no-cache'});
	} catch (erreur) {
		throw new ErreurDonnees('reseau', `outils.json injoignable : ${erreur.message}`);
	} finally {
		clearTimeout(minuterie);
	}
	if (!reponse.ok) throw new ErreurDonnees('reseau', `outils.json : réponse ${reponse.status}`);
	let brut;
	try {
		brut = await reponse.json();
	} catch (erreur) {
		throw new ErreurDonnees('format', `outils.json n'est pas du JSON : ${erreur.message}`);
	}
	return verifier(brut);
}

let lecture = null;

// Une seule lecture pour toute la page ; « relire » en force une nouvelle (bouton « Réessayer » du catalogue).
export function chargerOutils({relire = false} = {}) {
	if (!lecture || relire) lecture = lire();
	return lecture;
}

export const outilsDeLEtape = (donnees, etape) => donnees.outils.filter((o) => o.etapes.includes(etape));
