# Étape 6 : programmer la publication avec Metricool

Tu relies Claude Code à Metricool, un service de programmation de publications. Tu y connectes ton compte Instagram et ton compte TikTok, puis Claude programme la vidéo à l'heure que tu choisis.

**L'offre gratuite de Metricool**, au 1er décembre 2026 (page des prix) : une marque, 20 publications programmées par mois, tous les réseaux sauf LinkedIn et Twitter, et le « Metricool MCP » compris. L'aide de Metricool précise que le branchement à Claude marche avec toutes les offres, gratuite comprise. Côté Claude, il faut un abonnement qui comprend Claude Code. Les prix des deux sont dans [outils.md](outils.md), qui fait foi.

Publier ne se reprend pas : tu relis chaque publication avant de dire oui.

## 1. Le compte Metricool

1. Tu crées un compte sur https://metricool.com.
2. Dans Metricool, tu connectes ton compte Instagram et ton compte TikTok à ta marque. Tu suis l'écran de Metricool : ce guide ne détaille pas ces écrans.

## 2. Brancher Metricool sur Claude Code

Marche à suivre de l'aide de Metricool (https://help.metricool.com/how-to-connect-metricools-mcp-with-claude-0l84v) :

1. Dans un terminal :

   ```powershell
   claude mcp add --transport http metricool https://ai.metricool.com/mcp
   ```

2. Tu lances `claude`.
3. Tu tapes `/mcp`, tu choisis Metricool, puis « Authenticate ».
4. Dans le navigateur, tu autorises Metricool (« Grant access »).
5. De retour dans Claude Code, Metricool apparaît comme connecté.

**Vérifier sans rien publier :**

> Avec Metricool, liste mes publications programmées et les réseaux connectés à ma marque.

## 3. Mettre la vidéo à une adresse publique

L'outil de programmation de Metricool prend la vidéo par une adresse web publique, pas par un fichier de ton ordinateur (constaté sur la chaîne d'origine ; l'aide de Metricool n'en parle pas). Une façon simple : `treg host`, documenté par Treg, gratuit, qui garde le fichier en ligne 7 jours et refuse au-delà de 30 Mo.

1. Si ta vidéo dépasse 30 Mo, tu en fais une copie plus légère :

   > Fais une copie de film/out/video.mp4 de moins de 30 Mo, en deux passes avec ffmpeg (libx264, préréglage slow, débit calculé pour la durée), son recopié tel quel, dans publication/video.mp4.

   Repère de la chaîne d'origine : pour 75 secondes, un débit de 2 850 kbit/s a donné 27,7 Mo sans différence visible.

2. Tu l'héberges :

   > Héberge publication/video.mp4 avec treg host et donne-moi l'adresse.

Pendant 7 jours, toute personne qui a l'adresse peut voir la vidéo. Metricool en garde sa propre copie dès que la publication est programmée.

## 4. Programmer

> Avec Metricool, programme la vidéo de cette adresse : `<adresse>` sur Instagram en Reel et sur TikTok, demain à 18 h, heure de Paris, avec cette légende : `<ta légende>`. Mets ce titre pour TikTok : `<titre>`. Coche l'étiquette « contenu généré par IA » sur les deux réseaux. Montre-moi le récapitulatif et attends mon accord avant de valider.

*Pourquoi un titre TikTok : sur la chaîne d'origine, Metricool a refusé la publication TikTok sans lui.*

*Pourquoi l'étiquette IA : la voix ou l'image sont fabriquées ; tu le dis au spectateur.*

## 5. Vérifie

Juste après la programmation, tu dis à Claude :

> Relis mes publications programmées sur Metricool et compare la vidéo gardée par Metricool à la mienne.

Une fois l'heure prévue passée, tu regardes la vidéo sur Instagram et sur TikTok, au format vertical, avec sa légende. Sur la chaîne d'origine, la vidéo est sortie cinq à sept minutes après l'heure programmée.

C'est la dernière étape de la vidéo. Si ta vidéo finit par « Commente … si tu veux le lien », la page suivante explique comment ce lien part tout seul : [envoyer le lien à ceux qui commentent](07-envoyer-le-lien.md). Retour au [sommaire](../README.md).
