# Étape 1 : installer les outils

Tu installes ici la base dont toutes les étapes ont besoin. Les outils de la voix (étape 4), du calage et de la musique (étape 5), de la publication (étape 6) et de l'envoi du lien ([page 7](07-envoyer-le-lien.md)) s'installent dans leur page.

La chaîne a été montée et utilisée sous **Windows 11**, et les commandes ci-dessous sont écrites pour PowerShell. Les commandes d'installation viennent de la documentation officielle de chaque outil, lue le 1er décembre 2026 ; celles qui rangent un outil dans son dossier (yt-dlp, Treg) ont été écrites pour ce guide. Pour macOS et Linux, le guide donne la différence quand la documentation officielle l'écrit. Ailleurs, les commandes PowerShell ne marchent pas telles quelles et leur version macOS ou Linux n'a pas été vérifiée : demande à Claude de les adapter à ton système. Ce guide n'a encore jamais été suivi pas à pas sur un ordinateur neuf : si une étape ne se passe pas comme écrit, la documentation officielle de l'outil fait foi.

Les prix et les licences de chaque outil sont dans [outils.md](outils.md).

## Quelques mots à connaître

- **Terminal** : la fenêtre où l'on tape des commandes. Sous Windows, c'est **PowerShell** : tu le trouves en tapant « PowerShell » dans le menu Démarrer. Sa ligne commence par `PS C:\`.
- **PATH** : la liste des dossiers où Windows cherche un programme quand tu tapes son nom seul. Après une installation, tu ouvres une **nouvelle** fenêtre de terminal pour que le PATH soit relu.
- **Skill** : un dossier d'instructions qui apprend un savoir-faire à Claude Code.
- **Serveur MCP** : un branchement qui donne à Claude de nouveaux outils, par exemple programmer une publication sur Metricool.

## 1. Claude Code

C'est lui qui fait tout le reste. Il demande un abonnement Claude payant : l'offre gratuite de claude.ai ne comprend pas Claude Code (documentation de Claude Code, lue le 1er décembre 2026 ; prix dans [outils.md](outils.md)).

Dans PowerShell, sans être administrateur :

```powershell
irm https://claude.ai/install.ps1 | iex
```

Sur macOS ou Linux, dans un terminal :

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

La commande n'affiche rien pendant le téléchargement : tu attends qu'elle rende la main.

**Vérifier.** Tu ouvres une nouvelle fenêtre de terminal et tu tapes :

```powershell
claude --version
```

Une ligne qui finit par `(Claude Code)` s'affiche. Si Windows répond que `claude` n'est pas reconnu, la page « Troubleshoot installation » de la documentation explique comment corriger le PATH : https://code.claude.com/docs/en/troubleshoot-install

Pour te connecter, tu tapes `claude` et tu suis la page qui s'ouvre dans ton navigateur.

Tu préfères une fenêtre plutôt qu'un terminal ? L'application de bureau de Claude permet aussi d'utiliser Claude Code (lien sur https://code.claude.com/docs/en/setup).

## 2. Git pour Windows

La documentation de Claude Code le recommande sous Windows : il apporte Git Bash, que Claude utilise pour lancer ses commandes. Sans lui, Claude passe par PowerShell.

Tu télécharges l'installateur sur https://git-scm.com/downloads/win et tu le lances en gardant les choix proposés. Sur le PC où la chaîne a été montée, Git avait été installé par `winget install Git.Git`.

**Vérifier**, dans une nouvelle fenêtre :

```powershell
git --version
```

Une ligne `git version 2.…` s'affiche. Sur macOS et Linux, Git pour Windows ne sert à rien.

## 3. Node.js

Remotion, l'outil de montage, tourne sur Node.js. Tu prends la version **LTS** (v26.14.0 au 1er décembre 2026) sur https://nodejs.org/en/download, installateur `.msi` pour Windows. La chaîne a tourné avec Node 24 ; Remotion demande au moins Node 16 (documentation de Remotion).

**Vérifier :**

```powershell
node --version
npm --version
```

Deux numéros de version s'affichent.

## 4. Python 3.13

Python fait tourner Treg (partie 7 de cette page) et le détecteur de la skill anti-slop. **Attention à la version** : au 1er décembre 2026, python.org propose d'abord Python 3.15, alors que Treg n'accepte que Python 3.12 ou 3.13 (fiche du paquet `tools-registry` sur PyPI). Tu installes donc Python 3.13.

Sous Windows, la documentation de Python passe par le gestionnaire d'installation de Python :

1. Tu l'installes depuis le Microsoft Store (https://apps.microsoft.com/detail/9NQ7512CXL7T), ou dans PowerShell :

   ```powershell
   winget install 9NQ7512CXL7T -e --accept-package-agreements --disable-interactivity
   ```

2. Dans une nouvelle fenêtre, tu installes la version 3.13 :

   ```powershell
   py install 3.13
   ```

Cette façon d'installer vient de la documentation de Python (https://docs.python.org/3/using/windows.html) ; la chaîne d'origine avait Python installé autrement, et ce chemin précis n'a pas été essayé. Sur macOS et Linux, tu prends Python 3.13 sur https://www.python.org/downloads/ ou par le gestionnaire de paquets de ton système.

**Vérifier :**

```powershell
py -3.13 --version
```

La réponse commence par `Python 3.13`.

## 5. ffmpeg

ffmpeg découpe, mesure et convertit les vidéos et les sons. Claude s'en sert pour décortiquer les vidéos de référence (étape 3) et pour préparer la vidéo finale (étape 6).

Sous Windows, ffmpeg.org renvoie vers les compilations de gyan.dev, qui donnent cette commande pour la compilation complète :

```powershell
winget install ffmpeg
```

Sur le PC de la chaîne, c'est le paquet `Gyan.FFmpeg`, compilation complète, qui était installé. Sur macOS, ffmpeg.org renvoie vers les compilations d'evermeet.cx ; sur Linux, vers les paquets de ta distribution (https://ffmpeg.org/download.html).

**Vérifier**, dans une nouvelle fenêtre :

```powershell
ffmpeg -version
```

La première ligne commence par `ffmpeg version`.

## 6. yt-dlp

yt-dlp télécharge les vidéos TikTok, Instagram ou YouTube que Claude va étudier.

1. Tu crées un dossier pour tes outils, par exemple `outils` dans ton dossier personnel :

   ```powershell
   New-Item -ItemType Directory -Force "$env:USERPROFILE\outils\yt-dlp"
   ```

2. Sur la page des versions, https://github.com/yt-dlp/yt-dlp/releases/latest, tu télécharges `yt-dlp.exe` et `SHA2-256SUMS` dans ce dossier (la version du 1er décembre 2026 est la 2026.11.23). Sur macOS, le fichier s'appelle `yt-dlp_macos` ; sur Linux, `yt-dlp_linux`.
3. Tu contrôles que le fichier n'a pas été modifié en route :

   ```powershell
   cd "$env:USERPROFILE\outils\yt-dlp"
   (Get-FileHash yt-dlp.exe -Algorithm SHA256).Hash.ToLower()
   Select-String "yt-dlp.exe$" SHA2-256SUMS
   ```

   Les deux suites de chiffres et de lettres doivent être identiques.

**Vérifier :**

```powershell
& "$env:USERPROFILE\outils\yt-dlp\yt-dlp.exe" --version
```

La date de la version s'affiche. Si yt-dlp t'avertit qu'il lui manque un moteur JavaScript pour YouTube, tu crées à côté de lui un fichier `yt-dlp.conf` qui contient la seule ligne `--js-runtimes node` : sur le PC de la chaîne, cela a suffi.

## 7. Treg

Treg lit pour Claude les vidéos et les chiffres des comptes TikTok et Instagram (étape 2), et peut héberger un fichier à une adresse publique (étape 6).

**Le compte.** Sur https://treg.to, tu te connectes avec GitHub, Google ou un code reçu par e-mail : la première connexion crée le compte. Au 1er décembre 2026, Treg offre 1 $ une seule fois aux nouveaux comptes vérifiés, puis chaque appel se paie sur un solde que tu recharges, à quelques fractions de centime l'appel, sans abonnement. Le prix s'affiche avant chaque appel, et c'est lui qui compte : celui de [outils.md](outils.md) n'est qu'un ordre de grandeur.

**La commande `treg`.** Tu l'installes dans un Python à part, pour qu'elle ne gêne rien d'autre :

```powershell
py -3.13 -m venv "$env:USERPROFILE\outils\treg"
& "$env:USERPROFILE\outils\treg\Scripts\python.exe" -m pip install tools-registry
```

Treg envoie par défaut des statistiques d'usage anonymes ; sa documentation (`USAGE.md` de son dépôt) dit de les couper avec la variable `TREG_TELEMETRY=0`. Pour la poser une fois pour toutes :

```powershell
[Environment]::SetEnvironmentVariable('TREG_TELEMETRY', '0', 'User')
```

Puis, dans une **nouvelle** fenêtre, tu te connectes. Tu fais cette étape toi-même, pas Claude : elle ouvre ton navigateur.

```powershell
& "$env:USERPROFILE\outils\treg\Scripts\treg.exe" login
```

Treg a aussi un installateur officiel en une ligne ; sa documentation dit qu'il envoie des statistiques d'installation. La chaîne a utilisé `pip`, avec la version 0.33.0.

**Vérifier :**

```powershell
& "$env:USERPROFILE\outils\treg\Scripts\treg.exe" --version
& "$env:USERPROFILE\outils\treg\Scripts\treg.exe" balance
```

Le numéro de version, puis ton solde, s'affichent.

**Relier ton compte TikTok ou Instagram** à Treg est facultatif, et se fait au début de l'[étape 2](02-trouver-son-style.md), partie 1. Tu le relies alors avec le seul droit de lecture, `--capability read` : sans ce réglage, Treg reçoit le droit de publier sur TikTok et de gérer ton compte Instagram.

## 8. Ton dossier de projet et son fichier CLAUDE.md

1. Tu crées un dossier pour tes vidéos, par exemple `mes-videos` dans ton dossier personnel.
2. Tu y crées un fichier texte nommé `CLAUDE.md`. Claude Code le lit au début de chaque session ouverte dans ce dossier.
3. Tu y écris où sont tes outils et tes règles de dépense. Tu remplaces `TON_DOSSIER` par ton dossier personnel (la commande `echo $env:USERPROFILE` te le donne) :

   ```text
   # Outils
   - Lance toujours Treg par TON_DOSSIER\outils\treg\Scripts\treg.exe
   - Lance toujours yt-dlp par TON_DOSSIER\outils\yt-dlp\yt-dlp.exe

   # Dépenses
   - Avant chaque appel payant (Treg, ElevenLabs), annonce-moi le prix et attends mon accord.
   ```

   *Pourquoi : les skills de l'étape 2 appellent `treg` et `yt-dlp` par leur nom seul. Si Claude ne les trouve pas, il risque de vouloir les réinstaller à sa façon.*

## 9. Les skills

Tu installes dans `.claude/skills/` de ton dossier de projet :

- `anti-slop` et `style-video-courte`, recopiées depuis le dossier [skills/](../skills/README.md) de ce dépôt ;
- `outliers`, `steal` et `studio-script`, recopiées depuis [skills/melvynx/](../skills/melvynx/README.md), avec leur fichier `LICENSE` ;
- les skills Remotion, depuis leur source, en suivant [skills/remotion/](../skills/remotion/README.md) ;
- si tu veux partir de styles déjà définis, Lemo-Opuscar, depuis sa source, en suivant [skills/lemo-opuscar/](../skills/lemo-opuscar/README.md). C'est facultatif.

## 10. Tout vérifier d'un coup

Tu ouvres un terminal dans ton dossier de projet, tu tapes `claude`, puis tu lui dis :

> Vérifie que git, node, npm, ffmpeg, yt-dlp et treg répondent, en utilisant les chemins de CLAUDE.md, et donne-moi leurs versions. Liste aussi les skills chargées.

Claude te rend une version par outil et la liste des skills. Un outil qui manque se réinstalle avec la partie correspondante de cette page.

Étape suivante : [trouver les vidéos qui marchent](02-trouver-son-style.md).
