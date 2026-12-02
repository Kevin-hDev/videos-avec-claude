# Étape 3 : décortiquer 1 ou 2 vidéos et valider ton style

Tu choisis 1 ou 2 vidéos parmi celles de l'étape 2, et Claude les mesure avec ffmpeg : combien de coupes par seconde, où sont les zooms, quelles polices, où se placent les sous-titres, quelle musique, quels bruitages. Puis vous discutez jusqu'à ce que le style te plaise, et il l'écrit dans un fichier qu'il relira avant chaque montage.

*Pourquoi mesurer plutôt que regarder : à l'œil, on retient l'ambiance et on rate le rythme. Les mesures donnent des chiffres que Claude peut refaire dans son montage.*

## Ce qu'il te faut

- ffmpeg et yt-dlp ([étape 1](01-installer-les-outils.md)) ;
- les liens des 1 ou 2 vidéos choisies ;
- si tu veux, la skill `steal` ([skills/melvynx/](../skills/melvynx/README.md)), qui fait ces mesures dans un ordre déjà écrit ;
- la skill `style-video-courte` de ce dépôt, qui sert de point de départ ;
- si tu veux comparer avec d'autres directions, la galerie de Lemo-Opuscar : 99 styles vidéo déjà définis, chacun avec un petit film de démonstration ([skills/lemo-opuscar/](../skills/lemo-opuscar/README.md)). Ses styles sont écrits pour l'écran large : tu demandes le format vertical dès ta première phrase.

Les vidéos que tu télécharges appartiennent à leurs auteurs : tu t'en sers pour les étudier, tu ne les republies pas.

## 1. Fais mesurer les vidéos

Avec la skill `steal` :

> Utilise la skill steal sur ces deux vidéos : `<lien1>` `<lien2>`. Je veux seulement les mesures : coupes par seconde, zooms, polices, place et animation des sous-titres, couleurs, niveau de la musique, bruitages sur les coupes. N'écris pas de style pour short-editing et ne monte pas de vidéo d'essai : je monterai avec Remotion.

*Pourquoi cette précision : `steal` écrit d'habitude un style pour le moteur de rendu de `short-editing`, une autre chaîne que celle de ce guide.*

Sans la skill :

> Télécharge ces deux vidéos avec yt-dlp : `<lien1>` `<lien2>`. Décortique-les avec ffmpeg : une planche de 2 images par seconde, la détection des coupes, le spectre du son. Dis-moi le nombre de coupes par seconde, les zooms, les polices, la place des sous-titres, les couleurs, la musique et les bruitages, avec les secondes où tu les vois.

Pour voir toi-même ce que Claude regarde, voici la commande qui fabrique une planche (24 vignettes par image, 2 par seconde de vidéo) :

```bash
ffmpeg -v error -i video.mp4 -vf "fps=2,scale=270:480,tile=8x3" planche-%02d.jpg
```

## 2. Discute jusqu'à valider ton style

> À partir de ces mesures et de la skill style-video-courte, pose-moi des questions une par une pour arrêter mon style : couleurs, polices, façon dont les mots arrivent, transitions, rythme. Propose chaque fois ton choix en premier, avec sa raison.

Tu réponds, tu demandes des essais (« montre-moi une image fixe de l'ouverture avec ces couleurs »), tu changes d'avis. Si un style de la galerie de Lemo-Opuscar te plaît, tu donnes son nom à Claude et tu lui demandes ce qu'il garderait de ce style. Tu t'arrêtes quand tu peux dire « c'est ça ».

## 3. Fais écrire le style dans un fichier

> Écris le style validé dans style/STYLE.md de mon projet, pour Remotion : couleurs avec leurs codes, polices et leurs fichiers, entrée des mots, transitions, mouvements de caméra, sous-titres, musique et bruitages, et ce qu'il ne faut jamais faire. Ajoute dans CLAUDE.md une ligne qui dit de relire ce fichier avant chaque montage.

*Pourquoi un fichier : la mémoire d'une conversation ne passe pas à la suivante. Un fichier relu à chaque montage garde le même style d'une vidéo à l'autre.*

## 4. Vérifie

- `style/STYLE.md` existe et tu le comprends en le lisant.
- `CLAUDE.md` contient la ligne qui renvoie vers lui.
- Tu as vu au moins une image d'essai dans ce style, et elle te plaît.

Étape suivante : [écrire le script et faire la voix](04-script-et-voix.md).
