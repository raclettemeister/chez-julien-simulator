# Individual Health System — Architecture Plan
## Sweden Odyssey · Demo Power-Up

---

## 1. OBJECTIVE

Transform the game from a group-health abstraction into a system where **each scout carries personal conditions** (blisters, sprains, infections, fever, hypothermia) that:

- **Persist across days** — they don't reset each morning
- **Evolve** — heal naturally, worsen if ignored, kill if critical and untreated
- **Apply direct malus** — energy drain, pace penalty, immobilization risk
- **Create hard demo gates** — no medkit = someone dies; no rope = blocked + someone dies

---

## 2. DATA MODEL

### 2a. Scout object (already exists in `js/game.js:300`)
```js
{
  name: 'Moustak',
  health: 90,
  morale: 65,
  alive: true,
  conditions: []   // ← this array will now be populated with condition objects
}
```

### 2b. Condition object (new, stored in scout.conditions[])
```js
{
  id: 'blister',         // matches key in conditionCatalog
  severity: 'mild',      // 'mild' | 'moderate' | 'severe' | 'critical'
  daysActive: 0,         // increments each morning tick
  treated: false,        // true if medkit used this day (resets each morning)
}
```

---

## 3. CONDITION CATALOG (new in `js/game.js`)

```js
Game.conditionCatalog = {

  blister: {
    label: 'Ampoule',       icon: '🔴',
    energyMalus: -3,        // per day, applied to whole group
    paceEffect: 0,
    naturalHealChance:   { mild: 0.40, moderate: 0.20, severe: 0.05, critical: 0 },
    naturalWorsenChance: { mild: 0.15, moderate: 0.25, severe: 0.35, critical: 0.50 },
    treatWith: 'medkit',    treatEffect: 'cure',
    criticalKills: false,   worsensTo: 'infection',  // when severe→critical untreated
  },

  twisted_ankle: {
    label: 'Cheville tordue', icon: '🦵',
    energyMalus: -8,
    paceEffect: -0.10,      // -10% group pace per affected scout
    naturalHealChance:   { mild: 0.30, moderate: 0.15, severe: 0.05, critical: 0 },
    naturalWorsenChance: { mild: 0.20, moderate: 0.30, severe: 0.40, critical: 0.50 },
    treatWith: 'medkit',    treatEffect: 'downgrade',
    criticalKills: false,   worsensTo: null,  // critical = immobilized (carried or left)
  },

  knee_injury: {
    label: 'Genou blessé', icon: '🦴',
    energyMalus: -12,
    paceEffect: -0.15,
    naturalHealChance:   { moderate: 0.10, severe: 0.03, critical: 0 },
    naturalWorsenChance: { moderate: 0.30, severe: 0.40, critical: 0.50 },
    treatWith: 'medkit',    treatEffect: 'downgrade',
    criticalKills: false,
  },

  infection: {
    label: 'Infection', icon: '🤒',
    energyMalus: -10,
    paceEffect: 0,
    naturalHealChance:   { mild: 0.10, moderate: 0.05, severe: 0, critical: 0 },
    naturalWorsenChance: { mild: 0.40, moderate: 0.50, severe: 0.60, critical: 0.70 },
    treatWith: 'medkit',    treatEffect: 'cure',
    criticalKills: true,    // critical infection = death
  },

  fever: {
    label: 'Fièvre', icon: '🌡',
    energyMalus: -10,
    paceEffect: -0.10,
    naturalHealChance:   { mild: 0.25, moderate: 0.10, severe: 0.02, critical: 0 },
    naturalWorsenChance: { mild: 0.30, moderate: 0.40, severe: 0.50, critical: 0.60 },
    treatWith: 'medkit',    treatEffect: 'cure',
    criticalKills: true,
  },

  hypothermia: {
    label: 'Hypothermie', icon: '🥶',
    energyMalus: -8,
    paceEffect: -0.10,
    naturalHealChance:   { mild: 0.30, moderate: 0.10, severe: 0, critical: 0 },
    naturalWorsenChance: { mild: 0.20, moderate: 0.40, severe: 0.50, critical: 0.70 },
    treatWith: 'medkit',    treatEffect: 'downgrade',
    criticalKills: true,
  },

  frostbite: {
    label: 'Engelures', icon: '❄',
    energyMalus: -5,
    paceEffect: 0,
    naturalHealChance:   { mild: 0.20, moderate: 0.05, severe: 0 },
    naturalWorsenChance: { mild: 0.15, moderate: 0.25, severe: 0.30 },
    treatWith: 'medkit',    treatEffect: 'downgrade',
    criticalKills: false,
  },
}
```

