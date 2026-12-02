# Après la publication : envoyer le lien à ceux qui commentent

Ta vidéo finit par « Commente … si tu veux le lien ». Quelqu'un écrit ce mot sous la vidéo, et un outil lui envoie tout seul un message privé avec le lien. Si tu arrives de la vidéo, c'est ainsi que tu as reçu le lien de ce dépôt.

Cette page donne les règles de Meta, qui valent pour tout outil, compare deux outils, ManyChat et Fewchat, puis décrit comment se construit l'envoi. Elle ne vaut que pour Instagram : TikTok est traité à la fin.

## Quelques mots à connaître

- **Mot-clé** : le mot que ta vidéo demande d'écrire en commentaire.
- **Automatisation** : la règle que tu poses dans l'outil, du genre « quand quelqu'un commente ce mot sous cette vidéo, envoie-lui ces messages ».
- **Compte Instagram professionnel** : un compte réglé en « Business » ou en « Creator » dans Instagram. Les deux outils passent par les réponses privées de Meta, prévues pour ce type de compte.
- **Meta** : la société qui possède Instagram et Facebook. Elle fixe les règles de ces messages.

## 1. Où mène le lien

Le lien mène à une page qui tient la promesse de ta vidéo : la page officielle de l'outil dont tu parles, ou une page à toi qui réunit tout.

Pour une page à toi, GitHub Pages l'héberge sans frais à partir d'un dépôt public, avec le compte gratuit de GitHub. Publier depuis un dépôt privé demande une offre payante de GitHub (Pro ou Team). Un compte a droit à un site de compte, et à un site par dépôt. Documentation de GitHub, lue le 2 décembre 2026 : https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages

La page de ce dépôt en est un exemple : https://kevin-hdev.github.io/videos-avec-claude/

> Crée une page web simple dans un dépôt public GitHub, publiée par GitHub Pages, avec les liens dont parle ma vidéo. Suis la documentation de GitHub Pages et dis-moi chaque étape que je dois faire moi-même.

## 2. Les règles de Meta, quel que soit l'outil

Page « Private replies » de Meta, mise à jour le 30 juin 2026, lue le 2 décembre 2026 : https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/messaging-api/private-replies

- Un seul message privé à la personne qui a commenté.
- Ce message part dans les 7 jours qui suivent son commentaire.
- D'autres messages seulement si elle répond, et dans les 24 heures qui suivent sa réponse.
- Pendant un direct Instagram, les réponses privées ne partent que pendant la diffusion.
- L'outil doit avoir la permission `instagram_manage_messages` : le droit de lire et d'écrire tes messages privés.

Page des plafonds de Meta, section « Private Replies API » : au plus 750 réponses privées par heure et par compte Instagram professionnel. https://developers.facebook.com/docs/graph-api/overview/rate-limiting

## 3. Deux outils : ce que chacun demande

| | ManyChat | Fewchat |
|---|---|---|
| Ce que tu installes | Rien : un compte sur son site | Le logiciel, sur ton propre compte Cloudflare, et ta propre application chez Meta |
| Personnes couvertes sans payer l'outil | 25 par mois | Pas de limite fixée par l'outil, mais Cloudflare demande 5 $ par mois |
| Réseau | Instagram ; TikTok hors Union européenne, Royaume-Uni et Suisse (plus bas) | Instagram seulement, un compte par installation |
| Qui l'entretient | ManyChat | Toi : mises à jour relues, application Meta |

Les prix complets des deux sont dans [outils.md](outils.md).

### ManyChat

ManyChat est un service en ligne. Tu crées un compte sur https://manychat.com, tu y relies ton compte Instagram en suivant son écran, puis tu construis dans son éditeur l'automatisation décrite en partie 4.

**L'offre gratuite** (page des prix, lue le 2 décembre 2026) : 25 contacts actifs par mois, sans carte bancaire, jusqu'à 4 déclencheurs actifs et 2 réseaux reliés. Un contact actif est une personne avec qui l'outil échange dans le mois : chaque personne qui reçoit ton lien en compte une.

**Au-delà de 25 personnes**, la page des prix ne dit pas la même chose à deux endroits. Sa foire aux questions dit que dépasser la limite n'arrête pas les automatisations et que chaque contact en plus se facture ; son tableau indique « N/A » pour l'offre gratuite.

**Les paliers payants** couvrent 250, 2 500, 7 500 et 25 000 contacts actifs par mois (offres Essential, Pro, Business et Advanced).

