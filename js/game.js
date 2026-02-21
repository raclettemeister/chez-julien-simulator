// ═══════════════════════════════════════════════════════════════════
// SWEDEN ODYSSEY — Game Engine
// Full-screen canvas · Days 1-6 scripted · Phase transitions
// ═══════════════════════════════════════════════════════════════════

const Game = {
    canvas: null,
    ctx:    null,
    width:  0,
    height: 0,

    state: {
        day:          1,
        phase:        'morning',
        location:     'Stockholm',
        locationType: 'city',

        // Oregon Trail resources
        scouts:     16,
        maxScouts:  16,
        health:     'good',
        food:       120,
        money:      650,

        // Travel settings
        pace:         'steady',
        rations:      'filling',
        weather:      'clear',

        // Distance tracking
        distanceToNext:   45,
        kmPerDay:         25,
        distanceCovered:  0,

        // Party
        party:       [],
        deadScouts:  [],

        // Journal
        journalEntries: [],

        // Inventory
        inventory: [],

        // Animation state
        temperature:  18,
        sceneTime:    0,
        travelOffset: 0,
        particles:    [],

        // Game flow
        gameOver:     false,
        victory:      false,
        currentEvent: null,
        inMinigame:   false,

        // 20s phased travel (4 phases × 5s)
        travelPhaseIndex:  0,
        travelCampFn:      null,
        travelCustomEventFn: null,
        travelPhaseDist:   0,
        travelPhaseFood:   0,
        travelPhaseTimerId: null,
        travelPhaseFullDuration: 7500,  // full duration of the current phase (for pause math)
        travelPhaseStartedAt:    null,  // Date.now() when the current phase timer started

        // Run variance (Oregon Trail–style: peaceful vs harsh run)
        runMood: 0.5,

        // Progression & scripted event flags
        scoutToughness: 0,          // 0 = rookies, grows +8/day, max 80
        lastCampChoice: null,       // 'rest' | 'fish' | 'slingshot' | 'sleep'
        shikraKneeHandled: false,   // prevents firing twice
        jaguaroundiQuitHandled: false,
        blistersFired: false,

        // Tab pause system
        travelPaused:   false,
        travelPausedAt: null,       // Date.now() when paused
        travelPhaseRemaining: 7500, // ms remaining when paused

        // Skip-button mode: 'phase' | 'content' | 'disabled'
        // 'phase'   = counting down, skip ends timer and rolls content
        // 'content' = banter/small showing, skip dismisses it and advances
        // 'disabled'= full event open, skip does nothing
        travelSkipMode: 'phase',
        travelSkipCallback: null,   // stored callback to call when skipping content
        travelAutoSkip: false,      // true when phase was skipped → auto-resolve banter/small

        // Shop quota system — tracks purchases per location name
        shopSlotsUsed: {},          // { 'Stockholm': 2, 'Mora': 1, ... }
        // Slot limits: city=3, town=2, wilderness=1, mountain=1

        // Economy event flags — one-time income events
        walletFound: false,         // Jour 9 rochers montagne (+35 SEK)
        fishSold:    false,         // Jour 5 Lac Siljan (+20 SEK)
    },

    // ── Shop catalog (location-sensitive pricing) ────────────────────
    // available[]: which location types carry this item
    // cityExclusive: true → warn player this disappears after Stockholm
    // lastChanceTown: true → warn player this is last chance before wilderness
    shopCatalog: [
        {
            id: 'food',
            name: 'Nourriture (20 kg)',
            desc: 'Rations pour plusieurs jours.',
            tier: 'A',
            hint: 'Environ 1.5 jours de rations pour 16 scouts.',
            price: { city: 80, town: 95, wilderness: 130, mountain: 150 },
            available: ['city','town','wilderness','mountain'],
            buy(state) { Game.modifyResource('food', 20); Game.addJournalEntry('Rations achetées.'); return '+20 kg de nourriture.'; }
        },
        {
            id: 'medkit',
            name: 'Trousse médicale',
            desc: 'Bandages, antiseptique, anti-douleurs. 100% d\'efficacité.',
            tier: 'S',
            hint: 'Seul moyen de traiter à 100% fractures, infections et hypothermie. Les plantes (trouvables en forêt) ne font que 50%.',
            price: { city: 150, town: 170, wilderness: 220, mountain: 250 },
            available: ['city','town','wilderness','mountain'],
            buy(state) { Game.modifyResource('health', 1); const kit = state.inventory.find(i => i.name.includes('Trousse')); if(kit) kit.condition='Bon'; Game.addJournalEntry('Trousse médicale achetée.'); return 'Trousse médicale rechargée. +1 Santé.'; }
        },
        {
            id: 'rope',
            name: 'Corde parachute 30m',
            desc: 'Indispensable pour traversées de torrents et escalades.',
            tier: 'S',
            hint: 'Traversées : 0% de risque avec la corde. Sans elle, dés de mort. Un bout de bois (trouvable en forêt) ne fait que 50%.',
            price: { city: 50, town: 65, wilderness: 90, mountain: 110 },
            available: ['city','town','wilderness','mountain'],
            buy(state) { state.inventory.push({ name: 'Corde parachute', condition: 'Bon', desc: 'Traversées, escalades, construction' }); Game.addJournalEntry('Corde parachute achetée.'); return 'Corde parachute ajoutée à l\'inventaire.'; }
        },
        {
            id: 'tablets',
            name: 'Comprimés purification eau',
            desc: 'Rend l\'eau des sources potable instantanément.',
            tier: 'A',
            hint: 'Plusieurs sources douteuses sur le parcours. Élimine tout risque. Sans eux, faire bouillir = 70% sûr seulement.',
            price: { city: 30, town: 40, wilderness: 60 },
            available: ['city','town','wilderness'],
            buy(state) { state.inventory.push({ name: 'Comprimés purif. eau', condition: 'Bon', desc: 'Eau potable instantanée' }); Game.addJournalEntry('Comprimés de purification achetés.'); return 'Comprimés de purification ajoutés.'; }
        },
        {
            id: 'snowshoes',
            name: 'Raquettes à neige',
            desc: 'Réduisent la fatigue en terrain neigeux.',
            tier: 'A',
            cityExclusive: true,
            hint: 'Jours 8-12 : 3+ traversées de neige. -12 énergie chacune sans raquettes. EXCLUSIF Stockholm (ou refuge montagne à 200 SEK — +33%).',
            price: { city: 150, mountain: 200 },
            available: ['city','mountain'],
            buy(state) { state.inventory.push({ name: 'Raquettes à neige', condition: 'Bon', desc: 'Traversées neige moins épuisantes' }); Game.addJournalEntry('Raquettes achetées.'); return 'Raquettes à neige : la prochaine traversée de neige sera moins éprouvante.'; }
        },
        {
            id: 'warmLayer',
            name: 'Couche supplémentaire (laine)',
            desc: 'Protège contre les coups de froid nocturnes en montagne.',
            tier: 'A',
            lastChanceTown: true,
            hint: 'Nuits de montagne : hypothermie sans couche chaude. Dernière chance à Mora avant la wilderness.',
            price: { city: 80, town: 100, mountain: 160 },
            available: ['city','town','mountain'],
            buy(state) { state.inventory.push({ name: 'Couche supplémentaire', condition: 'Bon', desc: 'Protection froid nocturne' }); Game.addJournalEntry('Couche chaude achetée.'); return 'Couche laine ajoutée. Les nuits froides seront moins dangereuses.'; }
        },
        {
            id: 'rainGear',
            name: 'Équipement de pluie',
            desc: 'Imperméables renforcés pour tout le groupe.',
            tier: 'B',
            hint: 'Utile mais déjà inclus dans l\'équipement de base. Pas critique.',
            price: { city: 80, town: 95 },
            available: ['city','town'],
            buy(state) { const gear = state.inventory.find(i => i.name.includes('pluie')); if(gear) gear.condition='Bon'; Game.addJournalEntry('Équipement pluie renforcé.'); return 'Imperméables renforcés. La prochaine tempête sera plus supportable.'; }
        },
        {
            id: 'bootKit',
            name: 'Kit réparation bottes',
            desc: 'Colle, patch, lacets de rechange.',
            tier: 'B',
            lastChanceTown: true,
            hint: 'Réparation rapide en cas de semelle morte. Indisponible en wilderness.',
            price: { city: 40, town: 55 },
            available: ['city','town'],
            buy(state) { state.inventory.push({ name: 'Kit réparation bottes', condition: 'Bon', desc: 'Réparer chaussures en 10 min' }); Game.addJournalEntry('Kit réparation bottes acheté.'); return 'Kit réparation bottes ajouté.'; }
        },
        {
            id: 'repellent',
            name: 'Répulsif anti-moustiques',
            desc: 'Survie dans les zones humides suédoises.',
            tier: 'B',
            hint: 'Zones humides en wilderness. Utile mais pas critique.',
            price: { city: 35, town: 40, wilderness: 70 },
            available: ['city','town','wilderness'],
            buy(state) { state.inventory.push({ name: 'Répulsif anti-moustiques', condition: 'Bon', desc: 'Zones humides sans souffrir' }); Game.addJournalEntry('Répulsif anti-moustiques acheté.'); return 'Répulsif ajouté. Les moustiques suédois ne savent pas encore.'; }
        },
        {
            id: 'binoculars',
            name: 'Jumelles',
            desc: 'Scouter le terrain 200m à l\'avance.',
            tier: 'C',
            cityExclusive: true,
            hint: 'Amélioration mineure sur quelques événements. EXCLUSIF Stockholm — jamais disponible ailleurs.',
            price: { city: 90 },
            available: ['city'],
            buy(state) { state.inventory.push({ name: 'Jumelles', condition: 'Bon', desc: 'Observer à distance' }); Game.addJournalEntry('Jumelles achetées.'); return 'Jumelles ajoutées. Observer avant d\'agir.'; }
        },
    ],

    // ── Shop slot limits per location type ───────────────────────────
    shopSlotLimits: { city: 3, town: 2, wilderness: 1, mountain: 1 },

    // ── Condition catalog — full severity system ──────────────────────
    conditionCatalog: {
        blister: {
            label: 'Ampoule', icon: '🔴',
            energyMalus:  { mild: -2,  moderate: -5,  severe: -10, critical: -15 },
            paceEffect:   { mild:  0,  moderate:  0,  severe: -0.05, critical: -0.10 },
            healChance:   { mild: 0.40, moderate: 0.22, severe: 0.08, critical: 0 },
            worsenChance: { mild: 0.15, moderate: 0.28, severe: 0.38, critical: 0.55 },
            severities: ['mild','moderate','severe','critical'],
            treatEffect: 'cure', criticalKills: false, worsensTo: 'infection',
        },
        twisted_ankle: {
            label: 'Cheville tordue', icon: '🦵',
            energyMalus:  { mild: -4,  moderate: -9,  severe: -14, critical: -18 },
            paceEffect:   { mild: -0.05, moderate: -0.12, severe: -0.18, critical: -0.25 },
            healChance:   { mild: 0.32, moderate: 0.16, severe: 0.05, critical: 0 },
            worsenChance: { mild: 0.20, moderate: 0.30, severe: 0.42, critical: 0.55 },
            severities: ['mild','moderate','severe','critical'],
            treatEffect: 'downgrade', criticalKills: false,
        },
        knee_injury: {
            label: 'Genou blessé', icon: '🦴',
            energyMalus:  { mild: -8,  moderate: -14, severe: -20, critical: -28 },
            paceEffect:   { mild: -0.10, moderate: -0.17, severe: -0.24, critical: -0.35 },
            healChance:   { mild: 0.15, moderate: 0.07, severe: 0.02, critical: 0 },
            worsenChance: { mild: 0.28, moderate: 0.38, severe: 0.48, critical: 0.58 },
            severities: ['mild','moderate','severe','critical'],
            treatEffect: 'downgrade', criticalKills: false,
        },
        infection: {
            label: 'Infection', icon: '🤒',
            energyMalus:  { mild: -5,  moderate: -10, severe: -16, critical: -22 },
            paceEffect:   { mild:  0,  moderate: -0.05, severe: -0.12, critical: -0.18 },
            healChance:   { mild: 0.10, moderate: 0.04, severe: 0, critical: 0 },
            worsenChance: { mild: 0.42, moderate: 0.52, severe: 0.62, critical: 0.72 },
            severities: ['mild','moderate','severe','critical'],
            treatEffect: 'cure', criticalKills: true,
        },
        fever: {
            label: 'Fièvre', icon: '🌡',
            energyMalus:  { mild: -5,  moderate: -10, severe: -16, critical: -22 },
            paceEffect:   { mild: -0.05, moderate: -0.12, severe: -0.18, critical: -0.25 },
            healChance:   { mild: 0.28, moderate: 0.12, severe: 0.03, critical: 0 },
            worsenChance: { mild: 0.30, moderate: 0.42, severe: 0.55, critical: 0.68 },
            severities: ['mild','moderate','severe','critical'],
            treatEffect: 'cure', criticalKills: true,
        },
        hypothermia: {
            label: 'Hypothermie', icon: '🥶',
            energyMalus:  { mild: -5,  moderate: -10, severe: -16, critical: -22 },
            paceEffect:   { mild: -0.05, moderate: -0.12, severe: -0.18, critical: -0.28 },
            healChance:   { mild: 0.32, moderate: 0.12, severe: 0.02, critical: 0 },
            worsenChance: { mild: 0.22, moderate: 0.42, severe: 0.56, critical: 0.72 },
            severities: ['mild','moderate','severe','critical'],
            treatEffect: 'downgrade', criticalKills: true,
        },
        frostbite: {
            label: 'Engelures', icon: '❄',
            energyMalus:  { mild: -3,  moderate: -6,  severe: -10 },
            paceEffect:   { mild:  0,  moderate:  0,  severe: -0.05 },
            healChance:   { mild: 0.20, moderate: 0.06, severe: 0 },
            worsenChance: { mild: 0.15, moderate: 0.26, severe: 0.32 },
            severities: ['mild','moderate','severe'],
            treatEffect: 'downgrade', criticalKills: false,
        },
    },

    // ── Atmospheric travel lines per location type ───────────────────
    travelAtmosphere: {
        wilderness: [
            "Les épicéas ferment le ciel. L'ombre est fraîche.",
            "Un pic-vert quelque part au loin.",
            "La forêt sent la résine et l'humus.",
            "Le sentier s'enfonce entre des bouleaux blancs.",
            "Mousse et silence. La forêt absorbe tout.",
        ],
        mountain: [
            "Le vent est plus froid ici. Les nuages touchent les crêtes.",
            "Le sentier se raidit. Les mollets brûlent.",
            "En altitude, chaque pas pèse plus.",
            "La vue s'élargit. Le reste du monde rétrécit.",
            "Roches grises et ciel immense.",
        ],
        lake: [
            "Le lac scintille entre les arbres.",
            "L'eau est si calme qu'elle reflète les nuages.",
            "Des canards sauvages s'envolent au passage du groupe.",
            "L'air sent l'eau fraîche et les algues.",
            "Le chemin longe la rive. Les pas résonnent sur les galets.",
        ],
        city: [
            "Les gens nous regardent passer. Seize scouts en file.",
            "La ville sent l'asphalte et le café.",
            "Carrefours, feux rouges, immeubles. Puis la forêt reprend.",
            "Le groupe défile comme une expédition. Les passants s'écartent.",
        ],
        town: [
            "Le village est calme. Une rue principale. Un clocher.",
            "Des maisons en bois rouge suédois. Jardins soignés.",
            "Quelqu'un depuis une fenêtre fait un signe de la main.",
            "Le boulanger sort du pain. Tout le groupe ralentit involontairement.",
        ],
    },

    // ── Route ────────────────────────────────────────────────────────
    route: [
        { day:  1, location: 'Stockholm',       type: 'city',       distance: 0   },
        { day:  2, location: 'Sigtuna',          type: 'town',       distance: 45  },
        { day:  3, location: 'Uppsala',          type: 'city',       distance: 70  },
        { day:  4, location: 'Sala Silvergruva', type: 'wilderness', distance: 120 },
        { day:  5, location: 'Lac Siljan',       type: 'lake',       distance: 200 },
        { day:  6, location: 'Mora',             type: 'town',       distance: 240 },
        { day:  7, location: 'Orsa Finnmark',    type: 'wilderness', distance: 270 },
        { day:  8, location: 'Fulufjallet',      type: 'mountain',   distance: 350 },
        { day:  9, location: 'Idre',             type: 'mountain',   distance: 400 },
        { day: 10, location: 'Grovelsjon',       type: 'lake',       distance: 450 },
        { day: 11, location: 'Rogen Reserve',    type: 'wilderness', distance: 520 },
        { day: 12, location: 'Funasdalen',       type: 'mountain',   distance: 600 },
        { day: 13, location: 'Sylarna',          type: 'mountain',   distance: 680 },
        { day: 14, location: 'Storlien',         type: 'town',       distance: 750 },
    ],

    // ══════════════════════════════════════════════════════════════
    //  INIT
    // ══════════════════════════════════════════════════════════════
    init() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx    = this.canvas.getContext('2d');

        // Full-screen canvas
        this._resizeCanvas();
        window.addEventListener('resize', () => this._resizeCanvas());

        this.initParty();
        this.initInventory();
        this.state.runMood = Math.random(); // Oregon Trail variance: peaceful vs harsh run
        if (typeof Photos !== 'undefined') Photos.initEventPhotos(35); // unique photo per event, never twice
        UI.init();

        this.lastTime = performance.now();
        this.loop();
        this.showIntro();
    },

    _resizeCanvas() {
        this.width  = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width  = this.width;
        this.canvas.height = this.height;
    },

    // ══════════════════════════════════════════════════════════════
    //  PARTY & INVENTORY INIT
    // ══════════════════════════════════════════════════════════════
    initParty() {
        const heroes = [
            { name: 'Dingo',   role: 'Narrateur', trait: 'Voit tout, commente tout',         isHero: true  },
            { name: 'Paka',    role: 'Chef',      trait: 'Porte un tomahawk. Fun et taré.',   isHero: true  },
            { name: 'Surikat', role: 'Chef',      trait: 'Sérieux et organisé.',              isHero: true  },
            { name: 'Shikra',  role: 'Scout',     trait: 'Courageux et fort. Fiable.',        isHero: true  },
            { name: 'Ocelot',    role: 'Scout',     trait: 'Super costaud, pas très malin.',    isHero: true  },
            { name: 'Moustak',  role: 'Scout',     trait: 'Fragile. Survit miraculeusement.',  isHero: true  },
            { name: 'Shikari', role: 'Scout',     trait: 'Optimiste mais maladroit.',         isHero: true  },
            { name: 'Argali',  role: 'Scout',     trait: 'Leader naturel, lit le terrain.',   isHero: true  },
            { name: 'Alpaga',  role: 'Scout',     trait: 'Ne veut JAMAIS s\'arrêter.',        isHero: true  },
            { name: 'Kana',    role: 'Scout',     trait: 'Joyeux, maintient le moral.',       isHero: true  },
            { name: 'Ourson',  role: 'Scout',     trait: 'Râleur mais cœur en or.',           isHero: true  },
            { name: 'Jaguaroundi',  role: 'Scout',     trait: 'Égoïste, pense à lui d\'abord.',    isHero: true  },
            { name: 'Reedunka', role: 'Scout', trait: 'Solide et discret. On peut compter sur lui.',     isHero: true },
            { name: 'Malamut',  role: 'Scout', trait: 'Toujours affamé. Cuisiner est son superpower.',   isHero: true },
            { name: 'Lemming',  role: 'Scout', trait: 'Suit les autres... mais parfois il a raison.',    isHero: true },
            { name: 'Corsak',   role: 'Scout', trait: 'Musicien du groupe. La guitare, c\'est sa force.', isHero: true },
        ];

        this.state.party = heroes.map(h => ({
            ...h,
            health: 90,      // start nervous
            morale: 65,      // rookies are uncertain
            alive:  true,
            conditions: []   // active injury/status strings
        }));
    },

    initInventory() {
        this.state.inventory = [
            { name: 'Tentes (4×)',          condition: 'Bon',  desc: 'Protège le groupe la nuit'         },
            { name: 'Réchaud de camping',   condition: 'Bon',  desc: 'Indispensable pour cuisiner'       },
            { name: 'Canne à pêche',        condition: 'Bon',  desc: 'Pêche en lac et rivière'           },
            { name: 'Lance-pierre',         condition: 'Bon',  desc: 'Chasse petit gibier'               },
            { name: 'Carte & boussole',     condition: 'Bon',  desc: 'Navigation en terrain inconnu'     },
            { name: 'Trousse premiers soins',condition:'Bon',  desc: '10 bandages, antiseptique'         },
            { name: 'Vêtements de pluie',   condition: 'Bon',  desc: 'Protection météo'                  },
            { name: 'Guitare',              condition: 'Bon',  desc: '+moral au camp (si pas abîmée)'    },
            { name: 'Hache',                condition: 'Bon',  desc: 'Bois de chauffage et construction' },
        ];
    },

    // ══════════════════════════════════════════════════════════════
    //  GAME LOOP
    // ══════════════════════════════════════════════════════════════
    loop(currentTime = 0) {
        const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
        this.lastTime = currentTime;
        this.update(dt);
        this.render();
        requestAnimationFrame(t => this.loop(t));
    },

    update(dt) {
        if (this.state.gameOver || this.state.inMinigame) return;

        this.state.sceneTime += dt;

        // Update particles
        this.state.particles = this.state.particles.filter(p => {
            p.life -= dt;
            p.x   += p.vx * dt;
            p.y   += p.vy * dt;
            p.vy  += 30 * dt; // gravity for sparks
            return p.life > 0;
        });
        if (this.state.particles.length > 150) {
            this.state.particles = this.state.particles.slice(-150);
        }

        // Scroll scene during travel
        if (this.state.phase === 'afternoon' && !this.state.currentEvent) {
            this.state.travelOffset += dt * 22;
        }
    },

    render() {
        Scenes.render(this.ctx, this.state);
        UI.updateStats(this.state);
    },

    // ══════════════════════════════════════════════════════════════
    //  INTRO
    // ══════════════════════════════════════════════════════════════
    showIntro() {
        UI.showText(
            `SUÈDE · ÉTÉ 2011\n\n16 scouts. 14 jours. Stockholm jusqu'à la frontière norvégienne.\n\nC'était censé être un camp scout ordinaire. Une aventure pédagogique.\n\nCe fut... autre chose.\n\nBasé sur une histoire vraie.`,
            [{ text: 'Commencer l\'odyssée', action: () => this.startDay() }]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  START DAY — routes to correct morning function
    // ══════════════════════════════════════════════════════════════
    startDay() {
        const dayData = this.route[this.state.day - 1];
        if (!dayData) { this.victory(); return; }

        this.state.location     = dayData.location;
        this.state.locationType = dayData.type;
        this.state.phase        = 'morning';
        this.state.sceneTime    = 0;
        this.state.travelOffset = 0;
        this.state.currentEvent = null;

        // Random weather change
        this._updateWeather();

        UI.updateDayInfo(this.state);

        // Trigger audio
        const audioMode = { city:'morning', town:'morning', wilderness:'morning', lake:'lake', mountain:'mountain' };
        Audio.start(audioMode[this.state.locationType] || 'morning');

        const dayFns = {
            1:  () => this.day1Morning(),
            2:  () => this.day2Morning(),
            3:  () => this.day3Morning(),
            4:  () => this.day4Morning(),
            5:  () => this.day5Morning(),
            6:  () => this.day6Morning(),
            7:  () => this.day7Morning(),
            8:  () => this.day8Morning(),
            9:  () => this.day9Morning(),
            10: () => this.day10Morning(),
            11: () => this.day11Morning(),
        };

        const morningFn = () => {
            if (dayFns[this.state.day]) {
                dayFns[this.state.day]();
            } else {
                this.genericMorning();
            }
        };

        // Tick conditions each morning from Day 2 onward
        if (this.state.day > 1) {
            const report = this.tickConditions();
            if (report && report.length > 0) {
                this._showConditionReport(report, morningFn);
                return;
            }
        }

        morningFn();
    },

    _updateWeather() {
        const day  = this.state.day;
        const type = this.state.locationType;
        const prev = this.state.weather;
        const roll = Math.random();

        // Cities and towns are sheltered — no storms, minimal rain
        if (type === 'city' || type === 'town') {
            this.state.weather = roll < 0.88 ? 'clear' : 'rain';
            const wLabels = { clear:'☀ Ciel dégagé', rain:'🌧 Pluie légère', storm:'⛈ Tempête', snow:'❄ Neige' };
            if (typeof UI !== 'undefined' && UI.addEventLog) UI.addEventLog(wLabels[this.state.weather] || 'Temps variable', 'weather');
            return;
        }

        // Progressive danger: storm chance grows with days in the wild
        // Day 1-3: near zero storms. Day 6: ~10%. Day 10: ~22%. Day 14: ~35%.
        const stormChance = Math.max(0, Math.min(0.35, (day - 3) * 0.028));
        const rainChance  = Math.max(0.05, Math.min(0.28, 0.04 + day * 0.018));

        if (prev === 'storm') {
            // After a storm: almost always clears to rain first
            this.state.weather = roll < 0.70 ? 'rain' : 'clear';
        } else if (prev === 'rain') {
            // After rain: might clear, stay rainy, rarely escalate
            if (roll < 0.48)                    this.state.weather = 'clear';
            else if (roll < 0.48 + stormChance) this.state.weather = 'storm';
            else                                this.state.weather = 'rain';
        } else {
            // After clear: mostly stays clear
            const clearKeep = 1 - rainChance - stormChance;
            if (roll < clearKeep)               this.state.weather = 'clear';
            else if (roll < clearKeep + rainChance) this.state.weather = 'rain';
            else                                this.state.weather = 'storm';
        }

        // Mountain snow: only days 7+ in mountain terrain
        if (type === 'mountain' && day >= 7 && Math.random() < 0.22) {
            this.state.weather = 'snow';
        }

        // Log weather to event log
        const wLabels = { clear:'☀ Ciel dégagé', rain:'🌧 Pluie', storm:'⛈ Tempête', snow:'❄ Neige' };
        if (typeof UI !== 'undefined' && UI.addEventLog) {
            UI.addEventLog(wLabels[this.state.weather] || 'Temps variable', 'weather');
        }
    },

    // ══════════════════════════════════════════════════════════════
    //  GENERIC TRAVEL MENU (works for any day)
    // ══════════════════════════════════════════════════════════════
    showTravelMenu(returnFn) {
        const paceLabels    = { relaxed:'Tranquille (15-20 km/j)', steady:'Normale (20-30 km/j)', grueling:'Forcée (30-45 km/j — épuisant)' };
        const rationsLabels = { filling: 'Normales (750g/scout/j)', meager: 'Réduites (500g/scout/j)', 'bare bones': 'Minimales (250g/scout/j — dangereux)' };

        UI.showText(
            `RÉGLAGES DE VOYAGE\n\nAllure actuelle : ${paceLabels[this.state.pace]}\nRations actuelles : ${rationsLabels[this.state.rations]}\n\nModifier ?`,
            [
                { text: 'Modifier l\'allure',   action: () => this._choosePace(returnFn)    },
                { text: 'Modifier les rations', action: () => this._chooseRations(returnFn) },
                { text: 'Retour',               action: () => returnFn()                    },
            ]
        );
    },

    _choosePace(returnFn) {
        UI.showText(`CHOISIR L'ALLURE`, [
            { text: 'Tranquille (15-20 km/jour)',   action: () => { this.setPace('relaxed'); this.showTravelMenu(returnFn); } },
            { text: 'Normale (20-30 km/jour)',      action: () => { this.setPace('steady');  this.showTravelMenu(returnFn); } },
            { text: 'Forcée (30-45 km/jour)',       action: () => { this.setPace('grueling');this.showTravelMenu(returnFn); } },
        ]);
    },

    _chooseRations(returnFn) {
        UI.showText(`CHOISIR LES RATIONS`, [
            { text: 'Normales (750g/scout/jour)',              action: () => { this.setRations('filling');   this.showTravelMenu(returnFn); } },
            { text: 'Réduites (500g/scout/jour)',              action: () => { this.setRations('meager');    this.showTravelMenu(returnFn); } },
            { text: 'Minimales (250g/scout/jour — dangereux)', action: () => { this.setRations('bare bones');this.showTravelMenu(returnFn); } },
        ]);
    },

    showShop(location, returnFn) {
        const type = this.state.locationType;
        const slotLimit = this.shopSlotLimits[type] || 1;
        const slotsUsed = this.state.shopSlotsUsed[location] || 0;
        const slotsLeft = slotLimit - slotsUsed;

        const shopNames = {
            city:      `FJÄLLRÄVEN — ${location.toUpperCase()}`,
            town:      `ÉPICERIE DE ${location.toUpperCase()}`,
            wilderness:`CACHE DE RAVITAILLEMENT`,
            mountain:  `FJÄLLSTUGA — RÉSERVE D'URGENCE`
        };
        const shopIntros = {
            city:      `Le magasin outdoor sent le Gore-Tex et l'ambition.`,
            town:      `Une petite boutique. Stock limité mais prix honnêtes.`,
            wilderness:`Un cache laissé par des randonneurs. Peu de choses, prix élevés.`,
            mountain:  `Le gardien du refuge hausse les épaules. "J'ai peu. C'est ce qu'il y a."`
        };
        const locationWarnings = {
            city:      `⚑ À Stockholm, tout est disponible. Jamais moins cher. Vous n'avez que 3 achats — choisissez bien.\n   Articles exclusifs : Raquettes, Jumelles. Vitaux : Corde (50 SEK), Trousse (150 SEK).`,
            town:      `⚑ Stock limité (2 achats max). Vérifiez ce qui manque avant de continuer.`,
            wilderness:`⚑ Cache de fortune. 1 seul achat possible. Prix élevés. Vous auriez dû acheter avant.`,
            mountain:  `⚑ Dernier refuge. 1 seul achat possible. Presque rien ici. La montagne est sans pitié.`
        };
        const tierLabels = { S: '[VITAL] ', A: '[IMPORTANT] ', B: '[UTILE] ', C: '(opt) ' };
        const priceLevel = type === 'city' ? 'city' : type === 'town' ? 'town' : type === 'mountain' ? 'mountain' : 'wilderness';
        const available = this.shopCatalog.filter(item => item.available.includes(priceLevel));

        let warning = locationWarnings[type] || '';
        if (location === 'Mora') warning = `⚠ MORA — DERNIÈRE VILLE AVANT LA WILDERNESS.\n   2 achats. Après : caches de fortune seulement.\n   Priorité : Couche chaude (100 SEK), Comprimés eau (40 SEK), Kit bottes (55 SEK).`;

        // If quota exhausted — show locked screen
        if (slotsLeft <= 0) {
            UI.showText(
                `${shopNames[type] || 'BOUTIQUE'}\n\nQUOTA ATTEINT — ${slotLimit} achat${slotLimit > 1 ? 's' : ''} effectué${slotLimit > 1 ? 's' : ''} ici.\n\nVotre sac ne peut pas tout contenir. Ce que vous n'avez pas acheté ici ne sera peut-être jamais disponible.\n\nArgent restant : ${Math.floor(this.state.money)} SEK`,
                [{ text: 'Quitter la boutique', action: () => returnFn() }],
                null,
                { photoIndex: 0 }
            );
            return;
        }

        const slotBar = `━━━ ACHATS RESTANTS : ${slotsLeft}/${slotLimit} ━━━`;

        const choices = available.map(item => {
            const price = item.price[priceLevel];
            if (!price) return null;
            const canAfford = this.state.money >= price;
            const tierLabel = tierLabels[item.tier] || '';
            const exclusiveNote = item.cityExclusive ? ' ⚠EXCL.' : item.lastChanceTown && type === 'town' ? ' ⚠DERNIÈRE CHANCE' : '';
            return {
                text: `${tierLabel}${item.name}${exclusiveNote} — ${price} SEK${canAfford ? '' : ' ✗'}`,
                action: () => this._buyItem(item, price, location, returnFn)
            };
        }).filter(Boolean);
        choices.push({ text: 'Retour (sans acheter)', action: () => returnFn() });

        const warningLine = warning ? `\n\n${warning}` : '';
        UI.showText(
            `${shopNames[type] || 'BOUTIQUE'}\n\n${shopIntros[type] || ''}${warningLine}\n\n${slotBar}\nArgent : ${Math.floor(this.state.money)} SEK · Nourriture : ${Math.floor(this.state.food)} kg`,
            choices,
            null,
            { photoIndex: 0 }
        );
    },

    _buyItem(item, price, location, returnFn) {
        const type = this.state.locationType;
        const slotLimit = this.shopSlotLimits[type] || 1;
        const slotsUsed = this.state.shopSlotsUsed[location] || 0;

        // Guard: quota check (race condition safety)
        if (slotsUsed >= slotLimit) {
            this.showShop(location, returnFn);
            return;
        }
        if (this.state.money < price) {
            UI.showText(
                `Pas assez d'argent.\n\n${Math.floor(this.state.money)} SEK disponibles — besoin de ${price} SEK.\n\nIl faudra faire sans, ou trouver une alternative en route.`,
                [{ text: 'Retour', action: () => this.showShop(location, returnFn) }]
            );
            return;
        }
        // Spend money + consume slot
        this.modifyResource('money', -price);
        this.state.shopSlotsUsed[location] = slotsUsed + 1;
        const newSlotsLeft = slotLimit - (slotsUsed + 1);

        const resultText = item.buy(this.state);
        const slotMsg = newSlotsLeft > 0
            ? `\n\nAchats restants ici : ${newSlotsLeft}/${slotLimit}`
            : `\n\n⚑ Quota atteint — plus d'achats possibles ici.`;
        UI.showText(
            `${item.name} acheté !\n\n${resultText}\n\n−${price} SEK · Argent restant : ${Math.floor(this.state.money)} SEK${slotMsg}`,
            newSlotsLeft > 0
                ? [{ text: 'Continuer les achats', action: () => this.showShop(location, returnFn) },
                   { text: 'Quitter la boutique',  action: () => returnFn() }]
                : [{ text: 'Quitter la boutique',  action: () => returnFn() }]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  AFTERNOON TRAVEL — 20s phased (4 × 5s), events/banter/NPC per phase
    // ══════════════════════════════════════════════════════════════
    doAfternoon(campFn, customEventFn = null) {
        this.state.phase = 'afternoon';
        UI.updateDayInfo(this.state);
        Audio.start('travel');

        const dist         = this.calculateDailyDistance();
        const foodConsumed = this.consumeDailyFood();
        const distPerPhase = Math.round(dist / 4);
        const foodPerPhase = Math.round(Math.abs(foodConsumed) / 4);

        this.state.travelCampFn         = campFn;
        this.state.travelCustomEventFn  = customEventFn;
        this.state.travelPhaseDist     = dist;
        this.state.travelPhaseFood     = foodConsumed;
        this.state.distanceToNext     -= dist;
        this.state.distanceCovered    += dist;

        if (this.state.weather === 'storm' && Math.random() > (0.65 - (this.state.scoutToughness * 0.003))) {
            this.modifyResource('health', -1);
        }
        if (this.state.pace === 'grueling') {
            if (Math.random() > Math.max(0.5, 0.85 - (this.state.scoutToughness * 0.004))) {
                this.modifyResource('health', -1);
            }
        }

        UI.fadeTransition(() => {
            this.state.travelPhaseIndex = 0;
            this._showTravelOverlayForPhase(distPerPhase, foodPerPhase);
            this._startTravelPhase();
        }, `JOUR ${this.state.day} · JOURNÉE`);
    },

    _showTravelOverlayForPhase(km, food) {
        const wIcons = { clear:'☀', rain:'🌧', storm:'⛈', snow:'❄' };
        const el = document.getElementById('travel-overlay');
        if (!el) return;
        const w = this.state.weather;
        document.getElementById('tv-weather').textContent = (wIcons[w] || '🌤') + ' ' + (w === 'clear' ? 'Ciel dégagé' : w === 'rain' ? 'Pluie' : w === 'storm' ? 'Tempête' : w === 'snow' ? 'Neige' : 'Variable');
        document.getElementById('tv-km').textContent = '🥾 ' + km + ' km';
        document.getElementById('tv-food').textContent = '🍖 −' + food + ' kg';
        const atmoLines = this.travelAtmosphere[this.state.locationType] || this.travelAtmosphere.wilderness;
        const atmoLine = atmoLines[Math.floor(Math.random() * atmoLines.length)];
        const atmoEl = document.getElementById('tv-atmosphere');
        if (atmoEl) atmoEl.textContent = atmoLine;

        // Phase progress indicator: ○ ○ ● ○ style dots
        const phaseEl = document.getElementById('tv-phase-indicator');
        if (phaseEl) {
            const dots = [0,1,2,3].map(i => i === this.state.travelPhaseIndex ? '●' : '○').join('  ');
            phaseEl.textContent = dots;
        }

        // Reset to 'phase' mode every time overlay re-shows for a new phase
        this.state.travelSkipMode = 'phase';
        this.state.travelSkipCallback = null;

        // Wire SKIP button — replaces any old listener by cloning
        const skipBtn = document.getElementById('tv-skip');
        if (skipBtn) {
            const fresh = skipBtn.cloneNode(true);
            skipBtn.parentNode.replaceChild(fresh, skipBtn);
            fresh.addEventListener('click', () => this._skipTravelPhase());
        }

        el.classList.remove('hidden');
        // Restore button appearance now that mode is reset to 'phase'
        this._updateSkipButton();
    },

    // Update skip button appearance based on current mode
    _updateSkipButton() {
        const btn = document.getElementById('tv-skip');
        if (!btn) return;
        if (this.state.travelSkipMode === 'disabled') {
            btn.style.opacity = '0.3';
            btn.style.cursor = 'default';
            btn.style.pointerEvents = 'none';
            btn.textContent = '⚡';
        } else if (this.state.travelSkipMode === 'content') {
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.style.pointerEvents = 'auto';
            btn.textContent = 'PASSER →';
        } else {
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.style.pointerEvents = 'auto';
            btn.textContent = 'PASSER →';
        }
    },

    // Mode-aware skip: phase → end timer, content → dismiss banter, disabled → nothing
    _skipTravelPhase() {
        // Debounce: ignore clicks within 300ms of the last skip to prevent double-fire
        const now = Date.now();
        if (this._lastSkipTime && now - this._lastSkipTime < 300) return;
        this._lastSkipTime = now;

        const mode = this.state.travelSkipMode;
        if (mode === 'phase') {
            // End the countdown, auto-skip any banter/small that follows
            if (this.state.travelPhaseTimerId) {
                clearTimeout(this.state.travelPhaseTimerId);
                this.state.travelPhaseTimerId = null;
            }
            this.state.travelPaused = false;
            this.state.travelAutoSkip = true;
            this._onTravelPhaseEnd();
        } else if (mode === 'content') {
            // Dismiss speech bubble / banter and advance to next phase
            const bubble = document.getElementById('speech-bubble');
            if (bubble) bubble.classList.add('hidden');
            UI.hideText();
            const cb = this.state.travelSkipCallback;
            this.state.travelSkipCallback = null;
            this.state.travelSkipMode = 'disabled';
            this._updateSkipButton();
            if (cb) cb();
        }
        // 'disabled' → do nothing (full event in progress)
    },

    _startTravelPhase(duration = 7500) {
        if (this.state.travelPhaseTimerId) clearTimeout(this.state.travelPhaseTimerId);
        this.state.travelPhaseRemaining    = duration;
        this.state.travelPhaseFullDuration = duration;    // snapshot for pause math
        this.state.travelPhaseStartedAt    = Date.now(); // snapshot for pause math
        this.state.travelPaused = false;
        this.state.travelPausedAt = null;
        this.state.travelPhaseTimerId = setTimeout(() => this._onTravelPhaseEnd(), duration);
    },

    // Called when a tab opens — freezes the travel phase countdown
    _pauseTravel() {
        if (this.state.phase !== 'afternoon') return;
        if (this.state.travelPaused) return;
        if (!this.state.travelPhaseTimerId) return;
        clearTimeout(this.state.travelPhaseTimerId);
        this.state.travelPhaseTimerId = null;
        this.state.travelPaused = true;
        this.state.travelPausedAt = Date.now();
        // Correctly snapshot remaining ms at the moment of pause so _resumeTravel
        // doesn't subtract tab-reading time from the full phase duration.
        const elapsed = this.state.travelPhaseStartedAt
            ? (Date.now() - this.state.travelPhaseStartedAt)
            : 0;
        this.state.travelPhaseRemaining = Math.max(200,
            (this.state.travelPhaseFullDuration || 7500) - elapsed);
    },

    // Called when a tab closes — resumes countdown from where it stopped
    _resumeTravel() {
        if (!this.state.travelPaused) return;
        if (this.state.phase !== 'afternoon') { this.state.travelPaused = false; return; }
        // travelPhaseRemaining was correctly computed by _pauseTravel; use it directly.
        const remaining = Math.max(800, this.state.travelPhaseRemaining || 7500);
        this.state.travelPaused = false;
        this.state.travelPausedAt = null;
        // Reset start tracking so a subsequent pause within this resumed window is correct.
        this.state.travelPhaseFullDuration = remaining;
        this.state.travelPhaseStartedAt    = Date.now();
        this.state.travelPhaseTimerId = setTimeout(() => this._onTravelPhaseEnd(), remaining);
    },

    _onTravelPhaseEnd() {
        this.state.travelPhaseTimerId = null;
        UI.hideTravelFlash();
        this._rollTravelContent();
    },

    _rollTravelContent() {
        const campFn = this.state.travelCampFn;
        const customFn = this.state.travelCustomEventFn;
        const phaseIndex = this.state.travelPhaseIndex;
        const isLastPhase = phaseIndex >= 3;

        // Helper: wrap a callback as skippable content
        const asContent = (triggerFn) => {
            let called = false;
            const advanceFn = () => {
                if (called) return;   // guard against double-fire (e.g. setTimeout + skip click)
                called = true;
                this.state.travelSkipMode = 'disabled';
                this.state.travelSkipCallback = null;
                this._updateSkipButton();
                this._afterTravelContent(campFn, isLastPhase);
            };
            // If phase was skipped, auto-resolve banter/small/NPC instantly
            if (this.state.travelAutoSkip) {
                this.state.travelAutoSkip = false;
                advanceFn();
                return;
            }
            this.state.travelSkipMode = 'content';
            this.state.travelSkipCallback = advanceFn;
            this._updateSkipButton();
            triggerFn(advanceFn);
        };

        // Custom event: fire once in phase 2 (index 1) — CANNOT be skipped
        if (customFn && phaseIndex === 1) {
            this.state.travelAutoSkip = false;   // clear flag — custom events always show
            this.state.currentEvent = { execute: (cb) => customFn(cb) };
            this.state.travelSkipMode = 'disabled';
            this.state.travelSkipCallback = null;
            this._updateSkipButton();
            let customDone = false;
            customFn(() => {
                if (customDone) return;  // guard: prevent double-fire from rapid button clicks
                customDone = true;
                this.state.travelSkipMode = 'phase';
                this._afterTravelContent(campFn, isLastPhase);
            });
            return;
        }

        // Every phase always shows SOMETHING — banter/quiet replaces silent "nothing" phases
        // Weights: banter 55%, small moment 10%, full event 20%, conversation 8%, NPC 7%
        // (adjusted by health, food, weather, runMood)
        const healthBad = this.state.health === 'poor' || this.state.health === 'very poor';
        const foodLow   = this.state.food < 100;
        const mood = this.state.runMood ?? 0.5;
        let banter = 55, small = 10, full = 20, conversation = 8, npc = 7;
        if (healthBad) { full += 8; banter -= 6; small += 2; }
        if (foodLow)   { npc += 5; banter -= 5; }
        if (this.state.weather === 'storm') { full += 6; banter -= 6; }
        if (mood > 0.6) { full += 5; banter -= 3; conversation += 2; }
        if (mood < 0.4) { banter += 5; full -= 5; }
        // Clamp each weight ≥ 0 so no category silently inverts the cumulative threshold
        banter       = Math.max(0, banter);
        small        = Math.max(0, small);
        full         = Math.max(0, full);
        conversation = Math.max(0, conversation);
        npc          = Math.max(0, npc);
        const r = Math.random() * 100;
        if (r < banter) {
            // Banter is skippable
            asContent((cb) => Events.triggerBanter(this.state, cb));
            return;
        }
        if (r < banter + small) {
            // Small moments are skippable
            asContent((cb) => Events.triggerSmall(this.state, cb));
            return;
        }
        if (r < banter + small + full) {
            // Full events are NOT skippable — player must choose
            this.state.travelAutoSkip = false;   // clear flag — full events always show
            this.state.travelSkipMode = 'disabled';
            this.state.travelSkipCallback = null;
            this._updateSkipButton();
            let fullDone = false;
            Events.triggerForPhase(this.state, () => {
                if (fullDone) return;  // guard: prevent double-fire from rapid button clicks
                fullDone = true;
                this.state.travelSkipMode = 'phase';
                this._afterTravelContent(campFn, isLastPhase);
            });
            return;
        }
        if (r < banter + small + full + conversation) {
            // Conversations are skippable (no irreversible choices)
            asContent((cb) => Events.triggerConversation(this.state, cb));
            return;
        }
        // NPC encounters are skippable
        asContent((cb) => Events.triggerNPC(this.state, cb));
    },

    _afterTravelContent(campFn, isLastPhase) {
        if (isLastPhase) {
            this.state.travelPhaseIndex = 0;
            this.state.travelCampFn = null;
            this.state.travelCustomEventFn = null;
            this.state.currentEvent = null;
            campFn();
            return;
        }
        this.state.travelPhaseIndex++;
        const distPerPhase = Math.round(this.state.travelPhaseDist / 4);
        const foodPerPhase = Math.round(Math.abs(this.state.travelPhaseFood) / 4);
        this._showTravelOverlayForPhase(distPerPhase, foodPerPhase);
        this._startTravelPhase();
    },

    _travelToCamp() {
        const fn = this.state.travelCampFn;
        this.state.travelPhaseIndex = 0;
        this.state.travelCampFn = null;
        this.state.travelCustomEventFn = null;
        if (fn) fn();
    },

    // ══════════════════════════════════════════════════════════════
    //  CAMP (generic evening)
    // ══════════════════════════════════════════════════════════════
    doCamp(nextDayFn, customText = null, extraChoices = []) {
        this.state.phase = 'camp';
        UI.updateDayInfo(this.state);
        Audio.start('camp');

        const type = this.state.locationType;

        const healthLabel = {
            'good':      '❤ En forme.',
            'fair':      '~ Quelques blessures légères.',
            'poor':      '⚠ Le groupe souffre.',
            'very poor': '☠ Situation médicale grave.',
        }[this.state.health] || '';

        // Food context hint — helps player decide whether to hunt/fish or rest
        const food = Math.floor(this.state.food);
        const foodHint = food < 25
            ? `🚨 NOURRITURE CRITIQUE : ${food} kg — chasser ou pêcher est urgent.`
            : food < 60
            ? `🍖 Nourriture : ${food} kg — surveiller.`
            : `🍖 Nourriture : ${food} kg — réserves correctes.`;

        const text = customText || `CAMP — SOIR\n\n${healthLabel}\n${foodHint}`;

        // ── Activity choices based on location ──────────────────────
        const activityChoices = [];

        if (type === 'lake') {
            // Only fishing near water
            activityChoices.push({ text: '🎣 Pêcher (lac à portée)', action: () => this.launchFishing(nextDayFn) });
        } else if (type === 'wilderness' || type === 'mountain') {
            // Only hunting in the wild
            activityChoices.push({ text: '🪃 Chasse au lance-pierre', action: () => this.launchSlingshot(nextDayFn) });
        } else if (type === 'city' || type === 'town') {
            // City/town: spend money for comfort instead
            if (this.state.money >= 60) {
                activityChoices.push({ text: `🍲 Repas chaud en ville (60 SEK) +nourriture +moral`, action: () => this.campHotMeal(nextDayFn) });
            }
            if (this.state.money >= 80) {
                activityChoices.push({ text: `🛏 Nuit en auberge (80 SEK) +santé +énergie`, action: () => this.campInn(nextDayFn) });
            }
        }

        // Repair option if gear is damaged — available anywhere
        const damaged = this.state.inventory.filter(i => i.condition === 'Abîmé' || i.condition === 'Usé' || i.condition === 'Cassé');
        if (damaged.length > 0) {
            activityChoices.push({ text: `🔧 Réparer l'équipement (${damaged.length} pièce${damaged.length > 1 ? 's' : ''} endommagée${damaged.length > 1 ? 's' : ''})`, action: () => this.campRepair(nextDayFn) });
        }

        activityChoices.push({ text: '🔥 Repos & histoires autour du feu', action: () => this.campRest(nextDayFn) });
        activityChoices.push({ text: '😴 Dormir directement (économise le temps)', action: () => { this.state.lastCampChoice = 'sleep'; nextDayFn(); } });

        // Show text AFTER fade completes so typing starts on clean frame
        UI.fadeTransition(() => {
            UI.showText(text, [...extraChoices, ...activityChoices]);
        }, `JOUR ${this.state.day} · CAMP`);
    },

    campHotMeal(nextFn) {
        this.state.lastCampChoice = 'rest';
        this.modifyResource('money', -60);
        this.modifyResource('food', 8);
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 12); });
        this.addJournalEntry('Repas chaud en ville. Soupe, pain, silence satisfait.');
        UI.showText(
            `REPAS CHAUD\n\nUne vraie table. Une vraie soupe. Du pain qui ne vient pas d'un sac.\n\nTout le monde mange en silence — le bon silence, celui de la satiété.\n\nMalamut commande deux portions. Le serveur le regarde. Malamut le regarde aussi.\nMalamut commande une troisième.\n\n−60 SEK · +8 kg nourriture · +12 moral`,
            [{ text: 'Dormir le ventre plein', action: () => nextFn() }]
        );
    },

    campInn(nextFn) {
        this.state.lastCampChoice = 'rest';
        this.modifyResource('money', -80);
        this.modifyResource('health', 1);
        this.state.party.forEach(s => { if (s.alive) { s.morale = Math.min(100, s.morale + 15); } });
        // Remove Épuisé conditions with proper sleep
        this.state.party.forEach(s => { if (s.alive && s.conditions) s.conditions = s.conditions.filter(c => c !== 'Épuisé'); });
        this.addJournalEntry('Nuit en auberge. Vrais lits. Réveil sans courbatures.');
        UI.showText(
            `AUBERGE\n\nDes vrais lits. Des vrais oreillers. Une douche chaude.\n\nOurson s'allonge sur son matelas, regarde le plafond et dit :\n"C'est le plus beau moment de ma vie."\n\nPersonne ne rit. Tout le monde est d'accord.\n\nLe groupe repart demain reposé, propre, et légèrement moins traumatisé.\n\n−80 SEK · +1 Santé · +15 Moral · Épuisement soigné`,
            [{ text: 'Se lever (à regret)', action: () => nextFn() }]
        );
    },

    campRepair(nextFn) {
        this.state.lastCampChoice = 'rest';
        const damaged = this.state.inventory.filter(i => i.condition !== 'Bon');
        let repaired = 0;
        damaged.forEach(item => {
            if (item.condition === 'Cassé') return; // can't fix broken in field
            item.condition = item.condition === 'Abîmé' ? 'Usé' : 'Bon';
            repaired++;
        });
        const stillBroken = damaged.filter(i => i.condition === 'Cassé');
        this.addJournalEntry(`Réparation de l'équipement au camp. ${repaired} pièce(s) améliorée(s).`);
        UI.showText(
            `RÉPARATION\n\nShikari sort la trousse de couture. Argali répare les sangles. Dingo coince sa frontale avec du scotch — "c'est fonctionnel".\n\n${repaired > 0 ? `${repaired} pièce${repaired > 1 ? 's' : ''} améliorée${repaired > 1 ? 's' : ''}.` : 'Rien à améliorer ce soir.'}\n${stillBroken.length > 0 ? `\n${stillBroken.map(i => i.name).join(', ')} : trop abîmé${stillBroken.length > 1 ? 's' : ''} pour être réparés sur le terrain.` : ''}`,
            [{ text: 'Dormir (équipé pour demain)', action: () => nextFn() }]
        );
    },

    campRest(nextFn) {
        this.state.lastCampChoice = 'rest';
        if (this.state.health !== 'good' && Math.random() > 0.5) {
            this.modifyResource('health', 1);
        }
        this.state.party.forEach(s => {
            if (s.alive) s.morale = Math.min(100, s.morale + 8);
        });
        const quips = [
            `FEU DE CAMP\n\nKana prend la guitare. Corsak chante faux.\n\nTout le monde reprend quand même.\n\n"Un kilomètre à pied, ça use, ça use..."\n— en suédois approximatif, sous les étoiles suédoises.\n\nC'est exactement ce qu'il fallait.`,
            `HISTOIRES AU FEUX\n\nPaka raconte une histoire de fantôme. Trois parties, cliffhanger, vraie tension.\n\nOcelot a peur. Il ne l'admettra jamais.\nMoustak se rapproche légèrement du feu.\nArgali dit que c'est "peu probable statistiquement". Mais il ne s'éloigne pas non plus.\n\nMoral remonté. Le fantôme n'existe pas. Probablement.`,
            `JOURNAUX\n\nDingo écrit dans son journal.\n\nOurson : "C'est nul de tenir un journal."\nDingo : "Pourquoi ?"\nOurson : "Ça sert à rien."\n\nLong silence.\n\nOurson sort discrètement son propre journal.\nDingo ne dit rien.\nC'est le moment le plus doux du voyage.`,
            `ASTRONOMIE\n\nLes scouts regardent les étoiles. La voie lactée est visible — pas de pollution lumineuse à 200 km à la ronde.\n\nUn satellite passe.\nOcelot : "Étoile filante !"\nArgali : "C'est un satellite."\nOcelot : "On peut quand même faire un vœu ?"\nArgali : "...Oui. On peut quand même faire un vœu."`,
            `CARTE\n\nSurikat étale la carte au sol. Tout le monde se penche dessus.\n\nLes doigts tracent la route. Stockholm derrière. Storlien devant.\n\nL'échelle est brutale.\n\nOurson : "On a fait ça."\nKana : "Et ça reste à faire."\nAlpaga : "Alors on repart dans combien de minutes ?"`,
            `SILENCE\n\nPersonne ne parle.\n\nLe feu crépite. La forêt respire. Quelque chose passe au loin dans les arbres.\n\nDingo note dans son journal : "Nuit 7. Le silence suédois n'est pas silencieux. Il est plein de choses."\n\nTout le monde dort mieux que prévu.`,
            `GUITARE DE CORSAK\n\nCorsak sort la guitare sans qu'on lui demande.\n\nIl joue quelque chose de lent, de vrai. Pas une chanson scout.\nQuelque chose qu'il a écrit lui-même, apparemment.\n\nPersonne ne bouge pendant quatre minutes.\n\nPuis Alpaga : "T'en as d'autres ?"\nCorsak joue jusqu'à minuit.`,
            `NOURRITURE\n\nMalamut propose de cuisiner "pour de vrai ce soir".\nLe groupe est sceptique.\n\nMalamut prépare une soupe avec ce qui reste. Ail sauvage trouvé en route. Pommes de terre séchées. "Un truc suédois", il dit.\n\nC'est mangeable. C'est chaud. C'est le meilleur repas depuis Stockholm.\n\nMalamut rayonne.\n\n+moral`,
            `LE CIEL\n\nKana compte les étoiles pendant 10 minutes, annonce un total de 847.\n\nOurson : "C'est impossible."\nKana : "J'ai compté."\nOurson : "Tu as compté 847 étoiles en 10 minutes."\nKana : "Je suis rapide."\n\nPersonne ne sait quoi répondre à ça.\nLe groupe s'endort en souriant.`,
            `DEMAIN\n\nArgali étale la carte. Il explique la prochaine étape en détail.\n\nLe groupe écoute. Les uns après les autres, les yeux se ferment.\n\nArgali continue à parler à voix basse, seul au bout d'un moment, aux étoiles.\n\nDingo, à moitié endormi, dans son journal : "Argali ne s'arrête jamais vraiment."`,
        ];
        this.addJournalEntry('Repos et histoires autour du feu.');
        UI.showText(
            quips[Math.floor(Math.random() * quips.length)],
            [{ text: 'Dormir', action: () => nextFn() }],
            null,
            { photoIndex: 1 }
        );
    },

    launchFishing(nextFn) {
        this.state.lastCampChoice = 'fish';
        if (!this.hasItem('Canne')) {
            UI.showText(`La canne à pêche est cassée ou absente.`,
                [{ text: 'Retour', action: () => this.campRest(nextFn) }]);
            return;
        }
        Minigames.fishing(result => {
            if (result > 0) {
                this.modifyResource('food', result * 1.5);
                this.addJournalEntry(`Pêche : ${result} poisson(s) attrapé(s).`);
                UI.showText(
                    `${result} poisson${result > 1 ? 's' : ''} attrapé${result > 1 ? 's' : ''} !\n+${result * 1.5} kg de nourriture.\n\nLe groupe mange bien ce soir.`,
                    [{ text: 'Dormir', action: () => nextFn() }],
                    null,
                    { photoIndex: 2 }
                );
            } else {
                UI.showText(
                    `Aucune prise. Les poissons suédois sont philosophes — ils regardent l'hameçon avec détachement.`,
                    [{ text: 'Dormir', action: () => nextFn() }]
                );
            }
        });
    },

    launchSlingshot(nextFn) {
        this.state.lastCampChoice = 'slingshot';
        if (!this.hasItem('Lance-pierre')) {
            UI.showText(`Pas de lance-pierre disponible.`,
                [{ text: 'Retour', action: () => this.campRest(nextFn) }]);
            return;
        }
        Minigames.slingshot(result => {
            if (result > 0) {
                this.modifyResource('food', result * 2);
                this.addJournalEntry(`Chasse : ${result} prise(s).`);
                UI.showText(
                    `${result} animal${result > 1 ? 'aux' : ''} attrapé${result > 1 ? 's' : ''} !\n+${result * 2} kg.\n\nShikari a aussi essayé. Il a touché un arbre.`,
                    [{ text: 'Dormir', action: () => nextFn() }]
                );
            } else {
                UI.showText(
                    `Aucune prise. Les lapins suédois pratiquent l'esquive depuis le Moyen Âge.`,
                    [{ text: 'Dormir', action: () => nextFn() }]
                );
            }
        });
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 1 — Stockholm
    // ══════════════════════════════════════════════════════════════
    day1Morning() {
        this.state.distanceToNext = 45;
        UI.showText(
            `JOUR 1 — STOCKHOLM — MATIN\n\nGare centrale de Stockholm. L'air sent le diesel et l'aventure.\n\n16 scouts, sacs à dos neufs, sourires enthousiastes.\n\nTout est encore possible. Personne n'est mort.\n\nPour l'instant.`,
            [
                { text: '⚙ Réglages voyage',   action: () => this.showTravelMenu(() => this.day1Morning()) },
                { text: '🛒 Acheter provisions', action: () => this.showShop('Stockholm', () => this.day1Morning()) },
                { text: '🥾 Partir vers Sigtuna', action: () => this.doAfternoon(() => this.day1Camp()) },
            ]
        );
    },

    day1Camp() {
        this.addJournalEntry('Premier jour. Stockholm est derrière nous. La Suède nous attend.');
        this.doCamp(
            () => this.endDay(),
            `JOUR 1 — CAMP — SOIR\n\nPremier camp. Les tentes sont montées avec... enthousiasme.\n\nPaka : "C'est pas droit."\nShikari : "C'est artistique."\nPaka : "C'est en train de tomber."`,
            []
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 2 — Sigtuna
    // ══════════════════════════════════════════════════════════════
    day2Morning() {
        this.state.distanceToNext = 70;
        // First travel photo — hiking on trail
        if (typeof Photos !== 'undefined') Photos.unlock('hike-day2');
        UI.showText(
            `JOUR 2 — SIGTUNA — MATIN\n\nLa ville viking la plus ancienne de Suède.\nPierres runiques, rues médiévales, touristes en imperméables.`,
            [
                { text: '⚙ Réglages voyage',   action: () => this.showTravelMenu(() => this.day2Morning()) },
                { text: '🛒 Ravitaillement',    action: () => this.showShop('Sigtuna', () => this.day2Morning()) },
                { text: '🦶 Soigner les ampoules du premier jour', action: () => this.day2Blisters() },
                { text: '🥾 Partir vers Uppsala', action: () => this.doAfternoon(() => this.day2Camp()) },
            ],
            null,
            { photoIndex: 3 }
        );
    },

    day2Camp() {
        this.addJournalEntry('Sigtuna. Les runes. Ocelot a essayé de lire une rune. Ça disait "boulangerie".');
        this.doCamp(
            () => this.endDay(),
            `JOUR 2 — CAMP — SOIR\n\nCamp au bord d'un petit lac. Le ciel suédois tourne lentement au bleu nuit.\n\nOcelot a essayé de lire une rune runique.\nIl a conclu que ça disait "danger".\n\nC'était "boulangerie".`
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 3 — Uppsala
    // ══════════════════════════════════════════════════════════════
    day3Morning() {
        this.state.distanceToNext = 120;
        UI.showText(
            `JOUR 3 — UPPSALA — MATIN\n\nLa ville universitaire. Cathédrale gothique, étudiant cyclistes partout.\n\nLe groupe est fatigué. Trois jours de marche. Les ampoules commencent.\n\nSanté : ${this.state.health} · Nourriture : ${Math.floor(this.state.food)} kg`,
            [
                { text: '⚙ Réglages voyage',       action: () => this.showTravelMenu(() => this.day3Morning()) },
                { text: '🛒 Ravitaillement',        action: () => this.showShop('Uppsala', () => this.day3Morning()) },
                { text: '🏖 Jour de repos (+santé)', action: () => this.day3Rest() },
                { text: '🥾 Partir vers Sala',      action: () => this.doAfternoon(() => this.day3Camp(), (cb) => this.day3BlisterGate(cb)) },
            ]
        );
    },

    day3Rest() {
        this.modifyResource('health', 1);
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 15); });
        UI.showText(
            `Journée de repos à Uppsala. Le groupe répare le matériel, soigne les ampoules.\n\nKana trouve un café qui sert des kanelbullar. Le moral monte en flèche.\n\n+1 Santé · +15% Moral`,
            [{ text: 'Partir en journée', action: () => this.doAfternoon(() => this.day3Camp()) }]
        );
    },

    day3Camp() {
        this.addJournalEntry('Uppsala. Repos bien mérité. Demain : les forêts profondes.');
        this.doCamp(
            () => this.day3QuietNight(),
            `JOUR 3 — CAMP — SOIR\n\nTrois jours. La réalité s'installe.\nCe n'est pas un week-end de camping. C'est une expédition.\n\nLes plus courageux regardent la carte.\nMora, Fulufjallet, Sylarna...\nLe groupe réalise qu'il est à peine à 10% du chemin.`,
            [
                { text: '🎵 Chants autour du feu', action: () => this.campRest(() => this.day3QuietNight()) },
                { text: '😴 Dormir — 3h du matin arrive vite', action: () => this.day3QuietNight() },
            ]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 4 — Sala Silvergruva (WILDERNESS)
    // ══════════════════════════════════════════════════════════════
    day4Morning() {
        this.state.distanceToNext = 80;
        UI.showText(
            `JOUR 4 — SALA SILVERGRUVA — MATIN\n\nL'ancienne mine d'argent. Depuis le XVIe siècle, des mineurs descendaient ici chercher fortune dans l'obscurité.\n\nAujourd'hui, la forêt reprend ses droits. Les vieux puits sont encore là, couverts de mousse.\n\nDingo frissonne.\n"On est seuls au monde là."`,
            [
                { text: '⚙ Réglages voyage',        action: () => this.showTravelMenu(() => this.day4Morning()) },
                { text: '🔍 Explorer la mine (risqué)', action: () => this.day4Mine() },
                { text: '🥾 Continuer vers Lac Siljan', action: () => this.doAfternoon(() => this.day4Camp(), (cb) => this.day4ShikraKnee(cb)) },
            ],
            null,
            { photoIndex: 4 }
        );
    },

    day4Mine() {
        UI.showText(
            `L'ANCIENNE MINE\n\nL'entrée fait 2 mètres de large. Le sol sent le soufre et la terre froide.\n\nPaka allume sa frontale. "On descend ?"\n\nArgali consulte la carte. "Ce n'est pas sur le parcours."\nPaka : "Exactement."`,
            [
                { text: 'Descendre dans la mine',      action: () => this.day4MineDescend() },
                { text: 'Rester en surface (plus sûr)', action: () => this.day4Morning() },
            ],
            null,
            { photoIndex: 5, speaker: 'Paka' }
        );
    },

    day4MineDescend() {
        const lucky = Math.random() > 0.4;
        if (lucky) {
            this.addJournalEntry('Exploration de la mine de Sala. Cristaux de pyrite. Magnifique.');
            UI.showText(
                `DANS LA MINE\n\nLes parois brillent. Des cristaux de pyrite dorés captent la lumière des frontales.\n\nShikra trouve une pièce de monnaie vieille de 200 ans.\nMoustak trébuche mais ne se blesse pas — miracle habituel.\n\nVous ressortez 45 minutes plus tard, éblouis.`,
                [{ text: 'Repartir', action: () => this.doAfternoon(() => this.day4Camp()) }],
                null,
                { photoIndex: 6 }
            );
        } else {
            this.modifyResource('health', -1);
            this.addJournalEntry('Mine de Sala : Moustak s\'est tordu la cheville. Il ira bien.');
            UI.showText(
                `INCIDENT DANS LA MINE\n\nMoustak glisse sur une pierre mouillée. Cheville tordue.\n\nIl dit que ça va. Comme toujours.\n\nVous repartez avec une heure de retard et un scout qui boite légèrement.\n\n−1 Santé`,
                [{ text: 'Repartir en boitant', action: () => this.doAfternoon(() => this.day4Camp()) }],
                null,
                { speaker: 'Moustak' }
            );
        }
    },

    day4Camp() {
        this.addJournalEntry('Premier vrai camp sauvage. Forêt dense. Pas une lumière à l\'horizon.');
        this.state.phase = 'camp';
        UI.updateDayInfo(this.state);
        Audio.start('camp');

        UI.fadeTransition(() => {
            UI.showText(
                `JOUR 4 — CAMP EN FORÊT — SOIR\n\nPremier vrai camp sauvage. Aucune ville visible. Aucune lumière artificielle.\n\nJust la forêt, le feu, et seize scouts qui réalisent qu'ils sont loin de tout.\n\nOurson : "C'est... magnifique."\nJaguaroundi : "J'ai pas de réseau."\nOurson : "C'est CE QUE JE VIENS DE DIRE."`,
                [
                    { text: '🔥 Histoires au coin du feu',  action: () => this.day4FireStories() },
                    { text: '🎣 Pêcher dans la rivière',    action: () => this.launchFishing(() => this.endDay()) },
                    { text: '😴 Dormir (demain le lac !)',  action: () => this.endDay() },
                ],
                null,
                { photoIndex: 7 }
            );
        }, 'JOUR 4 · CAMP EN FORÊT');
    },

    day4FireStories() {
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 12); });
        this.addJournalEntry('Histoires autour du feu. Paka parle du radeau. Demain : le lac Siljan.');
        if (typeof Photos !== 'undefined') Photos.unlock('camp-day4');
        UI.showText(
            `LE FEU DE CAMP\n\nPaka : "Demain, le lac Siljan. C'est un cratère météoritique vieux de 360 millions d'années."\n\nLong silence.\n\nOcelot : "On va nager dans un cratère de météorite ?"\nPaka : "Oui."\nOcelot : "...C'est la chose la plus cool que j'ai entendue de ma vie."\n\n+12% Moral`,
            [{ text: 'Dormir (demain le lac !)', action: () => this.endDay() }],
            null,
            { speaker: 'Paka', photoIndex: 8 }
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 5 — Lac Siljan (LAKE)
    // ══════════════════════════════════════════════════════════════
    day5Morning() {
        this.state.distanceToNext = 40;
        Audio.start('lake');
        UI.showText(
            `JOUR 5 — LAC SILJAN — MATIN\n\nLe lac surgit entre les arbres comme un miroir posé sur la Terre.\n\n360 millions d'années. Un météorite massif a frappé ici. L'impact a tout fondu, tout reconfiguré.\n\nEt là, ce matin, l'eau est parfaitement calme. Rose et or dans la lumière du matin.\n\nLe groupe s'arrête. Personne ne parle pendant 10 secondes.`,
            [
                { text: '🚣 Construire des radeaux !',   action: () => this.day5RaftBuild() },
                { text: '🏊 Baignade directe',           action: () => this.day5Swim() },
                { text: '⚙ Réglages voyage',            action: () => this.showTravelMenu(() => this.day5Morning()) },
                { text: '🥾 Traverser et continuer',    action: () => this.doAfternoon(() => this.day5TorrentGate(() => this.day5Camp())) },
            ],
            null,
            { photoIndex: 9 }
        );
    },

    day5RaftBuild() {
        UI.showText(
            `CONSTRUCTION DES RADEAUX\n\nPaka sort sa hache. "On coupe du bouleau. Douze troncs. On les lie avec de la corde. On traverse."\n\nArgali : "Ça tient vraiment ?"\nPaka : "Les Vikings traversaient l'Atlantique sur des radeaux."\nArgali : "Avec des vrais bateaux."\nPaka : "Peu importe."\n\nTrois heures de travail. Deux radeaux de cinq troncs. Une fierté énorme.`,
            [
                { text: 'Mettre les radeaux à l\'eau !', action: () => this.day5RaftLaunch() },
            ],
            null,
            { photoIndex: 10 }
        );
    },

    day5RaftLaunch() {
        const disaster = Math.random() < 0.3;
        if (disaster) {
            this.modifyResource('food', -8);
            this.addJournalEntry('Traversée en radeau. Un radeau a coulé. La nourriture dedans aussi.');
            UI.showText(
                `TRAVERSÉE... PRESQUE RÉUSSIE\n\nPremier radeau : parfait. Vue magnifique depuis le lac.\nDeuxième radeau : moins parfait.\n\nShikari a mal attaché un nœud.\nLe radeau se désintègre à 30 mètres du bord.\n\nTout le monde est trempé. 8 kg de nourriture perdus au fond.\nMais tout le monde rit.\n\n−8 kg de nourriture`,
                [{ text: 'Continuer (trempés mais joyeux)', action: () => this.day5Swim() }],
                null,
                { photoIndex: 11, speaker: 'Shikari' }
            );
        } else {
            this.modifyResource('food', 6);
            this.addJournalEntry('Traversée en radeau réussie. Vue imprenable. Pêche sur le radeau en prime.');
            if (typeof Photos !== 'undefined') { Photos.unlock('raft-day5'); Photos.unlock('raft2-day5'); }
            UI.showText(
                `TRAVERSÉE RÉUSSIE !\n\nDeux heures sur le lac. Vue sur les collines boisées, ciel immense.\n\nArgali pêche depuis le radeau. Il attrape quelque chose — la surprise générale.\nKana chante. Ocelot rame fort. Le lac Siljan accepte les radeaux.\n\n+6 kg (pêche) · Souvenir impérissable`,
                [{ text: 'Bivouaquer sur l\'île', action: () => this.day5TorrentGate(() => this.day5Camp()) }],
                null,
                { photoIndex: 12 }
            );
        }
    },

    day5Swim() {
        const roll = Math.random();
        if (roll < 0.5) {
            this.modifyResource('health', 1);
            this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 20); });
            this.addJournalEntry('Baignade dans le lac Siljan. L\'eau est glacée. C\'est merveilleux.');
            if (typeof Photos !== 'undefined') Photos.unlock('swim-day5');
            UI.showText(
                `BAIGNADE !\n\nL'eau est à 14°C. Ce qui est, pour la Suède, "chaude".\n\nOcelot plonge en premier avec un hurlement.\nTout le monde suit.\n\nCinq minutes dans l'eau. Les soucis disparaissent.\nLes ampoules existent toujours, mais pour l'instant on s'en fout.\n\n+1 Santé · +20% Moral`,
                [{ text: 'Camp sur l\'île', action: () => this.day5TorrentGate(() => this.day5Camp()) }],
                null,
                { photoIndex: 13 }
            );
        } else {
            UI.showText(
                `BAIGNADE PRUDENTE\n\nMoustak teste l'eau avec un orteil. "C'est froid."\nIl entre quand même. Comme toujours.\n\nBaignade collective. Alpaga reste dans l'eau le plus longtemps — parce qu'Alpaga ne s'arrête jamais.`,
                [{ text: 'Camp', action: () => this.day5TorrentGate(() => this.day5Camp()) }],
                null,
                { photoIndex: 14 }
            );
        }
    },

    day5Camp() {
        this.addJournalEntry('Nuit sur l\'île du Lac Siljan. Ciel dégagé. On entend les grenouilles.');
        if (typeof Photos !== 'undefined') Photos.unlock('island-day5');
        this.state.phase = 'camp';
        UI.updateDayInfo(this.state);
        Audio.start('camp');

        UI.fadeTransition(() => {
            UI.showText(
                `JOUR 5 — CAMP SUR L'ÎLE — SOIR\n\nBivouac sur une petite île au milieu du lac Siljan.\n\nLe soleil descend. Le ciel vire rose, orange, puis violet profond.\nLes radeaux sont attachés aux arbres.\n\nKana : "On devrait rester ici pour toujours."\nJaguaroundi : "Y'a pas de pizza ici."\nKana : "Exactement."`,
                [
                    { text: '🎣 Pêche du soir',        action: () => this.launchFishing(() => this.endDay()) },
                    { text: '🌟 Observer les étoiles', action: () => this.day5Stars() },
                    { text: '😴 Dormir',               action: () => this.endDay() },
                ],
                null,
                { photoIndex: 15 }
            );
        }, 'JOUR 5 · CAMP SUR L\'ÎLE');
    },

    day5Stars() {
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 10); });
        this.addJournalEntry('Nuit à regarder les étoiles depuis l\'île. Moment de grâce.');
        UI.showText(
            `LES ÉTOILES\n\nPas de pollution lumineuse. La voie lactée est visible à l'œil nu.\n\nDingo sort son journal et écrit.\n\n"Nuit 5. Ile du Lac Siljan. Les étoiles sont si nombreuses que le ciel semble lourd.\nOn est seize gosses perdus en Suède avec des sacs à dos et des frontales.\nMais là, sous ce ciel, on est exactement où il faut être."\n\n+10% Moral`,
            [{ text: 'Dormir sous les étoiles', action: () => this.endDay() }],
            null,
            { speaker: 'Dingo' }
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 6 — Mora (TOWN — last before wilderness)
    // ══════════════════════════════════════════════════════════════
    day6Morning() {
        this.state.distanceToNext = 30;
        UI.showText(
            `JOUR 6 — MORA — MATIN\n\nDernière ville avant la grande wilderness.\n\nMora : connue pour le Vasaloppet (la plus grande course de ski du monde) et pour être le dernier endroit où acheter quelque chose avant le néant.\n\nSurikat sort la liste des provisions.\n"On a besoin de tout. On a de l'argent pour... certaines choses."\n\nChoix difficiles en perspective.`,
            [
                { text: '⚙ Réglages voyage',           action: () => this.showTravelMenu(() => this.day6Morning()) },
                { text: '🛒 Ravitaillement à Mora',    action: () => this.showShop('Mora', () => this.day6Morning()) },
                { text: '📮 Envoyer des nouvelles',    action: () => this.day6Postcard() },
                { text: '🥾 Partir vers la wilderness', action: () => this.doAfternoon(() => this.day6Camp()) },
            ],
            null,
            { photoIndex: 16, speaker: 'Surikat' }
        );
    },

    day6Postcard() {
        this.modifyResource('money', -30);
        this.addJournalEntry('Mora : cartes postales envoyées aux familles. "Tout va bien. (Presque.)"');
        if (typeof Photos !== 'undefined') Photos.unlock('supply-day6');
        UI.showText(
            `CARTES POSTALES\n\nChaque scout écrit une carte postale à sa famille.\n\nLes messages varient :\n• "Tout va bien, c'est magnifique" (Kana)\n• "Survivons toujours" (Moustak)\n• "Rappelle-moi pourquoi j'ai accepté ça" (Ourson, barré, réécrit en : "C'est formidable.")\n• "Vous me manquez pas" (Jaguaroundi, rayé plusieurs fois)\n\n−30 SEK`,
            [{ text: 'Retour', action: () => this.day6Morning() }]
        );
    },

    day6Camp() {
        this.addJournalEntry('Mora derrière nous. La vraie wilderness commence demain.');
        this.state.phase = 'camp';
        UI.updateDayInfo(this.state);
        Audio.start('camp');

        UI.fadeTransition(() => {
            UI.showText(
                `JOUR 6 — PREMIER VRAI BIVOUAC — SOIR\n\nPas de village. Pas de route. Juste la forêt boréale qui s'étend jusqu'à l'horizon.\n\nLe feu crépite. Le groupe est silencieux — le bon silence, celui qui dit :\n"On est là. On le fait vraiment."\n\nDemain : Orsa Finnmark. Pays des ours.\n\nSurikat : "Rappel : les ours ne courent pas après les humains en groupe... normalement."\n\nOcelot : "Normalement ?"\nSurikat : "Normalement."`,
                [
                    { text: '🔥 Préparer le camp pour les ours',  action: () => this.day6BearPrep() },
                    { text: '🎣 Pêcher',                          action: () => this.launchFishing(() => this.endDay()) },
                    { text: '🎵 Dernier chant avant l\'inconnu',  action: () => this.day6LastSong() },
                    { text: '😴 Dormir (courageux)',              action: () => this.endDay() },
                ],
                null,
                { photoIndex: 17, speaker: 'Surikat' }
            );
        }, 'JOUR 6 · BIVOUAC SAUVAGE');
    },

    day6BearPrep() {
        this.addJournalEntry('Camp préparé contre les ours. Nourriture suspendue. Surikat satisfait.');
        UI.showText(
            `PRÉPARATION ANTI-OURS\n\nSurikat organise. Toute la nourriture est suspendue à des cordes entre deux arbres — hors de portée des ours.\n\nPaka : "Et de Malamut."\nMalamut, qui fouillait justement dans la réserve de nourriture : "... Je cherchais juste ma lampe."\n\nLe camp est sécurisé. Surikat note ça dans son carnet avec une satisfaction visible.`,
            [{ text: 'Dormir (bien préparé)', action: () => this.endDay() }],
            null,
            { speaker: 'Surikat' }
        );
    },

    day6LastSong() {
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 15); });
        this.addJournalEntry('Chant collectif autour du feu. "Måne" de Cortex. En suédois approximatif.');
        if (typeof Photos !== 'undefined') Photos.unlock('fire-day6');
        UI.showText(
            `UN DERNIER CHANT\n\nCorsak prend la guitare. Il attaque une chanson en suédois qu'il a appris phonétiquement.\n\nLe groupe reprend. Les paroles sont douteuses. L'accent est catastrophique.\nMais le feu brûle bien, le ciel est plein d'étoiles, et quelque part dans la forêt, un oiseau répond.\n\nKana pleure un peu. Il dit que c'est la fumée.\n\n+15% Moral`,
            [{ text: 'Dormir (le cœur plein)', action: () => this.endDay() }],
            null,
            { photoIndex: 18 }
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 7 — Orsa Finnmark (WILDERNESS — pays de l'ours)
    // ══════════════════════════════════════════════════════════════
    day7Morning() {
        this.state.distanceToNext = 30;
        UI.showText(
            `JOUR 7 — ORSA FINNMARK — MATIN\n\nLa forêt boréale change. Plus dense. Plus silencieuse. Plus... regardante.\n\nOrsa Finnmark : territoire Sami traditionnel. Terres des rennes. Et des ours.\n\nSurikat sort la carte. "On est officiellement loin de tout."\n\nArgali : "C'est noté. Continuons."`,
            [
                { text: '⚙ Réglages voyage',           action: () => this.showTravelMenu(() => this.day7Morning()) },
                { text: '🔎 Observer les traces',       action: () => this.day7Tracks() },
                { text: '🥾 Avancer en silence',        action: () => this.doAfternoon(() => this.day7Camp()) },
            ],
            null,
            { speaker: 'Surikat' }
        );
    },

    day7Tracks() {
        const bearTracks = Math.random() < 0.6;
        if (bearTracks) {
            this.addJournalEntry('Traces d\'ours fraîches. Argali dit de chanter fort.', 'event');
            UI.showText(
                `TRACES FRAÎCHES\n\nArgali s'arrête, s'agenouille.\n"Des empreintes. Ours. Passé ici ce matin."\n\nLe groupe devient silencieux. Très silencieux.\n\nPaka : "On chante fort. Les ours n'aiment pas la surprise."\nOurson : "Mais le nom... c'est moi le Ourson ici."\nPaka : "Ce n'est pas un documentaire animalier, Ourson."`,
                [{ text: 'Chanter fort et avancer', action: () => this.doAfternoon(() => this.day7Camp()) }],
                null,
                { speaker: 'Argali' }
            );
        } else {
            this.addJournalEntry('Traces de rennes. Paysage Sami magnifique.', 'note');
            UI.showText(
                `RENNES DE LIBERTÉ\n\nDes traces de sabots partout. Un vieux enclos abandonné.\n\nAu loin, trois rennes observent le groupe avec curiosité.\n\nKana sort discrètement un carnet et dessine.\n\nCe moment n'a pas besoin de mots.`,
                [{ text: 'Continuer doucement', action: () => this.doAfternoon(() => this.day7Camp()) }],
                null,
                { photoIndex: 19 }
            );
        }
    },

    day7Camp() {
        this.addJournalEntry('Nuit à Orsa Finnmark. Forêt dense. Un ours a rôdé (peut-être).', 'camp');
        if (typeof Photos !== 'undefined') Photos.unlock('forest-day7');
        // Gate 4: water source decision before camp
        this.day7WaterGate(() => {
            this.doCamp(
                () => this.endDay(),
                `JOUR 7 — CAMP EN TERRITOIRE OURS — SOIR\n\nLe camp est installé. Nourriture suspendue (on a retenu la leçon).\n\nQuelque chose se déplace dans les arbres.\n\nPaka éteint sa frontale et écoute.\n"C'est un ours ou le vent ?"\n\nLong silence.\n\nPaka : "...le vent."`,
                []
            );
        });
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 8 — Fulufjället (MOUNTAIN — la grande cascade)
    // ══════════════════════════════════════════════════════════════
    day8Morning() {
        this.state.distanceToNext = 50;
        UI.showText(
            `JOUR 8 — FULUFJALLET — MATIN\n\nLa montagne commence. Le sol devient rocheux.\nDans quelques heures : Njupeskär.\n\nLa plus haute cascade de Suède. 93 mètres de chute libre.\n\nDingo ouvre son journal.\n"Je ne sais pas encore ce qu'on va voir. Mais je sens que ça va être quelque chose."`,
            [
                { text: '⚙ Réglages voyage',            action: () => this.showTravelMenu(() => this.day8Morning()) },
                { text: '🌊 Vers la cascade',           action: () => this.doAfternoon(() => this.day8Camp(), (cb) => this.day8WaterfallEvent(cb)) },
            ],
            null,
            { speaker: 'Dingo', photoIndex: 20 }
        );
    },

    day8WaterfallEvent(campFn) {
        this.addJournalEntry('Njupeskär. La plus haute cascade de Suède. 93 mètres. Le groupe a grimpé dessus.', 'event');
        if (typeof Photos !== 'undefined') Photos.unlock('waterfall-day8');
        UI.showText(
            `NJUPESKÄR — 93 MÈTRES\n\nElle surgit entre les rochers comme un rugissement.\nL'air est froid. L'eau projette des gouttelettes à 20 mètres.\n\nPaka : "On monte."\nSurikat : "C'est glissant."\nPaka : "On monte."\n\nEt ils montent. Tous. Sur les rochers mouillés, de cascade en cascade.\n\nEn haut : la Suède entière s'étend. Forêts infinies. Lac au loin. Ciel immense.\n\nPersonne ne parle. Personne n'a besoin de parler.`,
            [
                { text: '📸 Photo de groupe sur la cascade !', action: () => this.day8GroupPhoto(campFn) },
                { text: 'Redescendre et camper',              action: () => campFn() },
            ],
            null,
            { photoIndex: 21 }
        );
    },

    day8GroupPhoto(campFn) {
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 20); });
        this.addJournalEntry('Photo de groupe sur la cascade. +20% moral. Moment légendaire.', 'note');
        UI.showText(
            `LE CLICHÉ PARFAIT\n\nTout le groupe sur les rochers de la cascade.\nQuelqu'un crie. Tout le monde rit.\n\nArgali : "C'est pour ça qu'on marche."\nAlpaga : "Oui. Pour ça exactement."\n\n+20% Moral · Souvenir pour la vie`,
            [{ text: 'Descendre et camper', action: () => campFn() }],
            null,
            { photoIndex: 22 }
        );
    },

    day8Camp() {
        this.state.phase = 'camp';
        UI.updateDayInfo(this.state);
        Audio.start('camp');
        // Gate 3: cold snap before rest choices
        UI.fadeTransition(() => {
            this.day8ColdSnapGate(() => this.endDay());
        }, `JOUR 8 · CAMP`);
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 9 — Idre / Fjall (MOUNTAIN — la neige en juillet)
    // ══════════════════════════════════════════════════════════════
    day9Morning() {
        this.state.distanceToNext = 50;
        this.state.weather = 'snow'; // Mountain = always risk of snow
        UI.showText(
            `JOUR 9 — IDRE — MATIN\n\nLe village de montagne d'Idre. Dernier ravitaillement avant le haut plateau.\n\nIl fait plus froid. Beaucoup plus froid.\n\nSurikat regarde la météo. "La neige est possible au-dessus de 1200 mètres."\nMoustak : "On est à combien ?"\nSurikat : "1400."`,
            [
                { text: '⚙ Réglages voyage',           action: () => this.showTravelMenu(() => this.day9Morning()) },
                { text: '🛒 Dernier ravitaillement',   action: () => this.showShop('Idre', () => this.day9Morning()) },
                { text: '🏔 Monter vers le plateau',   action: () => this.doAfternoon(() => this.day9Camp(), (cb) => this.day9SnowEvent(cb)) },
            ],
            null,
            { speaker: 'Surikat' }
        );
    },

    day9SnowEvent(campFn) {
        this.modifyResource('health', -1);
        this.addJournalEntry('Traversée de neige en juillet. 1400m d\'altitude. Incroyable.', 'event');
        if (typeof Photos !== 'undefined') Photos.unlock('snow-day9');
        UI.showText(
            `LA NEIGE EN JUILLET\n\nLe plateau s'ouvre sur un monde blanc.\nDe la neige. En juillet. Autant qu'en hiver.\n\nLe groupe s'arrête. Absurde. Merveilleux.\n\nArgali consulte la carte. "On traverse."\nShikari : "C'est... de la neige. En été."\nArgali : "Oui. On traverse quand même."\n\nFile indienne. Sacs à dos colorés sur fond blanc. Comme une photo impossible.\n\nLe froid est réel. Les ampoules sont réelles.\nMais personne ne se plaint.`,
            [
                { text: 'Traverser (épuisant)', action: () => { this.modifyResource('morale', 15); campFn(); } },
            ],
            null,
            { photoIndex: 23 }
        );
    },

    day9Camp() {
        this.addJournalEntry('Camp de haute altitude. Tentes dans la neige. Unique.', 'camp');
        if (typeof Photos !== 'undefined') Photos.unlock('summit-day9');
        this.doCamp(
            () => this.endDay(),
            `JOUR 9 — CAMP ALPIN — SOIR\n\nTentes dans la neige. Réchaud qui lutte contre le froid.\n\nLes rennes passent à 50 mètres, indifférents.\n\nKana fait chauffer du chocolat chaud.\nC'est la chose la plus délicieuse que quiconque ait jamais goûtée.`,
            []
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 10 — Grövelsjön (LAKE — premier raft alpin)
    // ══════════════════════════════════════════════════════════════
    day10Morning() {
        this.state.distanceToNext = 45;
        this.state.weather = 'clear'; // Beautiful lake day
        Audio.start('lake');
        UI.showText(
            `JOUR 10 — GRÖVELSJÖN — MATIN\n\nLe lac de montagne apparaît au sortir de la forêt.\nBleu-gris profond. Eau de fonte des neiges.\nDes îles au loin. Des pins. Ciel parfait.\n\nPaka : "On recommence ?"\n\nLe groupe comprend. Les haches sortent. Les sourires aussi.`,
            [
                { text: '⚙ Réglages voyage',          action: () => this.showTravelMenu(() => this.day10Morning()) },
                { text: '🪵 Construire les radeaux', action: () => this.day10BuildRafts() },
                { text: '🏊 Baignade directe',        action: () => this.day10Swim() },
                { text: '🥾 Contourner le lac',       action: () => this.doAfternoon(() => this.day10Camp()) },
            ],
            null,
            { photoIndex: 24 }
        );
    },

    day10BuildRafts() {
        this.addJournalEntry('Construction des radeaux à Grövelsjön. Plus rapides qu\'à Siljan.', 'raft');
        UI.showText(
            `CONSTRUCTION EXPRESSE\n\nCette fois, le groupe sait faire.\n\nArgali organise les équipes. Shikari porte les plus gros rondins seul.\nOurson râle. Malamut mange pendant qu'il est censé travailler.\n\nDeux heures. Trois radeaux. Parfaits.\n\nPaka admire le résultat.\n"On est devenus des bûcherons-mariniers nordiques."\n\nOurson : "Je préfère 'scouts compétents'."`,
            [
                { text: 'Mettre les radeaux à l\'eau !', action: () => this.day10RaftLaunch() },
            ],
            null,
            { photoIndex: 25 }
        );
    },

    day10RaftLaunch() {
        this.modifyResource('food', 10); // Fish from lake
        this.addJournalEntry('Traversée du lac Grövelsjön en radeau. Eaux alpines glacées.', 'raft');
        if (typeof Photos !== 'undefined') Photos.unlock('raft-day10');
        UI.showText(
            `SUR L'EAU ALPINE\n\nL'eau est à 8°C. Froide comme la neige dont elle vient.\n\nLes radeaux avancent lentement sur le lac parfaitement calme.\nDans l'eau : le reflet des montagnes.\n\nKana est à plat ventre à l'avant, regardant dans l'eau.\n"Je vois des truites."\nArgali prend la canne. Il attrape effectivement une truite.\n\n+10 kg de nourriture · Lac traversé`,
            [{ text: 'Aborder l\'île et camper', action: () => this.day10Camp() }],
            null,
            { photoIndex: 26 }
        );
    },

    day10Swim() {
        this.modifyResource('health', 1);
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 15); });
        this.addJournalEntry('Baignade dans le lac de montagne. L\'eau est à 8°C. Inhumain. Magnifique.', 'note');
        UI.showText(
            `BAPTÊME ALPIN\n\nShikari plonge le premier. Il hurle.\n\nTout le monde plonge.\nTout le monde hurle.\n\nL'eau est à 8 degrés. Ça gèle le cerveau.\nMais pendant 30 secondes, toutes les douleurs disparaissent.\n\nAlpaga sort en dernier, triomphant.\n"C'est de l'eau. C'est juste de l'eau froide."\n\n+1 Santé · +15% Moral`,
            [{ text: 'Construire des radeaux et camper', action: () => this.day10BuildRafts() }]
        );
    },

    day10Camp() {
        this.addJournalEntry('Nuit sur une île de Grövelsjön. Plus de deux semaines de marche à travers la Suède.', 'camp');
        if (typeof Photos !== 'undefined') Photos.unlock('sunset-day10');
        this.doCamp(
            () => this.endDay(),
            `JOUR 10 — CAMP SUR L'ÎLE ALPINE — SOIR\n\nL'île est si petite que les tentes se touchent.\nLe lac réfléchit les montagnes dans la lumière du soir.\n\nDingo compte les jours.\n"Dix jours. On est à 600 km de Stockholm."\n\nLong silence.\n\nOurson : "Et on a fait ça à pied ?"\nDingo : "À pied et sur des radeaux de fortune."\nOurson : "...On est des idiots magnifiques."`,
            [
                { text: '⭐ Observer les étoiles alpines', action: () => { this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 10); }); this.endDay(); } }
            ]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 11 — Réserve de Rogen (LAKE — le grand radeau final)
    // ══════════════════════════════════════════════════════════════
    day11Morning() {
        this.state.distanceToNext = 70;
        Audio.start('lake');
        UI.showText(
            `JOUR 11 — RÉSERVE DE ROGEN — MATIN\n\nLa réserve naturelle de Rogen. Réseau de lacs et de rivières à la frontière norvégienne.\n\nIci, le seul chemin, c'est l'eau.\n\nPaka déplie la carte. "On a trois lacs à traverser et deux portages."\nCorsak : "Portages ?"\nPaka : "On porte les radeaux entre les lacs."\nCorsak : "On porte les radeaux."\nPaka : "Oui. C'est comme ça qu'on fait."`,
            [
                { text: '⚙ Réglages voyage',           action: () => this.showTravelMenu(() => this.day11Morning()) },
                { text: '🚣 Commencer la traversée',   action: () => this.doAfternoon(() => this.day11Camp(), (cb) => this.day11RaftJourney(cb)) },
            ],
            null,
            { speaker: 'Paka', photoIndex: 27 }
        );
    },

    day11RaftJourney(campFn) {
        this.addJournalEntry('Traversée de la réserve de Rogen. Lac après lac. Portage. Incroyable.', 'raft');
        if (typeof Photos !== 'undefined') Photos.unlock('rogen-day11');
        UI.showText(
            `LA GRANDE TRAVERSÉE\n\nLac après lac. Portage après portage.\n\nSur le troisième lac, Dingo s'allonge sur le radeau et sort un livre.\n\nTout le monde le regarde.\nDingo : "Quoi ? On avance tout seuls. J'ai le temps."\n\nShikari rame. Dingo lit. Kana chante doucement.\nLe drapeau scout claque au vent à l'avant du radeau.\n\nAu loin : les premières montagnes norvégiennes.\n\nArgali pointe. "La Norvège."\nLong silence.\n\nMoustak : "On a vraiment traversé la Suède."`,
            [
                { text: '🇧🇻 Hisser le drapeau !', action: () => this.day11Flag(campFn) },
                { text: 'Aborder et camper',       action: () => campFn() },
            ],
            null,
            { photoIndex: 28, speaker: 'Dingo' }
        );
    },

    day11Flag(campFn) {
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 25); });
        this.addJournalEntry('Drapeau hissé sur le radeau. Vue sur la Norvège. Moment de victoire.', 'event');
        if (typeof Photos !== 'undefined') Photos.unlock('flag-day11');
        UI.showText(
            `LE DRAPEAU\n\nCorsak attache le drapeau scout au bout d'une rame.\n\nIl se lève. Tout le monde se lève.\n\nLe radeau tangue dangereusement.\n\nPersonne ne s'assoit.\n\nAu loin, les montagnes de Norvège. Ici, seize scouts debout sur un radeau de fortune avec un drapeau.\n\n+25% Moral · Moment impérissable`,
            [{ text: 'Aborder pour le dernier camp', action: () => campFn() }],
            null,
            { photoIndex: 29 }
        );
    },

    day11Camp() {
        this.addJournalEntry('Dernier camp avant la Norvège. La frontière demain.', 'camp');
        this.doCamp(
            () => this.endDay(),
            `JOUR 11 — DERNIER GRAND CAMP — SOIR\n\nLa Norvège est visible au-dessus des arbres.\n\nDingo relit ses notes des dix premiers jours.\nStockholm. Sigtuna. Uppsala. Sala. Siljan. Mora. Finnmark. Fulufjallet. Idre. Grövelsjön. Rogen.\n\nOnze noms. Onze étapes.\nMille petites victoires.\n\nPaka : "Demain, on touche la frontière norvégienne."\nGroupe : "..."\nPaka : "Et après, on rentre en bus."`,
            [
                { text: '🔥 Dernier grand feu de camp', action: () => this.day11LastFire() },
                { text: '😴 Dormir (Storlien demain)', action: () => this.endDay() },
            ]
        );
    },

    day11LastFire() {
        this.state.party.forEach(s => { if (s.alive) s.morale = Math.min(100, s.morale + 20); });
        this.addJournalEntry('Grand feu de camp final. Chansons. Histoires. Amitié.', 'camp');
        UI.showText(
            `LE DERNIER FEU\n\nLe plus grand feu du voyage.\n\nTout le monde raconte UN souvenir du voyage.\n\nShikari : "Le radeau de Siljan."\nMoustak : "La neige en juillet."\nOurson : "Chiakri qui tombe dans le feu au premier camp." (Rires)\nAlpaga : "Je ne me suis pas arrêté une seule fois."\nKana chante. Corsak joue.\n\nLe feu brûle jusqu'à minuit.\n\n+20% Moral`,
            [{ text: 'Dormir pour la dernière fois', action: () => this.endDay() }],
            null,
            { photoIndex: 30 }
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  GENERIC DAYS (12-14)
    // ══════════════════════════════════════════════════════════════
    genericMorning() {
        const loc = this.state.location;
        const weatherDesc = { clear:'ciel dégagé', rain:'pluie fine', storm:'tempête', snow:'neige' };
        UI.showText(
            `JOUR ${this.state.day} — ${loc.toUpperCase()} — MATIN\n\n${weatherDesc[this.state.weather] || 'temps couvert'}.\n\nSanté : ${this.state.health} · Nourriture : ${Math.floor(this.state.food)} kg · Scouts : ${this.state.scouts}/16`,
            [
                { text: '⚙ Réglages voyage', action: () => this.showTravelMenu(() => this.genericMorning()) },
                { text: '🥾 Partir',         action: () => this.doAfternoon(() => this.genericCamp()) },
            ]
        );
    },

    genericCamp() {
        this.doCamp(() => this.endDay());
    },

    // ══════════════════════════════════════════════════════════════
    //  END DAY
    // ══════════════════════════════════════════════════════════════
    endDay() {
        this.state.lastCampChoice = this.state.lastCampChoice || 'sleep'; // preserve for tick
        this.state.scoutToughness = Math.min(80, this.state.scoutToughness + 8);
        // Game over checks
        if (this.state.scouts < 5) {
            this.gameOver('Plus assez de scouts. L\'expédition est annulée.');
            return;
        }
        if (this.state.food <= 0) {
            this.gameOver('La nourriture est épuisée. La famine n\'est pas une activité pédagogique.');
            return;
        }
        if (this.state.health === 'dead') {
            this.gameOver('Le groupe ne peut plus continuer. Trop de maladies et de blessures.');
            return;
        }

        this.state.day++;

        if (this.state.day > 14) {
            this.victory();
            return;
        }

        // Distance reset for next segment
        const nextRoute = this.route[this.state.day - 1];
        const prevRoute = this.route[this.state.day - 2];
        if (nextRoute && prevRoute) {
            this.state.distanceToNext = nextRoute.distance - prevRoute.distance;
        }

        UI.fadeTransition(() => this.startDay(), `JOUR ${this.state.day}`);
    },

    // ══════════════════════════════════════════════════════════════
    //  GAME OVER / VICTORY
    // ══════════════════════════════════════════════════════════════
    gameOver(reason) {
        this.state.gameOver = true;
        UI.showText(
            `★  GAME OVER  ★\n\n${reason}\n\nScouts survivants : ${this.state.scouts} / 16\nJours accomplis : ${this.state.day - 1} / 14\nDistance parcourue : ${this.state.distanceCovered} km`,
            [{ text: 'Recommencer', action: () => location.reload() }]
        );
    },

    victory() {
        this.state.victory = true;
        const rating = this.state.scouts === 16 ? '★ LÉGENDAIRE — Personne n\'est mort !'
                     : this.state.scouts >= 12  ? 'Grande Expédition'
                     : this.state.scouts >= 8   ? 'Expédition Difficile'
                     : 'Survivants';

        UI.showText(
            `★  VICTOIRE !  ★\n\nSTORLIEN, FRONTIÈRE NORVÉGIENNE !\n\nVous avez traversé la Suède à pied.\nStockholm → Storlien · 750 kilomètres.\n\nScouts arrivés : ${this.state.scouts} / 16\n${rating}\n\nBasé sur une histoire vraie — été 2011.`,
            [{ text: 'Rejouer', action: () => location.reload() }]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  RESOURCE MANAGEMENT
    // ══════════════════════════════════════════════════════════════
    modifyResource(resource, amount) {
        // Log significant resource changes to the event log
        if (typeof UI !== 'undefined' && UI.addEventLog) {
            if (resource === 'food'   && Math.abs(amount) >= 10)
                UI.addEventLog(`Nourriture ${amount > 0 ? '+' : ''}${amount} kg (→ ${Math.floor(this.state.food + amount)} kg)`, 'food');
            if (resource === 'money'  && Math.abs(amount) >= 20)
                UI.addEventLog(`Argent ${amount > 0 ? '+' : ''}${amount} SEK`, 'money');
            if (resource === 'scouts' && amount < 0)
                UI.addEventLog(`Groupe : ${this.state.scouts + amount} scouts`, 'death');
        }

        if (resource === 'scouts') {
            this.state.scouts = Math.max(0, Math.min(this.state.scouts + amount, this.state.maxScouts));

        } else if (resource === 'food' || resource === 'money') {
            this.state[resource] = Math.max(0, this.state[resource] + amount);

        } else if (resource === 'health') {
            // Health is ordinal: dead(0) → very poor(1) → poor(2) → fair(3) → good(4)
            // Clamp amount to ±1 to avoid jumping too many levels at once
            const clampedAmount = Math.sign(amount); // only ±1 step per call
            const levels = ['dead', 'very poor', 'poor', 'fair', 'good'];
            const idx = levels.indexOf(this.state.health);
            const newIdx = Math.max(0, Math.min(idx + clampedAmount, levels.length - 1));
            this.state.health = levels[newIdx];

        } else if (resource === 'energy') {
            // Energy drains → health penalty when severe
            if (amount <= -15) this.modifyResource('health', -1);
            else if (amount >= 15) this.modifyResource('health', 1);
            // Minor energy changes affect party morale
            if (amount < 0) this.modifyResource('morale', Math.ceil(amount / 3));
            if (amount > 0) this.modifyResource('morale', Math.floor(amount / 3));

        } else if (resource === 'morale') {
            // Apply morale change to all living party members
            this.state.party.forEach(s => {
                if (s.alive) s.morale = Math.max(0, Math.min(100, s.morale + amount));
            });
        }
    },

    consumeDailyFood() {
        const perScout = { filling: 0.75, meager: 0.50, 'bare bones': 0.25 }[this.state.rations] || 0.75;
        const consumed = this.state.scouts * perScout;
        this.state.food -= consumed;

        if (this.state.rations === 'bare bones' && Math.random() > 0.65) {
            this.modifyResource('health', -1);
        } else if (this.state.rations === 'filling' && this.state.health !== 'good' && Math.random() > 0.8) {
            this.modifyResource('health', 1);
        }

        return consumed;
    },

    calculateDailyDistance() {
        let d = this.state.kmPerDay;
        const paceM    = { relaxed: 0.7,  steady: 1.0,   grueling: 1.5  };
        const healthM  = { good: 1.0,     fair: 0.9,     poor: 0.7,     'very poor': 0.5 };
        const weatherM = { clear: 1.0,    rain: 0.82,    storm: 0.5,    snow: 0.65 };

        d *= paceM[this.state.pace]    || 1;
        d *= healthM[this.state.health] || 1;
        d *= weatherM[this.state.weather] || 1;
        d *= this.getConditionPaceMalus();

        return Math.round(d);
    },

    setPace(pace) {
        this.state.pace = pace;
        if (pace === 'grueling' && Math.random() > 0.6) this.modifyResource('health', -1);
    },

    setRations(r) { this.state.rations = r; },

    killScout(cause) {
        if (this.state.scouts <= 0) return null;
        let victim = this.state.party.find(s => s.alive && !s.isHero);
        if (!victim) {
            const alive = this.state.party.filter(s => s.alive && s.isHero);
            victim = alive[Math.floor(Math.random() * alive.length)];
        }
        if (victim) {
            victim.alive = false;
            this.state.scouts--;
            this.state.deadScouts.push({ name: victim.name, cause });
            this.addJournalEntry(`${victim.name} : ${cause}`);
            UI.showDeathMessage(victim.name, cause);
            return victim.name;
        }
        return null;
    },

    addJournalEntry(text, logType = 'note') {
        this.state.journalEntries.push({ day: this.state.day, phase: this.state.phase, text });
        // Mirror to live event log (first 80 chars to keep it concise)
        const short = text.length > 72 ? text.substring(0, 72) + '…' : text;
        if (typeof UI !== 'undefined' && UI.addEventLog) {
            UI.addEventLog(short, logType);
        }
    },

    hasItem(name) {
        return this.state.inventory.some(i => i.name.toLowerCase().includes(name.toLowerCase()) && i.condition !== 'Cassé');
    },

    damageItem(name) {
        const item = this.state.inventory.find(i => i.name.toLowerCase().includes(name.toLowerCase()));
        if (!item) return;
        const chain = { 'Bon': 'Usé', 'Usé': 'Abîmé', 'Abîmé': 'Cassé', 'Cassé': 'Cassé' };
        item.condition = chain[item.condition] || 'Cassé';
    },

    // ══════════════════════════════════════════════════════════════
    //  PER-SCOUT CONDITION HELPERS (rich object system)
    // ══════════════════════════════════════════════════════════════

    _sevLabel(severity) {
        return { mild:'légère', moderate:'modérée', severe:'sévère', critical:'critique' }[severity] || severity;
    },

    addCondition(scoutName, conditionId, severity = 'mild') {
        const scout = this.state.party.find(s => s.name === scoutName && s.alive);
        if (!scout) return null;
        if (!scout.conditions) scout.conditions = [];

        const catalog = this.conditionCatalog[conditionId];
        if (!catalog) {
            // Legacy string condition (Nostalgique, Épuisé, etc.)
            if (!scout.conditions.includes(conditionId)) {
                scout.conditions.push(conditionId);
                UI.addEventLog(`${scoutName} : ${conditionId}`, 'health');
            }
            return null;
        }

        // Check if scout already has this condition as an object
        const existing = scout.conditions.find(c => typeof c === 'object' && c.id === conditionId);
        if (existing) {
            const sevList = catalog.severities;
            if (sevList.indexOf(severity) > sevList.indexOf(existing.severity)) {
                existing.severity = severity;
                UI.addEventLog(`${scoutName} : ${catalog.icon} ${catalog.label} s'aggrave → ${this._sevLabel(severity)}.`, 'health');
            }
            return existing;
        }

        const cond = { id: conditionId, severity, daysActive: 0 };
        scout.conditions.push(cond);
        this.addJournalEntry(`${scoutName} : ${catalog.label} (${this._sevLabel(severity)}).`);
        UI.addEventLog(`${scoutName} : ${catalog.icon} ${catalog.label} (${this._sevLabel(severity)})`, 'health');
        return cond;
    },

    removeCondition(scoutName, conditionId) {
        const scout = this.state.party.find(s => s.name === scoutName && s.alive);
        if (!scout) return;
        scout.conditions = scout.conditions.filter(c => {
            if (typeof c === 'string') return c !== conditionId;
            return c.id !== conditionId;
        });
    },

    hasCondition(scoutName, conditionId) {
        const scout = this.state.party.find(s => s.name === scoutName && s.alive);
        if (!scout) return false;
        return scout.conditions.some(c => {
            if (typeof c === 'string') return c === conditionId;
            return c.id === conditionId;
        });
    },

    treatCondition(scoutName, conditionId) {
        if (!this.hasItem('Trousse premiers soins')) return false;
        this.damageItem('Trousse premiers soins');
        const scout = this.state.party.find(s => s.name === scoutName && s.alive);
        if (!scout) return true;
        const catalog = this.conditionCatalog[conditionId];
        if (!catalog) return true;
        const cond = scout.conditions.find(c => typeof c === 'object' && c.id === conditionId);
        if (!cond) return true;
        const sevList = catalog.severities;
        const sevIdx  = sevList.indexOf(cond.severity);
        if (catalog.treatEffect === 'cure') {
            this.removeCondition(scoutName, conditionId);
            this.addJournalEntry(`${scoutName} : ${catalog.label} soignée (trousse).`);
            UI.addEventLog(`${scoutName} : ${catalog.icon} ${catalog.label} soignée ✓`, 'health');
        } else {
            if (sevIdx > 0) {
                cond.severity = sevList[sevIdx - 1];
                this.addJournalEntry(`${scoutName} : ${catalog.label} atténuée (trousse).`);
                UI.addEventLog(`${scoutName} : ${catalog.icon} ${catalog.label} atténuée ↓`, 'health');
            } else {
                this.removeCondition(scoutName, conditionId);
                this.addJournalEntry(`${scoutName} : ${catalog.label} soignée (trousse).`);
                UI.addEventLog(`${scoutName} : ${catalog.icon} ${catalog.label} soignée ✓`, 'health');
            }
        }
        return true;
    },

    getAffectedScout(conditionId) {
        return this.state.party.find(s => s.alive && s.conditions &&
            s.conditions.some(c => typeof c === 'object' && c.id === conditionId)) || null;
    },

    getConditionPaceMalus() {
        let mult = 1.0;
        this.state.party.forEach(scout => {
            if (!scout.alive || !scout.conditions) return;
            scout.conditions.forEach(c => {
                if (typeof c !== 'object') return;
                const cat = this.conditionCatalog[c.id];
                if (!cat || !cat.paceEffect) return;
                mult += (cat.paceEffect[c.severity] || 0);
            });
        });
        return Math.max(0.30, mult);
    },

    getConditionEnergyDrain() {
        let total = 0;
        this.state.party.forEach(scout => {
            if (!scout.alive || !scout.conditions) return;
            scout.conditions.forEach(c => {
                if (typeof c !== 'object') return;
                const cat = this.conditionCatalog[c.id];
                if (!cat || !cat.energyMalus) return;
                total += (cat.energyMalus[c.severity] || 0);
            });
        });
        return total;
    },

    // ══════════════════════════════════════════════════════════════
    //  CONDITION TICK — called each morning from Day 2
    // ══════════════════════════════════════════════════════════════
    tickConditions() {
        const hasKit    = this.hasItem('Trousse premiers soins');
        const hasWarmth = this.hasItem('Couche supplémentaire');
        const rested    = this.state.lastCampChoice === 'rest';
        const report    = [];

        this.state.party.forEach(scout => {
            if (!scout.alive) return;
            if (!scout.conditions) { scout.conditions = []; return; }

            const newConds = [];
            scout.conditions.forEach(c => {

                // ── Legacy string conditions ──────────────────────
                if (typeof c === 'string') {
                    switch (c) {
                        case 'Épuisé':
                            if (this.state.pace === 'relaxed' && rested) {
                                report.push(`✅ ${scout.name} : épuisement récupéré.`);
                            } else {
                                scout.health = Math.max(0, scout.health - 5);
                                scout.morale = Math.max(0, scout.morale - 10);
                                newConds.push(c);
                            }
                            break;
                        case 'Nostalgique': newConds.push(c); break;
                        default:            newConds.push(c);
                    }
                    return;
                }

                // ── Rich condition objects ────────────────────────
                const cat = this.conditionCatalog[c.id];
                if (!cat) { newConds.push(c); return; }

                c.daysActive++;

                // Auto-treat mild/moderate with medkit (60% chance per day)
                if (hasKit && (c.severity === 'mild' || c.severity === 'moderate') && Math.random() < 0.60) {
                    if (cat.treatEffect === 'cure') {
                        report.push(`🩹 ${scout.name} : ${cat.icon} ${cat.label} soignée avec la trousse.`);
                        this.damageItem('Trousse premiers soins');
                        return; // removed
                    } else {
                        const sevIdx = cat.severities.indexOf(c.severity);
                        if (sevIdx > 0) {
                            c.severity = cat.severities[sevIdx - 1];
                            report.push(`🩹 ${scout.name} : ${cat.icon} ${cat.label} atténuée (trousse).`);
                            this.damageItem('Trousse premiers soins');
                            newConds.push(c);
                            return;
                        }
                    }
                }

                // Warm layer helps hypothermia naturally
                const warmBonus   = (hasWarmth && c.id === 'hypothermia') ? 0.20 : 0;
                const healBase    = cat.healChance[c.severity]   || 0;
                const worsenBase  = cat.worsenChance[c.severity] || 0;
                const healFinal   = Math.min(0.95, (rested ? healBase * 1.5 : healBase) + warmBonus);
                const worsenFinal = rested ? worsenBase * 0.55 : worsenBase;

                const roll = Math.random();
                if (roll < healFinal) {
                    const sevIdx = cat.severities.indexOf(c.severity);
                    if (sevIdx === 0) {
                        report.push(`✅ ${scout.name} : ${cat.icon} ${cat.label} guérie naturellement.`);
                        // condition dropped
                    } else {
                        c.severity = cat.severities[sevIdx - 1];
                        report.push(`📈 ${scout.name} : ${cat.icon} ${cat.label} s'améliore légèrement.`);
                        newConds.push(c);
                    }
                } else if (roll < healFinal + worsenFinal) {
                    const sevList = cat.severities;
                    const sevIdx  = sevList.indexOf(c.severity);
                    if (sevIdx < sevList.length - 1) {
                        const newSev = sevList[sevIdx + 1];
                        c.severity = newSev;
                        report.push(`⚠ ${scout.name} : ${cat.icon} ${cat.label} s'aggrave → ${this._sevLabel(newSev)} !`);

                        // Blister → infection chain at critical
                        if (cat.worsensTo && newSev === 'critical') {
                            report.push(`🤒 ${scout.name} : ${cat.label} critique → ${this.conditionCatalog[cat.worsensTo]?.label || cat.worsensTo} !`);
                            this.addCondition(scout.name, cat.worsensTo, 'mild');
                            return; // blister dropped, infection added
                        }

                        if (newSev === 'critical' && cat.criticalKills) {
                            report.push(`☠ ${scout.name} : ${cat.icon} ${cat.label} CRITIQUE — DANGER DE MORT !`);
                        }
                        newConds.push(c);
                    } else {
                        // Already at max severity — kill if lethal and has been critical long enough
                        if (cat.criticalKills && c.daysActive >= 2) {
                            const died = this.killScout(`${cat.label} critique non traitée.`);
                            if (died) report.push(`☠ ${died} est mort(e) — ${cat.label} non traitée.`);
                        } else {
                            if (cat.criticalKills && c.daysActive === 1) {
                                report.push(`☠ ${scout.name} : ${cat.icon} ${cat.label} CRITIQUE — dernier avertissement !`);
                            }
                            newConds.push(c);
                        }
                    }
                } else {
                    // No change
                    newConds.push(c);
                }

                // Apply daily health drain from condition
                const drain = cat.energyMalus?.[c.severity] || 0;
                if (drain < 0) {
                    scout.health = Math.max(0, scout.health + drain * 0.4);
                }
            });

            scout.conditions = newConds;
        });

        return report;
    },

    // ── Morning condition report UI ──────────────────────────────
    _showConditionReport(report, callback) {
        if (!report || report.length === 0) { callback(); return; }
        const hasDanger = report.some(r => r.includes('☠') || r.includes('CRITIQUE') || r.includes('DANGER'));
        const hasGood   = report.some(r => r.includes('✅') || r.includes('🩹') || r.includes('📈'));
        let title = 'RAPPORT MÉDICAL — MATIN';
        if (hasDanger)       title = '⚠ ALERTE MÉDICALE — MATIN';
        else if (hasGood && !report.some(r => r.includes('⚠'))) title = '🌅 MATIN — BONNES NOUVELLES';
        UI.showText(
            `${title}\n\n${report.join('\n')}`,
            [{ text: 'Continuer', action: callback }]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 2 — BLISTERS EVENT
    // ══════════════════════════════════════════════════════════════
    day2Blisters() {
        if (this.state.blistersFired) { this.day2Morning(); return; }
        this.state.blistersFired = true;

        const victims = this.state.party
            .filter(s => s.alive)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);

        const names = victims.map(s => s.name).join(', ');

        UI.showText(
            `AMPOULES — JOUR 2\n\n${names} ne peuvent plus marcher normalement.\nLes pieds sont en sang. Les boots neuves ont fait des ravages.\n\nShikari : "On devrait s'arrêter."\nAlpaga : "On ne s'arrête pas."\nSurikat : "...On s'arrête 30 minutes."\n\nC'est la réalité d'une randonnée de 750 km.`,
            [
                { text: '💊 Soigner avec trousse premiers soins', action: () => {
                    if (this.hasItem('Trousse premiers soins')) {
                        this.damageItem('Trousse premiers soins');
                        victims.forEach(s => { s.conditions = s.conditions.filter(c => c !== 'Ampoules'); });
                        this.addJournalEntry('Ampoules soignées. Trousse utilisée. Ça coûte.');
                        UI.showText(
                            `Bandages, antiseptique. Les scouts peuvent marcher normalement.\n\nLa trousse premiers soins est maintenant partiellement utilisée.\n\n+0 énergie perdue (bon investissement)`,
                            [{ text: 'Repartir', action: () => this.day2Morning() }]
                        );
                    } else {
                        UI.showText(
                            `Pas de trousse disponible.\n\nVous auriez dû en acheter une à Stockholm.`,
                            [{ text: 'Retour', action: () => this.day2Blisters() }]
                        );
                    }
                }},
                { text: '🪡 Percer à l\'aiguille (risqué mais rapide)', action: () => {
                    if (Math.random() < 0.7) {
                        victims.forEach(s => { s.health = Math.max(0, s.health - 5); });
                        this.addJournalEntry('Ampoules percées. Douloureux. Efficace à 70%.');
                        UI.showText(
                            `La méthode brutale mais pratique.\n\nÇa fait mal. Très mal. Mais ça marche.\n\n${names} grimacent et reprennent la route.\n\n-5 santé individuelle (douleur)`,
                            [{ text: 'Repartir (en grimaçant)', action: () => this.day2Morning() }]
                        );
                    } else {
                        victims.forEach(s => { s.health = Math.max(0, s.health - 12); this.addCondition(s.name, 'blister', 'moderate'); });
                        this.addJournalEntry('Ampoules percées. Infection. Mauvaise idée.');
                        UI.showText(
                            `Mauvaise stérilisation. Les plaies s'infectent.\n\n${names} ont maintenant des infections aux pieds.\n\n-12 santé, condition Ampoules ajoutée`,
                            [{ text: 'Repartir (mal en point)', action: () => this.day2Morning() }]
                        );
                    }
                }},
                { text: '💪 Continuer malgré la douleur (économise le temps)', action: () => {
                    victims.forEach(s => {
                        s.health = Math.max(0, s.health - 8);
                        s.morale = Math.max(0, s.morale - 10);
                        this.addCondition(s.name, 'blister', 'moderate');
                    });
                    this.addJournalEntry('Ampoules ignorées. Le groupe continue. Les scouts souffrent.');
                    UI.showText(
                        `Vous repartez. Les scouts marchent avec des grimaces.\n\n${names} ont maintenant la condition [🔴 Ampoule modérée].\nChaque km coûte plus cher.\n\nOurson : "Ça va aller." (ça ne va pas aller)`,
                        [{ text: 'Continuer en souffrant', action: () => this.day2Morning() }]
                    );
                }},
            ]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 3 — QUIET NIGHT (Jaguaroundi quit event)
    // ══════════════════════════════════════════════════════════════
    day3QuietNight() {
        if (this.state.jaguaroundiQuitHandled) { this.endDay(); return; }
        this.state.jaguaroundiQuitHandled = true;

        const jaguaroundi = this.state.party.find(s => s.name === 'Jaguaroundi' && s.alive);
        if (!jaguaroundi) { this.endDay(); return; }

        UI.showText(
            `3H DU MATIN\n\nBruit dans le camp.\n\nDingo se réveille. La tente de Jaguaroundi est ouverte.\nLe sac est là. Mais Jaguaroundi est debout à l'orée de la forêt, sac à dos bouclé.\n\n"Je rentre."\n\nSilence.\n\nOurson, depuis son sac de couchage : "On te retient pas."\nKana : "Jaguaroundi..."\nJaguaroundi : "J'ai pas signé pour ça. C'est pas ce qu'ils avaient dit."\n\nIl regarde ses pieds.\n"Je suis désolé."`,
            [
                { text: 'Kana tente de le convaincre', action: () => {
                    this.addCondition('Jaguaroundi', 'Nostalgique');
                    jaguaroundi.morale = Math.max(0, jaguaroundi.morale - 25);
                    this.modifyResource('morale', -8);
                    this.addJournalEntry('Jaguaroundi a voulu partir cette nuit. Kana l\'a convaincu de rester. Pour l\'instant.');
                    UI.showText(
                        `RETENU\n\nKana s'assoit à côté de lui dans le noir. Il ne parle pas tout de suite.\n\nPuis : "Tu n'es pas obligé d'aimer ça. Mais tu dois finir ce que tu as commencé."\n\nLong silence.\n\nJaguaroundi pose son sac.\n\nIl rentre dans sa tente sans un mot.\n\nKana reste assis dehors jusqu'à l'aube.\n\n[Jaguaroundi : condition Nostalgique — risque de partir chaque nuit]\n-8 moral groupe (nuit agitée)`,
                        [{ text: 'Essayer de dormir', action: () => this.endDay() }]
                    );
                }},
                { text: 'Laisser partir (c\'est son choix)', action: () => {
                    jaguaroundi.alive = false;
                    this.state.scouts--;
                    this.state.deadScouts = this.state.deadScouts || [];
                    this.state.deadScouts.push({ name: 'Jaguaroundi', cause: 'Parti dans la nuit. A choisi de rentrer.' });
                    this.modifyResource('morale', -15);
                    this.state.runMood = Math.min(1, this.state.runMood + 0.12);
                    this.addJournalEntry('Jaguaroundi est parti dans la nuit. Le premier à quitter. Les autres se serrent les coudes.');
                    UI.showText(
                        `DÉPART\n\nVous regardez Jaguaroundi disparaître dans le noir.\n\nPersonne ne court après lui.\n\nKana s'essuie les yeux. Ourson dit rien, ce qui est rare.\n\nDingo dans son journal : "Jaguaroundi est rentré cette nuit. Je ne lui en veux pas. Je ne suis pas sûr qu'on soit tous faits pour ça."\n\nLe lendemain matin, son sac est parti. Son emplacement de tente est vide.\n\n-1 scout · -15 moral · Mais ceux qui restent... restent pour de vrai.`,
                        [{ text: 'Dormir (ce qui reste de la nuit)', action: () => this.endDay() }]
                    );
                }},
                { text: 'Lui donner des provisions et une lettre de Kana', action: () => {
                    jaguaroundi.alive = false;
                    this.state.scouts--;
                    this.state.deadScouts = this.state.deadScouts || [];
                    this.state.deadScouts.push({ name: 'Jaguaroundi', cause: 'Rentré avec les provisions et la lettre de Kana.' });
                    this.modifyResource('food', -5);
                    this.modifyResource('morale', -8);
                    this.addJournalEntry('Kana a écrit une lettre à Jaguaroundi. Il est parti avec des provisions. Ce fut un acte de gentillesse.');
                    UI.showText(
                        `LA LETTRE\n\nKana écrit rapidement dans son carnet à la frontale, puis arrache la page.\n\nIl emballe 5 kg de nourriture dans un sac séparé.\n\n"Pour le retour. Et... tu peux garder la lettre."\n\nJaguaroundi prend le tout. Il hésite.\n"Merci."\n\nIl disparaît dans la forêt suédoise à 3h22 du matin.\n\nKana range son carnet. Il a les yeux rouges.\n"Il reviendra à Storlien. Je sais qu'il reviendra."\n\nNobody est sûr de ça.\n\n-1 scout · -5 kg nourriture · -8 moral · Un acte humain dans l'obscurité`,
                        [{ text: 'Dormir', action: () => this.endDay() }]
                    );
                }},
            ]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DAY 4 — SHIKRA KNEE FRACTURE EVENT
    // ══════════════════════════════════════════════════════════════
    day4ShikraKnee(callback) {
        if (this.state.shikraKneeHandled) { callback(); return; }
        this.state.shikraKneeHandled = true;

        const shikra = this.state.party.find(s => s.name === 'Shikra' && s.alive);
        if (!shikra) { callback(); return; }

        const hasKit = this.hasItem('Trousse premiers soins');

        const choices = [
            { text: '🪖 Construire une civière et le porter', action: () => {
                this.addCondition('Shikra', 'Genou fracturé');
                this.state.pace = 'relaxed';
                this.modifyResource('health', -1);
                shikra.health = Math.max(0, shikra.health - 20);
                this.addJournalEntry('Shikra fracturé. Le groupe le porte. Épuisant. Solidaire.');
                UI.showText(
                    `CIVIÈRE DE FORTUNE\n\nPaka et Ocelot coupent deux branches solides.\nLa corde sert de hamac grossier.\n\nShikra est allongé sur la civière. Quatre scouts tournent toutes les 20 minutes.\n\nLe groupe avance à la moitié de la vitesse normale.\nLa nourriture disparaît deux fois plus vite.\n\nShikra : "Posez-moi. Je peux..."\nShikra : (tente de se lever, échoue)\nShikra : "Ok. Merci."\n\n[Allure forcée : Tranquille · Condition : Genou fracturé sur Shikra]\nÉnergie : -40 (journée) · Nourriture : x1.5`,
                    [{ text: 'Avancer lentement', action: callback }]
                );
            }},
            { text: '🚌 L\'envoyer au village le plus proche en bus', action: () => {
                shikra.alive = false;
                this.state.scouts--;
                this.state.deadScouts = this.state.deadScouts || [];
                this.state.deadScouts.push({ name: 'Shikra', cause: 'Fracture — renvoyé au village. A rejoint Storlien par le train.' });
                this.modifyResource('morale', -25);
                this.addJournalEntry('Shikra envoyé au village en bus. La décision la plus difficile du voyage.');
                UI.showText(
                    `LE DÉPART DE SHIKRA\n\nVous trouvez un chemin forestier. Vous attendez.\nUne heure plus tard, un tracteur passe.\nLe fermier accepte d'emmener Shikra jusqu'au village.\n\nShikra ne dit rien. Il hoche la tête.\n\nKana pleure ouvertement.\nPaka regarde ailleurs.\nArgali : "On le retrouve à Storlien."\n\nTout le monde sait que c'est une promesse qu'on ne peut pas garantir.\n\n-1 scout · -25 moral · Le groupe continue sans lui.`,
                    [{ text: 'Continuer (plus légers, plus silencieux)', action: callback }]
                );
            }},
        ];

        if (hasKit) {
            choices.push({
                text: '💊 Trousse premiers soins + repos forcé (si équipé)',
                action: () => {
                    this.damageItem('Trousse premiers soins');
                    this.addCondition('Shikra', 'Cheville tordue');
                    shikra.health = Math.max(0, shikra.health - 10);
                    this.modifyResource('morale', 10);
                    this.state.travelPhaseIndex = 3;
                    this.addJournalEntry('Shikra soigné avec la trousse. Fracture stabilisée. Marche avec une canne.');
                    UI.showText(
                        `TRAITEMENT D'URGENCE\n\nSurikat sort la trousse. Attelles de fortune. Bandages serrés.\nAnti-douleurs. Anti-inflammatoires.\n\nShikra teste son poids sur le genou.\nIl grimace. Mais il tient.\n\n"Je peux marcher. Lentement."\n\nC'est la meilleure nouvelle de la journée.\n\nLa trousse est maintenant abîmée.\nShikra a la condition [Cheville tordue] mais marche.\n\n+10 moral · Trousse : Abîmée · Shikra : Cheville tordue`,
                        [{ text: 'Repartir ensemble', action: callback }]
                    );
                }
            });
        }

        UI.showText(
            `FRACTURE\n\nShikra trébuche sur une racine enfouie sous les feuilles.\nUn craquement sec.\n\nLe silence.\n\nPuis Shikra : "Je... je peux pas bouger."\n\nSurikat s'agenouille. Il examine le genou lentement.\nSon visage dit ce que les mots ne peuvent pas dire.\n\n"Fracture partielle. Mais il ne marche plus."\n\nPaka regarde la carte. 18 km jusqu'au camp.\nLa montagne dans 4 jours.\n\nQue faites-vous ?`,
            choices
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DEMO GATE 1 — DAY 3: BLISTER (Medkit gate)
    // ══════════════════════════════════════════════════════════════
    day3BlisterGate(callback) {
        const moustak = this.state.party.find(s => s.name === 'Moustak' && s.alive);
        if (!moustak) { callback(); return; }
        this.addCondition('Moustak', 'blister', 'moderate');
        const hasKit = this.hasItem('Trousse premiers soins');
        UI.showText(
            `AMPOULE PERCÉE — MOUSTAK\n\nMoustak boite depuis Uppsala. Il n'a rien dit.\nCe soir, Kana le voit enlever sa chaussure.\n\nL'ampoule a percé. La peau est à vif. Rouge autour.\n\nKana : "C'est... ça fait mal rien qu'à regarder."\nMoustak : "Je suis solide."\nKana : "La rougeur autour... ça ressemble à une infection qui commence."\nMoustak : "Je suis SOLIDE."`,
            [
                {
                    text: hasKit ? '💊 Soigner avec la trousse médicale' : '💊 Trousse médicale (pas dans l\'inventaire ✗)',
                    action: () => {
                        if (hasKit) {
                            this.treatCondition('Moustak', 'blister');
                            this.addJournalEntry('Ampoule de Moustak soignée avec la trousse. Investissement capital.');
                            UI.showText(
                                `SOIGNÉ\n\nBandages, antiseptique. La plaie est propre.\n\nMoustak peut marcher sans douleur.\n\nKana : "C'est pour ça qu'on prend une trousse."\n\nLa trousse est partiellement utilisée. Un scout en moins de souci.`,
                                [{ text: 'Continuer', action: callback }]
                            );
                        } else {
                            UI.showText(
                                `PAS DE TROUSSE\n\nVous fouillez les sacs. Rien.\n\nSurikat : "On aurait dû en acheter une à Stockholm."\nOurson : "On avait le budget."\nSurikat : "Je sais."\n\nMoustak remet sa chaussure sans rien dire.\n\n[🔴 Ampoule modérée sur Moustak — sans soins, elle peut s'infecter]`,
                                [{ text: 'Continuer sans soins', action: callback }]
                            );
                        }
                    }
                },
                {
                    text: '🪡 Pansement de fortune (tissu + ficelle)',
                    action: () => {
                        const cond = moustak.conditions.find(c => typeof c === 'object' && c.id === 'blister');
                        if (cond) cond.severity = 'mild'; // imperfect care reduces to mild
                        this.addJournalEntry('Ampoule de Moustak pansée grossièrement. Ça devrait tenir... peut-être.');
                        UI.showText(
                            `PANSEMENT DE FORTUNE\n\nUn chiffon propre. Un peu de ficelle. Improvisé mais mieux que rien.\n\nMoustak : "Ça tient."\nKana : "Pour combien de temps ?"\nMoustak : "Combien de km il reste ?"\nKana : "Environ 680."\nMoustak : "Ah."\n\nL'ampoule est contenue. Pour l'instant.\n\n[🔴 Ampoule légère sur Moustak — surveiller les prochains jours]`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    }
                },
                {
                    text: '💪 Ignorer — "Je suis solide" (Moustak)',
                    action: () => {
                        this.modifyResource('morale', -3);
                        this.addJournalEntry('Ampoule de Moustak ignorée. "Je suis solide." On verra demain.');
                        UI.showText(
                            `IGNORÉ\n\nLe groupe repart. Moustak boite légèrement.\n\nDingo note dans son journal :\n"Ampoule de Moustak. Pas soignée. Espérons que ça ne s'aggrave pas."\n\nÇa va probablement s'aggraver.\n\n[🔴 Ampoule modérée sur Moustak — risque d'infection élevé]\n−3 moral`,
                            [{ text: 'Continuer (inquiets)', action: callback }]
                        );
                    }
                },
            ],
            null,
            { speaker: 'Kana' }
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DEMO GATE 2 — DAY 5: TORRENT CROSSING (Rope gate)
    // ══════════════════════════════════════════════════════════════
    day5TorrentGate(campFn) {
        const hasRope = this.hasItem('Corde parachute');
        UI.showText(
            `TORRENT GLACÉ — PASSAGE OBLIGATOIRE\n\nLe chemin vers le camp croise un torrent de fonte des neiges.\nL'eau est noire. Rapide. Les pierres brillent sous la surface.\n\nArgali mesure du regard. "La largeur... 8 mètres. Le courant est fort."\nSurikat : "On n'a pas le choix. C'est le seul passage."\n\nPaka regarde son sac. La corde... est-elle là ?`,
            [
                hasRope ? {
                    text: '🪢 Tendre la corde parachute entre deux arbres',
                    action: () => {
                        this.damageItem('Corde parachute');
                        this.addJournalEntry('Torrent traversé grâce à la corde parachute. 8 minutes. Zéro incident.');
                        this.modifyResource('morale', 8);
                        UI.showText(
                            `TRAVERSÉE MAÎTRISÉE\n\nLa corde, tendue entre deux pins, traverse le torrent.\n\nChacun passe en s'accrochant. L'eau est froide — même à travers les bottes.\n\nHuit minutes. Seize scouts. Zéro incident.\n\nArgali hoche la tête.\n"La corde. C'est exactement pour ça qu'on prend une corde."\n\n+8 moral · Traversée réussie`,
                            [{ text: 'Rejoindre le camp', action: campFn }],
                            null,
                            { speaker: 'Argali' }
                        );
                    }
                } : null,
                {
                    text: '🤝 Chaîne humaine (sans corde — risqué)',
                    action: () => {
                        if (Math.random() < 0.72) {
                            this.modifyResource('energy', -18);
                            this.addJournalEntry('Torrent traversé en chaîne humaine. Épuisant. Tout le monde est passé. Juste.');
                            UI.showText(
                                `CHAÎNE HUMAINE\n\nMain dans la main. Shikra en premier — le plus fort.\nMoustak glisse à mi-chemin. Reedunka le rattrape de justesse.\n\nTout le monde est de l'autre côté. Trempés jusqu'aux hanches. Tremblants.\n\nOurson : "On aurait dû prendre une corde."\n\nPersonne ne répond. Tout le monde sait.\n\n−18 énergie`,
                                [{ text: 'Au camp (frissonnants)', action: campFn }]
                            );
                        } else {
                            const victim = this.killScout('Emporté par le courant. Sans corde, rien à faire.');
                            if (victim) {
                                this.modifyResource('morale', -28);
                                this.addJournalEntry(`${victim} emporté par le courant. Une corde de 50 SEK aurait tout changé.`);
                                UI.showText(
                                    `LE COURANT\n\n${victim} est à mi-chemin quand le courant l'arrache.\n\nLa chaîne se brise. Tout le monde tend les bras.\n\nPas assez loin.\n\n${victim} disparaît en aval.\n\nLe groupe reste immobile sur la rive.\n\nDingo, plus tard, dans son journal :\n"Une corde de 30 mètres coûtait 50 SEK à Stockholm.\nCe n'était pas beaucoup.\nÇa aurait tout changé."\n\n−1 scout · −28 moral`,
                                    [{ text: 'Traverser et continuer', action: () => { this.modifyResource('energy', -25); campFn(); } }],
                                    null,
                                    { speaker: 'Dingo' }
                                );
                            } else {
                                campFn();
                            }
                        }
                    }
                },
                {
                    text: '🪵 Construire un pont de fortune (3 heures)',
                    action: () => {
                        this.modifyResource('energy', -22);
                        this.modifyResource('food', -4);
                        this.addJournalEntry('Pont de troncs construit sur le torrent. 3 heures. Sûr mais épuisant.');
                        UI.showText(
                            `LE PONT\n\nPaka sort la hache. Trois heures de troncs et de sueur.\n\nLe pont est bancal. Il tient. Chacun passe prudemment.\n\nMalamut : "C'est beau ce qu'on a fait."\nPaka : "C'est fonctionnel."\nMalamut : "C'est beau quand même."\n\n−22 énergie · −4 kg`,
                            [{ text: 'Rejoindre le camp (épuisés)', action: campFn }]
                        );
                    }
                },
            ].filter(Boolean)
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DEMO GATE 3 — DAY 8: COLD SNAP (Warm layer gate)
    // ══════════════════════════════════════════════════════════════
    day8ColdSnapGate(endDayFn) {
        const hasWarmLayer = this.hasItem('Couche supplémentaire');
        this.addJournalEntry('Nuit à Fulufjallet. Le thermomètre dégringole à -4°C en juillet.', 'camp');
        const coldScouts = this.state.party
            .filter(s => s.alive)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        UI.showText(
            `NUIT FROIDE — FULUFJALLET · 1420M\n\nLa nuit tombe à 1400 mètres. Le thermomètre plonge à -4°C.\nEn juillet.\n\nShikari frissonne. Reedunka aussi. ${coldScouts[2]?.name || 'Lemming'} a les lèvres bleues.\n\nSurikat : "Il fait plus froid que prévu. Beaucoup plus froid."\n\nLe groupe cherche les couches supplémentaires dans les sacs.\nEst-ce qu'on les a ?`,
            [
                hasWarmLayer ? {
                    text: '🧥 Distribuer les couches supplémentaires',
                    action: () => {
                        this.addJournalEntry('Couches chaudes distribuées. Nuit froide mais gérée. Investissement visionnaire.');
                        this.modifyResource('morale', 5);
                        UI.showText(
                            `BIEN ÉQUIPÉS\n\nChacun enfile sa couche thermique.\n\nLa nuit est froide. Mais le groupe est préparé.\n\nShikari : "C'est chaud. C'est... tellement chaud."\nSurikat : "Les laines servent à quelque chose."\n\nTout le monde dort bien.\n\n+5 moral · Aucune hypothermie`,
                            [{ text: 'Dormir', action: endDayFn }]
                        );
                    }
                } : null,
                {
                    text: '🔥 Grand feu toute la nuit (brûle les réserves)',
                    action: () => {
                        this.modifyResource('food', -6);
                        if (Math.random() < 0.50) {
                            const affected = coldScouts.slice(0, 2);
                            affected.forEach(s => this.addCondition(s.name, 'hypothermia', 'mild'));
                            this.addJournalEntry('Feu allumé toute la nuit. Deux scouts ont quand même eu froid.');
                            UI.showText(
                                `FEU INSUFFISANT\n\nLe feu brûle mais -4°C, c'est -4°C.\n\n${affected.map(s => s.name).join(' et ')} grelottent malgré tout.\n\nIls ont la condition [🥶 Hypothermie légère].\nÀ surveiller les prochains jours.\n\n−6 kg · Deux scouts refroidis`,
                                [{ text: 'Survivre à la nuit', action: endDayFn }]
                            );
                        } else {
                            this.addJournalEntry('Grand feu toute la nuit. Épuisant mais ça a tenu.');
                            UI.showText(
                                `LE FEU TIENT\n\nToute la nuit, Paka et Ocelot alimentent le feu.\n\nLe groupe grelotte mais personne ne tombe malade.\n\nCoût : l'équivalent de 6 kg de rations en effort.\n\n−6 kg`,
                                [{ text: 'Dormir au chaud', action: endDayFn }]
                            );
                        }
                    }
                },
                {
                    text: '🫂 Se serrer les uns contre les autres (aucun équipement)',
                    action: () => {
                        coldScouts.forEach(s => this.addCondition(s.name, 'hypothermia', 'mild'));
                        this.addJournalEntry('Nuit froide sans équipement adapté. Trois scouts hypothermiques le matin.');
                        UI.showText(
                            `NUIT GLACÉE\n\nSeize personnes dans trois tentes. Tout le monde tassé.\n\nÇa aide un peu. Pas assez.\n\n${coldScouts.map(s => s.name).join(', ')} se réveillent avec les doigts engourdis.\n\nIls ont la condition [🥶 Hypothermie légère].\n\nSans trousse médicale pour les stabiliser dans les prochains jours...\n\nSurikat : "Il aurait fallu des couches supplémentaires. Et une trousse."\n\n3 scouts : 🥶 Hypothermie (légère)`,
                            [{ text: 'Survivre à la nuit', action: endDayFn }],
                            null,
                            { speaker: 'Surikat' }
                        );
                    }
                },
            ].filter(Boolean)
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  DEMO GATE 4 — DAY 7: CONTAMINATED WATER (Purification gate)
    // ══════════════════════════════════════════════════════════════
    day7WaterGate(callback) {
        const hasTablets = this.hasItem('Comprimés purif');
        UI.showText(
            `SOURCE D'EAU — ORSA FINNMARK\n\nLes gourdes sont vides depuis deux heures.\nUn ruisseau traverse le sentier. L'eau est claire. Presque propre.\n\nArgali s'agenouille et observe.\n"C'est de l'eau de surface. Des animaux en amont. Non potable sans traitement."\n\nMalamut : "J'ai soif."\nArgali : "Ce n'est pas de l'eau potable."\nMalamut : "J'ai TRÈS soif."`,
            [
                hasTablets ? {
                    text: '💊 Utiliser les comprimés de purification',
                    action: () => {
                        this.damageItem('Comprimés purif');
                        this.addJournalEntry('Eau purifiée avec les comprimés. Aucun risque.');
                        this.modifyResource('morale', 3);
                        UI.showText(
                            `EAU PURIFIÉE\n\n30 secondes par gourde. Le groupe attend.\n\nL'eau est propre. Le risque est nul.\n\nArgali : "C'est exactement pour ça qu'on achète des comprimés."\nMalamut boit en premier. Longuement.\n"De l'eau. De l'eau normale. C'est fantastique."\n\n+3 moral · Aucune contamination`,
                            [{ text: 'Repartir', action: callback }],
                            null,
                            { speaker: 'Argali' }
                        );
                    }
                } : null,
                {
                    text: '🔥 Faire bouillir l\'eau (30 minutes)',
                    action: () => {
                        this.modifyResource('energy', -8);
                        this.addJournalEntry('Eau bouillie au réchaud. Sûr mais lent.');
                        UI.showText(
                            `EAU BOUILLIE\n\nArgali sort le réchaud. 30 minutes d'attente.\n\nL'eau refroidit. Le groupe remplit les gourdes.\n\nC'est lent. C'est sûr.\n\n−8 énergie (temps perdu)`,
                            [{ text: 'Repartir', action: callback }]
                        );
                    }
                },
                {
                    text: '🥤 Boire sans traiter (tout le monde a soif)',
                    action: () => {
                        const victims = this.state.party
                            .filter(s => s.alive)
                            .sort(() => Math.random() - 0.5)
                            .slice(0, 2);
                        victims.forEach(s => this.addCondition(s.name, 'fever', 'mild'));
                        this.modifyResource('morale', -5);
                        this.addJournalEntry(`Eau non traitée bue. ${victims.map(s => s.name).join(' et ')} tombent fiévreux.`);
                        UI.showText(
                            `ERREUR DE JUGEMENT\n\nTout le monde boit.\n\nLe soir même, ${victims[0].name} ne mange pas.\n${victims[1]?.name || 'Un autre scout'} frissonne.\n\nKana pose la main sur leur front.\n"Ils sont brûlants."\n\nC'était l'eau du ruisseau.\n\n[🌡 Fièvre légère : ${victims.map(s => s.name).join(', ')}]\n\nSans trousse médicale... ça peut devenir fatal dans 2-3 jours.\n\n−5 moral · 2 scouts fiévreux`,
                            [{ text: 'Continuer (inquiets)', action: callback }],
                            null,
                            { speaker: 'Kana' }
                        );
                    }
                },
                {
                    text: '⏭ Continuer sans boire (attendre une source sûre)',
                    action: () => {
                        this.modifyResource('morale', -8);
                        this.modifyResource('energy', -6);
                        this.addJournalEntry('Gourdes vides. La soif se fait sentir. Décision difficile.');
                        UI.showText(
                            `SOIF\n\nVous repartez sans remplir les gourdes.\n\nÉpuisant. La déshydratation commence.\n\nMalamut est silencieux. Ce qui est inquiétant.\n\n−8 moral · −6 énergie`,
                            [{ text: 'Continuer assoiffés', action: callback }]
                        );
                    }
                },
            ].filter(Boolean)
        );
    },
};

// ═══════════════════════════════════════════════════════════════════
// MINIGAMES
// ═══════════════════════════════════════════════════════════════════

const Minigames = {

    fishing(callback) {
        Game.state.inMinigame = true;
        const container = document.getElementById('minigame-container');
        container.classList.remove('hidden');

        let caught = 0, attempts = 3, waiting = false;
        let fishY = 0, lineY = 150, lineDir = 1, lineSpeed = 90;

        container.innerHTML = `
        <div id="fishing-game">
            <h2>🎣 PÊCHE AU LAC</h2>
            <canvas id="fishing-canvas" width="480" height="280"></canvas>
            <div id="fishing-result">
                Clique quand l'hameçon est proche du poisson !
                &nbsp;|&nbsp; Tentatives : <span id="att">${attempts}</span>
                &nbsp;|&nbsp; Prises : <span id="cat">${caught}</span>
            </div>
            <button class="minigame-btn" id="fish-quit">Arrêter la pêche</button>
        </div>`;

        const canvas = document.getElementById('fishing-canvas');
        const ctx    = canvas.getContext('2d');

        document.getElementById('fish-quit').addEventListener('click', endGame);

        const spawnFish = () => {
            fishY = 110 + Math.random() * 130;
            waiting = true;
            setTimeout(() => {
                if (!waiting) return;
                waiting = false;
                attempts--;
                document.getElementById('att').textContent = attempts;
                if (attempts > 0) setTimeout(spawnFish, 1200 + Math.random() * 800);
                else endGame();
            }, 1800 + Math.random() * 1200);
        };

        let last = performance.now();
        const render = (now) => {
            if (!Game.state.inMinigame) return;
            const dt = (now - last) / 1000; last = now;

            lineY += lineDir * lineSpeed * dt;
            if (lineY > 260) { lineY = 260; lineDir = -1; }
            if (lineY < 50)  { lineY = 50;  lineDir =  1; }

            // Sky / water
            ctx.fillStyle = '#4A8ABF';
            ctx.fillRect(0, 0, 480, 100);
            ctx.fillStyle = '#2A5A7A';
            ctx.fillRect(0, 100, 480, 180);
            // Ripple
            ctx.strokeStyle = 'rgba(255,255,255,0.15)';
            ctx.lineWidth = 1;
            for (let r = 0; r < 4; r++) {
                ctx.beginPath();
                ctx.ellipse(240, 100, 60 + r * 40, 8, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
            // Rod
            ctx.strokeStyle = '#8B6914';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(60, 10); ctx.lineTo(240, 95);
            ctx.stroke();
            // Line
            ctx.strokeStyle = '#CCCCCC88';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(240, 95); ctx.lineTo(240, lineY);
            ctx.stroke();
            // Hook
            ctx.fillStyle = '#AAAAAA';
            ctx.beginPath(); ctx.arc(240, lineY, 5, 0, Math.PI * 2); ctx.fill();

            // Fish
            if (waiting) {
                const dist = Math.abs(lineY - fishY);
                ctx.fillStyle = dist < 22 ? '#FFAA00' : '#E87B35';
                ctx.beginPath();
                ctx.ellipse(240 + Math.sin(now * 0.002) * 20, fishY, 22, 10, 0, 0, Math.PI * 2);
                ctx.fill();
                // Eye
                ctx.fillStyle = '#000';
                ctx.beginPath(); ctx.arc(252 + Math.sin(now * 0.002) * 20, fishY - 3, 3, 0, Math.PI * 2); ctx.fill();
            }

            // Proximity hint
            if (waiting) {
                const dist = Math.abs(lineY - fishY);
                ctx.fillStyle = dist < 22 ? 'rgba(80,255,80,0.6)' : 'rgba(255,255,255,0.2)';
                ctx.font = 'bold 13px Courier New';
                ctx.textAlign = 'center';
                ctx.fillText(dist < 22 ? '⬤ CLIQUE !' : '', 240, 26);
            }

            requestAnimationFrame(render);
        };

        canvas.addEventListener('click', () => {
            if (!waiting) return;
            if (Math.abs(lineY - fishY) < 22) {
                caught++;
                document.getElementById('cat').textContent = caught;
                document.getElementById('fishing-result').style.color = '#6EC86E';
                waiting = false;
                setTimeout(() => {
                    document.getElementById('fishing-result').style.color = '';
                }, 600);
            }
        });

        function endGame() {
            Game.state.inMinigame = false;
            container.classList.add('hidden');
            callback(caught);
        }

        spawnFish();
        requestAnimationFrame(render);
    },

    slingshot(callback) {
        Game.state.inMinigame = true;
        const container = document.getElementById('minigame-container');
        container.classList.remove('hidden');

        let hit = 0, shots = 6;
        let targets = Array.from({ length: 7 }, () => ({
            x:     60 + Math.random() * 380,
            y:     60 + Math.random() * 260,
            vx:    (Math.random() - 0.5) * 90,
            vy:    (Math.random() - 0.5) * 70,
            alive: true,
            r:     16 + Math.random() * 10,
        }));

        container.innerHTML = `
        <div id="slingshot-game">
            <h2>🪃 CHASSE AU LANCE-PIERRE</h2>
            <canvas id="slingshot-canvas" width="500" height="360"></canvas>
            <div id="slingshot-result">
                Clique sur les animaux !&nbsp;|&nbsp;
                Pierres : <span id="sht">${shots}</span>&nbsp;|&nbsp;
                Touchés : <span id="hts">${hit}</span>
            </div>
        </div>`;

        const canvas = document.getElementById('slingshot-canvas');
        const ctx    = canvas.getContext('2d');

        canvas.addEventListener('click', (e) => {
            if (shots <= 0) return;
            const rect = canvas.getBoundingClientRect();
            const mx = (e.clientX - rect.left) * (500 / rect.width);
            const my = (e.clientY - rect.top)  * (360 / rect.height);

            shots--;
            document.getElementById('sht').textContent = shots;

            for (let t of targets) {
                if (!t.alive) continue;
                if (Math.hypot(t.x - mx, t.y - my) < t.r + 12) {
                    t.alive = false;
                    hit++;
                    document.getElementById('hts').textContent = hit;
                    break;
                }
            }
            if (shots <= 0) setTimeout(endGame, 800);
        });

        let last = performance.now();
        const render = (now) => {
            if (!Game.state.inMinigame) return;
            const dt = (now - last) / 1000; last = now;

            // Forest background
            const bg = ctx.createLinearGradient(0, 0, 0, 360);
            bg.addColorStop(0, '#1A4A0A');
            bg.addColorStop(0.6, '#2A5A14');
            bg.addColorStop(1, '#1A3A08');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, 500, 360);

            // Trees (simple)
            for (let i = 0; i < 8; i++) {
                ctx.fillStyle = '#0A2008';
                ctx.beginPath();
                ctx.moveTo(i * 70 + 35, 360);
                ctx.lineTo(i * 70 + 35, 360 - 80 - (i*17)%60);
                ctx.lineTo(i * 70 + 70 + (i*11)%30, 360 - 40 - (i*17)%60);
                ctx.lineTo(i * 70, 360 - 40 - (i*17)%60);
                ctx.closePath();
                ctx.fill();
            }

            // Targets
            targets.forEach(t => {
                if (!t.alive) return;
                t.x += t.vx * dt;
                t.y += t.vy * dt;
                if (t.x < t.r || t.x > 500 - t.r) t.vx *= -1;
                if (t.y < t.r || t.y > 360 - t.r) t.vy *= -1;

                // Rabbit shape
                ctx.fillStyle = '#8B7355';
                ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r, t.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
                // Ears
                ctx.fillRect(t.x - 6, t.y - t.r - 14, 6, 14);
                ctx.fillRect(t.x + 2, t.y - t.r - 12, 6, 12);
                // Eye
                ctx.fillStyle = '#000';
                ctx.beginPath(); ctx.arc(t.x + t.r * 0.5, t.y - 4, 3, 0, Math.PI * 2); ctx.fill();
            });

            // HUD
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(0, 0, 500, 28);
            ctx.fillStyle = '#E8CC7A';
            ctx.font = 'bold 13px Courier New';
            ctx.textAlign = 'left';
            ctx.fillText(`Pierres : ${shots}   Touchés : ${hit}`, 12, 18);

            if (shots <= 0) {
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(0, 130, 500, 100);
                ctx.fillStyle = '#E8CC7A';
                ctx.font = 'bold 20px Cinzel,serif';
                ctx.textAlign = 'center';
                ctx.fillText(`${hit} animal${hit !== 1 ? 'aux' : ''} attrapé${hit !== 1 ? 's' : ''}`, 250, 190);
            }

            requestAnimationFrame(render);
        };

        function endGame() {
            Game.state.inMinigame = false;
            container.classList.add('hidden');
            callback(hit);
        }

        requestAnimationFrame(render);
    },
};
