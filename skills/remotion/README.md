# Skills Remotion : à installer depuis la source

Les skills Remotion apprennent à Claude les bonnes pratiques de Remotion, écrites par l'éditeur lui-même : créer un projet, animer, poser des polices et du son, des sous-titres, rendre la vidéo. Elles ne sont **pas recopiées dans ce dépôt**.

*Pourquoi : au 1er décembre 2026, le dépôt `remotion-dev/skills` n'a aucun fichier de licence, et la licence de Remotion (fichier `LICENSE.md` du dépôt `remotion-dev/remotion`) permet d'utiliser et de modifier le logiciel, pas de le redistribuer. Sans licence qui autorise la copie, ce dépôt donne le lien et la marche à suivre.*

La source est le dépôt https://github.com/remotion-dev/skills, une copie publiée depuis le dossier `packages/skills` de https://github.com/remotion-dev/remotion. Ce guide a lu son commit `10b5cd0` du 30 novembre 2026, qui porte les skills en version 4.0.548. L'éditeur les présente sur https://www.remotion.dev/docs/agents/skills.

## Ce que contient la source

Quatorze skills, dont `remotion-best-practices`, qui les regroupe toutes : son dossier contient les treize autres dans ses sous-dossiers, et elle charge la bonne selon la tâche. Une seule suffit donc.

## Installer, première façon : la commande de l'éditeur

Commandes données par la documentation de Remotion (lue le 1er décembre 2026). Dans un projet Remotion déjà créé :

```bash
npx remotion skills add
```

À la création d'un projet, l'option `--skills` installe toutes les skills sans poser de question :

```bash
npx create-video@latest --skills
```

La documentation cite aussi `npx skills add remotion-dev/skills` et `gh skill install remotion-dev/skills`. Elle ne dit pas dans quel dossier ces commandes rangent les skills, et ce guide ne les a pas essayées.

## Installer, deuxième façon : à la main, après lecture

C'est la façon dont la chaîne de ce guide a été montée. Tu sais exactement ce que tu installes.

1. Tu télécharges le dépôt par le bouton vert « Code », puis « Download ZIP », sur https://github.com/remotion-dev/skills, ou avec `git clone https://github.com/remotion-dev/skills.git`.
2. Tu lis le dossier `skills/remotion-best-practices/` : ce sont des fichiers Markdown, des exemples de code et quelques scripts.
3. Tu recopies ce dossier dans le dossier `.claude/skills/` de ton projet vidéo, pour obtenir `.claude/skills/remotion-best-practices/SKILL.md`. Pour qu'elle serve dans tous tes projets, tu le recopies plutôt dans `~/.claude/skills/` (sous Windows : `%USERPROFILE%\.claude\skills\`).
4. Tu ouvres une session Claude Code dans ce projet et tu vérifies que la commande `/skills` liste `remotion-best-practices`, et que `/remotion-best-practices` est proposé quand tu tapes `/`.

## Deux points à connaître

- La partie `remotion-upgrade` lance `npx skills update … --yes` pour mettre les skills à jour. Si tu préfères relire ce qui change avant de l'installer, tu demandes à Claude de ne pas lancer cette commande et tu refais l'installation à la main.
- Les skills installent des paquets npm à la demande (par exemple pour les sous-titres). Tu gardes un œil sur ce que Claude propose d'installer.

## La licence de Remotion lui-même

Remotion est gratuit pour un particulier, une entreprise de 3 personnes au plus et une association ; au-delà, une licence d'entreprise est payante. Le détail et les prix sont dans [../../guide/outils.md](../../guide/outils.md).
