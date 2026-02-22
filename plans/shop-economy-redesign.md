# Shop & Economy Redesign — Architecture Plan
## Sweden Odyssey · Strategic Purchase System

---

## 1. OBJECTIF

Transformer le shop d'un menu "tout disponible partout" en un **système d'économie stratégique** où :

- **L'argent est abondant au départ** mais pratiquement impossible à regagner en cours de jeu
- **Chaque ville a un quota d'achats limité** — Stockholm = 3 max, villes = 2 max, wilderness = 1 max
- **Certains objets sont exclusifs à Stockholm** — on ne peut pas les trouver ailleurs
- **Les prix augmentent à chaque étape** — acheter tard coûte beaucoup plus cher
- **Des substituts se trouvent pendant le voyage** — créant la tension "ai-je gaspillé mes SEK ?"
- **Les substituts ont 50% d'efficacité** — premium = 100%, substitut = 50%, rien = dés de mort

---

## 2. ÉCONOMIE GLOBALE

### 2a. Argent de départ
```
Avant : 450 SEK
Après : 650 SEK
```
**Justification** : Le joueur doit *sentir* qu'il a de l'argent, puis réaliser que les bonnes décisions coûtent cher et qu'il a tout gaspillé si mal dépensé.

### 2b. Sources de revenus en jeu (très limitées)

| Événement | Jour | Montant | Probabilité |
|-----------|------|---------|-------------|
| Vente de truites à des campeurs de passage | Jour 5 (Lac Siljan) | +20 SEK | ~40% (si canne à pêche + bonne pêche) |
| Portefeuille trouvé dans les rochers | Jour 9 (Idre montagne) | +35 SEK | ~25% (événement rare) |
| **Total possible** | | **+55 SEK max** | rare |

**Revenus totaux possibles sur toute la partie : 55 SEK (non garantis)**

### 2c. Dépenses incompressibles
- Repas chaud en ville (optionnel) : 60 SEK
- Nuit en auberge (optionnel) : 80 SEK
- Carte postale Mora (scripted) : 30 SEK
- Réparations équipement : variable

---

## 3. SYSTÈME DE QUOTAS PAR BOUTIQUE

### 3a. Nouveau champ d'état
```js
// Dans Game.state (game.js ~ligne 42)
shopSlotsUsed: {},  // { 'Stockholm': 2, 'Mora': 1, ... }
```

### 3b. Limites par type de lieu

| Type | Quota d'achats | Exemple |
|------|---------------|---------|
| `city` | **3 articles max** | Stockholm |
| `town` | **2 articles max** | Sigtuna, Uppsala, Mora |
| `wilderness` | **1 article max** | Cache Orsa Finnmark |
| `mountain` | **1 article max** | Fjällstuga Idre/Grövelsjön |

### 3c. Logique d'affichage
- Le header du shop affiche : `Achats restants : 2/3`
- Quand le quota est atteint : boutons d'achat désactivés (grisés), message `QUOTA ATTEINT`
- Le bouton "Retour" reste toujours disponible

---

## 4. DISPONIBILITÉ DES ARTICLES REDESSINÉE

### 4a. Tableau de disponibilité

| Article | Tier | Stockholm | Sigtuna/Uppsala | Mora | Wilderness | Montagne |
|---------|------|-----------|-----------------|------|------------|----------|
| Nourriture (20 kg) | A | ✓ 80 | ✓ 95 | ✓ 95 | ✓ 130 | ✓ 150 |
| Trousse médicale | **S** | ✓ 150 | ✓ 170 | ✓ 170 | ✓ 220 | ✓ 250 |
| Corde parachute 30m | **S** | ✓ 50 | ✓ 65 | ✓ 65 | ✓ 90 | ✓ 110 |
| Comprimés purif. eau | A | ✓ 30 | ✓ 40 | ✓ 40 | ✓ 60 | ✗ |
| Raquettes à neige | A | ✓ 150 | ✗ | ✗ | ✗ | ✓ 200 |
| Équipement de pluie | B | ✓ 80 | ✓ 95 | ✓ 95 | ✗ | ✗ |
| Couche supplémentaire | A | ✓ 80 | ✗ | ✓ 100 | ✗ | ✓ 160 |
| Kit réparation bottes | B | ✓ 40 | ✓ 55 | ✓ 55 | ✗ | ✗ |
| Répulsif anti-moustiques | B | ✓ 35 | ✓ 40 | ✓ 40 | ✗ | ✗ |
| Jumelles | C | ✓ 90 | ✗ | ✗ | ✗ | ✗ |

