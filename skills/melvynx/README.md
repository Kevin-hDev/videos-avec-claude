# Skills de Melvynx (`video-agent-skills`)

Trois skills de ce dépôt servent aux étapes 2 à 4 du guide, et elles sont recopiées ici telles quelles, en anglais : `outliers`, `steal` et `studio-script`. Elles disent à Claude de te répondre dans ta langue.

- **Source** : https://github.com/Melvynx/video-agent-skills, commit `a14ea2d` du 30 novembre 2026, le dernier au 1er décembre 2026.
- **Licence** : MIT, « Copyright (c) 2026 Melvyn Malherbe ». Elle permet de copier, de modifier et de redistribuer ces skills en gardant sa notice : elle est dans le fichier [LICENSE](LICENSE) de ce dossier, et tu la gardes avec toute copie.
- **Relecture** : les trois dossiers ont été lus en entier au commit `cb1d8d7` du 28 novembre 2026. La comparaison avec `a14ea2d` montre qu'aucun de leurs fichiers n'a changé depuis : ce qui est ici est ce qui a été relu.

## Ce qu'elles font

| Skill | Étape du guide | Ce qu'elle fait |
|---|---|---|
| `outliers` | 2 | Compare chaque vidéo d'un compte à la médiane des vues de ce même compte, retient celles qui font 3 fois plus, et en tire 5 idées de scripts |
| `steal` | 3 | Télécharge une vidéo, mesure son montage avec ffmpeg (coupes par seconde, zooms, sous-titres, musique, bruitages) et l'écrit sous forme de style |
| `studio-script` | 4 | Écrit des scripts de 30 à 60 secondes, avec des accroches notées |

`steal` écrit son style pour le moteur de rendu de `short-editing`, une autre skill du même auteur. Dans ce guide, tu te sers de `steal` pour ses mesures, puis tu demandes à Claude de traduire le style pour Remotion (étape 3). Trois liens de `steal` renvoient à des fichiers de `short-editing` (`../short-editing/references/…`) : ils ne mènent nulle part ici, et ils ne servent qu'à la partie que ce guide n'utilise pas. Le fichier de l'auteur est gardé tel quel.

## Les installer

1. Tu recopies les dossiers `outliers`, `steal` et `studio-script` dans le dossier `.claude/skills/` de ton projet vidéo.
2. Tu recopies le fichier `LICENSE` à côté, par exemple sous le nom `.claude/skills/LICENSE-video-agent-skills`. *Pourquoi : la licence MIT demande de garder sa notice avec chaque copie.*
3. Tu ouvres une session Claude Code dans le projet et tu vérifies que `/skills` liste les trois skills.

Les autres skills du dépôt (`insta-audit`, `short-editing`, `clips`, `broll`, `publish`, `studio-setup`, `vox`, `codex-images`, `short-translate`, `editing`) ne servent pas à la chaîne de ce guide, qui monte avec Remotion et publie avec Metricool. `outliers` renvoie à `/insta-audit setup` pour brancher Treg : les étapes 1 et 2 du guide le font sans elle. Si tu veux une de ces skills, tu la prends sur la source, tu la lis avant de l'installer (si tu ne lis pas l'anglais, tu demandes à Claude de te la résumer et de te signaler toute commande qui installe un programme, envoie des données ou dépense de l'argent), et tu la recopies à la main. Le README de la source propose aussi `npx skills add` : la copie à la main te laisse lire avant d'installer.

## Ce dont elles ont besoin

- **Treg**, installé à l'étape 1 du guide, puis relié à ton compte TikTok ou Instagram en lecture seule à l'étape 2. `outliers` lit les vidéos des autres comptes par Treg, et chaque lecture se paie sur ton solde.
- **yt-dlp** et **ffmpeg** (étape 1), pour télécharger et mesurer les vidéos.
- Elles rangent leur travail dans un dossier `video-agent/` à la racine de ton projet.

## Ce que la relecture a trouvé

Rien n'envoie de statistiques, rien ne fait de commit ni de publication en douce. Quelques points demandent quand même une consigne de ta part, que tu peux écrire dans le fichier `CLAUDE.md` de ton projet :

- **Les programmes appelés par leur nom seul.** `outliers` et `steal` lancent `treg` et `yt-dlp` sans chemin. Si Windows ne les trouve pas, la skill les croit absents et propose de les installer à sa façon (`curl … | sh`, `winget`, `claude mcp add`). Soit tu ajoutes leurs dossiers au PATH, soit tu écris leurs chemins complets dans `CLAUDE.md` (exemple à l'étape 1 du guide).
- **Les dépenses.** `outliers` n'annonce le prix qu'au-delà de 10 comptes ; `steal` appelle Treg après avoir lu le prix sans attendre ton accord, et propose ElevenLabs sans chiffrer le coût. Si tu veux valider chaque dépense, tu l'écris : « Avant chaque appel payant (Treg, ElevenLabs), annonce-moi le prix et attends mon accord. »
- **`steal` réécrit son propre fichier** `references/learnings.md` au fil des usages : la skill s'éloigne alors de la version que tu as lue.
- **Le dossier `video-agent/.tmp/`** est vidé en entier par `studio-script` en mode `viral`. N'y range rien d'important.
- **Les autorisations d'avance.** L'en-tête d'une skill (ligne `allowed-tools`) peut autoriser des commandes sans te demander. Tu lis cette ligne avant d'installer.
