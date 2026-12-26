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

  function playBgm(name) {
    if (currentBgm === name) return;
    stopBgm();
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
    if (bgmTimer) { clearTimeout(bgmTimer); bgmTimer = null; }
  }

  function sfx(name) {
    if (sfxVol <= 0.01) return;
    const v = sfxVol;
    switch (name) {
      case 'click':
        tone(760, 0.05, 'square', 0.09 * v, 0, 920);
        break;
      case 'ice_hit': {
        const p = 0.85 + Math.random() * 0.35;
        noise(0.08, 0.22 * v, 1100);
        tone(340 * p, 0.07, 'square', 0.14 * v, 0, 140 * p);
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
      case 'bite':
        tone(660, 0.08, 'square', 0.18 * v);
        tone(990, 0.14, 'square', 0.20 * v, 0.07);
        break;
      case 'reel':
        tone(420 + Math.random() * 140, 0.04, 'triangle', 0.07 * v, 0, 560);
        break;
      case 'counter_perfect':
        tone(784, 0.08, 'square', 0.20 * v);
        tone(1046, 0.09, 'square', 0.22 * v, 0.06);
        tone(1568, 0.16, 'square', 0.22 * v, 0.12);
        break;
      case 'counter_good':
        tone(659, 0.08, 'square', 0.16 * v);
        tone(880, 0.12, 'square', 0.18 * v, 0.07);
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

  function setBgmVol(v) { bgmVol = Math.max(0, Math.min(1, v)); try { localStorage.setItem('wawa_ice_bgm', bgmVol); } catch {} }
  function setSfxVol(v) { sfxVol = Math.max(0, Math.min(1, v)); try { localStorage.setItem('wawa_ice_sfx', sfxVol); } catch {} }
  function getBgmVol() { return bgmVol; }
  function getSfxVol() { return sfxVol; }

  return { ensure, playBgm, stopBgm, sfx, setBgmVol, setSfxVol, getBgmVol, getSfxVol };
})();
