// La seule boucle requestAnimationFrame de la page. Chaque abonné reçoit le temps (secondes) et l'écart depuis l'image
// précédente. La boucle s'arrête quand l'onglet est caché et quand plus personne n'est abonné.

const abonnes = new Set();
let demande = 0;
let dernier = 0;

function image(maintenant) {
	demande = 0;
	const t = maintenant / 1000;
	const dt = dernier ? Math.min(0.1, t - dernier) : 0;
	dernier = t;
	for (const abonne of abonnes) {
		try {
			abonne(t, dt);
		} catch (erreur) {
			// Un abonné en panne est retiré pour ne pas répéter son erreur à chaque image ; l'erreur reste visible.
			abonnes.delete(abonne);
			console.error('Animation arrêtée après une erreur :', erreur);
		}
	}
	planifier();
}

function planifier() {
	if (!demande && abonnes.size > 0 && !document.hidden) demande = requestAnimationFrame(image);
}

document.addEventListener('visibilitychange', () => {
	dernier = 0;
	planifier();
});

// Abonne une fonction à chaque image ; rend la fonction qui la désabonne.
export function abonner(fonction) {
	abonnes.add(fonction);
	planifier();
	return () => abonnes.delete(fonction);
}

export const maintenant = () => performance.now() / 1000;
