/* ==========================================================================
   《와와의 얼음낚시》 Web Audio 레트로 인디 BGM & 펀치감 SFX 엔진
   - 타이틀 BGM / 얼음호수 대기 BGM / 2007 원작 감성 힘겨루기 BGM 루프
   - 얼음 파쇄 피치 변주 + 관통 콰지직 + 릴 소리 + 반격 PERFECT + 금관 팡파르
   ========================================================================== */
window.ICE_AUDIO = (function () {
  let ctx = null;
  let bgmVol = 0.35;
  let sfxVol = 0.65;
  let currentBgm = null;
  let bgmTimer = null;
  let stepIdx = 0;

  try {
    const bv = localStorage.getItem('wawa_ice_bgm');
    const sv = localStorage.getItem('wawa_ice_sfx');
    if (bv !== null) bgmVol = Math.max(0, Math.min(1, parseFloat(bv)));
    if (sv !== null) sfxVol = Math.max(0, Math.min(1, parseFloat(sv)));
  } catch {}

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    loadFightOriginal();
    loadReelSample();
    return ctx;
  }

  function tone(freq, dur, type = 'square', vol = 0.15, delay = 0, slideTo = null) {
    const c = ensure();
    if (!c || vol <= 0.001) return;
    const now = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, now);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(c.destination);
    o.start(now); o.stop(now + dur + 0.02);
  }

  function noise(dur, vol = 0.18, highpass = 600, delay = 0) {
    const c = ensure();
    if (!c || vol <= 0.001) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'highpass'; flt.frequency.value = highpass;
    const g = c.createGain();
    const now = c.currentTime + delay;
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start(now);
  }

  const BGM_PATTERNS = {
    title: {
      tempoMs: 260,
      melody: [523, 659, 784, 1046, 880, 784, 659, 587, 523, 587, 659, 784, 659, 0, 587, 0],
      bass:   [262, 0,   330, 0,    349, 0,   330, 0,   294, 0,   330, 0,   392, 0, 392, 0],
      wave: 'triangle'
    },
    calm: {
      tempoMs: 320,
      melody: [392, 0, 494, 587, 659, 0, 587, 494, 440, 0, 523, 587, 494, 0, 392, 0],
      bass:   [196, 0, 0, 247, 262, 0, 0, 196, 220, 0, 0, 262, 196, 0, 147, 0],
      wave: 'triangle'
    },
    // 2007 원작 힘겨루기 감성 하이템포 치프튠 루프
    fight: {
      tempoMs: 128,
      melody: [659, 784, 880, 784, 988, 880, 784, 659, 587, 659, 784, 988, 1046, 988, 880, 784],
      bass:   [165, 165, 220, 220, 196, 196, 147, 147, 165, 165, 220, 220, 262, 247, 220, 196],
      wave: 'square'
    }
  };

  let fightNodes = new Set();
  let fightMaster = null;

  function scheduleClassicFightRemaster() {
    const seq = window.ICE_CLASSIC_FIGHT_BGM;
    const c = ensure();
    if (!c || !seq || !seq.notes || !seq.notes.length) return false;
    if (currentBgm !== 'fight') return false;

    // Master bus: gentle warm low-shelf + dynamics compressor + volume control
    const master = c.createGain();
    master.gain.value = Math.max(0.0001, bgmVol * 0.42);
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.14;
    const warmEq = c.createBiquadFilter();
    warmEq.type = 'lowshelf';
    warmEq.frequency.value = 210;
    warmEq.gain.value = 3.5;
    master.connect(warmEq);
    warmEq.connect(comp);
    comp.connect(c.destination);
    fightMaster = master;

    // Shared noise buffer for crisp remastered percussion
    const noiseLen = Math.floor(c.sampleRate * 0.25);
    const noiseBuf = c.createBuffer(1, noiseLen, c.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;

    const now = c.currentTime + 0.04;
    for (let i = 0; i < seq.notes.length; i++) {
      const ev = seq.notes[i];
      const t = now + ev[0];
      const d = Math.max(0.035, Math.min(ev[1], 1.6));
      const n = ev[2];
      const vel = (ev[3] || 90) / 127;
      const ch = ev[4];

      if (ch === 9) {
        // Remastered drum kit (kick / snare / hi-hat / crash)
        if (n === 35 || n === 36) {
          // Punchy kick
          const o = c.createOscillator();
          const g = c.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(145, t);
          o.frequency.exponentialRampToValueAtTime(42, t + 0.09);
          g.gain.setValueAtTime(0.42 * vel, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
          o.connect(g); g.connect(master);
          o.start(t); o.stop(t + 0.12);
          fightNodes.add(o);
        } else if (n === 38 || n === 40) {
          // Crisp snare (body + filtered noise)
          const src = c.createBufferSource();
          src.buffer = noiseBuf;
          const bp = c.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8;
          const g = c.createGain();
          g.gain.setValueAtTime(0.28 * vel, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
          src.connect(bp); bp.connect(g); g.connect(master);
          src.start(t); src.stop(t + 0.12);
          fightNodes.add(src);
        } else {
          // Tight hi-hat or shimmering crash
          const isCrash = (n === 49 || n === 51 || n === 57);
          const hd = isCrash ? 0.22 : 0.045;
          const src = c.createBufferSource();
          src.buffer = noiseBuf;
          const hp = c.createBiquadFilter();
          hp.type = 'highpass'; hp.frequency.value = isCrash ? 4800 : 6500;
          const g = c.createGain();
          g.gain.setValueAtTime((isCrash ? 0.20 : 0.14) * vel, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + hd);
          src.connect(hp); hp.connect(g); g.connect(master);
          src.start(t); src.stop(t + hd + 0.01);
          fightNodes.add(src);
        }
        continue;
      }

      const freq = 440 * Math.pow(2, (n - 69) / 12);
      if (freq < 36 || freq > 6000) continue;

      const flt = c.createBiquadFilter();
      const g = c.createGain();
      const o = c.createOscillator();

      if (ch === 0 || ch === 2 || ch === 15) {
        // Program 33: Electric Bass — warm punchy low-pass saw + sub fullness
        o.type = ch === 0 ? 'sawtooth' : 'triangle';
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(ch === 0 ? 1100 : 750, t);
        flt.frequency.exponentialRampToValueAtTime(320, t + Math.min(d, 0.25));
        const amp = (ch === 0 ? 0.24 : 0.19) * vel;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.007);
        g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      } else if (ch === 4) {
        // Program 28: Lead / Muted Electric Guitar — bright biting pulse/saw lead
        o.type = 'sawtooth';
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(2800, t);
        flt.frequency.exponentialRampToValueAtTime(1100, t + d);
        const amp = 0.22 * vel;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      } else if (ch === 3) {
        // Program 89: Warm Synth Pad — lush filtered triangle/saw harmony
        o.type = 'triangle';
        flt.type = 'lowpass';
        flt.frequency.value = 1900;
        const amp = 0.16 * vel;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      } else {
        // Program 97 (ch 1): Retro Synth Soundtrack accent
        o.type = 'square';
        flt.type = 'lowpass';
        flt.frequency.value = 2200;
        const amp = 0.16 * vel;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      }

      o.frequency.setValueAtTime(freq, t);
      o.connect(flt); flt.connect(g); g.connect(master);
      o.start(t); o.stop(t + d + 0.02);
      fightNodes.add(o);
    }

    const loopMs = Math.max(1000, Math.round((seq.duration || 12.392) * 1000));
    bgmTimer = setTimeout(() => {
      if (currentBgm === 'fight') {
        fightNodes.clear();
        scheduleClassicFightRemaster();
      }
    }, loopMs);
    return true;
  }

  // ===== 힘싸움 BGM: 2007 원작 치프튠 원곡 (fight_bgm_original.wav, 1루프 12.642초 = 12.392초 + 원곡 루프 사이 0.25초 쉼) =====
  let fightOrigBuf = null;
  let fightOrigLoading = false;
  let fightOrigSrc = null;
  let fightOrigGain = null;

  function loadFightOriginal() {
    const c = ctx;
    if (!c || fightOrigBuf || fightOrigLoading) return;
    fightOrigLoading = true;
    fetch('assets/sfx/fight_bgm_original.wav?v=0.3.7')
      .then(r => r.arrayBuffer())
      .then(ab => c.decodeAudioData(ab))
      .then(buf => {
        fightOrigBuf = buf;
        fightOrigLoading = false;
        if (currentBgm === 'fight' && !fightOrigSrc) startFightOriginal();
      })
      .catch(() => { fightOrigLoading = false; });
  }

  function startFightOriginal() {
    const c = ensure();
    if (!c || !fightOrigBuf || currentBgm !== 'fight') return;
    stopFightOriginal();
    const src = c.createBufferSource();
    src.buffer = fightOrigBuf;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = fightOrigBuf.duration;
    const g = c.createGain();
    // 원곡 파일은 이미 마스터 처리된 음원이라 배경음 볼륨만 곱한다
    g.gain.value = Math.max(0.0001, bgmVol * 0.9);
    src.connect(g); g.connect(c.destination);
    src.start();
    fightOrigSrc = src;
    fightOrigGain = g;
  }

  function stopFightOriginal() {
    if (fightOrigSrc) { try { fightOrigSrc.stop(); } catch {} try { fightOrigSrc.disconnect(); } catch {} }
    if (fightOrigGain) { try { fightOrigGain.disconnect(); } catch {} }
    fightOrigSrc = null;
    fightOrigGain = null;
  }

  function playBgm(name) {
    if (currentBgm === name) return;
    stopBgm();
    if (name === 'fight') {
      currentBgm = 'fight';
      if (fightOrigBuf) startFightOriginal();
      else loadFightOriginal();
      return;
    }
    if (!BGM_PATTERNS[name]) return;
    currentBgm = name;
    stepIdx = 0;
    const pat = BGM_PATTERNS[name];
    function tick() {
      if (currentBgm !== name) return;
      if (bgmVol > 0.01 && ctx && ctx.state === 'running') {
        const m = pat.melody[stepIdx % pat.melody.length];
        const b = pat.bass[stepIdx % pat.bass.length];
        if (m) tone(m, pat.tempoMs / 1000 * 0.8, pat.wave, 0.09 * bgmVol);
        if (b) tone(b, pat.tempoMs / 1000 * 0.7, 'triangle', 0.08 * bgmVol);
      }
      stepIdx++;
      bgmTimer = setTimeout(tick, pat.tempoMs);
    }
    tick();
  }

  function stopBgm() {
    currentBgm = null;
    stopFightOriginal();
    if (bgmTimer) { clearTimeout(bgmTimer); bgmTimer = null; }
    for (const n of fightNodes) { try { n.stop(); } catch {} }
    fightNodes.clear();
    if (fightMaster) { try { fightMaster.disconnect(); } catch {} fightMaster = null; }
  }

  function sfx(name) {
    if (sfxVol <= 0.01) return;
    const v = sfxVol;
    switch (name) {
      case 'click':
        tone(760, 0.05, 'square', 0.09 * v, 0, 920);
        break;
      case 'ice_hit':
      case 'ice_stab': {
        // 찍기 도구 (포크·모종삽·곡괭이·얼음끌): 쩍! 퍽! 시원한 얼음 찍는 타격음
        const p = 0.88 + Math.random() * 0.28;
        noise(0.09, 0.26 * v, 1200);
        tone(380 * p, 0.06, 'square', 0.16 * v, 0, 120 * p);
        tone(180 * p, 0.08, 'triangle', 0.18 * v, 0.01, 70);
        break;
      }
      case 'ice_stab_crit':
        noise(0.15, 0.34 * v, 950);
        tone(620, 0.08, 'sawtooth', 0.20 * v, 0, 180);
        tone(1080, 0.11, 'square', 0.16 * v, 0.04, 1420);
        break;
      case 'ice_drill': {
        // 드릴 도구 (오거·전동 드릴·빙하 브레이커): 드르르륵 / 위이잉~ 고속 회전 + 얼음 갈리는 소리
        const p = 0.94 + Math.random() * 0.12;
        noise(0.24, 0.24 * v, 1750);
        noise(0.20, 0.16 * v, 850, 0.03);
        tone(175 * p, 0.24, 'sawtooth', 0.16 * v, 0, 260 * p);
        for (let k = 0; k < 5; k++) {
          tone((310 + k * 28) * p, 0.035, 'square', 0.09 * v, k * 0.042, (240 + k * 20) * p);
        }
        break;
      }
      case 'ice_drill_crit': {
        noise(0.30, 0.30 * v, 1900);
        tone(220, 0.28, 'sawtooth', 0.20 * v, 0, 420);
        for (let k = 0; k < 6; k++) {
          tone(380 + k * 45, 0.038, 'square', 0.11 * v, k * 0.04, 520 + k * 40);
        }
        tone(1180, 0.12, 'triangle', 0.15 * v, 0.12, 1560);
        break;
      }
      case 'ice_laser': {
        // 레이저 커터: 치이이익~ 고출력 열선 빔 + 얼음 증발음
        noise(0.24, 0.22 * v, 2800);
        tone(960, 0.22, 'sawtooth', 0.13 * v, 0, 1480);
        tone(480, 0.20, 'sine', 0.14 * v, 0.02, 720);
        break;
      }
      case 'ice_crit':
        noise(0.14, 0.30 * v, 900);
        tone(560, 0.08, 'sawtooth', 0.18 * v, 0, 220);
        tone(980, 0.10, 'square', 0.14 * v, 0.04, 1280);
        break;
      case 'ice_deflect':
        tone(1120, 0.14, 'square', 0.16 * v, 0, 620);
        tone(840, 0.10, 'triangle', 0.12 * v, 0.04, 420);
        break;
      case 'ice_break':
        noise(0.28, 0.36 * v, 400);
        tone(220, 0.18, 'sawtooth', 0.20 * v, 0, 65);
        noise(0.22, 0.24 * v, 1400, 0.10);
        tone(520, 0.12, 'triangle', 0.15 * v, 0.14, 780);
        break;
      case 'splash': {
        // 풍덩! 물속에 찌/미끼를 넣을 때 효과음
        noise(0.22, 0.30 * v, 650);
        tone(320, 0.14, 'sine', 0.20 * v, 0, 110);
        tone(480, 0.10, 'triangle', 0.14 * v, 0.05, 680);
        noise(0.16, 0.18 * v, 1500, 0.06);
        break;
      }
      case 'haul': {
        // 물보라와 함께 물고기 끌어올림!
        noise(0.28, 0.34 * v, 900);
        tone(260, 0.16, 'triangle', 0.18 * v, 0, 620);
        tone(540, 0.14, 'sine', 0.16 * v, 0.08, 880);
        break;
      }
      case 'nibble':
        // 물고기 툭툭 입질: 가볍고 맑은 수중 톡! 소리
        tone(340, 0.045, 'triangle', 0.13 * v, 0, 520);
        tone(460, 0.035, 'sine', 0.09 * v, 0.045, 320);
        break;
      case 'bite':
        tone(660, 0.08, 'square', 0.18 * v);
        tone(990, 0.14, 'square', 0.20 * v, 0.07);
        break;
      case 'reel':
        tone(420 + Math.random() * 140, 0.04, 'triangle', 0.07 * v, 0, 560);
        break;
      case 'counter_perfect':
      case 'counter_good':
        // 빼기 성공: 둔탁한 퍽 + 스턴 삐약삐약
        noise(0.07, 0.28 * v, 180);
        tone(150, 0.11, 'triangle', 0.26 * v, 0, 62);
        tone(92, 0.14, 'sine', 0.22 * v, 0.01, 48);
        tone(1480, 0.07, 'square', 0.13 * v, 0.10, 1960);
        tone(1320, 0.06, 'square', 0.11 * v, 0.18, 1760);
        tone(1540, 0.08, 'square', 0.12 * v, 0.26, 2050);
        break;
      case 'counter_bad':
        tone(240, 0.16, 'sawtooth', 0.20 * v, 0, 120);
        break;
      case 'skill':
        tone(523, 0.08, 'sawtooth', 0.16 * v, 0, 1046);
        tone(784, 0.12, 'square', 0.18 * v, 0.06, 1568);
        break;
      case 'catch':
        noise(0.18, 0.20 * v, 1200);
        tone(523, 0.10, 'square', 0.18 * v);
        tone(659, 0.10, 'square', 0.18 * v, 0.09);
        tone(784, 0.12, 'square', 0.18 * v, 0.18);
        tone(1046, 0.24, 'square', 0.22 * v, 0.28);
        break;
      case 'gold_crown':
        [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => {
          tone(f, i === 5 ? 0.42 : 0.11, 'square', 0.22 * v, i * 0.08);
        });
        break;
      case 'fail':
        tone(330, 0.14, 'sawtooth', 0.18 * v, 0, 220);
        tone(220, 0.26, 'sawtooth', 0.18 * v, 0.14, 110);
        break;
      case 'sleep':
        tone(440, 0.18, 'triangle', 0.15 * v);
        tone(392, 0.22, 'triangle', 0.14 * v, 0.20);
        tone(330, 0.30, 'triangle', 0.14 * v, 0.42);
        break;
    }
  }

  // ===== 연속 릴 소리 루프 =====
  // 'unspool' : 릴 푸는 소리 (줄 내리는 동안) — 낮고 부드러운 드르륵 + 가벼운 스르륵
  // 'wind'    : 릴 감는 소리 (힘겨루기 중 당기는 동안) — 높고 팽팽한 끼릭끼릭
  let loopKind = null;
  let loopTimer = null;
  let loopStep = 0;
  let loopWhir = null;

  function clickAt(when, freq, dur, type, vol, slideTo) {
    const c = ctx;
    if (!c || vol <= 0.001) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, when);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(c.destination);
    o.start(when); o.stop(when + dur + 0.02);
  }

  function startWhir(kind, v) {
    const c = ctx;
    if (!c) return;
    stopWhir();
    const len = Math.floor(c.sampleRate * 0.5);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf; src.loop = true;
    const flt = c.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = kind === 'wind' ? 2600 : 1300;
    flt.Q.value = kind === 'wind' ? 1.4 : 0.9;
    const g = c.createGain();
    const target = (kind === 'wind' ? 0.05 : 0.035) * v;
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.linearRampToValueAtTime(Math.max(0.0001, target), c.currentTime + 0.05);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start();
    loopWhir = { src, g };
  }

  function stopWhir() {
    if (!loopWhir || !ctx) { loopWhir = null; return; }
    const { src, g } = loopWhir;
    loopWhir = null;
    try {
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
      src.stop(ctx.currentTime + 0.06);
    } catch {}
  }

  function loopTick() {
    if (!loopKind) return;
    const c = ensure();
    const v = sfxVol;
    if (c && v > 0.01 && c.state === 'running') {
      const now = c.currentTime + 0.005;
      if (loopKind === 'unspool') {
        // 릴 푸는 소리: 낮은 딸깍 + 살짝 내려가는 꼬리, 두 박자 리듬
        const alt = loopStep % 2 === 0;
        clickAt(now, alt ? 520 : 430, 0.03, 'triangle', 0.16 * v, alt ? 300 : 250);
        if (loopStep % 4 === 3) clickAt(now + 0.02, 180, 0.05, 'sine', 0.10 * v, 120);
      } else {
        // 릴 감는 소리: 높고 단단한 끼릭 + 짧은 금속성 틱
        const alt = loopStep % 2 === 0;
        clickAt(now, alt ? 1480 : 1240, 0.022, 'square', 0.11 * v, alt ? 1900 : 1600);
        clickAt(now + 0.012, 2400, 0.012, 'triangle', 0.06 * v);
      }
    }
    loopStep++;
    loopTimer = setTimeout(loopTick, loopKind === 'unspool' ? 72 : 48);
  }

  // ===== 실제 릴 녹음 루프 (the_Carlos, https://freesound.org/s/706974/) =====
  let reelBuf = null;
  let reelLoading = false;
  let reelSrc = null;
  let reelGain = null;

  function loadReelSample() {
    const c = ctx;
    if (!c || reelBuf || reelLoading) return;
    reelLoading = true;
    fetch('assets/sfx/reel_carlos.mp3?v=0.3.7')
      .then(r => r.arrayBuffer())
      .then(ab => c.decodeAudioData(ab))
      .then(buf => {
        reelBuf = buf;
        reelLoading = false;
        if (loopKind && !reelSrc && sfxVol > 0.01) startReelSample(loopKind, sfxVol);
      })
      .catch(() => { reelLoading = false; });
  }

  function startReelSample(kind, v) {
    const c = ctx;
    if (!c || !reelBuf) return;
    stopReelSample();
    const src = c.createBufferSource();
    src.buffer = reelBuf;
    src.loop = true;
    // 감기는 조금 빠르고 높게, 푸는 건 조금 느리고 낮게
    src.playbackRate.value = kind === 'wind' ? 1.12 : 0.9;
    const g = c.createGain();
    const target = (kind === 'wind' ? 0.95 : 0.8) * v;
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.linearRampToValueAtTime(Math.max(0.0001, target), c.currentTime + 0.04);
    src.connect(g); g.connect(c.destination);
    src.start();
    reelSrc = src;
    reelGain = g;
  }

  function stopReelSample() {
    if (!reelSrc || !ctx) { reelSrc = null; reelGain = null; return; }
    const src = reelSrc, g = reelGain;
    reelSrc = null; reelGain = null;
    try {
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
      src.stop(ctx.currentTime + 0.07);
    } catch {}
  }

  function startLoop(kind) {
    if (kind !== 'unspool' && kind !== 'wind') return;
    if (loopKind === kind) return;
    stopLoop();
    const c = ensure();
    if (!c) return;
    loopKind = kind;
    loopStep = 0;
    if (sfxVol > 0.01) {
      if (reelBuf) startReelSample(kind, sfxVol);
      else {
        // 녹음 로딩 전에는 기존 합성 릴 소리로 잠깐 대체
        loadReelSample();
        startWhir(kind, sfxVol);
        loopTick();
      }
    }
  }

  function stopLoop(kind) {
    if (kind && loopKind !== kind) return;
    loopKind = null;
    if (loopTimer) { clearTimeout(loopTimer); loopTimer = null; }
    stopWhir();
    stopReelSample();
  }

  function getLoop() { return loopKind; }

  function setBgmVol(v) { bgmVol = Math.max(0, Math.min(1, v));
    if (fightOrigGain) fightOrigGain.gain.value = Math.max(0.0001, bgmVol * 0.9);
      if (fightMaster) fightMaster.gain.value = Math.max(0.0001, bgmVol * 0.42); try { localStorage.setItem('wawa_ice_bgm', bgmVol); } catch {} }
  function setSfxVol(v) { sfxVol = Math.max(0, Math.min(1, v));
    if (reelGain && loopKind) reelGain.gain.value = Math.max(0.0001, (loopKind === 'wind' ? 0.95 : 0.8) * sfxVol); try { localStorage.setItem('wawa_ice_sfx', sfxVol); } catch {} }
  function getBgmVol() { return bgmVol; }
  function getSfxVol() { return sfxVol; }


  let landingAudio = null;
  function playLandingSfx(grade) {
    if (sfxVol <= 0.01) return;
    const g = (grade === 'boss' || grade === 'big') ? grade : 'normal';
    try {
      if (landingAudio) { landingAudio.pause(); landingAudio.currentTime = 0; }
      const a = new Audio('assets/sfx/landing_' + g + '.mp3?v=0.3.5');
      a.volume = Math.max(0, Math.min(1, sfxVol * 0.92));
      landingAudio = a;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => sfx('haul'));
    } catch {
      sfx('haul');
    }
  }

  return { ensure, playBgm, stopBgm, sfx, playLandingSfx, startLoop, stopLoop, getLoop, setBgmVol, setSfxVol, getBgmVol, getSfxVol };
})();
