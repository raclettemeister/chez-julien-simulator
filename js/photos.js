// ═══════════════════════════════════════════════════════════════════
// SWEDEN ODYSSEY — Photo Memory System
// Polaroid popup · Album tab · Story-beat unlocks · Event photos (never twice)
// ═══════════════════════════════════════════════════════════════════

const Photos = {

    // ── Event photo pool: one unique photo per event (never reuse) ──
    EVENT_PHOTO_POOL: [
        { src: 'photos/cities/001-indoor-sleeping-station-floor.jpg',           caption: 'Gîte — nuit en dortoir' },
        { src: 'photos/cities/002-indoor-sleeping-station-night.jpg',           caption: 'Nuit à l\'étape' },
        { src: 'photos/village/003-indoor-exhausted-gear-pile.jpg',              caption: 'Équipement et sacs' },
        { src: 'photos/wild/004-night-camp-forest-backpacks.jpg',             caption: 'Camp en forêt' },
        { src: 'photos/wild/005-campfire-cooking-stone-circle.jpg',            caption: 'Feu de camp' },
        { src: 'photos/wild/006-forest-bonfire-evening.jpg',                   caption: 'Soir au coin du feu' },
        { src: 'photos/wild/007-forest-cooking-campfire-prep.jpg',              caption: 'Préparation du feu' },
        { src: 'photos/trekking/010-mountain-snow-crossing-line.jpg',               caption: 'Traversée neigeuse' },
        { src: 'photos/trekking/011-snow-group-photo-summit.jpg',                   caption: 'Groupe au sommet' },
        { src: 'photos/trekking/012-alpine-snow-lake-vista.jpg',                   caption: 'Lac alpin et neige' },
        { src: 'photos/trekking/013-mountain-rocky-summit-snow.jpg',               caption: 'Sommet rocheux' },
        { src: 'photos/raft/014-mountain-lake-reflection-wetsuit.jpg',        caption: 'Reflet sur le lac' },
        { src: 'photos/raft/015-ice-float-swimming-alpine-lake.jpg',          caption: 'Baignade lac alpin' },
        { src: 'photos/wild/016-mountain-camp-snow-tents.jpg',                 caption: 'Camp en montagne' },
        { src: 'photos/trekking/017-alpine-snowfield-lake-clouds.jpg',             caption: 'Neige et nuages' },
        { src: 'photos/trekking/018-snow-melting-pool-mountain.jpg',               caption: 'Fonte des neiges' },
        { src: 'photos/trekking/019-glacier-ice-block-reflection.jpg',             caption: 'Glacier et reflets' },
        { src: 'photos/trekking/020-alpine-meadow-snow-patches.jpg',               caption: 'Prairie alpine' },
        { src: 'photos/trekking/021-mountain-sunset-silhouettes.jpg',               caption: 'Coucher de soleil' },
        { src: 'photos/raft/030-lake-fishing-raft-calm.jpg',                   caption: 'Pêche sur le lac' },
        { src: 'photos/raft/031-log-raft-background-lifejacket.jpg',            caption: 'Radeaux sur l\'eau' },
        { src: 'photos/raft/032-log-raft-three-scouts-paddles.jpg',            caption: 'Radeau et pagaies' },
        { src: 'photos/raft/033-lake-fishing-evening-reflection.jpg',           caption: 'Pêche en soirée' },
        { src: 'photos/raft/034-log-raft-three-scouts-lake.jpg',                caption: 'Radeau sur le lac' },
        { src: 'photos/raft/035-lake-reading-book-raft-iconic.jpg',             caption: 'Lecture sur le radeau' },
        { src: 'photos/raft/036-log-rafts-sunset-pink-sky.jpg',                 caption: 'Radeaux au couchant' },
        { src: 'photos/raft/037-large-raft-full-group-flag.jpg',               caption: 'Le groupe sur le radeau' },
        { src: 'photos/raft/038-log-raft-scout-with-flag.jpg',                 caption: 'Drapeau sur le lac' },
        { src: 'photos/wild/039-island-campsite-pine-trees-sunset.jpg',        caption: 'Bivouac sur l\'île' },
        { src: 'photos/raft/040-swimming-lake-jump-action.jpg',                caption: 'Plongeon dans le lac' },
        { src: 'photos/trekking/050-alpine-stream-crossing-backpacks.jpg',         caption: 'Traversée de torrent' },
        { src: 'photos/trekking/051-metal-bridge-rushing-stream-mountains.jpg',    caption: 'Pont et torrent' },
        { src: 'photos/trekking/052-waterfall-group-photo-rocks.jpg',               caption: 'Cascade et groupe' },
        { src: 'photos/trekking/053-waterfall-backpacks-alpine-meadow.jpg',        caption: 'Approche cascade' },
        { src: 'photos/trekking/060-norwegian-border-peaks-vista.jpg',             caption: 'Vue vers la Norvège' },
        { src: 'photos/village/061-mountain-rest-stop-group.jpg',                  caption: 'Pause en montagne' },
        { src: 'photos/trekking/062-mountain-pass-vista-overlook.jpg',             caption: 'Col et panorama' },
        { src: 'photos/trekking/063-alpine-lake-mountain-panorama.jpg',            caption: 'Panorama lac alpin' },
        { src: 'photos/trekking/064-mountain-ridge-hiking-vista.jpg',               caption: 'Crête et randonnée' },
        { src: 'photos/village/070-expedition-food-supplies-spread.jpg',          caption: 'Provisions d\'expédition' },
        { src: 'photos/village/071-supply-containers-storage.jpg',                 caption: 'Containers et stock' },
        { src: 'photos/trekking/080-scouts-hiking-trail-forest.jpg',               caption: 'Randonnée en forêt' },
        { src: 'photos/trekking/081-mountain-terrain-hiking.jpg',                   caption: 'Terrain de montagne' },
        { src: 'photos/trekking/082-scouts-mountain-activity.jpg',                 caption: 'Activité en montagne' },
    ],
    eventPhotoByIndex: [],

    initEventPhotos(requiredSlots) {
        const pool = this.EVENT_PHOTO_POOL.slice();
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        this.eventPhotoByIndex = pool.slice(0, requiredSlots).map(p => ({
            photo: p.src,
            photoCaption: p.caption
        }));
    },

    getEventPhoto(index) {
        return this.eventPhotoByIndex[index] || {};
    },

    // All photos that CAN be unlocked (ordered by story beat)
    catalog: [
        // ── Days 1-6 ──
        { id: 'hike-day2',     src: 'photos/trekking/080-scouts-hiking-trail-forest.jpg',         day: 2,  caption: 'En route depuis Sigtuna',                  label: 'JOUR 2 · PREMIERS PAS'    },
        { id: 'rest-day3',     src: 'photos/village/061-mountain-rest-stop-group.jpg',            day: 3,  caption: 'Pause méritée — Uppsala',                  label: 'JOUR 3 · REPOS'           },
        { id: 'gear-day4',     src: 'photos/village/003-indoor-exhausted-gear-pile.jpg',          day: 4,  caption: 'Équipement avant la mine de Sala',         label: 'JOUR 4 · SALA'            },
        { id: 'camp-day4',     src: 'photos/wild/004-night-camp-forest-backpacks.jpg',         day: 4,  caption: 'Premier vrai camp sauvage',                label: 'JOUR 4 · CAMP EN FORÊT'   },
        { id: 'raft-day5',     src: 'photos/raft/032-log-raft-three-scouts-paddles.jpg',       day: 5,  caption: 'Traversée du Lac Siljan en radeau',        label: 'JOUR 5 · LE RADEAU'       },
        { id: 'raft2-day5',    src: 'photos/raft/037-large-raft-full-group-flag.jpg',          day: 5,  caption: 'Tout le groupe sur le radeau !',           label: 'JOUR 5 · EN ÉQUIPAGE'     },
        { id: 'swim-day5',     src: 'photos/raft/040-swimming-lake-jump-action.jpg',           day: 5,  caption: 'Plongeon dans le Lac Siljan',              label: 'JOUR 5 · BAIGNADE'        },
        { id: 'island-day5',   src: 'photos/wild/039-island-campsite-pine-trees-sunset.jpg',   day: 5,  caption: 'Bivouac sur l\'île — coucher de soleil',  label: 'JOUR 5 · L\'ÎLE'          },
        { id: 'supply-day6',   src: 'photos/village/070-expedition-food-supplies-spread.jpg',     day: 6,  caption: 'Dernières provisions à Mora',              label: 'JOUR 6 · MORA'            },
        { id: 'fire-day6',     src: 'photos/wild/006-forest-bonfire-evening.jpg',              day: 6,  caption: 'Dernier feu avant la wilderness',          label: 'JOUR 6 · LE FEU'          },
        // ── Days 7-11 ──
        { id: 'forest-day7',   src: 'photos/trekking/081-mountain-terrain-hiking.jpg',             day: 7,  caption: 'Nuit en territoire ours — Orsa Finnmark',  label: 'JOUR 7 · FINNMARK'        },
        { id: 'waterfall-day8',src: 'photos/trekking/052-waterfall-group-photo-rocks.jpg',         day: 8,  caption: 'Njupeskär — 93m · Tout le groupe dessus',  label: 'JOUR 8 · LA CASCADE'      },
        { id: 'stream-day8',   src: 'photos/trekking/050-alpine-stream-crossing-backpacks.jpg',    day: 8,  caption: 'Traversée de torrent — Fulufjallet',       label: 'JOUR 8 · LE TORRENT'      },
        { id: 'snow-day9',     src: 'photos/trekking/010-mountain-snow-crossing-line.jpg',         day: 9,  caption: 'Snowfield en juillet — 1400m d\'altitude',  label: 'JOUR 9 · LA NEIGE'        },
        { id: 'summit-day9',   src: 'photos/trekking/011-snow-group-photo-summit.jpg',             day: 9,  caption: 'Photo de groupe au sommet enneigé',        label: 'JOUR 9 · LE SOMMET'       },
        { id: 'raft-day10',    src: 'photos/raft/034-log-raft-three-scouts-lake.jpg',          day: 10, caption: 'Radeau sur le lac alpin de Grövelsjön',    label: 'JOUR 10 · GRÖVELSJÖN'     },
        { id: 'sunset-day10',  src: 'photos/raft/036-log-rafts-sunset-pink-sky.jpg',           day: 10, caption: 'Coucher de soleil rose sur les radeaux',   label: 'JOUR 10 · COUCHER SOLEIL' },
        { id: 'rogen-day11',   src: 'photos/raft/035-lake-reading-book-raft-iconic.jpg',       day: 11, caption: 'Dingo lit un livre sur le radeau · Rogen', label: 'JOUR 11 · ZEN MOMENT'     },
        { id: 'flag-day11',    src: 'photos/raft/038-log-raft-scout-with-flag.jpg',            day: 11, caption: 'Le drapeau sur le lac Rogen',              label: 'JOUR 11 · LE DRAPEAU'     },
    ],

    // Unlocked photos (grows during play)
    album: [],

    // ── Unlock a photo by ID ──────────────────────────────────────
    unlock(id) {
        // Already unlocked?
        if (this.album.some(p => p.id === id)) return;

        const photo = this.catalog.find(p => p.id === id);
        if (!photo) return;

        this.album.push({ ...photo });
        this._showPopup(photo);

        // Log to event log
        UI.addEventLog(`📸 Souvenir débloqué : ${photo.label}`, '📸');
    },

    // ── Show the large polaroid popup in center screen ────────────
    _showPopup(photo) {
        // Remove any existing popup
        const existing = document.getElementById('photo-popup-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id    = 'photo-popup-overlay';
        overlay.innerHTML = `
            <div class="polaroid-popup" id="polaroid-popup-card">
                <div class="polaroid-popup-badge">📸 SOUVENIR DÉBLOQUÉ</div>
                <div class="polaroid-popup-frame">
                    <img src="${photo.src}" alt="${photo.caption}" class="polaroid-popup-img"
                         onerror="this.style.background='#2A1A0A';this.style.height='200px'">
                    <div class="polaroid-popup-tape polaroid-tape-l"></div>
                    <div class="polaroid-popup-tape polaroid-tape-r"></div>
                </div>
                <div class="polaroid-popup-label">${photo.label}</div>
                <div class="polaroid-popup-caption">${photo.caption}</div>
                <div class="polaroid-popup-hint">Cliquer pour continuer ▶</div>
            </div>
        `;

        document.getElementById('game-container').appendChild(overlay);

        // Dismiss on click
        overlay.addEventListener('click', () => {
            overlay.classList.add('popup-hiding');
            setTimeout(() => overlay.remove(), 400);
        });

        // Also dismiss on Space/Enter
        const keyDismiss = (e) => {
            if (e.key === ' ' || e.key === 'Enter') {
                overlay.click();
                document.removeEventListener('keydown', keyDismiss);
            }
        };
        document.addEventListener('keydown', keyDismiss);

        // Auto-dismiss after 6 seconds if not clicked
        setTimeout(() => {
            if (document.getElementById('photo-popup-overlay')) {
                overlay.click();
            }
        }, 6000);
    },

    // ── Render album grid for the tab ────────────────────────────
    renderAlbumHTML() {
        const total = this.catalog.length;
        let html = '<h2>📸 ALBUM SOUVENIRS</h2>';
        html += `<p style="color:var(--cream-dim);font-style:italic;font-size:12px;margin-bottom:20px;">
            ${this.album.length} / ${total} souvenirs débloqués · Suède · Été 2011
        </p>`;

        html += '<div class="album-grid">';

        // Show all slots — unlocked or locked
        this.catalog.forEach(entry => {
            const unlocked = this.album.some(p => p.id === entry.id);
            if (unlocked) {
                html += `
                <div class="album-polaroid unlocked">
                    <div class="album-polaroid-inner">
                        <img src="${entry.src}" alt="${entry.caption}"
                             onerror="this.style.background='#2A1A0A'">
                        <div class="album-caption">${entry.caption}</div>
                    </div>
                    <div class="album-label">${entry.label}</div>
                </div>`;
            } else {
                html += `
                <div class="album-polaroid locked">
                    <div class="album-polaroid-inner locked-inner">
                        <div class="album-lock">📷</div>
                        <div class="album-lock-text">JOUR ${entry.day}</div>
                    </div>
                    <div class="album-label" style="opacity:0.3">${entry.label}</div>
                </div>`;
            }
        });

        html += '</div>';
        return html;
    },
};
