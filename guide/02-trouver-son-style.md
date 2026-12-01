# Étape 2 : trouver les vidéos qui marchent dans ta niche

Avant de choisir un style, tu regardes ce qui fonctionne déjà chez les autres. La skill `outliers` le fait pour toi : elle compare chaque vidéo d'un compte à la médiane des vues de ce même compte, et garde celles qui font au moins 3 fois mieux.

*Pourquoi la médiane du compte et pas le nombre de vues : 50 000 vues sont un échec pour un compte de 2 millions d'abonnés et un énorme succès pour un compte de 5 000. Comparer chaque vidéo à son propre compte rend un petit et un gros compte comparables.* (Explication tirée de la skill elle-même.)

## Ce qu'il te faut

- Claude Code, Treg connecté et yt-dlp ([étape 1](01-installer-les-outils.md)) ;
- la skill `outliers` installée ([skills/melvynx/](../skills/melvynx/README.md)) ;
- un peu de solde sur Treg. La skill estime une page de vidéos à environ 0,001 $ ; Treg affiche le prix réel avant chaque appel.

## 1. Ouvre Claude dans ton projet

Dans un terminal ouvert dans ton dossier de projet :

```powershell
claude
```

## 2. Lance la recherche

Avec des comptes que tu connais déjà :

> /outliers @compte1 @compte2 tiktok:compte3

Sans compte de départ, en lui décrivant ta niche :

> Utilise la skill outliers. Ma niche : les recettes en moins de 10 minutes, en français. Trouve des comptes TikTok et Instagram de cette niche, puis sors-moi leurs vidéos qui font au moins 3 fois la médiane de leur compte. Annonce-moi le prix total avant de lancer les lectures.

Tu remplaces la niche par la tienne. Sans compte de départ, la skill part de tes propres vidéos (elle trouve ton compte dans les connexions de Treg, ou tu lui donnes son nom) et se construit une liste de concurrents dans `video-agent/competitors.json`.

## 3. Garde les vidéos montées comme tu voudrais monter les tiennes

Le classement est rangé dans `video-agent/outliers/`. Tu demandes ensuite :

> Dans ce classement, garde les vidéos qui ont l'air montées en code, comme le ferait Claude : motion design, texte animé, aucune personne filmée. Ajoute celles que je te donne en lien : `<lien1>` `<lien2>`. Donne-moi les 5 meilleures avec leur lien et ce qui les fait marcher, en une ligne chacune.

Tu peux aussi lui donner directement des vidéos qui te plaisent, sans passer par le classement.

## 4. Vérifie

- Le fichier du classement existe dans `video-agent/outliers/`, avec pour chaque vidéo ses vues, la médiane de son compte et le rapport entre les deux.
- La skill a aussi écrit 5 idées de scripts dans `video-agent/scripts/` : tu les gardes pour l'étape 4.
- Tu regardes ce que la recherche a coûté :

  ```powershell
  & "$env:USERPROFILE\outils\treg\Scripts\treg.exe" balance
  ```

## Bon à savoir

- Un compte qui a moins de 10 vidéos sur les 180 derniers jours n'est pas classé : sa médiane ne voudrait rien dire (règle de la skill).
- Les vidéos sponsorisées sont écartées, leurs vues ont été achetées.
- Les petites lectures s'additionnent vite quand Claude cherche des comptes à étudier : la règle de dépense de ton `CLAUDE.md` ([étape 1](01-installer-les-outils.md), partie 8) lui demande d'annoncer le total d'abord.

Étape suivante : [décortiquer les vidéos choisies](03-decortiquer-les-videos.md).