---

## 4. NEW GAME FUNCTIONS (add to `js/game.js`)

### `addCondition(scoutName, conditionId, severity = 'mild')`
- Find scout by name in `state.party`
- If scout already has this condition, upgrade severity (if not already at max)
- Otherwise push new condition object
- Log to journal + event log
- Returns the scout object

### `removeCondition(scoutName, conditionId)`
- Find scout, filter out the condition from `conditions[]`
- Log "guéri" to journal

### `treatCondition(scoutName, conditionId)`
- Requires `hasItem('Trousse premiers soins')` → else return false
- Call `damageItem('Trousse premiers soins')`
- If treatEffect = 'cure': remove condition
- If treatEffect = 'downgrade': reduce severity by one step
- Log to journal

### `getAffectedScout(conditionId)`
- Returns first alive scout who has this condition
- Used by events to reference the specific victim

### `tickConditions()`  ← called every morning in `startDay()`
```
For each alive scout:
  For each condition in scout.conditions[]:
    condition.daysActive++
    condition.treated = false     ← reset daily flag
    
    roll = Math.random()
    healChance = catalog[id].naturalHealChance[severity]
    worsenChance = catalog[id].naturalWorsenChance[severity]
    
    if roll < healChance:
      downgrade severity OR remove if 'mild'
      push "X heals naturally" to morningReport[]
      
    elif roll < healChance + worsenChance:
      upgrade severity
      push "X worsens" to morningReport[]
      
      if new severity = 'critical' AND criticalKills:
        killScout(cause)
        
      if worsensTo AND severity was 'severe':
        removeCondition(scout, id)
        addCondition(scout, worsensTo, 'mild')

Apply pace/energy malus from all conditions:
  totalEnergyMalus = sum of all energyMalus values across all conditions
  modifyResource('energy', totalEnergyMalus)  ← only if non-zero

Return morningReport[] (used by morning condition UI)
```

### `getConditionPaceMalus()`
```
Returns: product of all paceEffect values from all alive scouts' conditions
e.g., two scouts each with twisted_ankle (-0.10) → multiplier = 0.81
```

### Modify `calculateDailyDistance()`
```js
// After existing healthM and weatherM:
const condM = this.getConditionPaceMalus();
d *= condM;
```

---

## 5. NEW & REWRITTEN EVENTS (in `js/events.js`)

### Event: `eventBlister` (new, added to generic pool)
```
AMPOULE PERCÉE

Shikari s'arrête en clochant. Il retire sa chaussure.
"C'est... profond."

Choices:
A) Ignorer et continuer → addCondition('Shikari', 'blister', 'mild'), -3 morale
B) Pansement de fortune (chiffon) → addCondition(..., 'mild') + treated=true, small chance stays mild
C) Trousse de premiers soins → if hasItem → cure immediately; else "Pas de trousse."
```

### Event: `eventTwistedAnkle` (REWRITTEN — replaces current)
```
CHEVILLE TORDUE

Moustak glisse sur une racine. Cri. Cheville enflée.
"Je peux continuer..." (Il ne peut probablement pas.)

Choices:
A) Soigner avec la trousse → treatCondition → removes condition; no medkit → "Pas de trousse"
B) Porter Moustak → addCondition('Moustak', 'twisted_ankle', 'mild') + -20 energy + +10 morale
C) Lui bander la cheville grossièrement → addCondition('Moustak', 'twisted_ankle', 'moderate') + -8 energy
D) Continuer en le forçant → addCondition('Moustak', 'twisted_ankle', 'severe') + -5 morale

→ Condition now persists: each day it may worsen or heal
```

