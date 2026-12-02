# Les skills

Une skill est un dossier d'instructions qui apprend un savoir-faire à Claude Code. Elle tient dans un fichier `SKILL.md`, parfois accompagné de références et de scripts.

## Ce qu'il y a ici

| Dossier | Contenu | Présent dans ce dépôt |
|---|---|---|
| [anti-slop/](anti-slop/SKILL.md) | Évite les tics d'écriture d'IA dans tes textes en français (voix off, légendes), avec un détecteur | oui, licence CC BY-SA 4.0 ([provenance](anti-slop/LICENCE.md)) |
| [style-video-courte/](style-video-courte/SKILL.md) | Un style visuel déjà défini, pour que Claude ne sorte pas une vidéo banale : la phrase dite sert de titre, un objet qui a l'air réel remplit la scène, un mouvement part de chaque mot, cinq façons de passer d'un plan à l'autre. Tiré d'une vidéo validée, à adapter à ton propre style | oui |
| [remotion/](remotion/README.md) | Les bonnes pratiques de Remotion, écrites par l'éditeur | non : marche à suivre pour les installer depuis la source |
| [melvynx/](melvynx/README.md) | `outliers`, `steal`, `studio-script` : trouver les vidéos qui marchent, mesurer un montage, écrire un script (en anglais, de Melvyn Malherbe) | oui, licence MIT ([LICENSE](melvynx/LICENSE)) |
| [lemo-opuscar/](lemo-opuscar/README.md) | 99 styles vidéo déjà définis, avec une galerie | non : marche à suivre pour l'installer depuis la source |

## Installer une skill de ce dossier

1. Tu ouvres le dossier de ton projet vidéo (celui où tu lances `claude`).
2. Tu y crées le dossier `.claude/skills/` s'il n'existe pas.
3. Tu y recopies le dossier de la skill entier, par exemple `skills/anti-slop/` de ce dépôt, pour obtenir `.claude/skills/anti-slop/SKILL.md`.
4. Tu ouvres une session (`claude`) dans ton projet et tu tapes `/skills` : la skill doit apparaître dans la liste. Tu peux aussi l'appeler directement, par exemple `/anti-slop`.

Pour qu'une skill serve dans tous tes projets, tu la recopies dans `~/.claude/skills/` au lieu du dossier du projet (sous Windows : `%USERPROFILE%\.claude\skills\`). Ces emplacements sont ceux de la documentation de Claude Code : https://code.claude.com/docs/en/skills

La phrase à dire à Claude, si tu préfères qu'il le fasse : « Recopie le dossier `skills/anti-slop` de ce dépôt dans `.claude/skills/` de mon projet, puis vérifie avec `/skills` qu'elle est chargée. »

## Vérifier que anti-slop marche

Depuis le dossier de la skill une fois recopiée, avec Python 3.11 ou plus récent :

```bash
python -I -m unittest discover -s scripts/tests -t scripts
```

Résultat attendu : `Ran 34 tests` puis `OK`.