**Notre essai, le 1er décembre 2026.** L'offre gratuite ne visait qu'une publication précise, déjà en ligne : l'automatisation se règle donc juste après la mise en ligne de la vidéo. Elle n'a compté aucun déclenchement avant d'être remplacée par Fewchat, le soir même : notre essai ne dit pas si elle aurait envoyé le lien. On l'a remplacée parce que l'offre gratuite ne couvre que 25 personnes par mois.

### Fewchat

Fewchat est un logiciel libre (licence MIT) que tu installes toi-même chez l'hébergeur Cloudflare, sur ton propre compte. Il y tourne comme « Cloudflare Worker », un petit programme hébergé par Cloudflare. Dépôt : https://github.com/jasonc00person/fewchat

**Ce qu'il demande**, d'après son README, lu le 2 décembre 2026 :

- un compte Cloudflare, avec la formule payante Workers Paid, à 5 $ par mois (page des formules : https://www.cloudflare.com/plans/developer-platform/). Le README dit que la formule gratuite arrête chaque exécution après 10 millisecondes de calcul ;
- un compte Instagram professionnel relié à une Page Facebook ;
- un compte Facebook, qui sert une fois, pour enregistrer ta propre application chez Meta. Cette application doit passer en mode « Live », c'est-à-dire publiée ;
- Node.js 22 ou plus récent. La version LTS installée à l'[étape 1](01-installer-les-outils.md) convient.

**Ce qu'il coûte.** Le logiciel est gratuit ; Cloudflare coûte 5 $ par mois. Les réponses par intelligence artificielle, facultatives, coûtent quelques centimes par conversation, payés à Anthropic. Tes messages restent dans la base de données de ton compte Cloudflare, d'après le README.

**Son âge et son auteur.** Le dépôt a été créé le 24 novembre 2026 : il avait une semaine au 2 décembre 2026, et un seul auteur. Aucun avis indépendant n'existait alors. Un autre site, fewchat.online, porte le même nom : c'est une messagerie sans rapport.

**La précaution.** Tu relis son code avant de l'installer, puis avant chaque mise à jour. *Pourquoi : il reçoit le droit de lire et d'écrire tes messages privés, et sa commande de mise à jour, `npm run update`, récupère le dernier code de l'auteur sans te le montrer.* Si tu ne lis pas le code toi-même, tu demandes à Claude :

> Lis le code de Fewchat dans ce dossier avant que je l'installe. Liste chaque adresse internet que le code contacte, chaque endroit qui envoie mes messages ailleurs, et chaque commande qui installe un programme ou dépense de l'argent. Dis-moi aussi ce que tu n'as pas lu.

À notre relecture du 1er décembre 2026, sur la version du 30 novembre, le code ne contactait que Meta et Cloudflare, plus trois services seulement si l'on remplit leur clé : ntfy.sh, Skool et ManyChat. Cette relecture a cherché toutes les adresses dans le code, sans lire chaque ligne. L'intelligence artificielle de Fewchat est coupée par défaut, et ses consignes livrées décrivent la communauté d'un autre créateur. Pour envoyer un lien, tu la laisses coupée : allumée, elle répondrait seule à tes messages privés, et chaque réponse se paierait.

**L'installation** suit le README de Fewchat : https://github.com/jasonc00person/fewchat. Son installation guidée pose ses questions une par une, et reprend où elle s'est arrêtée si tu la relances. Ce qui a bloqué ou surpris à notre installation, le 1er décembre 2026 :

- Tu crées toi-même les comptes Cloudflare et Meta, et tu tapes toi-même tes mots de passe. Le secret de ton application Meta, tu le tapes dans le terminal quand l'installation le demande. Tu ne colles jamais un secret dans une conversation avec Claude : il y reste enregistré.
- L'installation te fait choisir le sous-domaine de ton compte Cloudflare, qui forme l'adresse de ton installation. Il vaut pour tout ton compte Cloudflare, et le changer oblige à refaire les réglages chez Meta.
- L'application chez Meta se crée sur https://developers.facebook.com : c'est l'étape longue. Quand tu n'es pas connecté, le site affiche que le lien est peut-être rompu ; tu cliques sur « Login ».
- Le README décrit une connexion Instagram simple, mais l'application neuve a reçu une connexion dite unifiée. Tu suis alors le texte qu'affiche l'installation guidée, pas le README.
- La Page Facebook se relie au compte Instagram depuis la Page. Une Page ne porte qu'un seul compte Instagram.
- Ton compte Instagram s'ajoute comme « testeur Instagram » de l'application, et tu acceptes l'invitation dans Instagram.

## 4. Construire l'automatisation

Le même squelette vaut pour les deux outils. Dans Fewchat, tu pars de sa console, qui s'ouvre à l'adresse de ton installation suivie de `/admin/dashboard`, avec le mot de passe de la console réglé à l'installation. Tu y choisis « Automation », puis « New Automation », puis le modèle « Comment keyword → DM link ».

1. **Le déclencheur** : la publication, choisie dans une liste, et le mot-clé. Tu règles l'automatisation juste après la mise en ligne de la vidéo : l'offre gratuite de ManyChat ne vise qu'une publication déjà en ligne, et personne n'a vérifié si Fewchat peut viser une vidéo pas encore publiée.
2. **Les réponses publiques**, posées sous le commentaire pour dire que le message est parti. Dans Fewchat, tu en écris plusieurs, une par ligne dans un seul champ, et il en tire une au hasard. Par exemple : « Ouvre ta messagerie, le lien vient de partir. » et « Message envoyé en privé. »
3. **Le premier message privé et son bouton.** Il rappelle ce que la personne a demandé et l'invite à toucher un bouton. Par exemple : « Tu as écrit le mot-clé sous la vidéo. Appuie sur le bouton ci-dessous pour recevoir le lien. », avec le bouton « Je veux le lien ».
4. **Le second message, qui porte le lien sur son bouton.** Dans Fewchat, le lien ne s'écrit pas dans le texte du message : il se pose sur son bouton, de type « Open link ». Le texte dit ce que la personne va trouver, par exemple : « Le guide complet est derrière ce bouton, étape par étape. »
5. **L'essai.** Dans Fewchat, « Test » donne un code à 3 chiffres que tu envoies en message privé depuis un autre compte Instagram : l'automatisation se déroule alors jusqu'au lien. Les brouillons s'enregistrent seuls. Ce guide n'a pas essayé l'outil d'essai de ManyChat.
6. **La publication**, seulement après l'essai. Dans Fewchat, « Publish » rend l'automatisation active. Une fois publiée, elle écrit en ton nom à des inconnus.

**Pourquoi deux messages.** La règle de Meta : un seul message tant que la personne n'a pas répondu, puis d'autres dans les 24 heures qui suivent sa réponse (partie 2). Ce que nous avons fait : deux messages séparés par un bouton, réglés ainsi dans ManyChat puis dans Fewchat. À notre essai Fewchat, le message avec le lien est bien arrivé.

Si tu passes d'un outil à l'autre, tu arrêtes l'automatisation de l'ancien avant de publier celle du nouveau. *Pourquoi : deux automatisations sur le même mot-clé enverraient deux fois les messages.*

## 5. Ce qu'elle ne couvre pas

- **TikTok.** Fewchat ne couvre qu'Instagram : son README ne parle pas de TikTok. Pour ManyChat, son blog (mis à jour le 30 octobre 2026) dit qu'en septembre 2026 l'automatisation TikTok existe partout sauf dans l'Union européenne, au Royaume-Uni et en Suisse, et qu'elle demande un compte TikTok à accès avancé ou un compte professionnel vérifié. Le même blog décrit des déclenchements par mot-clé en message privé, par lien personnalisé et par QR code, pas par commentaire. Sur TikTok, tu envoies donc le lien à la main.
- **Un second compte Instagram.** Une installation de Fewchat couvre un seul compte : un second compte demande sa propre Page Facebook et une seconde installation.
- **Un direct Instagram** : les réponses privées ne partent que pendant la diffusion (partie 2).

## 6. Vérifie

- L'essai par code arrive jusqu'au message avec le lien, et son bouton ouvre la bonne page sur un téléphone.
- Avec Fewchat, depuis le dossier où tu l'as installé :

  ```bash
  npm run check
  ```

  Les lignes de contrôle s'affichent cochées, puis « Everything checks out ». Ce contrôle ne dit rien de ta formule Cloudflare.
- Après la publication, le premier commentaire d'un inconnu apparaît dans la console de Fewchat, marqué « DM sent ». *Pourquoi le vérifier : le README dit que l'accès standard de Meta suffit une fois l'application publiée, mais notre essai venait d'un compte dont le rôle sur l'application n'a pas été vérifié. Tant qu'un inconnu n'a pas reçu son message, ce point n'est pas établi chez toi.*
- Avec ManyChat, le compteur de déclenchements de l'automatisation monte quand quelqu'un commente le mot-clé.

Page suivante : [aller plus loin](08-aller-plus-loin.md). Retour au [sommaire](../README.md).