### Event: `eventKneeInjury` (new, mountain + wilderness pool)
```
GENOU BLESSÉ

Shikra descend en courant. Un craquement. Il tombe.
"Mon genou... je peux pas plier la jambe."

Choices:
A) Trousse premiers soins → treatCondition (downgrade to moderate)
B) Attelle de fortune (branche) → addCondition('Shikra', 'knee_injury', 'moderate')
C) Continuer coûte que coûte → addCondition('Shikra', 'knee_injury', 'severe'), -15 morale

→ knee_injury at severe: -15% group pace per day until healed
→ knee_injury at critical: scout can't walk → forced carry or leave
```

### Event: `eventInfection` (new, triggered by tickConditions worsensTo)
```
INFECTION

Shikari montre son pied. Rouge. Chaud. Gonflé.
"C'est mon ampoule... ça s'est infecté."

Choices:
A) Trousse premiers soins → if hasItem → cure infection; ELSE:
   "Pas de trousse. L'infection continue."
   → addCondition with 'moderate' infection, escalating
B) Eau bouillie + linge propre → downgrade once, but condition stays
C) Ignorer → condition worsens next tick, 2 days to critical → death
```

### Event: `eventFeverScout` (new, added to generic pool Day 4+)
```
FIÈVRE AU CAMP

Lemming ne mange pas ce soir. Il tremble.
"J'ai froid... mais j'ai chaud."
Kana pose la main sur son front : "Il est brûlant."

Choices:
A) Trousse premiers soins → if hasItem → cure; ELSE "Pas de trousse."
B) Repos forcé (halte 1 jour) → condition stays mild, -15 energy (lost day)
C) Continuer quand même → condition worsens; 2 days without medkit → death
```

---

## 6. SCRIPTED DEMO GATES

### Demo Gate 1 — Day 3: The Blister That Kills (Medkit Gate)

**In `day3Morning()` (currently exists in game.js):**
After the Uppsala narrative, add a scripted afternoon event:

```
JOUR 3 · APRÈS-MIDI · SALA

Moustak boite depuis ce matin. Il n'a rien dit.
À l'étape du soir, Kana le voit enlever sa chaussure.
L'ampoule a percé. La peau est à vif. Rouge autour.

→ addCondition('Moustak', 'blister', 'moderate')

Choices:
A) Soigner avec la trousse médicale
   → if medkit: treatCondition → healed. "Sage décision."
   → if no medkit: "Pas de trousse médicale. On fait avec un chiffon."
     → condition stays moderate, daysActive=0, worsenChance high
B) Ignorer ("Il est costaud, ça va passer")
   → condition stays, morale -3

Journal: "Moustak : ampoule percée. À surveiller."
```

**Day 4 morning `tickConditions()`:**
- If blister moderate + not treated → 35% chance worsens to severe → triggers `eventInfection` automatically
- If blister severe and no medkit → Day 5: 60% chance critical → **Moustak dies of sepsis**

**Day 5 morning death text (if critical):**
```
JOUR 5 · MATIN

Moustak ne se lève pas.
La fièvre a gagné dans la nuit.
L'infection s'est propagée.

Sans trousse de premiers soins, il n'y avait rien à faire.

[Moustak est mort. Sepsis.]

Ourson : "On aurait dû acheter la trousse à Stockholm."

→ morale -25, scouts -1
```

---

### Demo Gate 2 — Day 5: The Torrent (Rope Gate)

**In `day5Morning()` (Lake Siljan), add scripted afternoon crossing:**

```
JOUR 5 · APRÈS-MIDI

Le groupe arrive à un torrent de montagne alimenté par la fonte des neiges.
L'eau est noire. Rapide. Profonde.

Il n'y a pas de pont.

Argali : "On peut traverser. Mais c'est risqué sans aide."

Choices:
A) Utiliser la corde parachute (si inventaire)
   → if hasItem('Corde parachute'):
     "La corde tendue entre deux arbres. Le groupe passe en 15 minutes."
     -8 energy. +5 morale. 0 risque.
   → else: bouton grisé / message "Vous n'avez pas de corde."

B) Chaîne humaine (sans corde)
   → roll: 80% → -15 energy, "Tout le monde passe. De justesse."
   → 20% → killScout("Emporté par le courant") → morale -25
   → Text: "Le courant est plus fort qu'il n'y paraît."

C) Construire un pont de fortune (3h de travail)
   → -20 energy, -8 food (lost time), but 100% safe
   → "3 heures de troncs et de transpiration. Personne ne tombe."
```

