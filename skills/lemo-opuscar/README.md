# Lemo-Opuscar et ses 99 styles : à installer depuis la source

Lemo-Opuscar est une bibliothèque de styles vidéo pour Claude : 99 styles, chacun avec un petit film de démonstration fait en code et une fiche (`STYLE.md`) que Claude suit pour refaire ce style. Tu choisis un style dans la galerie, puis tu demandes à Claude « fais un film de 45 secondes dans le style … sur … ». Elle n'est **pas recopiée dans ce dépôt**.

La source est https://github.com/lemomo-ai/lemo-opuscar, écrite par Lemomo (LemoLab), et la galerie des styles se parcourt sur https://lemomo-ai.github.io/lemo-opuscar/. Ce guide a lu le commit `439b98a` du 26 novembre 2026.

## Pourquoi un lien et pas une copie

Le fichier `LICENSE` de la source (lu le 1er décembre 2026) partage le projet en plusieurs licences :

- les fiches de style, les guides et tous les fichiers Markdown sont sous **CC BY-NC 4.0** : la copie est permise avec attribution, mais pas pour un usage commercial, et le texte précise que les mettre, même adaptés, dans un produit ou un service « pour un avantage commercial, payant ou non » demande une licence commerciale ;
- le code est sous licence MIT ;
- les films de démonstration et leurs images sont sous CC BY 4.0, sauf ce qui appartient à des tiers.

Les 99 styles sont justement des fiches Markdown. Un dépôt public qui accompagne des vidéos publiées sur des réseaux sociaux est trop près de l'usage commercial pour les recopier sans l'accord de l'auteur. Tu les installes donc chez toi, depuis la source, pour faire tes propres films : la licence le permet, et les films que tu fabriques avec sont à toi, sans mention obligatoire (section « FILMS YOU MAKE » du même fichier).

Le même fichier précise aussi que les personnages, interfaces de logiciels, noms et logos de tiers qui apparaissent dans certaines démonstrations ne sont couverts par aucune licence du projet. Si un style s'appuie sur l'un d'eux, tu ne le reprends pas dans ta vidéo sans l'accord de son propriétaire.

## Installer

Commandes du README de la source (lu le 1er décembre 2026), à taper dans un terminal :

```bash
claude plugin marketplace add lemomo-ai/lemo-opuscar
claude plugin install lemo-opuscar@lemolab
```

Au premier usage, le plugin télécharge les guides, les outils et les fiches de style dans un dossier `~/lemo-opuscar` (sous Windows : `%USERPROFILE%\lemo-opuscar`), partagé par tous tes films.

Autre façon, sans plugin : tu télécharges le dépôt (`git clone https://github.com/lemomo-ai/lemo-opuscar.git`), tu ouvres Claude Code dans ce dossier, et tes films se rangent dans `films/<nom>/`.

Ce guide n'a essayé aucune des deux installations : les styles ont été lus dans la galerie et sur GitHub, puis refaits avec Remotion.

## S'en servir pour une vidéo verticale

Les styles sont écrits pour l'écran large (1920 × 1080 par défaut). D'après `DIRECTOR.md` et `TECHNIQUE.md` de la source, une autre taille se demande avec l'option `--size 1080x1920` passée aux outils de rendu : tu le précises à Claude dès ta première phrase (« en vertical 1080 × 1920 pour TikTok »).

L'auteur conseille les modèles Claude avec l'effort réglé sur « high » (`/effort high` dans Claude Code).

## Le citer

Si tu montres ou partages ce que tu as tiré de ses fiches, la forme demandée par l'auteur est : « Lemo-Opuscar by Lemomo (LemoLab) », avec un lien vers https://github.com/lemomo-ai/lemo-opuscar, le nom de la licence (CC BY-NC 4.0 pour les fiches) et la mention de ce que tu as changé.
