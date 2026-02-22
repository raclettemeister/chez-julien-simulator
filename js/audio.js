// ═══════════════════════════════════════════════════════════════════
// SWEDEN ODYSSEY — Procedural Ambient Audio
// Uses Web Audio API only — zero external files
// ═══════════════════════════════════════════════════════════════════

const Audio = (() => {
    let ctx = null;
    let masterGain = null;
    let currentMode = null;
    let nodes = {};   // active audio nodes
    let muted = false;

    // ── Init Web Audio ──────────────────────────────────────────────
    function ensureCtx() {
        if (ctx) return true;
        try {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
            masterGain = ctx.createGain();
            masterGain.gain.value = 0.35;
            masterGain.connect(ctx.destination);
            return true;
        } catch (e) {
            console.warn('Web Audio not available');
            return false;
        }
    }

    // ── White / Brown noise buffer ──────────────────────────────────
    function createNoiseBuffer(seconds = 2, brown = false) {
        if (!ensureCtx()) return null;
        const rate    = ctx.sampleRate;
        const length  = rate * seconds;
        const buffer  = ctx.createBuffer(1, length, rate);
        const data    = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            if (brown) {
                last = (last + 0.02 * white) / 1.02;
                data[i] = last * 3.5;
            } else {
                data[i] = white;
            }
        }
        return buffer;
    }

    // ── Low-frequency oscillator helper ────────────────────────────
    function lfo(freq, depth, targetParam) {
        if (!ensureCtx()) return null;
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        gain.gain.value     = depth;
        osc.connect(gain);
        gain.connect(targetParam);
        osc.start();
        return osc;
    }

    // ══════════════════════════════════════════════════════════════
    //  CAMPFIRE  — filtered brown noise + crackle
    // ══════════════════════════════════════════════════════════════
    function startCampfire() {
        if (!ensureCtx()) return {};
        const n = {};

        // Base rumble — brown noise through lowpass
        const buf    = createNoiseBuffer(3, true);
        if (!buf) return n;
        n.noiseSource = ctx.createBufferSource();
        n.noiseSource.buffer = buf;
        n.noiseSource.loop   = true;

        n.lpf = ctx.createBiquadFilter();
        n.lpf.type = 'lowpass';
        n.lpf.frequency.value = 700;
        n.lpf.Q.value = 0.8;

        n.fireGain = ctx.createGain();
        n.fireGain.gain.value = 0.18;

        // Slow volume LFO (fire breathing)
        n.flameLFO = lfo(0.3, 0.06, n.fireGain.gain);

        n.noiseSource.connect(n.lpf);
        n.lpf.connect(n.fireGain);
        n.fireGain.connect(masterGain);
        n.noiseSource.start();

        // Crackle — occasional sharp noise bursts
        n.crackleInterval = setInterval(() => {
            if (!ctx || muted) return;
            const crk    = ctx.createBufferSource();
            const crkBuf = createNoiseBuffer(0.05, false);
            if (!crkBuf) return;
            crk.buffer = crkBuf;

            const bpf = ctx.createBiquadFilter();
            bpf.type = 'bandpass';
            bpf.frequency.value = 2000 + Math.random() * 3000;
            bpf.Q.value = 3;

            const cGain = ctx.createGain();
            cGain.gain.setValueAtTime(0, ctx.currentTime);
            cGain.gain.linearRampToValueAtTime(0.08 * Math.random(), ctx.currentTime + 0.003);
            cGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04 + Math.random() * 0.06);

            crk.connect(bpf);
            bpf.connect(cGain);
            cGain.connect(masterGain);
            crk.start();
        }, 150 + Math.random() * 600);

        return n;
    }

    // ══════════════════════════════════════════════════════════════
    //  WIND  — filtered white noise with slow modulation
    // ══════════════════════════════════════════════════════════════
    function startWind(intensity = 0.5) {
        if (!ensureCtx()) return {};
        const n = {};

        const buf = createNoiseBuffer(4, false);
        if (!buf) return n;
        n.source = ctx.createBufferSource();
        n.source.buffer = buf;
        n.source.loop   = true;

        n.lpf = ctx.createBiquadFilter();
        n.lpf.type = 'bandpass';
        n.lpf.frequency.value = 400;
        n.lpf.Q.value = 0.6;

        n.hpf = ctx.createBiquadFilter();
        n.hpf.type = 'highpass';
        n.hpf.frequency.value = 80;

        n.windGain = ctx.createGain();
        n.windGain.gain.value = 0.08 * intensity;

        // Gust LFO
        n.gustLFO = lfo(0.07, 0.05 * intensity, n.windGain.gain);

        n.source.connect(n.lpf);
        n.lpf.connect(n.hpf);
        n.hpf.connect(n.windGain);
        n.windGain.connect(masterGain);
        n.source.start();

        return n;
    }

    // ══════════════════════════════════════════════════════════════
    //  BIRDS  — random chirp synthesis (morning only)
    // ══════════════════════════════════════════════════════════════
    function startBirds() {
        if (!ensureCtx()) return {};
        const n = {};

        n.birdInterval = setInterval(() => {
            if (!ctx || muted) return;
            if (Math.random() > 0.6) return;   // sparse

            const species = Math.floor(Math.random() * 3);
            const chirps  = 1 + Math.floor(Math.random() * 4);
            const baseFreq = [2200, 3100, 1800][species];

            for (let c = 0; c < chirps; c++) {
                const t      = ctx.currentTime + c * (0.08 + Math.random() * 0.12);
                const osc    = ctx.createOscillator();
                const gn     = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(baseFreq * (0.9 + Math.random() * 0.3), t);
                osc.frequency.exponentialRampToValueAtTime(
                    baseFreq * (1.1 + Math.random() * 0.5),
                    t + 0.06
                );

                gn.gain.setValueAtTime(0, t);
                gn.gain.linearRampToValueAtTime(0.04, t + 0.01);
                gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.1 + Math.random() * 0.08);

                osc.connect(gn);
                gn.connect(masterGain);
                osc.start(t);
                osc.stop(t + 0.2);
            }
        }, 800 + Math.random() * 2000);

        return n;
    }

    // ══════════════════════════════════════════════════════════════
    //  WATER  — lake ambience (ripple + subtle flow)
    // ══════════════════════════════════════════════════════════════
    function startWater() {
        if (!ensureCtx()) return {};
        const n = {};

        const buf = createNoiseBuffer(4, true);
        if (!buf) return n;
        n.source = ctx.createBufferSource();
        n.source.buffer = buf;
        n.source.loop   = true;

        n.lpf = ctx.createBiquadFilter();
        n.lpf.type = 'lowpass';
        n.lpf.frequency.value = 1200;

        n.wGain = ctx.createGain();
        n.wGain.gain.value = 0.1;

        n.rippleLFO = lfo(0.8, 0.03, n.wGain.gain);

        n.source.connect(n.lpf);
        n.lpf.connect(n.wGain);
        n.wGain.connect(masterGain);
        n.source.start();

        return n;
    }

    // ══════════════════════════════════════════════════════════════
    //  STOP all active nodes
    // ══════════════════════════════════════════════════════════════
    function stopAll() {
        Object.values(nodes).forEach(n => {
            if (!n) return;
            if (n.source)        { try { n.source.stop(); } catch(_) {} }
            if (n.noiseSource)   { try { n.noiseSource.stop(); } catch(_) {} }
            if (n.flameLFO)      { try { n.flameLFO.stop(); } catch(_) {} }
            if (n.gustLFO)       { try { n.gustLFO.stop(); } catch(_) {} }
            if (n.rippleLFO)     { try { n.rippleLFO.stop(); } catch(_) {} }
            if (n.crackleInterval) clearInterval(n.crackleInterval);
            if (n.birdInterval)    clearInterval(n.birdInterval);
        });
        nodes = {};
    }

    // ══════════════════════════════════════════════════════════════
    //  PUBLIC: start(mode)
    //  mode: 'morning' | 'travel' | 'camp' | 'lake' | 'mountain'
    // ══════════════════════════════════════════════════════════════
    function start(mode) {
        if (!ensureCtx()) return;
        if (muted) return;
        if (mode === currentMode) return;

        // Fade out current
        if (masterGain) {
            const now = ctx.currentTime;
            masterGain.gain.linearRampToValueAtTime(0, now + 0.8);
            setTimeout(() => {
                stopAll();
                masterGain.gain.value = 0;
                masterGain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 1);
                _startMode(mode);
            }, 800);
        } else {
            stopAll();
            _startMode(mode);
        }

        currentMode = mode;
    }

    function _startMode(mode) {
        switch (mode) {
            case 'morning':
                nodes.wind  = startWind(0.3);
                nodes.birds = startBirds();
                break;
            case 'travel':
                nodes.wind = startWind(0.6);
                break;
            case 'camp':
                nodes.fire = startCampfire();
                nodes.wind = startWind(0.2);
                break;
            case 'lake':
                nodes.water = startWater();
                nodes.wind  = startWind(0.3);
                nodes.birds = startBirds();
                break;
            case 'mountain':
                nodes.wind = startWind(0.8);
                break;
            case 'storm':
                nodes.wind = startWind(1.2);
                break;
            default:
                nodes.wind = startWind(0.3);
        }
    }

    // Toggle mute
    function toggleMute() {
        muted = !muted;
        if (!masterGain) return muted;
        masterGain.gain.value = muted ? 0 : 0.35;
        return muted;
    }

    // Volume control
    function setVolume(v) {
        if (!masterGain) return;
        masterGain.gain.value = Math.max(0, Math.min(1, v));
    }

    // Resume on user interaction (iOS / Chrome autoplay policy)
    function resume() {
        if (ctx && ctx.state === 'suspended') ctx.resume();
    }

    document.addEventListener('click', resume, { once: true });

    return { start, stop: stopAll, toggleMute, setVolume };
})();
