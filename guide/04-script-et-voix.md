# Étape 4 : écrire le script et faire la voix

Tu trouves une idée, tu écris le script avec Claude, puis tu fabriques la voix off de l'une de ces trois façons : ta propre voix enregistrée, ElevenLabs (en ligne, gratuit dans une limite, puis payant), ou VoiceStudio (gratuit, sur ton ordinateur).

## 1. L'idée

Tu pars d'une des 5 idées que la skill `outliers` a rangées dans `video-agent/scripts/` à l'étape 2, ou d'une idée à toi.

## 2. Le script

Avec la skill `studio-script` ([skills/melvynx/](../skills/melvynx/README.md)) ou sans elle :

> Écris le texte de la voix off d'une vidéo verticale de 45 à 60 secondes sur cette idée : `<ton idée>`. Ouvre sur le fait le plus étonnant, des phrases d'une dizaine de mots, un seul fil du début à la fin, une fin qui demande de commenter un mot. Écris-le dans voix/texte.txt.

Puis tu fais chasser les tics d'écriture d'IA :

> Applique la skill anti-slop à voix/texte.txt : lance son détecteur, corrige chaque alerte autour d'un fait, relis le fond, puis montre-moi la sortie du détecteur et ce que tu as changé.

**Vérifier.** Tu lis le texte à voix haute. Chaque chiffre qu'il donne doit venir d'une source que tu peux ouvrir. *Pourquoi : une voix payée se refait en payant de nouveau.*

## 3. La voix, première façon : la tienne

Tu enregistres le texte avec ton téléphone ou un micro, au calme, et tu ranges le fichier dans ton projet (par exemple `voix/voix.wav`). C'est gratuit, et c'est ta voix.

## 4. La voix, deuxième façon : ElevenLabs

ElevenLabs fabrique une voix de synthèse très naturelle, et peut cloner la tienne. Au 1er décembre 2026 (page des prix d'ElevenLabs) :

- l'offre gratuite donne 10 000 crédits par mois ; sa liste ne mentionne ni licence commerciale ni clonage de voix ;
- l'offre Starter, à 6 $ par mois, ajoute la licence commerciale et le clonage instantané ;
- l'offre Creator, à 22 $ par mois, donne 121 000 crédits et ajoute le clonage professionnel.

Ces montants changent : le tableau de [outils.md](outils.md) fait foi, avec la date de sa dernière vérification.

Chaque génération se paie en crédits. Repère tiré de la chaîne d'origine, le 1er décembre 2026 : un texte d'environ 2 100 caractères, avec le modèle `eleven_v4`, a coûté 2 051 crédits.

**Brancher ElevenLabs sur Claude Code**, commande donnée par ElevenLabs (https://elevenlabs.io/mcp) :

```powershell
claude mcp add --transport http elevenlabs https://api.elevenlabs.io/v1/mcp
```

Puis tu ouvres `claude`, tu tapes `/mcp`, tu choisis `elevenlabs` et tu te connectes à ton compte dans le navigateur. Aucune clé n'est à recopier.

**Vérifier sans rien payer :**

> Appelle l'outil d'ElevenLabs qui donne l'état de mon compte et dis-moi mon offre et mes crédits restants.

**Fabriquer la voix :**

> Avec ElevenLabs, estime d'abord le prix de la voix de voix/texte.txt avec la voix `<nom de la voix>`. Donne-moi le nombre de crédits et attends mon accord avant de générer. Une seule génération : ne relance pas si elle tarde.

*Pourquoi « ne relance pas » : la documentation d'ElevenLabs prévient que chaque nouvel essai lance une nouvelle génération, facturée en plus.*

## 5. La voix, troisième façon : VoiceStudio

VoiceStudio fait tourner des modèles de voix sur ton ordinateur, sans compte et sans payer (licence AGPL-3.0 ; des offres Pro et Cloud existent en option). Il marche aussi sans carte graphique, plus lentement : sur le processeur du PC de la chaîne, avec le modèle VoxCPM2, environ 9 secondes de calcul par seconde de voix.

1. Tu le télécharges **seulement** depuis la page officielle des versions : https://github.com/debpalash/VoiceStudio/releases/latest. Fichier Windows : `VoiceStudio-<version>-win-x64.exe` (0.5.8 au 1er décembre 2026) ; il existe aussi des fichiers pour macOS et Linux. *Pourquoi seulement là : un programme de voix téléchargé ailleurs peut être piégé.*
2. Tu l'installes et tu l'ouvres, puis tu installes un modèle depuis son gestionnaire de modèles.
3. **Tu regardes la licence du modèle** dans ce gestionnaire avant de publier. D'après le README de VoiceStudio, les poids par défaut d'OmniVoice sont sous licence non commerciale (CC BY-NC) ; VoxCPM2, le modèle utilisé par la chaîne, est sous licence Apache-2.0 d'après sa fiche sur Hugging Face.
4. Pour cloner ta voix, tu lui donnes un enregistrement de toi. Tu ne clones que ta voix, ou celle d'une personne qui t'a donné son accord : le README de VoiceStudio le demande.

**Brancher VoiceStudio sur Claude Code.** VoiceStudio ouvert, son serveur MCP répond à l'adresse `http://localhost:3900/mcp/` (documentation `docs/mcp.md` de son dépôt) :

```powershell
claude mcp add --transport http voicestudio http://localhost:3900/mcp/
```

**Vérifier :**

> Appelle l'outil check_health de VoiceStudio et dis-moi s'il est prêt.

**Fabriquer la voix :**

> Avec VoiceStudio, lis voix/texte.txt avec ma voix clonée et range le son dans voix/voix.wav.

## 6. Vérifie la voix

Tu l'écoutes en entier. Une retranscription parfaite peut cacher un accent étrange, une pause au mauvais endroit ou un nom mal prononcé : seule ton oreille valide la voix.

Étape suivante : [lancer Claude sur le montage](05-montage.md).