**Articles exclusifs Stockholm** : Raquettes, Jumelles (+ Couche chaude à prix bas)
**Dernière chance Mora** : Couche chaude, Kit bottes, Répulsif — avant la wilderness

### 4b. Changements dans `shopCatalog`
- Modifier le champ `available` de chaque article
- Ajouter un champ `cityExclusive: true` pour les articles uniquement disponibles en ville (affiche une note d'avertissement)

---

## 5. LA SÉQUENCE D'ACHAT OPTIMALE (META)

### 5a. Run parfait
```
Stockholm (3 slots, bas prix) :
  → Corde parachute 30m     =  50 SEK  ← S-tier, jamais moins cher
  → Trousse médicale        = 150 SEK  ← S-tier, jamais moins cher
  → Raquettes à neige       = 150 SEK  ← EXCLUSIF Stockholm (ou montagne = 200)
  TOTAL Stockholm : 350 SEK / 650 SEK restant = 300 SEK

Mora (2 slots, prix intermédiaires) :
  → Couche supplémentaire   = 100 SEK  ← avant wilderness froide
  → Comprimés purif. eau    =  40 SEK  ← avant wilderness
  TOTAL Mora : 140 SEK / restant = 160 SEK

BUDGET TOTAL DÉPENSÉ : 490 SEK
RESTE : 160 SEK (pour repas, auberge, urgences)
```

### 5b. Run moyen (pièges classiques)
```
Stockholm (3 slots gaspillés) :
  → Jumelles (C-tier)       =  90 SEK  ← pratiquement inutiles
  → Répulsif moustiques     =  35 SEK  ← confort, pas survie
  → Équipement de pluie     =  80 SEK  ← déjà inclus dans inventaire de base
  TOTAL Stockholm : 205 SEK — AUCUN article S ou A-critique acheté

  Mora (trop tard pour les essentiels) :
  → Corde = 65 SEK, Trousse = 170 SEK (plus cher qu'à Stockholm)
  → Raquettes INDISPONIBLES à Mora — devra les acheter 200 SEK en montagne

  Conséquence : manque d'argent pour tout, choisit entre corde OU trousse
```

### 5c. Découverte du meta
Le joueur doit découvrir par lui-même (ou par échec) que :
- Il ne faut **jamais** acheter un article tier B ou C à Stockholm si on ne l'a pas vu ailleurs
- La corde est moins chère que la trousse mais les deux sont vitales — lequel en premier ?
- Les raquettes disparaissent après Stockholm (sauf montagne à 200 SEK — +33%)

---

## 6. OBJETS TROUVABLES PENDANT LE VOYAGE

### 6a. Nouveaux objets substituts (dans `shopCatalog` ou inventaire dynamique)

```js
// Substituts trouvables — jamais achetables
{
  id: 'stickRope',
  name: 'Bout de bois solide',
  desc: 'Trouvé en forêt. Peut servir à tendre une corde de fortune.',
  tier: 'substitute',
  substitute: true,
  substitutes: 'rope',   // remplace la corde
  effectiveness: 0.5,    // 50% d'efficacité
  found: false           // devient true quand trouvé en jeu
},
{
  id: 'herbs',
  name: 'Plantes médicinales',
  desc: 'Herbes identifiées par Argali. Usage médical rudimentaire.',
  tier: 'substitute',
  substitute: true,
  substitutes: 'medkit',
  effectiveness: 0.5,
  found: false
}
```

### 6b. Événements de découverte

**Bout de bois** — déclenche pendant le voyage en forêt (Jours 4, 7 — wilderness) :
```
"TROUVAILLE EN FORÊT

Shikari s'arrête devant un pin tombé.
"Regardez ça." Il montre une branche droite, 2m, pas de nœud.
"On peut la porter. Au cas où."

[Prendre le bout de bois — pas de poids significatif]
[Laisser — on voyage léger]"
```
- Chance : 35% par jour en wilderness/mountain
- Si la corde est déjà dans l'inventaire : l'événement ne se déclenche pas
- Une seule trouvaille possible

**Plantes médicinales** — déclenche pendant le voyage (Jours 6-9, wilderness/montagne) :
```
"BOTANIQUE DE TERRAIN

Argali s'agenouille dans les hautes herbes.
"Achillée millefeuille. Antiseptique naturel. En Mongolie, on en met partout."
Surikat : "Efficace ?"
Argali (honnête) : "À 50%. Mais ça vaut rien de rien."

[Cueillir les plantes — +Plantes médicinales à l'inventaire]
[Continuer — on n'a pas le temps]"
```
- Chance : 30% par jour en wilderness (une seule fois possible)
- Si trousse médicale en bon état : chance réduite à 10%

---

## 7. SYSTÈME DE SUBSTITUTION DANS LES ÉVÉNEMENTS CRITIQUES

### 7a. Arbre de décision — Traversée de torrent (rivière)

```
TRAVERSÉE DE TORRENT
├─ hasItem('Corde parachute') → Choix : "Corde tendue (0% de risque)"
├─ hasItem('Bout de bois') → Choix : "Bout de bois comme prise (50% de risque : chute/hypothermie)"
└─ rien → Choix : "Traverser à mains nues" (75% de risque : mort possible)
             └─ "Chercher un gué" (aléatoire : 50% trouve un gué sûr, 50% perd 2h et -15 énergie)
```

**Avec corde** : 0% risque, narratif "La corde tendue. Chacun traverse en s'y tenant."
**Avec bout de bois** : jet de dé — 50% succès, 50% = chute dans l'eau, hypothermie (+condition), -20 énergie
**Sans rien, traversée directe** : 25% survie sans dommage, 50% hypothermie sévère, 25% mort de 1 scout

### 7b. Arbre de décision — Blessure grave (genou/cheville/infection)

```
SOINS D'URGENCE
├─ hasItem('Trousse médicale') → "Soigner avec la trousse (100% — condition guérie)"
├─ hasItem('Plantes médicinales') → "Traiter aux plantes (50% — condition réduite d'un cran)"
│    → Succès (50%) : sévère → modéré, modéré → léger
│    → Échec (50%) : aucun effet, +message "Les plantes n'ont pas suffi"
└─ rien → options de fortune déjà existantes (porter, bander, ignorer)
```

### 7c. Arbre de décision — Source d'eau douteuse

```
EAU DOUTEUSE
├─ hasItem('Comprimés purif. eau') → "Purifier (100% — eau potable, 0% risque)"
├─ Toujours disponible → "Faire bouillir (70% sûr, 30% : légère intoxication → -10 énergie)"
└─ "Boire sans traitement" → 30% sûr, 50% gastro → -20 énergie +condition, 20% fièvre → +condition sévère
```
*Note* : Faire bouillir nécessite le réchaud (dans l'inventaire de base) — toujours disponible. C'est la vraie alternative réaliste scout.

---

## 8. INTERFACE SHOP — MODIFICATIONS

### 8a. Header du shop
```
FJÄLLRÄVEN — STOCKHOLM

Le magasin outdoor sent le Gore-Tex et l'ambition.
⚑ À Stockholm, tout est disponible. Les prix ne seront jamais aussi bas.
   Après ici : certains articles disparaissent définitivement.

Argent : 650 SEK  · Nourriture : 120 kg
━━━━━━━━━━━━━━━━━━━━━━━━
ACHATS RESTANTS : 3/3
━━━━━━━━━━━━━━━━━━━━━━━━
```

### 8b. Quand quota atteint
```
QUOTA ATTEINT — 3 achats effectués à Stockholm.
Votre sac ne peut pas tout contenir. Continuez votre route.

[Quitter le magasin]
```

### 8c. Articles avec note "Exclusif / Dernière chance"
- Articles `cityExclusive: true` → afficher `⚠ EXCLUSIF STOCKHOLM` en rouge
- Articles absents dans la prochaine ville → afficher `⚠ DERNIÈRE CHANCE ICI`

---

## 9. MODIFICATIONS DE CODE — RÉSUMÉ

### 9a. `js/game.js`

| Section | Modification |
|---------|-------------|
| `state.money` ligne ~23 | `450` → `650` |
| `state` (après ligne 87) | Ajouter `shopSlotsUsed: {}` |
| `shopCatalog` | Modifier champ `available` de chaque article + ajouter `cityExclusive`, `slotCost` |
| `showShop()` | Lire slots restants, griser les boutons si quota atteint, afficher compteur |
| `_buyItem()` | Incrémenter `state.shopSlotsUsed[location]`, bloquer si quota atteint |
| `initInventory()` | Aucun changement |

### 9b. `js/events.js`

| Section | Modification |
|---------|-------------|
| `eventRiverCrossing` (existant) | Ajouter branche bout de bois (50%) |
| `eventTwistedAnkle` / injury events | Ajouter branche plantes médicinales (50%) |
| `eventWaterSource` (existant) | Ajouter branche bouillir (70%) |
| Nouveaux : `eventFoundStick`, `eventFoundHerbs` | Créer ces 2 événements de découverte |
| Nouveau : `eventFoundWallet` | Événement rare Jour 9 — +35 SEK |
| Jour 5 fishing bonus | Ajouter variante "vente de poisson" → +20 SEK |

---

## 10. CARTE ÉCONOMIQUE COMPLÈTE

```
JOUR 1 — STOCKHOLM (city) ── 3 slots ── PRIX BAS
  Items exclusifs : Raquettes (150), Jumelles (90)
  Vitaux disponibles ici au meilleur prix : Corde (50), Trousse (150), Comprimés (30)
  BUDGET DÉPART : 650 SEK

JOUR 2-3 — SIGTUNA / UPPSALA (town) ── 2 slots ── PRIX MOYENS
  Vitaux encore dispo : Corde (65), Trousse (170), Comprimés (40)
  Raquettes INDISPONIBLES
  REVENUS POSSIBLES : 0

JOUR 4-6 — MORA (town) ── 2 slots ── PRIX MOYENS ── ⚠ DERNIÈRE VILLE
  Warning spécial : "Après Mora : wilderness puis montagne. Aucune ville."
  Couche chaude (100) ← dernière chance avant montagne
  Raquettes INDISPONIBLES
  REVENUS POSSIBLES : 0

JOUR 5 — LAC SILJAN — EVENT
  Pêche → vente poisson → +20 SEK (40% chance)

JOUR 7 — ORSA FINNMARK (wilderness) ── 1 slot ── PRIX ÉLEVÉS
  Only : Nourriture (130), Trousse urgence (220)
  EVENT : Bout de bois trouvable (35%)
  EVENT : Plantes médicinales trouvables (30%)

JOUR 8-9 — FULUFJALLET / IDRE (mountain) ── 1 slot ── PRIX MAX
  Only : Nourriture (150), Trousse (250), Raquettes (200)
  EVENT : Portefeuille trouvé (25%) → +35 SEK

JOUR 10-14 — MONTAGNE / EAU ── aucun shop ──
  Aucun achat possible. Ce qu'on a, c'est ce qu'on a.
```

---

## 11. ÉQUILIBRE — VÉRIFICATION

| Scénario | Budget utilisé | Reste | Issue |
|----------|---------------|-------|-------|
| Run parfait (corde+trousse+raquettes à Sthlm, couche+comprimés à Mora) | 490 SEK | 160 SEK | Victoire possible |
| Run moyen (achats mixtes, oublie corde) | 400 SEK | 250 SEK | Problème rivière → mort scout |
| Run gaspilleur (achats tier B/C à Sthlm) | 205 SEK | 445 SEK | Argent mais rien de vital → catastrophe montagne |
| Run survivaliste (ne dépense rien) | 0 SEK | 650 SEK | Hypothermie, infections, mort = game over |

---

## 12. FICHIERS IMPACTÉS

- [`js/game.js`](../js/game.js) — state, shopCatalog, showShop(), _buyItem(), money init
- [`js/events.js`](../js/events.js) — substitution branches, 4 nouveaux événements
