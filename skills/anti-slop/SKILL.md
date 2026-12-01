---
name: anti-slop
description: "Évite les tics d'écriture d'IA (slop) dans les textes en français lus par d'autres : voix off, texte à l'écran, légende de publication, message, lettre. À charger avant d'écrire ou de relire un tel texte."
---

# Anti-slop : écrire sans les tics des IA

Une IA écrit en revenant à la moyenne : elle remplace le fait précis, rare, par une formule générique et flatteuse qui irait à n'importe quel sujet. Le texte devient à la fois plus flou et plus emphatique. Un spectateur ou un recruteur le repère en une ligne et arrête de lire. *Source : la page « Wikipedia:Signs of AI writing » de Wikipédia en anglais ; provenance et licence dans [LICENCE.md](LICENCE.md).*

## La règle centrale

Chaque phrase porte un fait que le lecteur ne pouvait pas deviner : un chiffre, une durée, un lieu, une action, un nom. Une phrase qui irait aussi bien dans le texte de n'importe qui, tu la remplaces par un fait ou tu la coupes.

Tu n'inventes jamais le fait qui manque. Un fait vient de la personne pour qui tu écris, ou d'une source qu'elle t'a donnée ; s'il en manque un, tu lui demandes. *Pourquoi : un tic fait perdre un lecteur, un fait inventé fait perdre sa confiance.*

## Ce que la skill couvre

Les textes lus ou entendus par d'autres que la personne avec qui tu travailles : voix off, texte à l'écran, légende, message, lettre, profil de CV. Pas tes réponses dans la conversation. Les textes sont en français.

## La méthode

1. **Tu pars des faits.** Avant d'écrire, tu listes ceux dont tu disposes : pour une voix off, ce que montre l'image ; pour une lettre, ce que demande l'offre et ce que la personne a fait qui y répond. *Pourquoi : partir d'une formule produit la formule ; partir des faits laisse moins de place au remplissage.*

2. **Tu lances le détecteur** sur le fichier enregistré, avec Python 3.11 ou plus récent. Depuis la racine du projet où la skill est installée :

   ```bash
   python -I .claude/skills/anti-slop/scripts/detecter_tics.py <fichier>
   ```

   Si la skill est installée pour tout l'ordinateur, le script est dans `~/.claude/skills/anti-slop/scripts/`.

   Pour un texte de voix off qui contient des lignes de commentaire `#`, des `[pause]` ou des `{style}` en début de ligne, tu ajoutes `--voix-off` : sans lui, cette syntaxe passe pour des tics. Les balises de ton entre crochets d'un service de voix (par exemple `[d'un ton assuré]`) sortent quand même en `trou-a-remplir` : tu les comptes et tu les laisses. Code de sortie 0 : aucune alerte ; 1 : des alertes ; 2 : une erreur, dont tu lis le message pour corriger la cause.

3. **Tu réécris chaque phrase signalée autour d'un fait.** Tu ne remplaces pas le mot par un synonyme : le tic est dans la phrase creuse, pas dans le mot, et le synonyme ne fait que le cacher au programme. *La page de Wikipédia met en garde contre exactement cela : traiter les signes en surface rend le vrai problème plus difficile à voir.*

   Une alerte peut être voulue : une parodie, comme « Dans un monde où… » dans une publicité qui imite une bande-annonce, ou un mot employé au sens propre. Tu la gardes alors, et tu dis pourquoi à la personne.

4. **Tu relis le fond**, que le programme ne voit pas, avec [references/tics.md](references/tics.md). Tu le lis en entier la première fois dans la séance. Il couvre l'importance gonflée, la règle de trois, les contrastes inutiles, les attributions floues, les conclusions toutes faites, le rythme trop régulier et le ton de prospectus.

5. **Tu relances le détecteur** jusqu'à ce que chaque alerte restante soit justifiée.

6. **Tu montres à la personne** la sortie du détecteur, ou « aucune alerte », et en une ligne par point ce que la relecture du fond a changé. *Pourquoi : elle ne peut pas voir un tic qu'on lui a caché, elle peut lire une sortie de programme.*

## Les pièges

- **Tu ne corriges pas un tic par le tic inverse.** Retirer tous les tirets puis aligner des phrases courtes de même longueur, avec seulement des points et des virgules, est devenu à son tour un signe d'IA. Tu varies la longueur des phrases comme quelqu'un qui parle.
- **Les conventions françaises restent** : « Madame, Monsieur, », « Je vous prie d'agréer… », les guillemets « » et l'apostrophe ’. Le lecteur attend ces formules ; ce qui trahit l'IA, c'est le remplissage entre elles.
- **Une voix off s'entend, elle ne se lit pas** : ni liste, ni parenthèse, des phrases qui se disent d'une traite.
- **Les exemples de `references/tics.md` sont inventés**, autour de personnages fictifs : tu ne reprends jamais leurs faits dans un vrai texte.

## Modifier la liste des tics

La liste des mots et tournures repérés est dans `scripts/motifs.toml`, et nulle part ailleurs. Pour ajouter un tic, tu y ajoutes son motif et un exemple dans `scripts/tests/test_analyse.py`, puis tu lances les tests depuis le dossier de la skill :

```bash
python -I -m unittest discover -s scripts/tests -t scripts
```

*Pourquoi une seule liste : deux listes divergent dès qu'on n'en corrige qu'une.*
