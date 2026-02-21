// ═══════════════════════════════════════════════════════════════════
// SWEDEN ODYSSEY — UI Management (Enhanced)
// Photo panels · Speaker badges · Improved tabs · Phase transitions
// ═══════════════════════════════════════════════════════════════════

const UI = {
    // DOM refs
    textBox:       null,
    textPhoto:     null,
    textPhotoImg:  null,
    textPhotoCaption: null,
    textSpeaker:   null,
    textContent:   null,
    choiceButtons: null,
    continuePrompt:null,
    tabOverlay:    null,
    skipBtn:       null,

    // Typing state
    _typeTimer:    null,
    _typeSkipped:  false,
    continueCallback: null,

    // Active keyboard shortcut handlers — cleaned up centrally in hideText()
    _keyHandlers:  [],

    // ── Scout portrait colours (used in speaker badge) ──────────────
    // Keyed by exact totem name → accent colour
    scoutColours: {
        'Dingo':        '#E8A832',   // amber
        'Paka':         '#CC4422',   // red-orange (leader)
        'Surikat':      '#4A8A4A',   // forest green
        'Shikra':       '#4466DD',   // royal blue
        'Ocelot':       '#8844CC',   // purple
        'Moustak':      '#DD8844',   // warm orange
        'Shikari':      '#44AACC',   // teal
        'Argali':       '#CC6644',   // terracotta
        'Alpaga':       '#CC2244',   // crimson
        'Kana':         '#44CC88',   // mint green
        'Ourson':       '#AA8844',   // golden brown
        'Jaguaroundi':  '#CC4488',   // magenta
        'Reedunka':     '#6688AA',   // steel blue
        'Malamut':      '#998866',   // tan
        'Lemming':      '#BB6644',   // rust
        'Corsak':       '#66AA66',   // sage
    },

    // ══════════════════════════════════════════════════════════════
    //  INIT
    // ══════════════════════════════════════════════════════════════
    init() {
        this.textBox          = document.getElementById('text-box');
        this.textPhoto        = document.getElementById('text-photo');
        this.textPhotoImg     = document.getElementById('text-photo-img');
        this.textPhotoCaption = document.getElementById('text-photo-caption');
        this.textSpeaker      = document.getElementById('text-speaker');
        this.textContent      = document.getElementById('text-content');
        this.choiceButtons    = document.getElementById('choice-buttons');
        this.continuePrompt   = document.getElementById('continue-prompt');
        this.tabOverlay       = document.getElementById('tab-overlay');
        this.skipBtn          = document.getElementById('skip-typing');

        // Tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => this.openTab(btn.dataset.tab));
        });

        // Close tab
        document.querySelector('.close-tab').addEventListener('click', () => this.closeTab());

        // Continue button
        document.getElementById('continue-btn').addEventListener('click', () => {
            if (this.continueCallback) {
                const cb = this.continueCallback;
                this.hideText();
                cb();
            }
        });

        // Skip typing
        if (this.skipBtn) {
            this.skipBtn.addEventListener('click', () => {
                this._typeSkipped = true;
            });
        }

        // Event log toggle
        const logToggle = document.getElementById('event-log-toggle');
        if (logToggle) {
            logToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const log = document.getElementById('event-log');
                if (log) log.classList.toggle('collapsed');
                logToggle.textContent = log && log.classList.contains('collapsed') ? '▶' : '◀';
            });
        }

        // Cache event log element
        this._eventLogEntries = document.getElementById('event-log-entries');

        // Keyboard: Space or Enter to continue/skip
        document.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Enter') {
                // Only if no choice visible and continue is visible
                if (!this.continuePrompt.classList.contains('hidden')) {
                    document.getElementById('continue-btn').click();
                } else if (!this.textBox.classList.contains('hidden') &&
                           this.choiceButtons.innerHTML === '') {
                    this._typeSkipped = true;
                }
                e.preventDefault();
            }
        });
    },

    // ══════════════════════════════════════════════════════════════
    //  updateStats
    // ══════════════════════════════════════════════════════════════
    updateStats(state) {
        // Scouts
        const scoutsEl = document.getElementById('stat-scouts');
        if (scoutsEl) {
            scoutsEl.textContent = state.scouts + ' scouts';
            scoutsEl.className = 'hud-val scouts-count';
            if (state.scouts < 10) scoutsEl.classList.add('critical');
        }

        // Health
        const healthEl = document.getElementById('stat-health');
        if (healthEl) {
            const healthText = {
                'good': 'Bonne ♥',
                'fair': 'Correcte',
                'poor': 'Mauvaise',
                'very poor': 'Critique!',
                'dead': '☠ Morte'
            };
            healthEl.textContent = healthText[state.health] || 'Bonne';
            healthEl.className = 'hud-val health-status ' + state.health.replace(' ', '-');
        }

        // Weather
        const weatherIcons = { 'clear':'☀', 'rain':'🌧', 'storm':'⛈', 'snow':'❄' };
        const weatherText  = { 'clear':'Clair', 'rain':'Pluie', 'storm':'Tempête', 'snow':'Neige' };
        const wEl = document.getElementById('stat-weather');
        if (wEl) wEl.textContent = (weatherIcons[state.weather] || '') + ' ' + (weatherText[state.weather] || 'Clair');

        // Pace
        const paceText = { 'relaxed':'Tranquille', 'steady':'Normale', 'grueling':'Forcée' };
        const pEl = document.getElementById('stat-pace');
        if (pEl) pEl.textContent = paceText[state.pace] || 'Normale';

        // Rations
        const rationsText = { 'filling':'Normales', 'meager':'Réduites', 'bare bones':'Minimales' };
        const rEl = document.getElementById('stat-rations');
        if (rEl) rEl.textContent = rationsText[state.rations] || 'Normales';

        // Food
        const fEl = document.getElementById('stat-food');
        if (fEl) fEl.textContent = Math.floor(state.food) + ' kg';

        // Money
        const mEl = document.getElementById('stat-money');
        if (mEl) mEl.textContent = Math.floor(state.money) + ' SEK';

        // Distance
        const dEl = document.getElementById('stat-distance');
        if (dEl) dEl.textContent = Math.floor(Math.max(0, state.distanceToNext)) + ' km';
    },

    // ══════════════════════════════════════════════════════════════
    //  updateDayInfo
    // ══════════════════════════════════════════════════════════════
    updateDayInfo(state) {
        const dayEl = document.getElementById('day-info');
        if (dayEl) {
            dayEl.innerHTML = state.day + ' <span class="day-total">/ 14</span>';
        }

        const locEl = document.getElementById('location-info');
        if (locEl) locEl.textContent = state.location;

        const phaseNames = { morning:'Matin', afternoon:'Journée', camp:'Camp' };
        const phEl = document.getElementById('phase-info');
        if (phEl) phEl.textContent = phaseNames[state.phase] || '';

        // Phase pips
        ['morning','afternoon','camp'].forEach(p => {
            const pip = document.getElementById('pip-' + p);
            if (!pip) return;
            pip.classList.remove('active','done');
            const phaseOrder = ['morning','afternoon','camp'];
            const currentIdx = phaseOrder.indexOf(state.phase);
            const pipIdx     = phaseOrder.indexOf(p);
            if (p === state.phase) pip.classList.add('active');
            else if (pipIdx < currentIdx) pip.classList.add('done');
        });
    },

    // ══════════════════════════════════════════════════════════════
    //  showText — main dialogue display
    //  options: { photo, photoCaption, speaker }
    // ══════════════════════════════════════════════════════════════
    showText(text, choices = null, callback = null, options = {}) {
        // Clear previous typing
        if (this._typeTimer) {
            clearTimeout(this._typeTimer);
            this._typeTimer = null;
        }
        this._typeSkipped = false;

        // Resolve event photo by index (unique photo per event, never twice)
        if (options.photoIndex !== undefined && typeof Photos !== 'undefined') {
            const p = Photos.getEventPhoto(options.photoIndex);
            if (p.photo) {
                options.photo = p.photo;
                options.photoCaption = p.photoCaption || '';
            }
        }

        // ── Photo card ──
        if (options.photo) {
            this.textPhotoImg.src = options.photo;
            this.textPhotoImg.alt = options.photoCaption || '';
            this.textPhotoCaption.textContent = options.photoCaption || '';
            this.textPhoto.classList.remove('hidden');
        } else {
            this.textPhoto.classList.add('hidden');
            this.textPhotoImg.src = '';
        }

        // ── Speaker badge ──
        if (options.speaker) {
            this.textSpeaker.textContent = options.speaker.toUpperCase();
            const color = this.scoutColours[options.speaker] || '#E8A832';
            this.textSpeaker.style.color       = color;
            this.textSpeaker.style.borderColor = color;
            this.textSpeaker.style.background  = color + '18';
            this.textSpeaker.classList.remove('hidden');
        } else {
            this.textSpeaker.classList.add('hidden');
        }

        // ── Show box ──
        this.textBox.classList.remove('hidden');
        this.choiceButtons.innerHTML = '';
        this.continuePrompt.classList.add('hidden');
        if (this.skipBtn) this.skipBtn.classList.remove('hidden');

        // ── Typewriter effect ──
        this.textContent.textContent = '';
        let index = 0;
        const typeSpeed = 18; // ms per character

        const typeNext = () => {
            if (this._typeSkipped) {
                // Show all at once
                this.textContent.textContent = text;
                if (this.skipBtn) this.skipBtn.classList.add('hidden');
                finishTyping();
                return;
            }
            if (index < text.length) {
                this.textContent.textContent += text[index];
                index++;
                // Auto-scroll
                this.textContent.scrollTop = this.textContent.scrollHeight;
                this._typeTimer = setTimeout(typeNext, typeSpeed);
            } else {
                if (this.skipBtn) this.skipBtn.classList.add('hidden');
                finishTyping();
            }
        };

        const finishTyping = () => {
            if (choices && choices.length > 0) {
                this.showChoices(choices);
            } else if (callback) {
                this.continueCallback = callback;
                this.continuePrompt.classList.remove('hidden');
            } else {
                // Auto-close after pause if neither
                this.continuePrompt.classList.remove('hidden');
            }
        };

        typeNext();
    },

    // ══════════════════════════════════════════════════════════════
    //  showChoices
    // ══════════════════════════════════════════════════════════════
    showChoices(choices) {
        this.choiceButtons.innerHTML = '';
        this._clearKeyHandlers();   // remove any handlers left from the previous dialog

        const azerty = ['a','z','e','r','t'];   // AZERTY-friendly shortcuts (positions 1-5)

        // One-choice-per-dialog guard: prevents double-firing from rapid clicks or double-clicks
        let choiceCommitted = false;

        choices.forEach((choice, i) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            const key = String.fromCharCode(65 + i);
            btn.innerHTML = `<span style="color:var(--amber);font-family:var(--font-title);font-weight:700;margin-right:8px;">[${key}]</span>${choice.text}`;

            btn.addEventListener('click', () => {
                if (choiceCommitted) return;   // block any second click on this dialog
                choiceCommitted = true;
                this.hideText();
                if (choice.action) choice.action();
            });

            this.choiceButtons.appendChild(btn);

            // Keyboard shortcut — registered centrally; cleaned up by hideText() / _clearKeyHandlers()
            // so mouse-click paths never leave orphaned listeners accumulating on document.
            const handler = (e) => {
                if (e.key.toLowerCase() === azerty[i] || e.key === String(i + 1)) {
                    btn.click();
                }
            };
            this._keyHandlers.push(handler);
            document.addEventListener('keydown', handler);
        });
    },

    // Remove all active keyboard shortcut listeners (called by hideText and showChoices)
    _clearKeyHandlers() {
        this._keyHandlers.forEach(h => document.removeEventListener('keydown', h));
        this._keyHandlers = [];
    },

    // ══════════════════════════════════════════════════════════════
    //  hideText
    // ══════════════════════════════════════════════════════════════
    hideText() {
        if (this._typeTimer) { clearTimeout(this._typeTimer); this._typeTimer = null; }
        this._clearKeyHandlers();   // always release keyboard shortcuts on dialog close
        this.textBox.classList.add('hidden');
        this.textContent.textContent = '';
        this.choiceButtons.innerHTML = '';
        this.continuePrompt.classList.add('hidden');
        this.continueCallback = null;
        this._typeSkipped = false;
        this.textPhoto.classList.add('hidden');
        this.textSpeaker.classList.add('hidden');
    },

    // ══════════════════════════════════════════════════════════════
    //  Phase transition fade
    //  callback is called at peak opacity (screen fully black)
    // ══════════════════════════════════════════════════════════════
    fadeTransition(callback, labelText = null) {
        const overlay = document.getElementById('transition-overlay');
        if (!overlay) { if (callback) callback(); return; }

        // Fade IN (black covers screen)
        overlay.style.transition = 'opacity 0.55s ease';
        overlay.style.opacity    = '1';
        overlay.style.pointerEvents = 'all';
        overlay.innerHTML = '';

        setTimeout(() => {
            // Screen is black — run callback + show optional label
            if (callback) callback();

            if (labelText) {
                overlay.innerHTML = `<div style="
                    position:absolute;top:50%;left:50%;
                    transform:translate(-50%,-58%);
                    font-family:'Cinzel',Georgia,serif;
                    font-size:clamp(22px,2.8vw,34px);
                    font-weight:900;letter-spacing:0.22em;
                    color:#C8A84B;
                    text-shadow:0 0 40px rgba(200,168,75,0.9),0 2px 4px rgba(0,0,0,0.8);
                    white-space:nowrap;
                    animation:labelPop 0.5s ease forwards;
                ">${labelText}</div>`;
            }

            // Pause on black for label read-time, then fade OUT
            setTimeout(() => {
                overlay.style.transition = 'opacity 0.65s ease';
                overlay.style.opacity    = '0';
                overlay.style.pointerEvents = 'none';
                setTimeout(() => { overlay.innerHTML = ''; }, 700);
            }, labelText ? 700 : 100);

        }, 580); // slightly longer than fade-in duration
    },

    // ══════════════════════════════════════════════════════════════
    //  TAB SYSTEM
    // ══════════════════════════════════════════════════════════════
    // ══════════════════════════════════════════════════════════════
    //  LIVE EVENT LOG
    // ══════════════════════════════════════════════════════════════
    addEventLog(text, type = 'event') {
        const container = this._eventLogEntries || document.getElementById('event-log-entries');
        if (!container) return;

        const typeIcons = {
            'travel':  '🥾', 'food':   '🍖', 'money':  '💰',
            'health':  '❤',  'scout':  '👥', 'death':  '☠',
            'event':   '⚡',  'photo':  '📸', 'weather':'🌤',
            'camp':    '🔥', 'raft':   '🚣', 'note':   '📝',
        };

        const entry = document.createElement('div');
        entry.className = `event-entry entry-${type}`;

        const day = (typeof Game !== 'undefined') ? Game.state.day : 1;
        const phase = (typeof Game !== 'undefined') ? Game.state.phase : 'morning';
        const phaseShort = { morning: 'M', afternoon: 'J', camp: '🔥' }[phase] || '';

        entry.innerHTML = `
            <span class="event-icon">${typeIcons[type] || '▸'}</span>
            <span class="event-text">
                <span class="event-day-tag">J${day} ${phaseShort}</span>
                ${text}
            </span>`;

        container.appendChild(entry);

        // Keep last 14 entries
        while (container.children.length > 14) {
            container.removeChild(container.firstChild);
        }

        // Scroll to bottom
        container.scrollTop = container.scrollHeight;
    },

    openTab(tabName) {
        const tabInner = document.getElementById('tab-inner');
        this.tabOverlay.classList.remove('hidden');
        switch (tabName) {
            case 'map':       this.renderMapTab(tabInner);       break;
            case 'journal':   this.renderJournalTab(tabInner);   break;
            case 'album':     this.renderAlbumTab(tabInner);     break;
            case 'status':    this.renderStatusTab(tabInner);    break;
            case 'inventory': this.renderInventoryTab(tabInner); break;
        }
        // Pause travel timer so we don't miss events while reading tabs
        if (typeof Game !== 'undefined') Game._pauseTravel();
    },

    // ── ALBUM TAB ───────────────────────────────────────────────
    renderAlbumTab(container) {
        container.innerHTML = (typeof Photos !== 'undefined')
            ? Photos.renderAlbumHTML()
            : '<h2>📸 ALBUM</h2><p>Chargement...</p>';
    },

    closeTab() {
        this.tabOverlay.classList.add('hidden');
        // Resume travel timer from where it paused
        if (typeof Game !== 'undefined') Game._resumeTravel();
    },

    // ── MAP TAB ──────────────────────────────────────────────────
    renderMapTab(container) {
        const state = Game.state;
        const totalDist = 750;
        const covered   = state.distanceCovered;
        const pct = Math.min(100, Math.round(covered / totalDist * 100));

        let html = '<h2>🗺 CARTE DE SUÈDE</h2>';
        html += '<p style="color:var(--cream-dim);font-style:italic;font-size:13px;margin-bottom:16px;">Stockholm → Storlien · 750 km · Été 2011</p>';

        // Progress bar
        html += `
        <div style="margin-bottom:20px;">
            <div style="font-family:var(--font-title);font-size:9px;letter-spacing:0.2em;color:var(--gold-dark);margin-bottom:6px;">PROGRESSION</div>
            <div style="background:rgba(255,255,255,0.08);border-radius:3px;height:8px;overflow:hidden;border:1px solid var(--gold-dark);">
                <div style="width:${pct}%;height:100%;background:linear-gradient(to right,var(--amber-dark),var(--gold));border-radius:3px;transition:width 1s ease;"></div>
            </div>
            <div style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);margin-top:4px;">${covered} / ${totalDist} km parcourus (${pct}%)</div>
        </div>`;

        // Route list
        html += '<div class="map-route">';
        Game.route.forEach(loc => {
            const isCurrent   = loc.day === state.day;
            const isCompleted = loc.day < state.day;
            const typeEmoji   = { city:'🏙', town:'🏘', wilderness:'🌲', lake:'🏞', mountain:'⛰' }[loc.type] || '📍';
            const cls = isCurrent ? 'current' : (isCompleted ? 'completed' : '');

            html += `
            <div class="map-location ${cls}">
                <span class="map-day">Jour ${loc.day}</span>
                <span class="map-name">${typeEmoji} ${loc.location}</span>
                <span class="map-type">${loc.type}</span>
                ${isCurrent ? '<span style="color:var(--amber);font-size:10px;font-family:var(--font-title);">← ICI</span>' : ''}
                ${isCompleted ? '<span style="color:var(--text-good);font-size:10px;">✓</span>' : ''}
            </div>`;
        });
        html += '</div>';

        container.innerHTML = html;
    },

    // ── JOURNAL TAB ─────────────────────────────────────────────
    renderJournalTab(container) {
        // Photo index: day → photo path + caption
        const dayPhotos = {
            1:  { src: null,                                     cap: 'Stockholm — Départ' },
            2:  { src: 'photos/trekking/080-scouts-hiking-trail-forest.jpg',  cap: 'En route depuis Sigtuna' },
            3:  { src: 'photos/village/061-mountain-rest-stop-group.jpg',     cap: 'Pause méritée — Jour 3' },
            4:  { src: 'photos/wild/004-night-camp-forest-backpacks.jpg',  cap: 'Camp en forêt profonde — Sala' },
            5:  { src: 'photos/raft/036-log-rafts-sunset-pink-sky.jpg',    cap: 'Lac Siljan au coucher de soleil' },
            6:  { src: 'photos/village/070-expedition-food-supplies-spread.jpg', cap: 'Dernières provisions — Mora' },
        };

        let html = '<h2>📖 JOURNAL DE BORD</h2>';
        html += '<p style="color:var(--cream-dim);font-style:italic;font-size:12px;margin-bottom:16px;">Les souvenirs d\'une odyssée · Suède · Été 2011</p>';

        if (Game.state.journalEntries.length === 0) {
            html += '<p style="color:var(--text-dim);font-style:italic;">Le voyage commence... Les premières lignes seront bientôt écrites.</p>';
        } else {
            html += '<div class="journal-entries">';
            const phaseNames = { morning:'Matin', afternoon:'Journée', camp:'Soir au camp' };

            Game.state.journalEntries.forEach(entry => {
                const photo = dayPhotos[entry.day];
                html += `<div class="journal-entry">`;
                html += `<div class="journal-header">JOUR ${entry.day} · ${Game.route[entry.day - 1]?.location || ''} · ${phaseNames[entry.phase] || entry.phase}</div>`;
                html += `<div class="journal-text">${entry.text}</div>`;
                if (photo && photo.src) {
                    html += `
                    <div class="journal-photo">
                        <img src="${photo.src}" alt="${photo.cap}" onerror="this.parentElement.style.display='none'">
                        <div class="journal-photo-caption">${photo.cap}</div>
                    </div>`;
                }
                html += '</div>';
            });

            html += '</div>';
        }

        container.innerHTML = html;
    },

    // ── STATUS TAB (with portraits) ─────────────────────────────
    renderStatusTab(container) {
        const state = Game.state;
        const alive = state.party.filter(s => s.alive).length;

        // ── Header summary ──
        const healthPct = { good:100, fair:70, poor:40, 'very poor':20, dead:0 }[state.health] || 100;
        const healthLabel = { good:'Bonne ♥', fair:'Correcte', poor:'Mauvaise', 'very poor':'Critique !', dead:'☠' }[state.health] || '?';

        let html = '<h2>👥 ÉTAT DE L\'ÉQUIPE</h2>';
        html += `
        <div class="equipe-header">
            <div class="equipe-stat">
                <div class="equipe-stat-val">${alive} <span style="font-size:16px;color:var(--gold-dark)">/ ${state.maxScouts}</span></div>
                <div class="equipe-stat-lbl">Scouts en vie</div>
            </div>
            <div class="equipe-stat">
                <div class="equipe-stat-val" style="font-size:16px;color:${healthPct >= 70 ? 'var(--text-good)' : healthPct >= 40 ? 'var(--text-warn)' : 'var(--text-danger)'}">${healthLabel}</div>
                <div class="equipe-stat-lbl">Santé du groupe</div>
            </div>
            <div class="equipe-stat">
                <div class="equipe-stat-val">${state.day} <span style="font-size:16px;color:var(--gold-dark)">/ 14</span></div>
                <div class="equipe-stat-lbl">Jour de marche</div>
            </div>
        </div>
        <div style="background:rgba(255,255,255,0.06);border-radius:3px;height:5px;overflow:hidden;margin-bottom:20px;">
            <div style="width:${healthPct}%;height:100%;background:linear-gradient(to right,#E85532,#6EC86E);border-radius:3px;transition:width 0.8s ease;"></div>
        </div>`;

        // ── Medical alerts: critical/severe conditions ──
        const catalog = (typeof Game !== 'undefined') ? (Game.conditionCatalog || {}) : {};
        const allConditions = state.party.flatMap(s => s.alive && s.conditions
            ? s.conditions
                .filter(c => typeof c === 'object' && (c.severity === 'critical' || c.severity === 'severe'))
                .map(c => ({ scout: s.name, cond: c }))
            : []
        );
        if (allConditions.length > 0) {
            html += `<div style="background:rgba(200,0,34,0.15);border:1px solid rgba(200,0,34,0.5);border-radius:4px;padding:10px 12px;margin-bottom:16px;">`;
            html += `<div style="font-family:var(--font-title);font-size:9px;letter-spacing:0.2em;color:#FF4455;margin-bottom:6px;">⚠ ALERTES MÉDICALES</div>`;
            allConditions.forEach(({ scout, cond }) => {
                const cat = catalog[cond.id] || { label: cond.id, icon: '⚡' };
                const sevLabel = { mild:'légère', moderate:'modérée', severe:'sévère', critical:'CRITIQUE' }[cond.severity] || cond.severity;
                const col = cond.severity === 'critical' ? '#FF0022' : '#CC2244';
                html += `<div style="font-family:var(--font-mono);font-size:10px;color:${col};margin-bottom:3px;">${cat.icon} <strong>${scout}</strong> — ${cat.label} <span style="opacity:0.8">(${sevLabel} · Jour ${cond.daysActive})</span></div>`;
            });
            if (!state.inventory.some(i => i.name.toLowerCase().includes('trousse') && i.condition !== 'Cassé')) {
                html += `<div style="font-family:var(--font-mono);font-size:9px;color:#FF6644;margin-top:6px;">💊 Aucune trousse médicale disponible — traitement impossible</div>`;
            }
            html += `</div>`;
        }

        // ── Hero scouts with portraits ──
        const heroes = state.party.filter(s => s.isHero);
        const others = state.party.filter(s => !s.isHero);

        html += '<h3>SCOUTS NOMMÉS</h3>';
        html += '<div class="scouts-portrait-grid">';

        heroes.forEach(scout => {
            const hPct    = scout.health;
            const mPct    = scout.morale;
            const color   = this.scoutColours[scout.name] || '#C8A84B';
            const imgSrc  = `photos/portraits/${scout.name.toLowerCase()}.jpg`;
            const initial = scout.name[0].toUpperCase();
            const isDead  = !scout.alive;

            html += `
            <div class="scout-portrait-card ${isDead ? 'dead' : ''}">
                <div class="scout-portrait-wrap">
                    <img class="scout-portrait-img"
                         src="${imgSrc}"
                         alt="${scout.name}"
                         onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                    <div class="scout-portrait-fallback" style="background:${color}22;border-color:${color};display:none;">
                        <span style="color:${color}">${initial}</span>
                    </div>
                    <div class="scout-portrait-ring" style="border-color:${color}${isDead ? '44' : '88'}"></div>
                    ${isDead ? '<div class="scout-portrait-dead">☠</div>' : ''}
                </div>
                <div class="scout-portrait-info">
                    <div class="scout-portrait-name" style="color:${color}">${scout.name}</div>
                    <div class="scout-portrait-role">${scout.role.toUpperCase()}</div>
                    <div class="scout-portrait-trait">${scout.trait}</div>
                    ${isDead ? '<div class="scout-portrait-deceased">Hors combat</div>' : (() => {
                        // Legacy string condition metadata
                        const legacyMeta = {
                            'Épuisé':      { icon: '💀', color: '#888888' },
                            'Nostalgique': { icon: '💔', color: '#8844CC' },
                        };
                        // Severity colors for rich condition objects
                        const sevColors = {
                            mild:     '#E8A832',
                            moderate: '#E87832',
                            severe:   '#CC2244',
                            critical: '#FF0022',
                        };
                        const sevLabels = {
                            mild: 'légère', moderate: 'modérée', severe: 'sévère', critical: 'CRITIQUE'
                        };
                        const catalog = (typeof Game !== 'undefined') ? Game.conditionCatalog : {};
                        const conds = (scout.conditions && scout.conditions.length > 0)
                            ? `<div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:5px;">${scout.conditions.map(c => {
                                if (typeof c === 'string') {
                                    const meta = legacyMeta[c] || { icon: '⚡', color: '#C8A84B' };
                                    return `<span style="background:${meta.color}22;border:1px solid ${meta.color}88;color:${meta.color};font-family:var(--font-mono);font-size:8px;padding:1px 5px;border-radius:2px;white-space:nowrap;">${meta.icon} ${c}</span>`;
                                }
                                // Rich condition object
                                const cat = catalog[c.id] || { label: c.id, icon: '⚡' };
                                const col = sevColors[c.severity] || '#C8A84B';
                                const pulse = c.severity === 'critical' ? 'animation:critPulse 1s infinite alternate;' : '';
                                return `<span style="background:${col}22;border:1px solid ${col}88;color:${col};font-family:var(--font-mono);font-size:8px;padding:1px 5px;border-radius:2px;white-space:nowrap;${pulse}">${cat.icon} ${cat.label} <span style="opacity:0.8">(${sevLabels[c.severity] || c.severity})</span></span>`;
                            }).join('')}</div>` : '';
                        return `
                    <div class="scout-bar-row" style="margin-top:6px;">
                        <span class="scout-bar-label">❤</span>
                        <div class="scout-bar"><div class="scout-bar-fill health" style="width:${hPct}%"></div></div>
                        <span style="font-size:9px;color:var(--text-dim);font-family:var(--font-mono)">${hPct}%</span>
                    </div>
                    <div class="scout-bar-row">
                        <span class="scout-bar-label">★</span>
                        <div class="scout-bar"><div class="scout-bar-fill morale" style="width:${mPct}%"></div></div>
                        <span style="font-size:9px;color:var(--text-dim);font-family:var(--font-mono)">${mPct}%</span>
                    </div>${conds}`;
                    })()}
                </div>
            </div>`;
        });
        html += '</div>';

        // ── Secondary scouts with small portraits ──
        if (others.length > 0) {
            const aliveOthers = others.filter(s => s.alive).length;
            html += `<h3 style="margin-top:24px;">GROUPE — ${aliveOthers} / ${others.length} scouts</h3>`;
            html += '<div class="scouts-secondary-grid">';
            others.forEach(scout => {
                const color  = this.scoutColours[scout.name] || '#888';
                const imgSrc = `photos/portraits/${scout.name.toLowerCase()}.jpg`;
                const isDead = !scout.alive;
                html += `
                <div class="scout-secondary-card ${isDead ? 'dead' : ''}">
                    <div class="scout-secondary-portrait">
                        <img src="${imgSrc}" alt="${scout.name}"
                             onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                        <div class="scout-portrait-fallback small" style="background:${color}22;border-color:${color};display:none;">
                            <span style="color:${color};font-size:12px">${scout.name[0]}</span>
                        </div>
                        ${isDead ? '<div class="scout-portrait-dead small">☠</div>' : ''}
                    </div>
                    <div class="scout-secondary-name" style="color:${isDead ? 'var(--text-dim)' : color};text-decoration:${isDead ? 'line-through' : 'none'}">${scout.name}</div>
                    <div class="scout-secondary-trait">${scout.trait}</div>
                </div>`;
            });
            html += '</div>';
        }

        // ── Memorial ──
        if (state.deadScouts && state.deadScouts.length > 0) {
            html += '<h3 style="color:var(--rust);margin-top:28px;">⚰ PERDUS EN ROUTE</h3>';
            html += '<div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">';
            state.deadScouts.forEach(d => {
                html += `<div style="font-family:var(--font-body);font-size:12px;color:var(--text-dim);
                    border-left:2px solid var(--rust);padding:4px 0 4px 12px;">
                    <strong style="color:var(--cream-dim)">${d.name}</strong> — <em>${d.cause}</em>
                </div>`;
            });
            html += '</div>';
        }

        container.innerHTML = html;
    },

    // ── INVENTORY TAB ───────────────────────────────────────────
    renderInventoryTab(container) {
        const conditionColors = {
            'Bon': 'var(--text-good)',
            'Usé': 'var(--text-warn)',
            'Abîmé': 'var(--fire-orange)',
            'Cassé': 'var(--text-danger)'
        };
        const conditionEmoji = { 'Bon':'✓', 'Usé':'~', 'Abîmé':'!', 'Cassé':'✗' };

        let html = '<h2>🎒 INVENTAIRE</h2>';
        html += '<p style="color:var(--cream-dim);font-style:italic;font-size:12px;margin-bottom:16px;">Équipement du groupe de 16 scouts</p>';

        html += '<div class="inventory-grid">';
        Game.state.inventory.forEach(item => {
            const col = conditionColors[item.condition] || 'var(--text-secondary)';
            const ico = conditionEmoji[item.condition] || '?';
            html += `
            <div class="inventory-item">
                <div class="item-name">${item.name}</div>
                <div class="item-condition" style="color:${col}">${ico} ${item.condition}</div>
                <div class="item-desc">${item.desc}</div>
            </div>`;
        });
        html += '</div>';

        // Food info
        html += `
        <h3 style="margin-top:24px;">PROVISIONS</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px;">
            <div style="background:var(--panel-inner);border:1px solid rgba(200,168,75,0.2);border-radius:4px;padding:12px;">
                <div style="font-family:var(--font-title);font-size:20px;color:var(--gold-light);">${Math.floor(Game.state.food)} kg</div>
                <div style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);">NOURRITURE</div>
                <div style="font-family:var(--font-body);font-size:11px;color:var(--text-secondary);margin-top:4px;">
                    ~${Math.floor(Game.state.food / 16)} kg/scout restant
                </div>
            </div>
            <div style="background:var(--panel-inner);border:1px solid rgba(200,168,75,0.2);border-radius:4px;padding:12px;">
                <div style="font-family:var(--font-title);font-size:20px;color:var(--gold-light);">${Math.floor(Game.state.money)} SEK</div>
                <div style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);">ARGENT</div>
                <div style="font-family:var(--font-body);font-size:11px;color:var(--text-secondary);margin-top:4px;">
                    Couronnes suédoises
                </div>
            </div>
        </div>`;

        container.innerHTML = html;
    },

    hideTravelFlash() {
        const el = document.getElementById('travel-overlay');
        if (el) el.classList.add('hidden');
    },

    // ══════════════════════════════════════════════════════════════
    //  EVENT BANNER — slides in before event dialogue fires
    //  icon: emoji  title: short event name  callback: fires after
    // ══════════════════════════════════════════════════════════════
    showEventBanner(icon, title, callback, delay = 1800) {
        const banner = document.getElementById('event-banner');
        if (banner) {
            document.getElementById('event-banner-icon').textContent = icon;
            document.getElementById('event-banner-text').textContent = title;
            banner.classList.remove('hidden', 'hiding');
        }

        setTimeout(() => {
            if (banner) {
                banner.classList.add('hiding');
                setTimeout(() => banner.classList.add('hidden'), 350);
            }
            if (callback) callback();
        }, delay);
    },

    hideEventBanner() {
        const b = document.getElementById('event-banner');
        if (b) { b.classList.add('hidden'); b.classList.remove('hiding'); }
    },

    // ══════════════════════════════════════════════════════════════
    //  SPEECH BUBBLE (canvas overlay)
    // ══════════════════════════════════════════════════════════════
    showSpeechBubble(scoutName, text, duration = 3500) {
        const bubble = document.createElement('div');
        bubble.className = 'speech-bubble';
        const color = this.scoutColours[scoutName] || '#E8A832';
        bubble.innerHTML = `<span style="font-family:var(--font-title);font-size:10px;color:${color};font-weight:700;display:block;margin-bottom:3px;">${scoutName}</span>"${text}"`;
        bubble.style.left = (280 + Math.random() * 380) + 'px';
        bubble.style.top  = (120 + Math.random() * 120) + 'px';
        document.getElementById('game-container').appendChild(bubble);
        setTimeout(() => bubble.remove(), duration);
    },

    // ══════════════════════════════════════════════════════════════
    //  DEATH MESSAGE
    // ══════════════════════════════════════════════════════════════
    showDeathMessage(scoutName, cause) {
        const msg = document.createElement('div');
        msg.className = 'death-message';
        msg.innerHTML = `
            <div class="skull">☠</div>
            <div class="name">${scoutName}</div>
            <div class="cause">${cause}</div>
        `;
        document.getElementById('game-container').appendChild(msg);
        setTimeout(() => msg.remove(), 4500);
    }
};