**If scout dies without rope:**
```
[NOM] a glissé dans le courant.

La rivière était froide.
Elle ne l'a pas rendu.

Ourson, depuis la rive : "On aurait dû prendre la corde à Stockholm."

→ morale -28, scouts -1
→ Journal: "La corde coûtait 50 SEK. La vie de [NOM] valait plus."
```

---

### Demo Gate 3 — Day 8: Mountain Cold Snap (Warm Layer Gate)

**In `day8Morning()` (Fulufjallet), scripted camp event:**

```
JOUR 8 · CAMP · FULUFJALLET · 1 420m

La nuit tombe à 1400m. Le thermomètre plonge.
Shikari frissonne. Reedunka aussi.

La température descend à -3°C. En juillet.

Choices:
A) Distribuer les couches supplémentaires (si inventaire)
   → if hasItem('Couche supplémentaire'):
     "Tout le monde enfile une couche. La nuit est froide mais supportable."
     0 conditions. +3 morale.
   → else: bouton grisé.

B) Faire un grand feu toute la nuit
   → -6 food (bois = rations brûlées) → 60% safe
   → 40%: addCondition(2 random scouts, 'hypothermia', 'mild')

C) Se serrer les uns contre les autres (pas de couches, pas de feu suffisant)
   → addCondition(3 random scouts, 'hypothermia', 'mild')
   → "La nuit est longue. Personne ne dort vraiment."
```

**Day 9/10 ticks without medkit:**
- mild hypothermia → moderate → severe → critical = death
- With medkit: `treatCondition` available each morning

**Day 10 death text (if critical hypothermia):**
```
JOUR 10 · MATIN

[NOM] ne répond plus.
Hypothermie profonde. Corps en arrêt progressif.

Sans trousse médicale pour stabiliser,
il n'y avait rien à faire dans ce froid.

→ killScout("Hypothermie non traitée. Le froid gagne toujours.")
→ morale -30, scouts -1
```

---

### Demo Gate 4 — Day 7: Contaminated Water (Purification Tablets Gate)

**In `day7Morning()` (Orsa Finnmark — deep wilderness), scripted afternoon event:**

```
JOUR 7 · APRÈS-MIDI · ORSA FINNMARK

Le groupe s'arrête près d'un ruisseau.
Les gourdes sont vides depuis deux heures.
L'eau est claire. Presque propre.
Presque.

Argali : "C'est de l'eau de surface. En montagne suédoise.
          À cette époque, des animaux en amont..."
Malamut coupe : "J'ai soif."

Choices:
A) Utiliser les comprimés de purification (si inventaire)
   → if hasItem('Comprimés purif. eau'):
     "30 secondes par gourde. Tout le monde attend en silence.
      L'eau est propre. Le risque est nul."
     0 conditions. Journée normale.
   → else: bouton grisé / message "Vous n'avez pas de comprimés."

B) Faire bouillir l'eau (30 minutes, coût énergie)
   → -8 energy (temps et feu)
   → "Lent mais sûr. Pas de maladie."
   → 0 conditions.

C) Boire sans traiter (tout le monde a soif)
   → 2 scouts aléatoires: addCondition(scout, 'fever', 'mild')
   → morale -5 ("On a eu tort")
   → Journal: "Eau non traitée bue au ruisseau d'Orsa. Erreur."

D) Continuer sans boire (reporter le problème)
   → morale -8 ("La soif est réelle")
   → -5 energy (déshydratation)
   → "Le groupe continue. Assoiffé. La prochaine source sera loin."
```

**Day 8 morning tick (si fever contractée):**
- mild fever × 2 scouts → with medkit → `treatCondition` available
- without medkit: worsens to moderate → severe

