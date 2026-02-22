// ═══════════════════════════════════════════════════════════════════
// SWEDEN ODYSSEY — Cinematic Scene Renderer
// Rich gradient-painted backgrounds · Animated campfire · Atmospheric depth
// ═══════════════════════════════════════════════════════════════════

const Scenes = {

    // ── Star field (generated once, reused) ─────────────────────────
    _stars: null,
    _getStars() {
        if (!this._stars) {
            this._stars = Array.from({ length: 200 }, () => ({
                x:       Math.random(),
                y:       Math.random() * 0.6,
                size:    Math.random() < 0.15 ? 2 : 1,
                bright:  0.4 + Math.random() * 0.6,
                twinkle: 0.5 + Math.random() * 2,
                phase:   Math.random() * Math.PI * 2,
            }));
        }
        return this._stars;
    },

    // ══════════════════════════════════════════════════════════════
    //  MAIN RENDER
    // ══════════════════════════════════════════════════════════════
    render(ctx, state) {
        const W = Game.width;
        const H = Game.height;
        const t = state.sceneTime;
        const phase = state.phase;
        const type  = state.locationType;

        // Ensure canvas tracks window size
        if (ctx.canvas.width !== W || ctx.canvas.height !== H) {
            // Already set in Game.init, just clear
        }

        ctx.clearRect(0, 0, W, H);

        // ── CAMP PHASE: always show night camp scene ──
        if (phase === 'camp') {
            this.renderCampNight(ctx, state, W, H);
            return;
        }

        // ── Draw sky layer ──
        this.renderSky(ctx, state, W, H, phase);

        // ── Sun / Moon ──
        this.renderSunMoon(ctx, state, W, H, phase);

        // ── Clouds ──
        this.renderClouds(ctx, state, W, H, phase);

        // ── Scene content by type ──
        switch (type) {
            case 'city':       this.renderCity(ctx, state, W, H, phase);       break;
            case 'town':       this.renderTown(ctx, state, W, H, phase);       break;
            case 'wilderness': this.renderForest(ctx, state, W, H, phase);     break;
            case 'lake':       this.renderLake(ctx, state, W, H, phase);       break;
            case 'mountain':   this.renderMountain(ctx, state, W, H, phase);   break;
            default:           this.renderForest(ctx, state, W, H, phase);     break;
        }

        // ── Weather overlay ──
        this.renderWeather(ctx, state, W, H);

        // ── Scout group (travel = walking centered; morning/stop = gathered) ──
        if ((phase === 'afternoon' || phase === 'morning') && !state.currentEvent) {
            this.renderScoutsLine(ctx, state, W, H);
        }

        // ── Particles ──
        this.renderParticles(ctx, state);

        // ── Birds (clear mornings) ──
        if (state.weather === 'clear' && phase === 'morning') {
            this.renderBirds(ctx, state, W, H);
        }

        // ── Vignette (always) ──
        this.renderVignette(ctx, W, H);
    },

    // ══════════════════════════════════════════════════════════════
    //  SKY
    // ══════════════════════════════════════════════════════════════
    renderSky(ctx, state, W, H, phase) {
        const skies = {
            morning: [
                [0,    '#1a0a2a'],
                [0.15, '#3a1a20'],
                [0.35, '#8B3A1A'],
                [0.55, '#D4622A'],
                [0.7,  '#E88A3A'],
                [0.85, '#F0B868'],
                [1.0,  '#F8D896'],
            ],
            afternoon: [
                [0,   '#1A4A7A'],
                [0.2, '#2A6A9A'],
                [0.5, '#4A8ABF'],
                [0.75,'#6AACDA'],
                [1.0, '#8ACAE8'],
            ],
            rain: [
                [0,   '#1A1A22'],
                [0.3, '#2A2A34'],
                [0.6, '#3A3A46'],
                [1.0, '#4A4A58'],
            ],
            storm: [
                [0,   '#0A0A0E'],
                [0.3, '#14141E'],
                [0.7, '#1E1E2E'],
                [1.0, '#2A2A3A'],
            ],
        };

        let stops;
        if (state.weather === 'storm') stops = skies.storm;
        else if (state.weather === 'rain') stops = skies.rain;
        else stops = skies[phase] || skies.afternoon;

        const grad = ctx.createLinearGradient(0, 0, 0, H * 0.72);
        stops.forEach(([pos, col]) => grad.addColorStop(pos, col));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
    },

    // ══════════════════════════════════════════════════════════════
    //  SUN / MOON
    // ══════════════════════════════════════════════════════════════
    renderSunMoon(ctx, state, W, H, phase) {
        if (state.weather === 'storm') return;

        if (phase === 'morning') {
            // Rising sun (low on horizon, warm orange)
            const sx = W * 0.72;
            const sy = H * 0.38;
            const sr = 38;
            // Glow
            const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 4);
            glow.addColorStop(0,   'rgba(255,180,60,0.45)');
            glow.addColorStop(0.3, 'rgba(255,120,20,0.25)');
            glow.addColorStop(1,   'rgba(255,80,0,0)');
            ctx.fillStyle = glow;
            ctx.fillRect(sx - sr*4, sy - sr*4, sr*8, sr*8);
            // Disk
            const disk = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
            disk.addColorStop(0,   '#FFFACC');
            disk.addColorStop(0.4, '#FFD060');
            disk.addColorStop(1,   '#FF8020');
            ctx.fillStyle = disk;
            ctx.beginPath();
            ctx.arc(sx, sy, sr, 0, Math.PI * 2);
            ctx.fill();
        } else if (phase === 'afternoon') {
            // High sun
            const sx = W * 0.75;
            const sy = H * 0.14;
            const sr = 26;
            const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 5);
            glow.addColorStop(0,   'rgba(255,240,180,0.3)');
            glow.addColorStop(1,   'rgba(255,200,80,0)');
            ctx.fillStyle = glow;
            ctx.fillRect(sx - sr*5, sy - sr*5, sr*10, sr*10);
            const disk = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
            disk.addColorStop(0, '#FFFEF0');
            disk.addColorStop(1, '#FFEE90');
            ctx.fillStyle = disk;
            ctx.beginPath();
            ctx.arc(sx, sy, sr, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    // ══════════════════════════════════════════════════════════════
    //  CLOUDS
    // ══════════════════════════════════════════════════════════════
    renderClouds(ctx, state, W, H, phase) {
        if (state.weather === 'storm') return;
        const t = state.sceneTime;
        const count = state.weather === 'rain' ? 9 : 5;
        const alpha = state.weather === 'rain' ? 0.7 : 0.45;

        for (let i = 0; i < count; i++) {
            const baseX = ((i * 260 + t * (8 + i * 1.5)) % (W + 300)) - 150;
            const y     = 30 + (i * 37) % 110;
            const scale = 0.6 + (i * 0.17) % 0.7;
            this._drawCloud(ctx, baseX, y, scale, alpha, state.weather === 'rain');
        }
    },

    _drawCloud(ctx, x, y, scale, alpha, dark) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = dark ? '#888A9A' : '#E8EEF8';
        const bumps = [
            [0, 0, 32], [28, -10, 26], [55, -4, 22], [78, 4, 20],
            [-20, 4, 20], [100, 0, 18]
        ];
        bumps.forEach(([bx, by, r]) => {
            ctx.beginPath();
            ctx.arc(x + bx * scale, y + by * scale, r * scale, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    },

    // ══════════════════════════════════════════════════════════════
    //  CITY SCENE — Stockholm / Uppsala
    // ══════════════════════════════════════════════════════════════
    renderCity(ctx, state, W, H, phase) {
        const t   = state.travelOffset;
        const hor = H * 0.58; // horizon

        // ── Ground ──
        const ground = ctx.createLinearGradient(0, hor, 0, H);
        ground.addColorStop(0, '#3A3228');
        ground.addColorStop(0.4, '#2A2418');
        ground.addColorStop(1,   '#1A1410');
        ctx.fillStyle = ground;
        ctx.fillRect(0, hor, W, H - hor);

        // ── Road / pavement ──
        ctx.fillStyle = '#282420';
        ctx.fillRect(0, hor + (H - hor) * 0.5, W, (H - hor) * 0.5);
        // Road lines
        ctx.strokeStyle = '#4A4038';
        ctx.lineWidth = 2;
        for (let i = -1; i < 5; i++) {
            const lx = ((i * 200 - t * 0.8) % (W + 200)) - 100;
            ctx.beginPath();
            ctx.moveTo(lx, H - 20);
            ctx.lineTo(lx + 80, H - 20);
            ctx.stroke();
        }

        // ── Far background buildings ──
        for (let i = 0; i < 8; i++) {
            const bx = ((i * 170 - t * 0.05) % (W + 170)) - 85;
            const bh = 60 + (i * 31) % 80;
            const by = hor - bh;
            ctx.fillStyle = (i % 2 === 0) ? '#3A4050' : '#2E3445';
            ctx.fillRect(bx, by, 155, bh);
            // Roof
            ctx.fillStyle = '#282E3C';
            ctx.fillRect(bx, by, 155, 8);
        }

        // ── Mid buildings (Swedish style) ──
        const buildingPalette = [
            { wall: '#D4B896', roof: '#6A4A3A', win: '#FFE8A0' },
            { wall: '#C4A882', roof: '#4A3A2A', win: '#FFD880' },
            { wall: '#E8D4B4', roof: '#5A3A2A', win: '#FFE8B0' },
            { wall: '#AA8864', roof: '#3A2A1A', win: '#FFCC60' },
            { wall: '#C8B48A', roof: '#8A5A3A', win: '#FFD070' },
        ];

        for (let i = 0; i < 6; i++) {
            const bx = ((i * 210 - t * 0.35) % (W + 250)) - 125;
            const bh = 130 + (i * 47) % 120;
            const bw = 160 + (i * 23) % 80;
            const by = hor - bh;
            const pal = buildingPalette[i % buildingPalette.length];

            // Wall
            ctx.fillStyle = pal.wall;
            ctx.fillRect(bx, by + 12, bw, bh - 12);

            // Pitched roof
            ctx.fillStyle = pal.roof;
            ctx.beginPath();
            ctx.moveTo(bx - 8, by + 14);
            ctx.lineTo(bx + bw / 2, by - 28);
            ctx.lineTo(bx + bw + 8, by + 14);
            ctx.closePath();
            ctx.fill();

            // Windows
            const rows  = Math.floor(bh / 40);
            const cols  = Math.floor(bw / 32);
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const wx = bx + 14 + c * 32;
                    const wy = by + 28 + r * 38;
                    const lit = phase === 'morning' || Math.random() < 0.6;
                    ctx.fillStyle = lit ? pal.win : '#1A1A2A';
                    ctx.globalAlpha = lit ? 0.9 : 0.5;
                    ctx.fillRect(wx, wy, 14, 18);
                    ctx.globalAlpha = 1;
                    // Window frame
                    ctx.strokeStyle = '#00000040';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(wx, wy, 14, 18);
                }
            }
        }

        // ── Foreground: cobblestones + lamp posts ──
        ctx.fillStyle = '#1E1A16';
        ctx.fillRect(0, hor + (H - hor) * 0.45, W, 4);
        // Lamp posts
        for (let i = 0; i < 4; i++) {
            const lx = ((i * 280 - t * 1.2) % (W + 280)) - 20;
            const lbot = H - 30;
            ctx.strokeStyle = '#4A4038';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(lx, lbot);
            ctx.lineTo(lx, lbot - 120);
            ctx.lineTo(lx + 18, lbot - 120);
            ctx.stroke();
            // Glow
            const lg = ctx.createRadialGradient(lx + 18, lbot - 120, 0, lx + 18, lbot - 120, 45);
            lg.addColorStop(0,   'rgba(255,220,100,0.5)');
            lg.addColorStop(0.4, 'rgba(255,180,60,0.2)');
            lg.addColorStop(1,   'rgba(255,150,0,0)');
            ctx.fillStyle = lg;
            ctx.fillRect(lx - 30, lbot - 165, 96, 90);
        }
    },

    // ══════════════════════════════════════════════════════════════
    //  TOWN SCENE — Sigtuna / Mora
    // ══════════════════════════════════════════════════════════════
    renderTown(ctx, state, W, H, phase) {
        const t   = state.travelOffset;
        const hor = H * 0.6;

        // Ground
        const ground = ctx.createLinearGradient(0, hor, 0, H);
        ground.addColorStop(0,   '#3A4A2A');
        ground.addColorStop(0.4, '#2A3A1A');
        ground.addColorStop(1,   '#1A2A10');
        ctx.fillStyle = ground;
        ctx.fillRect(0, hor, W, H - hor);

        // Dirt road
        ctx.fillStyle = '#5A4A3A';
        ctx.fillRect(W * 0.25, hor, W * 0.5, H - hor);
        // Road edges (grass)
        ctx.fillStyle = '#3A5A2A';
        ctx.fillRect(W * 0.25 - 20, hor, 20, H - hor);
        ctx.fillRect(W * 0.75, hor, 20, H - hor);

        // Far pine trees
        for (let i = 0; i < 10; i++) {
            const tx = ((i * 140 - t * 0.06) % (W + 140)) - 70;
            this._drawPineTree(ctx, tx, hor - 10, 0.4, 0.18);
        }

        // Swedish red houses (Falun red)
        const houses = [
            { w:150, h:110, col:'#8B2020', roof:'#4A1A1A', trim:'#FFFFF0' },
            { w:130, h:95,  col:'#CC3333', roof:'#5A2020', trim:'#FFF8E0' },
            { w:160, h:120, col:'#AA2424', roof:'#5A2A1A', trim:'#F8F0E0' },
            { w:110, h:88,  col:'#993333', roof:'#441A1A', trim:'#FFFFF8' },
        ];

        for (let i = 0; i < 5; i++) {
            const bx  = ((i * 220 - t * 0.4) % (W + 250)) - 125;
            const h   = houses[i % houses.length];
            const by  = hor - h.h;

            // Wall
            ctx.fillStyle = h.col;
            ctx.fillRect(bx, by + 18, h.w, h.h - 18);
            // Trim
            ctx.strokeStyle = h.trim;
            ctx.lineWidth = 2;
            ctx.strokeRect(bx + 1, by + 18, h.w - 2, h.h - 18);
            // Roof
            ctx.fillStyle = h.roof;
            ctx.beginPath();
            ctx.moveTo(bx - 6, by + 20);
            ctx.lineTo(bx + h.w / 2, by - 22);
            ctx.lineTo(bx + h.w + 6, by + 20);
            ctx.closePath();
            ctx.fill();
            // Door
            ctx.fillStyle = '#2A1A0A';
            ctx.fillRect(bx + h.w/2 - 12, by + h.h - 30, 24, 30);
            // Windows
            ctx.fillStyle = phase === 'morning' ? '#FFD880' : '#FFE8A0';
            ctx.fillRect(bx + 18, by + h.h * 0.35, 22, 18);
            ctx.fillRect(bx + h.w - 40, by + h.h * 0.35, 22, 18);
        }

        // Church steeple
        const cx = ((500 - t * 0.2) % (W + 200)) - 100;
        this._drawChurch(ctx, cx, hor, 1.0);
    },

    _drawChurch(ctx, x, groundY, scale) {
        const w = 100 * scale, h = 130 * scale;
        const by = groundY - h;
        ctx.fillStyle = '#D8D0C0';
        ctx.fillRect(x, by, w, h);
        // Steeple
        ctx.fillStyle = '#404050';
        ctx.beginPath();
        ctx.moveTo(x + w/2 - 15*scale, by);
        ctx.lineTo(x + w/2, by - 70*scale);
        ctx.lineTo(x + w/2 + 15*scale, by);
        ctx.closePath();
        ctx.fill();
        // Cross
        ctx.strokeStyle = '#C8C0B0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + w/2, by - 68*scale);
        ctx.lineTo(x + w/2, by - 50*scale);
        ctx.moveTo(x + w/2 - 8*scale, by - 62*scale);
        ctx.lineTo(x + w/2 + 8*scale, by - 62*scale);
        ctx.stroke();
        // Windows
        ctx.fillStyle = '#88AACC88';
        ctx.beginPath();
        ctx.arc(x + w/2, by + 20*scale, 10*scale, 0, Math.PI*2);
        ctx.fill();
    },

    // ══════════════════════════════════════════════════════════════
    //  FOREST / WILDERNESS SCENE
    // ══════════════════════════════════════════════════════════════
    renderForest(ctx, state, W, H, phase) {
        const t   = state.travelOffset;
        const hor = H * 0.55;

        // Ground / forest floor
        const ground = ctx.createLinearGradient(0, hor, 0, H);
        ground.addColorStop(0,   '#2A3A1E');
        ground.addColorStop(0.3, '#1E2A14');
        ground.addColorStop(1,   '#141E0C');
        ctx.fillStyle = ground;
        ctx.fillRect(0, hor, W, H - hor);

        // Forest floor details (roots, moss patches)
        for (let i = 0; i < 12; i++) {
            const fx = ((i * 130 - t * 0.9) % (W + 130)) - 65;
            ctx.fillStyle = i % 3 === 0 ? '#3A5A2A' : '#2A4A1A';
            ctx.fillRect(fx, hor + 10 + (i*17)%40, 40 + (i*13)%60, 8 + (i*7)%14);
        }

        // ── Layer 3: Far distant trees (small) ──
        for (let i = 0; i < 16; i++) {
            const tx = ((i * 110 - t * 0.04) % (W + 110)) - 55;
            this._drawPineTree(ctx, tx, hor + 5, 0.28, 0.1);
        }

        // ── Layer 2: Mid trees ──
        for (let i = 0; i < 10; i++) {
            const tx = ((i * 150 - t * 0.18) % (W + 150)) - 75;
            this._drawPineTree(ctx, tx, hor + 2, 0.52, 0.25);
        }

        // ── Morning mist ──
        if (phase === 'morning' && state.weather === 'clear') {
            const mist = ctx.createLinearGradient(0, hor - 30, 0, hor + 80);
            mist.addColorStop(0, 'rgba(200,220,230,0)');
            mist.addColorStop(0.4, 'rgba(180,200,220,0.25)');
            mist.addColorStop(1, 'rgba(160,180,200,0)');
            ctx.fillStyle = mist;
            ctx.fillRect(0, hor - 30, W, 110);
        }

        // ── Layer 1: Foreground trees (large, dark) ──
        for (let i = 0; i < 7; i++) {
            const tx = ((i * 200 - t * 0.8) % (W + 200)) - 100;
            this._drawPineTree(ctx, tx, hor + 8, 0.9, 0.55);
        }

        // ── Path through forest ──
        ctx.fillStyle = '#3A3020';
        const pathY = hor + 20;
        ctx.beginPath();
        ctx.moveTo(W * 0.3, H);
        ctx.quadraticCurveTo(W * 0.45, pathY + 30, W * 0.55, pathY);
        ctx.quadraticCurveTo(W * 0.65, pathY - 10, W * 0.75, H * 0.7);
        ctx.lineTo(W * 0.8, H);
        ctx.lineTo(W * 0.25, H);
        ctx.closePath();
        ctx.fill();
    },

    _drawPineTree(ctx, x, groundY, scale, darkness) {
        const dark = Math.min(1, darkness);
        const tiers = [
            { y: 0,    w: 12, h: 20 },
            { y: 14,   w: 20, h: 22 },
            { y: 28,   w: 28, h: 24 },
            { y: 42,   w: 34, h: 26 },
            { y: 56,   w: 38, h: 28 },
        ];
        const trunkH = 15 * scale;
        const trunkY = groundY - trunkH;

        // Trunk
        ctx.fillStyle = `rgb(${Math.round(40*(1-dark))},${Math.round(25*(1-dark))},${Math.round(15*(1-dark))})`;
        ctx.fillRect(x - 3*scale, trunkY, 6*scale, trunkH);

        // Foliage tiers (darkest = deepest)
        tiers.forEach((tier, i) => {
            const shade = 0.08 + dark * 0.12 * (tiers.length - i) / tiers.length;
            const r = Math.round(shade * 80);
            const g = Math.round(shade * 130 + 20);
            const b = Math.round(shade * 40);
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.beginPath();
            const ty = groundY - trunkH - (tier.y + tier.h) * scale;
            ctx.moveTo(x, ty);
            ctx.lineTo(x - tier.w * scale, ty + tier.h * scale);
            ctx.lineTo(x + tier.w * scale, ty + tier.h * scale);
            ctx.closePath();
            ctx.fill();
        });
    },

    // ══════════════════════════════════════════════════════════════
    //  LAKE SCENE — Siljan / Grovelsjon
    // ══════════════════════════════════════════════════════════════
    renderLake(ctx, state, W, H, phase) {
        const t   = state.travelOffset;
        const hor = H * 0.52;

        // ── Water ──
        const wGrad = ctx.createLinearGradient(0, hor, 0, H);
        if (phase === 'morning') {
            wGrad.addColorStop(0,   '#D4784A');  // sunrise reflection
            wGrad.addColorStop(0.2, '#B86840');
            wGrad.addColorStop(0.5, '#5A7A8A');
            wGrad.addColorStop(1,   '#2A3A4A');
        } else {
            wGrad.addColorStop(0,   '#4A6A7A');
            wGrad.addColorStop(0.3, '#3A5A6A');
            wGrad.addColorStop(0.7, '#2A4050');
            wGrad.addColorStop(1,   '#1A2A38');
        }
        ctx.fillStyle = wGrad;
        ctx.fillRect(0, hor, W, H - hor);

        // ── Ripple lines ──
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        for (let r = 0; r < 8; r++) {
            const ry = hor + 20 + r * 30 + Math.sin(state.sceneTime * 0.8 + r) * 3;
            const rx = ((r * 180 - t * 0.3) % (W + 100)) - 50;
            ctx.beginPath();
            ctx.ellipse(rx + W*0.4, ry, 60 + r*15, 4, 0, 0, Math.PI*2);
            ctx.stroke();
        }

        // ── Shoreline / near bank ──
        ctx.fillStyle = '#3A4A2A';
        ctx.beginPath();
        ctx.moveTo(0, hor - 2);
        for (let px = 0; px <= W; px += 20) {
            ctx.lineTo(px, hor - 4 + Math.sin(px * 0.02 + state.sceneTime * 0.5) * 4);
        }
        ctx.lineTo(W, hor);
        ctx.lineTo(0, hor);
        ctx.closePath();
        ctx.fill();

        // ── Far shore + pine silhouette ──
        for (let i = 0; i < 18; i++) {
            const tx = ((i * 95 - t * 0.04) % (W + 95)) - 47;
            this._drawPineTree(ctx, tx, hor, 0.32, 0.08);
        }

        // ── Reed silhouettes (foreground) ──
        for (let i = 0; i < 12; i++) {
            const rx = ((i * 120 - t * 1.2) % (W + 120)) - 60;
            this._drawReed(ctx, rx, hor + 5, 0.6 + (i * 0.13) % 0.6);
        }

        // ── Distant mountains (Alps reflection at Grovelsjon) ──
        ctx.globalAlpha = 0.3;
        for (let i = 0; i < 5; i++) {
            const mx = ((i * 300 - t * 0.02) % (W + 300)) - 150;
            this._drawMountainSilhouette(ctx, mx, hor, 0.5 + (i*0.2)%0.5);
        }
        ctx.globalAlpha = 1;

        // ── Log raft (if afternoon) ──
        if (phase === 'afternoon') {
            const raftX = ((state.sceneTime * 12) % (W + 300)) - 150;
            this._drawRaft(ctx, raftX, hor + 30);
        }
    },

    _drawReed(ctx, x, groundY, scale) {
        const col = '#4A6A3A';
        ctx.fillStyle = col;
        for (let s = 0; s < 3; s++) {
            const sx = x + (s - 1) * 8 * scale;
            ctx.fillRect(sx - scale*2, groundY - 40*scale, scale*4, 40*scale);
            // Seed head
            ctx.fillStyle = '#6A5A2A';
            ctx.fillRect(sx - scale*3, groundY - 48*scale, scale*6, 10*scale);
            ctx.fillStyle = col;
        }
    },

    _drawRaft(ctx, x, y) {
        // Logs
        ctx.fillStyle = '#8A6A4A';
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(x + i * 18, y, 14, 50);
            ctx.fillStyle = '#6A4A2A';
            ctx.fillRect(x + i * 18, y, 14, 6);
            ctx.fillStyle = '#8A6A4A';
        }
        // Rope lashings
        ctx.fillStyle = '#2A1A0A';
        ctx.fillRect(x, y + 12, 5 * 18 + 14, 4);
        ctx.fillRect(x, y + 34, 5 * 18 + 14, 4);
        // Scout silhouette on raft
        ctx.fillStyle = '#1A1410';
        ctx.fillRect(x + 36, y - 28, 10, 28);
        ctx.beginPath();
        ctx.arc(x + 41, y - 34, 9, 0, Math.PI*2);
        ctx.fill();
    },

    // ══════════════════════════════════════════════════════════════
    //  MOUNTAIN SCENE
    // ══════════════════════════════════════════════════════════════
    renderMountain(ctx, state, W, H, phase) {
        const t   = state.travelOffset;
        const hor = H * 0.5;

        // ── Far mountains (snowy) ──
        ctx.globalAlpha = 1;
        for (let i = 0; i < 6; i++) {
            const mx = ((i * 240 - t * 0.03) % (W + 240)) - 120;
            this._drawMountainFull(ctx, mx, hor, 0.6 + (i * 0.15) % 0.5, true, phase);
        }

        // ── Mid-range mountains ──
        for (let i = 0; i < 4; i++) {
            const mx = ((i * 350 - t * 0.12) % (W + 350)) - 175;
            this._drawMountainFull(ctx, mx, hor + 20, 0.85 + (i * 0.1) % 0.3, false, phase);
        }

        // ── Alpine meadow (foreground) ──
        const meadow = ctx.createLinearGradient(0, hor + 20, 0, H);
        meadow.addColorStop(0,   '#3A5A2A');
        meadow.addColorStop(0.3, '#2A4A1A');
        meadow.addColorStop(1,   '#1A3010');
        ctx.fillStyle = meadow;
        ctx.beginPath();
        ctx.moveTo(0, hor + 20);
        for (let px = 0; px <= W; px += 30) {
            ctx.lineTo(px, hor + 15 + Math.sin(px * 0.015 + t * 0.01) * 8);
        }
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.fill();

        // ── Snow patches on ground ──
        for (let i = 0; i < 8; i++) {
            const sx = ((i * 170 - t * 0.5) % (W + 170)) - 85;
            ctx.fillStyle = 'rgba(220,235,245,0.6)';
            ctx.beginPath();
            ctx.ellipse(sx + 50, hor + 30 + (i*23)%30, 35 + (i*11)%30, 8, 0, 0, Math.PI*2);
            ctx.fill();
        }

        // ── Boulders ──
        for (let i = 0; i < 6; i++) {
            const bx = ((i * 220 - t * 0.7) % (W + 220)) - 110;
            const br = 12 + (i * 11) % 20;
            ctx.fillStyle = '#5A5A6A';
            ctx.beginPath();
            ctx.ellipse(bx + 60, hor + 40 + (i*19)%35, br, br * 0.6, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.fillStyle = '#4A4A5A';
            ctx.beginPath();
            ctx.ellipse(bx + 60 - br*0.3, hor + 40 + (i*19)%35 - br*0.1, br*0.4, br*0.25, -0.3, 0, Math.PI*2);
            ctx.fill();
        }

        // ── Foreground pine cluster ──
        for (let i = 0; i < 5; i++) {
            const tx = ((i * 240 - t * 1.1) % (W + 240)) - 120;
            this._drawPineTree(ctx, tx, hor + 25, 0.7, 0.45);
        }
    },

    _drawMountainFull(ctx, x, groundY, scale, snow, phase) {
        const w = 280 * scale;
        const h = 200 * scale;

        // Main body
        const mGrad = ctx.createLinearGradient(x + w/2, groundY - h, x + w, groundY);
        mGrad.addColorStop(0,   '#5A6A7A');
        mGrad.addColorStop(0.5, '#4A5A6A');
        mGrad.addColorStop(1,   '#3A4A5A');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.moveTo(x, groundY);
        ctx.lineTo(x + w * 0.18, groundY - h * 0.5);
        ctx.lineTo(x + w * 0.5,  groundY - h);
        ctx.lineTo(x + w * 0.82, groundY - h * 0.5);
        ctx.lineTo(x + w, groundY);
        ctx.closePath();
        ctx.fill();

        // Shadow side
        ctx.fillStyle = 'rgba(0,0,20,0.25)';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5,  groundY - h);
        ctx.lineTo(x + w * 0.82, groundY - h * 0.5);
        ctx.lineTo(x + w, groundY);
        ctx.lineTo(x + w * 0.55, groundY);
        ctx.closePath();
        ctx.fill();

        // Snow cap
        if (snow) {
            ctx.fillStyle = 'rgba(230,240,250,0.92)';
            ctx.beginPath();
            ctx.moveTo(x + w * 0.5,  groundY - h);
            ctx.lineTo(x + w * 0.34, groundY - h * 0.7);
            ctx.lineTo(x + w * 0.42, groundY - h * 0.62);
            ctx.lineTo(x + w * 0.58, groundY - h * 0.62);
            ctx.lineTo(x + w * 0.66, groundY - h * 0.7);
            ctx.closePath();
            ctx.fill();
        }
    },

    _drawMountainSilhouette(ctx, x, groundY, scale) {
        const w = 200 * scale, h = 80 * scale;
        ctx.fillStyle = '#2A3A4A';
        ctx.beginPath();
        ctx.moveTo(x, groundY);
        ctx.lineTo(x + w * 0.4, groundY - h);
        ctx.lineTo(x + w * 0.7, groundY - h * 0.6);
        ctx.lineTo(x + w, groundY);
        ctx.closePath();
        ctx.fill();
    },

    // ══════════════════════════════════════════════════════════════
    //  CAMP NIGHT SCENE — the centrepiece visual
    // ══════════════════════════════════════════════════════════════
    renderCampNight(ctx, state, W, H) {
        const t = state.sceneTime;

        // ── 1. Deep night sky ──
        const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
        sky.addColorStop(0,   '#02040E');
        sky.addColorStop(0.3, '#04081A');
        sky.addColorStop(0.6, '#060C22');
        sky.addColorStop(1,   '#0A1428');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H * 0.65);

        // ── 2. Stars ──
        const stars = this._getStars();
        stars.forEach(s => {
            const alpha = s.bright * (0.5 + 0.5 * Math.sin(t * s.twinkle + s.phase));
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(s.x * W, s.y * H * 0.62, s.size, s.size);
        });
        ctx.globalAlpha = 1;

        // ── 3. Northern lights hint ──
        const nl = ctx.createLinearGradient(0, H * 0.05, W, H * 0.3);
        const nlPhase = Math.sin(t * 0.2) * 0.5 + 0.5;
        nl.addColorStop(0,        'rgba(20,180,120,0)');
        nl.addColorStop(0.2 + nlPhase * 0.1, `rgba(40,200,140,${0.06 + nlPhase * 0.06})`);
        nl.addColorStop(0.5,      `rgba(60,160,200,${0.04 + nlPhase * 0.04})`);
        nl.addColorStop(1,        'rgba(80,60,180,0)');
        ctx.fillStyle = nl;
        ctx.fillRect(0, H * 0.02, W, H * 0.35);

        // ── 4. Moon ──
        const moonX = W * 0.8;
        const moonY = H * 0.12;
        const moonR = 22;
        const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, moonR * 4);
        moonGlow.addColorStop(0,   'rgba(220,230,200,0.3)');
        moonGlow.addColorStop(0.4, 'rgba(200,210,180,0.1)');
        moonGlow.addColorStop(1,   'rgba(180,190,160,0)');
        ctx.fillStyle = moonGlow;
        ctx.fillRect(moonX - moonR*4, moonY - moonR*4, moonR*8, moonR*8);
        ctx.fillStyle = '#E8EED4';
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        ctx.fill();
        // Craters
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        [[6, -4, 4], [-5, 6, 3], [2, 8, 2]].forEach(([cx,cy,cr]) => {
            ctx.beginPath();
            ctx.arc(moonX + cx, moonY + cy, cr, 0, Math.PI*2);
            ctx.fill();
        });

        // ── 5. Treeline silhouette (dark, behind fire glow) ──
        ctx.fillStyle = '#060C08';
        for (let i = 0; i < 22; i++) {
            const tx = i * (W / 20) - 20;
            const th = 80 + (i * 37) % 100;
            ctx.beginPath();
            ctx.moveTo(tx + 20, H * 0.6);
            ctx.lineTo(tx + 20, H * 0.6 - th);
            ctx.lineTo(tx + 20 + 12, H * 0.6 - th * 0.55);
            ctx.lineTo(tx + 20 + 6, H * 0.6 - th * 0.45);
            ctx.lineTo(tx + 20 + 18, H * 0.6 - th * 0.2);
            ctx.lineTo(tx + 40, H * 0.6);
            ctx.closePath();
            ctx.fill();
        }

        // ── 6. Ground (firelit) ──
        const ground = ctx.createLinearGradient(0, H * 0.6, 0, H);
        ground.addColorStop(0,   '#1E1208');
        ground.addColorStop(0.4, '#140C04');
        ground.addColorStop(1,   '#0A0602');
        ctx.fillStyle = ground;
        ctx.fillRect(0, H * 0.6, W, H * 0.4);

        // ── 7. Campfire GLOW on ground ──
        const fireX  = W * 0.5;
        const fireY  = H * 0.72;
        const flicker = 1 + Math.sin(t * 4.7) * 0.06 + Math.sin(t * 11.3) * 0.03;

        // Outer warm glow pool
        const glowPool = ctx.createRadialGradient(fireX, fireY, 0, fireX, fireY, 280 * flicker);
        glowPool.addColorStop(0,   'rgba(255, 120, 20, 0.28)');
        glowPool.addColorStop(0.3, 'rgba(220, 80, 10, 0.16)');
        glowPool.addColorStop(0.6, 'rgba(180, 50, 5, 0.07)');
        glowPool.addColorStop(1,   'rgba(100, 20, 0, 0)');
        ctx.fillStyle = glowPool;
        ctx.fillRect(fireX - 290, fireY - 200, 580, 400);

        // Ground light patch
        const groundLight = ctx.createRadialGradient(fireX, fireY + 30, 0, fireX, fireY + 30, 180);
        groundLight.addColorStop(0,   'rgba(255, 140, 30, 0.35)');
        groundLight.addColorStop(0.5, 'rgba(180, 80, 10, 0.12)');
        groundLight.addColorStop(1,   'rgba(100, 40, 0, 0)');
        ctx.fillStyle = groundLight;
        ctx.fillRect(fireX - 190, fireY, 380, H - fireY);

        // ── 8. Tent silhouettes ──
        this._drawTent(ctx, fireX - 260, H * 0.66, 1.0, t);
        this._drawTent(ctx, fireX + 180, H * 0.67, 0.85, t);
        this._drawTent(ctx, fireX - 360, H * 0.64, 0.7, t);

        // ── 9. Scout silhouettes around fire ──
        const scoutPositions = [
            { x: -120, y: 28, size: 1.0 },
            { x:  -70, y: 22, size: 0.9 },
            { x:   80, y: 25, size: 1.0 },
            { x:  130, y: 20, size: 0.85 },
            { x: -190, y: 18, size: 0.75 },
            { x:  190, y: 22, size: 0.8 },
        ];
        scoutPositions.forEach(sp => {
            this._drawScoutSilhouette(ctx, fireX + sp.x, fireY + sp.y, sp.size, t);
        });

        // ── 10. Stone ring / fire pit ──
        ctx.fillStyle = '#3A3028';
        ctx.beginPath();
        ctx.ellipse(fireX, fireY + 14, 36, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        // Individual stones
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            const sx = fireX + Math.cos(a) * 34;
            const sy = fireY + 14 + Math.sin(a) * 10;
            ctx.fillStyle = '#4A4038';
            ctx.beginPath();
            ctx.ellipse(sx, sy, 6, 5, a, 0, Math.PI*2);
            ctx.fill();
        }

        // ── 11. Logs ──
        ctx.fillStyle = '#3A2810';
        ctx.save();
        ctx.translate(fireX, fireY + 10);
        ctx.rotate(0.4);
        ctx.fillRect(-35, -4, 70, 8);
        ctx.rotate(-0.8);
        ctx.fillRect(-35, -4, 70, 8);
        ctx.restore();

        // ── 12. FIRE FLAMES ──
        this._drawCampfire(ctx, fireX, fireY, t, flicker);

        // ── 13. SPARKS (particles) ──
        this.renderCampSparks(ctx, state, fireX, fireY);

        // ── Vignette ──
        this.renderVignette(ctx, W, H);
    },

    _drawTent(ctx, x, y, scale, t) {
        const w = 120 * scale, h = 65 * scale;
        // Tent shadow / glow from fire (subtle warm tint on facing side)
        ctx.fillStyle = 'rgba(180,80,10,0.08)';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, y - h);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w * 0.5, y);
        ctx.closePath();
        ctx.fill();
        // Main tent body
        ctx.fillStyle = '#1A140A';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w * 0.5, y - h);
        ctx.lineTo(x + w, y);
        ctx.closePath();
        ctx.fill();
        // Tent facing side (darker)
        ctx.fillStyle = '#0E0A06';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, y - h);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w * 0.7, y - h * 0.15);
        ctx.closePath();
        ctx.fill();
        // Tent peg lines
        ctx.strokeStyle = 'rgba(80,60,30,0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 16 * scale, y + 10 * scale);
        ctx.moveTo(x + w, y);
        ctx.lineTo(x + w + 16 * scale, y + 10 * scale);
        ctx.stroke();
        // Door flap hint (warm glow inside)
        ctx.fillStyle = 'rgba(220,100,20,0.12)';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.4, y);
        ctx.lineTo(x + w * 0.5, y - h * 0.38);
        ctx.lineTo(x + w * 0.6, y);
        ctx.closePath();
        ctx.fill();
    },

    _drawScoutSilhouette(ctx, x, y, scale, t) {
        // Sitting scout silhouette (dark)
        ctx.fillStyle = '#0A0806';
        const s = scale;
        // Body
        ctx.beginPath();
        ctx.ellipse(x, y, 12*s, 18*s, 0, -Math.PI, 0);
        ctx.fill();
        // Head
        ctx.beginPath();
        ctx.arc(x, y - 20*s, 8*s, 0, Math.PI*2);
        ctx.fill();
        // Arm reaching toward fire
        ctx.lineWidth = 4 * s;
        ctx.strokeStyle = '#0A0806';
        ctx.beginPath();
        ctx.moveTo(x + 8*s, y - 8*s);
        ctx.quadraticCurveTo(x + 20*s, y - 4*s, x + 26*s, y - 2*s);
        ctx.stroke();
    },

    _drawCampfire(ctx, cx, cy, t, flicker) {
        // Multiple flame layers, each slightly different
        const flames = [
            { h: 60, w: 28, col1: '#FF2200', col2: '#FF6600', alpha: 0.9 },
            { h: 48, w: 22, col1: '#FF4400', col2: '#FFAA00', alpha: 0.8 },
            { h: 38, w: 16, col1: '#FF8800', col2: '#FFDD00', alpha: 0.75 },
            { h: 26, w: 10, col1: '#FFCC00', col2: '#FFFFFF', alpha: 0.6 },
        ];

        flames.forEach((fl, i) => {
            const wobble = Math.sin(t * (3 + i * 1.3) + i) * 5;
            const stretch = flicker * (1 + i * 0.08);
            const fh = fl.h * stretch;

            const grad = ctx.createRadialGradient(
                cx + wobble * 0.3, cy,
                0,
                cx + wobble * 0.3, cy - fh * 0.3,
                fh
            );
            grad.addColorStop(0,   fl.col2);
            grad.addColorStop(0.5, fl.col1);
            grad.addColorStop(1,   'rgba(200,0,0,0)');

            ctx.globalAlpha = fl.alpha;
            ctx.fillStyle = grad;

            // Flame shape (teardrop)
            ctx.beginPath();
            ctx.moveTo(cx - fl.w, cy);
            ctx.quadraticCurveTo(
                cx - fl.w * 1.2 + wobble, cy - fh * 0.6,
                cx + wobble, cy - fh
            );
            ctx.quadraticCurveTo(
                cx + fl.w * 1.2 + wobble, cy - fh * 0.6,
                cx + fl.w, cy
            );
            ctx.closePath();
            ctx.fill();
        });
        ctx.globalAlpha = 1;

        // Bright core
        const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 20);
        core.addColorStop(0,   'rgba(255,255,220,0.95)');
        core.addColorStop(0.4, 'rgba(255,200,80,0.6)');
        core.addColorStop(1,   'rgba(255,80,0,0)');
        ctx.fillStyle = core;
        ctx.fillRect(cx - 20, cy - 20, 40, 40);
    },

    renderCampSparks(ctx, state, fireX, fireY) {
        // Add new sparks
        if (Math.random() < 0.35) {
            const angle  = -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
            const speed  = 40 + Math.random() * 80;
            state.particles.push({
                x:    fireX + (Math.random() - 0.5) * 20,
                y:    fireY - 10,
                vx:   Math.cos(angle) * speed * (Math.random() < 0.5 ? -1 : 1) * 0.3,
                vy:   Math.sin(angle) * speed * (-1),
                life: 0.6 + Math.random() * 0.8,
                maxLife: 1.4,
                r: 1 + Math.random() * 1.5,
                col: Math.random() < 0.6 ? '#FFAA20' : '#FF6600',
            });
        }
    },

    // ══════════════════════════════════════════════════════════════
    //  WEATHER OVERLAY
    // ══════════════════════════════════════════════════════════════
    renderWeather(ctx, state, W, H) {
        if (state.weather === 'rain' || state.weather === 'storm') {
            ctx.strokeStyle = state.weather === 'storm'
                ? 'rgba(180,200,240,0.55)'
                : 'rgba(180,200,220,0.3)';
            ctx.lineWidth = 1;
            const drops = state.weather === 'storm' ? 180 : 90;
            for (let i = 0; i < drops; i++) {
                const rx = ((i * 137 + state.sceneTime * 200 * (1 + i * 0.01)) % (W + 100)) - 50;
                const ry = (i * 83  + state.sceneTime * 500 * (1 + i * 0.005)) % H;
                ctx.beginPath();
                ctx.moveTo(rx, ry);
                ctx.lineTo(rx - 4, ry + 16);
                ctx.stroke();
            }
            // Storm darkening
            if (state.weather === 'storm') {
                ctx.fillStyle = 'rgba(0,0,10,0.25)';
                ctx.fillRect(0, 0, W, H);
            }
        } else if (state.weather === 'snow') {
            ctx.fillStyle = 'rgba(240,245,255,0.7)';
            for (let i = 0; i < 80; i++) {
                const sx = ((i * 189 + state.sceneTime * 30 * (1 + i * 0.02)) % (W + 20)) - 10;
                const sy = (i * 127 + state.sceneTime * 60 * (1 + i * 0.01))  % H;
                ctx.beginPath();
                ctx.arc(sx, sy, 2 + (i * 0.07) % 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    },

    // ══════════════════════════════════════════════════════════════
    //  SCOUT ROSTER — distinctive looks for each named scout
    // ══════════════════════════════════════════════════════════════
    _scoutRoster: [
        { name:'Argali',  pack:'#66CC00', shirt:'#CC3333', pants:'#2A2420', skin:'#D4A574', hat:'#4A3A18', scale:1.0,  role:'lead'    }, // Lime pack, map-reader, slightly ahead
        { name:'Paka',    pack:'#CC3333', shirt:'#882222', pants:'#1A1210', skin:'#C49060', hat:'#3A2A10', scale:1.05, role:'leader'  }, // Red-on-red, stick
        { name:'Shikra',  pack:'#4466DD', shirt:'#CC3333', pants:'#2A2020', skin:'#D4A070', hat:'#4A3A18', scale:1.1,  role:'strong'  }, // Blue pack, tall
        { name:'Ocelot',    pack:'#FFCC00', shirt:'#CC3333', pants:'#2A2020', skin:'#D8B090', hat:'#4A3A18', scale:1.15, role:'giant'   }, // Yellow, biggest
        { name:'Kana',    pack:'#44AACC', shirt:'#CC3333', pants:'#2A2020', skin:'#C89060', hat:'#3A2A10', scale:0.95, role:'guitar'  }, // Teal pack
        { name:'Dingo',   pack:'#CC8844', shirt:'#CC3333', pants:'#2A2020', skin:'#D4A070', hat:'#4A3A18', scale:0.95, role:'writer'  }, // Orange pack
        { name:'Shikari', pack:'#AA6622', shirt:'#CC3333', pants:'#2A2020', skin:'#C89060', hat:'#3A2A10', scale:0.92, role:'clumsy'  }, // Brown pack
        { name:'Moustak',  pack:'#6644CC', shirt:'#CC3333', pants:'#2A2020', skin:'#D4A070', hat:'#3A2A10', scale:0.85, role:'small'   }, // Purple pack, smallest
    ],

    // ── Generic scout colors for the rest of the group ──
    _genericPacks: ['#4CAF50','#FF9800','#E91E63','#9C27B0','#00BCD4','#8BC34A','#FF5722','#607D8B'],

    // ══════════════════════════════════════════════════════════════
    //  RENDER SCOUTS — centered (world scrolls, scouts stay fixed)
    // ══════════════════════════════════════════════════════════════
    renderScoutsLine(ctx, state, W, H) {
        const t     = state.sceneTime;
        const phase = state.phase;

        if (phase === 'afternoon') {
            this._renderWalkingFormation(ctx, state, W, H, t);
        } else if (phase === 'morning') {
            this._renderGatheredFormation(ctx, state, W, H, t);
        }
        // camp phase handled entirely by renderCampNight
    },

    // ── Walking formation — scouts CENTERED, world scrolls past ──
    _renderWalkingFormation(ctx, state, W, H, t) {
        const groundY  = H * 0.67;
        const visible  = Math.min(state.scouts, 8);
        const roster   = this._scoutRoster;

        // Draw in REVERSE order so leftmost (lead) appears on top
        for (let i = visible - 1; i >= 0; i--) {
            const info = roster[i] || { pack: this._genericPacks[i % 8], shirt:'#CC3333', pants:'#2A2020', skin:'#D4A070', hat:'#4A3A18', scale: 0.9, role:'generic' };

            // Fixed x positions — NO travelOffset dependency
            // Spread from W*0.35 (lead) to W*0.65 (tail), staggered Y for depth
            const xFrac = 0.35 + (i / (visible - 1 || 1)) * 0.30;
            const baseX = W * xFrac;

            // Depth: scouts further right are further back, smaller
            const depthScale = 1.0 - (i / visible) * 0.25;

            // Walk bob
            const walkPhase  = t * 3.8 + i * 0.65;
            const bobY       = Math.sin(walkPhase) * 3 * depthScale;
            const lateralBob = Math.cos(walkPhase * 0.5 + i) * 1.5;

            const finalX = baseX + lateralBob;
            const finalY = groundY + bobY;

            // Dust puff under feet
            if (Math.abs(Math.sin(walkPhase)) > 0.95) {
                ctx.globalAlpha = 0.15;
                ctx.fillStyle = '#C4A870';
                ctx.beginPath();
                ctx.ellipse(finalX, finalY + 2, 8 * depthScale, 3 * depthScale, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            }

            this._drawScoutDetailed(ctx, finalX, finalY, t + i * 0.5, info, depthScale * info.scale, true);
        }

        // Remaining scouts (generic dots) for when there are more than 8 visible
        if (state.scouts > 8) {
            for (let i = 8; i < Math.min(state.scouts, 20); i++) {
                const xFrac = 0.60 + ((i - 8) / 12) * 0.20;
                const gx = W * xFrac + Math.sin(t * 2 + i) * 3;
                const gy = groundY + Math.sin(t * 3.5 + i * 0.9) * 2;
                const gs = 0.6 - ((i - 8) / 12) * 0.15;
                const packCol = this._genericPacks[i % 8];
                this._drawScoutDetailed(ctx, gx, gy, t + i * 0.3, {
                    pack: packCol, shirt: '#CC3333', pants: '#2A2020',
                    skin: '#D4A070', hat: '#4A3A18', scale: gs, role: 'generic'
                }, gs, true);
            }
        }
    },

    // ── Gathered formation — morning stop (city plaza / forest clearing) ──
    _renderGatheredFormation(ctx, state, W, H, t) {
        const groundY  = H * 0.65;
        const centerX  = W * 0.50;
        const visible  = Math.min(state.scouts, 8);
        const roster   = this._scoutRoster;

        // Scatter positions in a loose cluster
        const positions = [
            { dx: -80, dy:  0,  facing: 1,  sit: false },
            { dx:  -30, dy:  5,  facing: 1,  sit: true  },
            { dx:  20,  dy: -5,  facing: -1, sit: false },
            { dx:  70,  dy:  8,  facing: -1, sit: true  },
            { dx: -110, dy:  12, facing: 1,  sit: false },
            { dx:  110, dy:  4,  facing: -1, sit: false },
            { dx:  -55, dy:  10, facing: 1,  sit: true  },
            { dx:  50,  dy:  2,  facing: 1,  sit: false },
        ];

        // Idle breathing animation
        const breathe = Math.sin(t * 1.2) * 1.5;

        for (let i = 0; i < visible; i++) {
            const pos  = positions[i] || { dx: (i - 4) * 40, dy: 0, facing: 1, sit: false };
            const info = roster[i] || { pack: this._genericPacks[i % 8], shirt:'#CC3333', pants:'#2A2020', skin:'#D4A070', hat:'#4A3A18', scale: 0.9, role:'generic' };

            const sx = centerX + pos.dx;
            const sy = groundY + pos.dy + breathe * 0.3;

            // Shadow
            ctx.globalAlpha = 0.2;
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.ellipse(sx, groundY + pos.dy + 3, 16 * info.scale, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;

            this._drawScoutDetailed(ctx, sx, sy, t + i * 0.8, info, info.scale, false, pos.sit, pos.facing);
        }
    },

    // ── Detailed scout renderer (walk or idle) ────────────────────
    // walk=true: walking animation   sit=true: sitting pose   facing: 1=right, -1=left
    _drawScoutDetailed(ctx, x, y, t, info, scale = 1.0, walk = true, sit = false, facing = 1) {
        const S  = scale;
        const wp = walk ? t : 0;   // walk phase

        // ── Leg swing ──
        const legSwing = walk ? Math.sin(wp * 1.0) * 12 : 0;  // degrees-equivalent
        const legSwing2 = -legSwing;

        ctx.save();
        ctx.translate(x, y);

        // ── SHADOW ──
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(0, 2, 12 * S, 4 * S, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        if (sit) {
            this._drawScoutSitting(ctx, info, S, t);
        } else {
            this._drawScoutStanding(ctx, info, S, t, walk, legSwing, legSwing2, facing);
        }

        ctx.restore();
    },

    _drawScoutStanding(ctx, info, S, t, walk, legSwing, legSwing2, facing) {
        const wp = t;

        // ── LEGS ──
        const legColor = info.pants;

        // Back leg
        ctx.save();
        ctx.translate(facing * -3 * S, -8 * S);
        if (walk) ctx.rotate(legSwing2 * 0.022);
        ctx.fillStyle = legColor;
        ctx.fillRect(-4 * S, 0, 7 * S, 16 * S);
        // Boot
        ctx.fillStyle = '#2A1808';
        ctx.fillRect(-4 * S, 14 * S, 9 * S, 5 * S);
        ctx.restore();

        // Front leg
        ctx.save();
        ctx.translate(facing * 3 * S, -8 * S);
        if (walk) ctx.rotate(legSwing * 0.022);
        ctx.fillStyle = legColor;
        ctx.fillRect(-3 * S, 0, 7 * S, 16 * S);
        ctx.fillStyle = '#2A1808';
        ctx.fillRect(-3 * S, 14 * S, 9 * S, 5 * S);
        ctx.restore();

        // ── BACKPACK ──
        ctx.fillStyle = info.pack;
        ctx.fillRect(facing * -14 * S, -34 * S, 11 * S, 20 * S);
        // Pack detail lines
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = S;
        ctx.beginPath();
        ctx.moveTo(facing * -13 * S, -30 * S);
        ctx.lineTo(facing * -4 * S, -30 * S);
        ctx.stroke();

        // ── BODY / SHIRT ──
        ctx.fillStyle = info.shirt;
        ctx.fillRect(-7 * S, -34 * S, 14 * S, 20 * S);

        // Neckerchief / badge
        ctx.fillStyle = '#FF8C00';
        ctx.beginPath();
        ctx.moveTo(-6 * S, -34 * S);
        ctx.lineTo(0, -26 * S);
        ctx.lineTo(6 * S, -34 * S);
        ctx.closePath();
        ctx.fill();

        // ── ARMS ──
        const armSwing = walk ? Math.sin(wp * 1.0 + Math.PI) * 8 : 0;

        // Back arm
        ctx.save();
        ctx.translate(facing * -6 * S, -32 * S);
        if (walk) ctx.rotate(-armSwing * 0.025 * facing);
        ctx.fillStyle = info.shirt;
        ctx.fillRect(-3 * S, 0, 6 * S, 14 * S);
        // Hand
        ctx.fillStyle = info.skin;
        ctx.beginPath();
        ctx.arc(0, 14 * S, 3 * S, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Front arm
        ctx.save();
        ctx.translate(facing * 6 * S, -32 * S);
        if (walk) ctx.rotate(armSwing * 0.025 * facing);
        ctx.fillStyle = info.shirt;
        ctx.fillRect(-3 * S, 0, 6 * S, 14 * S);
        ctx.fillStyle = info.skin;
        ctx.beginPath();
        ctx.arc(0, 14 * S, 3 * S, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // ── HEAD (bob) ──
        const headBob = walk ? Math.abs(Math.sin(wp * 1.0)) * 1.5 : 0;
        ctx.fillStyle = info.skin;
        ctx.beginPath();
        ctx.ellipse(0, -(40 + headBob) * S, 7 * S, 7.5 * S, 0, 0, Math.PI * 2);
        ctx.fill();

        // Short hair (no hat — scouts wear no hats)
        ctx.fillStyle = info.hat; // hat colour reused as hair colour
        ctx.beginPath();
        ctx.ellipse(0, -(46 + headBob) * S, 7.5 * S, 4 * S, 0, Math.PI, 0);
        ctx.fill();
        // Hair sides
        ctx.fillRect(-7 * S, -(46 + headBob) * S, 4 * S, 4 * S);
        ctx.fillRect(3 * S,  -(46 + headBob) * S, 4 * S, 4 * S);

        // ── ROLE-SPECIFIC PROPS ──
        if (info.role === 'lead' || info.role === 'writer') {
            // Map / notebook in front hand
            ctx.fillStyle = '#F5E6C8';
            ctx.fillRect(facing * 7 * S, -28 * S, 8 * S, 6 * S);
            ctx.strokeStyle = '#8B6914';
            ctx.lineWidth = 0.5;
            ctx.strokeRect(facing * 7 * S, -28 * S, 8 * S, 6 * S);
        }
        if (info.role === 'leader') {
            // Walking staff
            ctx.strokeStyle = '#5A3A1A';
            ctx.lineWidth = 2 * S;
            ctx.beginPath();
            ctx.moveTo(facing * 10 * S, -26 * S);
            ctx.lineTo(facing * 14 * S, 4 * S);
            ctx.stroke();
        }
        if (info.role === 'guitar') {
            // Guitar strap hint on back
            ctx.strokeStyle = '#6A4A2A';
            ctx.lineWidth = 2 * S;
            ctx.beginPath();
            ctx.moveTo(facing * -12 * S, -32 * S);
            ctx.quadraticCurveTo(facing * 6 * S, -28 * S, facing * 8 * S, -16 * S);
            ctx.stroke();
        }
    },

    _drawScoutSitting(ctx, info, S, t) {
        // Simplified sitting silhouette
        const breathe = Math.sin(t * 1.2) * 0.5;

        // Pack propped up behind
        ctx.fillStyle = info.pack;
        ctx.fillRect(-15 * S, -(30 + breathe) * S, 10 * S, 18 * S);

        // Body
        ctx.fillStyle = info.shirt;
        ctx.fillRect(-6 * S, -(28 + breathe) * S, 12 * S, 16 * S);

        // Legs forward
        ctx.fillStyle = info.pants;
        ctx.fillRect(-8 * S, -(14 + breathe) * S, 16 * S, 8 * S);   // thighs
        ctx.fillRect(-5 * S, -(8 + breathe) * S, 6 * S, 12 * S);    // lower legs
        ctx.fillRect(2 * S,  -(8 + breathe) * S, 6 * S, 12 * S);

        // Head
        ctx.fillStyle = info.skin;
        ctx.beginPath();
        ctx.ellipse(0, -(36 + breathe) * S, 7 * S, 7.5 * S, 0, 0, Math.PI * 2);
        ctx.fill();

        // Short hair (no hat)
        ctx.fillStyle = info.hat;
        ctx.beginPath();
        ctx.ellipse(0, -(42 + breathe) * S, 7.5 * S, 4 * S, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(-7 * S, -(42 + breathe) * S, 4 * S, 4 * S);
        ctx.fillRect(3 * S,  -(42 + breathe) * S, 4 * S, 4 * S);
    },

    // ══════════════════════════════════════════════════════════════
    //  PARTICLES (sparks, etc.)
    // ══════════════════════════════════════════════════════════════
    renderParticles(ctx, state) {
        state.particles.forEach(p => {
            const alpha = p.life / (p.maxLife || 1);
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.fillStyle = p.col || '#FF8800';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r || 1.5, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    },

    // ══════════════════════════════════════════════════════════════
    //  BIRDS
    // ══════════════════════════════════════════════════════════════
    renderBirds(ctx, state, W, H) {
        ctx.strokeStyle = '#0A0810';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
            const bx = ((i * 280 - state.sceneTime * 35 + i * 70) % (W + 200)) - 100;
            const by = 55 + Math.sin(state.sceneTime * 1.5 + i * 1.1) * 18;
            const wing = Math.sin(state.sceneTime * 5 + i) * 6;
            ctx.beginPath();
            ctx.moveTo(bx - 10, by + wing);
            ctx.quadraticCurveTo(bx, by, bx + 10, by + wing);
            ctx.stroke();
        }
    },

    // ══════════════════════════════════════════════════════════════
    //  VIGNETTE (cinematic framing)
    // ══════════════════════════════════════════════════════════════
    renderVignette(ctx, W, H) {
        const vig = ctx.createRadialGradient(W/2, H/2, H*0.2, W/2, H/2, H*0.9);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.55)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);

        // Letterbox bars (cinematic crop)
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(0, 0, W, 2);
        ctx.fillRect(0, H - 2, W, 2);
    },
};