**Day 9 death text (si critical sans trousse):**
```
JOUR 9 · MATIN

[NOM] n'a pas résisté à la fièvre.
Trois jours depuis l'eau du ruisseau.
Sans trousse médicale pour faire baisser la température...

Malamut, pour une fois silencieux : "Les comprimés coûtaient 30 SEK."

→ killScout("Fièvre. Eau contaminée non traitée.")
→ morale -28, scouts -1
→ Journal: "Les comprimés de purification coûtaient 30 SEK à Stockholm.
            La vie de [NOM] valait plus."
```

**Connexion avec le shop (renforcement rétroactif):**
- La description existante des comprimés dit déjà : *"Plusieurs sources douteuses sur le parcours. Élimine le risque."*
- Le hint existant dit : *"Tier A — IMPORTANT"*
- → Gate 4 prouve rétroactivement que ce hint était exact

---

## 7. UI CHANGES (`js/ui.js`)

### 7a. `renderStatusTab()` — individual condition badges

Current status tab shows a list of scouts with health/morale bars.
**Add:** below each scout's name, render condition badges:

```html
<div class="scout-conditions">
  <span class="cond-badge cond-moderate">🔴 Ampoule (modérée)</span>
  <span class="cond-badge cond-severe">🥶 Hypothermie (sévère)</span>
</div>
```

CSS severity colors:
- `mild` → yellow `#E8A832`
- `moderate` → orange `#E87832`
- `severe` → red `#CC2244`
- `critical` → flashing red `#FF0000` with pulse animation

### 7b. Morning condition report

At the start of each new day, after `tickConditions()` returns a report array:

```
RAPPORT MÉDICAL — JOUR 4

🔴 Moustak : ampoule percée → s'aggrave (modérée → sévère)
   "La peau autour rougit. Ça ressemble à une infection."

🥶 Reedunka : légère hypothermie → guérie naturellement
   "Il a l'air mieux ce matin."

⚠ SANS SOIN : l'ampoule de Moustak peut devenir fatale dans 1-2 jours.
```

Shown as a `UI.showText()` call at the start of `startDay()`, after `tickConditions()`.

---

## 8. FLOW DIAGRAM

```
DAY START
  │
  ├─ tickConditions()
  │     ├─ Roll heal/worsen per scout per condition
  │     ├─ Kill if critical + lethal
  │     ├─ Transform blister→infection if worsensTo fires
  │     └─ Return morningReport[]
  │
  ├─ showMorningConditionReport(morningReport)
  │     └─ UI.showText() with condition updates
  │
  ├─ dayXMorning()  (scripted morning events)
  │
  ├─ doAfternoon()
  │     ├─ calculateDailyDistance()  ← includes conditionPaceMalus
  │     ├─ Phase 1-4: banter / small / events
  │     │     └─ eventPool includes blister, ankle, knee, fever events
  │     └─ scripted gate events (torrent Day 5, cold snap Day 8)
  │
  └─ campPhase()
        └─ treatCondition() available if medkit in inventory
```

---

## 9. FILES TO MODIFY

| File | Changes |
|------|---------|
| [`js/game.js`](js/game.js) | Add `conditionCatalog`, `addCondition()`, `removeCondition()`, `treatCondition()`, `tickConditions()`, `getConditionPaceMalus()`. Modify `startDay()`, `calculateDailyDistance()`. Add Day 3/5/8 scripted gates. |
| [`js/events.js`](js/events.js) | Rewrite `eventTwistedAnkle`. Add `eventBlister`, `eventKneeInjury`, `eventInfection`, `eventFeverScout`. Wire into `getEventPool()`. |
| [`js/ui.js`](js/ui.js) | Update `renderStatusTab()` with condition badges. Add `showConditionReport()` function. |

---

## 10. DESIGN PRINCIPLES

1. **Conditions are visible** — players always know who is sick and how bad
2. **Consequence is delayed but inevitable** — not instant death, but 2-3 days to fix it
3. **Equipment decisions matter retroactively** — missing the medkit at Stockholm haunts you on Day 5
4. **Named scouts, not anonymous victims** — Moustak dies, not "a scout"
5. **Hard gates are scripted** — demo doesn't rely on random chance for key deaths; it scripts them if requirements not met
6. **Natural healing exists** — mild conditions can resolve; severe ones almost never do without treatment
