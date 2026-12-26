(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = 720, H = 1280;
  const DATA = window.WAWA_DATA;
  const AUDIO = window.WawaAudio;

  // ===== Language Setup (skill-036d5a6c: ?lang= + localStorage wawa_lang) =====
  const LANG_KEY = 'wawa_lang';
  const LANGS = ['ko', 'en', 'ja'];
  let LANG = 'ko';
  (function initLang() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      const saved = localStorage.getItem(LANG_KEY);
      if (LANGS.includes(q)) { LANG = q; localStorage.setItem(LANG_KEY, q); }
      else if (LANGS.includes(saved)) { LANG = saved; }
    } catch {}
    document.documentElement.lang = LANG;
    document.title = DATA.I18N[LANG].title;
  })();

  function setLang(l) {
    if (!LANGS.includes(l)) return;
    LANG = l;
    try { localStorage.setItem(LANG_KEY, l); } catch {}
    document.documentElement.lang = l;
    document.title = DATA.I18N[l].title;
  }
  const T = () => DATA.I18N[LANG];
  const L = (obj) => (typeof obj === 'string' ? obj : (obj && (obj[LANG] || obj.ko || obj.en)) || '');

  // ===== Vector Language Flags (Wawa Games Standard) =====
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawFlag(l, x, y, w, h) {
    ctx.save();
    rr(x, y, w, h, Math.max(2, h * 0.14));
    ctx.clip();
    if (l === 'ja') {
      ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#bc002d'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.3, 0, Math.PI * 2); ctx.fill();
    } else if (l === 'en') {
      const sh = h / 13;
      for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff'; ctx.fillRect(x, y + i * sh, w, sh + 0.4); }
      const cw = w * 0.42, ch = sh * 7;
      ctx.fillStyle = '#3c3b6e'; ctx.fillRect(x, y, cw, ch);
      ctx.fillStyle = '#fff';
      const sr = Math.max(0.6, h * 0.032);
      for (let r = 0; r < 5; r++) {
        const n = r % 2 === 0 ? 5 : 4;
        for (let k = 0; k < n; k++) {
          ctx.beginPath();
          ctx.arc(x + cw * ((k + 0.5 + (r % 2 ? 0.5 : 0)) / 5), y + ch * ((r + 0.5) / 5), sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h);
      const cx = x + w / 2, cy = y + h / 2, R = h * 0.25;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-Math.atan2(2, 3));
      ctx.fillStyle = '#cd2e3a'; ctx.beginPath(); ctx.arc(0, 0, R, Math.PI, 0, false); ctx.fill();
      ctx.fillStyle = '#0047a0'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI, false); ctx.fill();
      ctx.fillStyle = '#cd2e3a'; ctx.beginPath(); ctx.arc(-R / 2, 0, R / 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0047a0'; ctx.beginPath(); ctx.arc(R / 2, 0, R / 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    rr(x, y, w, h, Math.max(2, h * 0.14));
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  // ===== Responsive Resize =====
  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const scale = Math.min(vw / W, vh / H);
    canvas.style.width = Math.floor(W * scale) + 'px';
    canvas.style.height = Math.floor(H * scale) + 'px';
  }
  window.addEventListener('resize', resize);
  resize();

  // ===== Image Asset Preloader =====
  const IMGS = {};
  function loadImg(key, src) {
    const im = new Image();
    im.src = src;
    IMGS[key] = im;
  }
  loadImg('title_hero', 'assets/title_hero_v3.webp');
  loadImg('wawa_idle', 'assets/wawa_idle.png');
  loadImg('wawa_reel', 'assets/wawa_reel.png');
  loadImg('wawa_happy', 'assets/wawa_happy.png');
  for (const r of DATA.REGIONS) loadImg('bg_' + r.id, r.bg);
  for (const t of DATA.TOOLS) loadImg('tool_' + t.id, t.icon);
  for (const n of DATA.NPCS) loadImg('npc_' + n.id, n.img);
  for (const f of DATA.FISH) loadImg('fish_' + f.id, f.img);

  function imgReady(key) {
    const im = IMGS[key];
    return im && im.complete && im.naturalWidth > 0;
  }

  // ===== Save / Load =====
  const SAVE_KEY = 'wawa_icefishing_v3_save';
  function defaultSave() {
    return {
      gold: 80,
      lp: 0,
      exp: 0,
      rank: 0,
      region: 0,
      unlockedRegions: [true, false, false, false],
      warmth: 100,
      heaterSec: 0,
      toolIdx: 0,
      ownedTools: [true, false, false, false, false, false, false],
      toolDur: DATA.TOOLS[0].maxDur,
      rodIdx: 0,
      ownedRods: [true, false, false, false, false],
      lineIdx: 0,
      ownedLines: [true, false, false, false, false],
      baitIdx: 0,
      baits: [99, 0, 0, 0, 0, 0],
      foods: [1, 0, 0, 0],
      holes: [false, false, false],
      totalCatch: 0,
      feverProgress: 0,
      combo: 0,
      maxCombo: 0,
      holesDrilled: 0,
      perfectDrills: 0,
      releaseCount: 0,
      shinyCount: 0,
      bossCount: 0,
      maxCm: 0,
      speciesCount: {},
      dex: {},
      claimedQuests: {},
      prologueDone: false
    };
  }

  let hasSave = false;
  let save = defaultSave();
  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (raw && typeof raw.gold === 'number') {
        save = Object.assign(defaultSave(), raw);
        hasSave = true;
      }
    } catch {}
  }
  function writeSave() {
    hasSave = true;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
  }
  loadSave();

  // ===== Runtime State =====
  const S = {
    screen: 'title', // title | prologue | drill | play | fight
    modal: null,     // null | settings | howto | shop | quest | dex | region | catch | resetAsk
    paused: false,
    time: 0,
    prologueStep: 0,
    toast: null,     // { text, t, color }
    shake: 0,
    shopTab: 0,
    questNpcIdx: 0,
    dexPage: 0,
    // 3 Holes runtime state
    holes: [
      { state: 'empty', timer: 0, biteT: 0, bobPhase: 0 },
      { state: 'empty', timer: 0, biteT: 0, bobPhase: 1.7 },
      { state: 'empty', timer: 0, biteT: 0, bobPhase: 3.4 },
    ],
    // Drilling minigame state
    drill: {
      holeIdx: 0,
      progress: 0,
      maxProgress: 100,
      cursor: 0.5,
      dir: 1,
      speed: 1.15,
      sweetStart: 0.36,
      sweetEnd: 0.64,
      powerGlow: 0,
      swingT: 0,
      feedback: '',
      feedbackColor: '#ffe066',
      feedbackT: 0,
      doneT: 0,
    },
    // Fight state
    fight: {
      holeIdx: 0,
      fish: null,
      isShiny: false,
      isBoss: false,
      cm: 20,
      hp: 100,
      maxHp: 100,
      tension: 12,
      maxTension: 100,
      angry: false,
      angryT: 2.2,
      calmCd: 0,
      stunT: 0,
      taunt: '',
      tauntT: 0,
      fishShake: 0,
      reelAnim: 0,
    },
    // Catch Result state
    catchData: null,
    // Particles & Snow
    snow: Array.from({ length: 48 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 1.5 + Math.random() * 3.5, sp: 24 + Math.random() * 44, drift: Math.random() * 6.28
    })),
    particles: [],
    bubbles: Array.from({ length: 14 }, () => ({
      x: 90 + Math.random() * 540, y: 740 + Math.random() * 480, r: 4 + Math.random() * 8, sp: 30 + Math.random() * 40
    })),
    underFish: Array.from({ length: 5 }, (_, i) => ({
      x: 80 + i * 130, y: 860 + (i % 3) * 85, dir: i % 2 ? 1 : -1, sp: 38 + i * 11, sz: 22 + (i % 3) * 10
    })),
    clickZones: [],
  };

  function toast(text, color = '#ffe066') {
    S.toast = { text, t: 2.4, color };
  }

  function spawnParticles(x, y, color, count = 14, speed = 220) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 50 + Math.random() * speed;
      S.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        r: 3 + Math.random() * 5, color, life: 0.45 + Math.random() * 0.4, maxLife: 0.85
      });
    }
  }

  // ===== Helper Draw Utilities =====
  function txt(str, x, y, size, color = '#fff', align = 'center', baseline = 'middle', stroke = null, sw = 4) {
    ctx.font = `900 ${size}px 'Pretendard', 'Noto Sans KR', 'Noto Sans JP', sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (stroke) {
      ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke;
      ctx.lineWidth = sw;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function txtWrap(str, x, y, maxW, lineH, size, color = '#fff', align = 'left') {
    ctx.font = `700 ${size}px 'Pretendard', 'Noto Sans KR', 'Noto Sans JP', sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    ctx.fillStyle = color;
    const words = str.split('');
    let line = '', cy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i];
      if (ctx.measureText(test).width > maxW && line.length > 0) {
        ctx.fillText(line, x, cy);
        line = words[i];
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
  }

  function drawBtn(id, x, y, w, h, label, bg, border, textColor = '#fff', fontSize = 26, r = 18) {
    S.clickZones.push({ id, x, y, w, h });
    ctx.save();
    // Soft bottom bevel
    rr(x, y + 4, w, h, r);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fill();
    rr(x, y, w, h, r);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // Top gloss
    rr(x + 4, y + 3, w - 8, h * 0.36, Math.max(4, r - 4));
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fill();
    txt(label, x + w / 2, y + h / 2 + 1, fontSize, textColor, 'center', 'middle', 'rgba(0,0,0,0.45)', 3.5);
    ctx.restore();
  }

  function drawLangBar(cx, y) {
    const bw = 72, bh = 40, gap = 12;
    const total = bw * 3 + gap * 2;
    const sx = cx - total / 2;
    LANGS.forEach((l, i) => {
      const bx = sx + i * (bw + gap);
      const active = LANG === l;
      S.clickZones.push({ id: 'lang_' + l, x: bx, y, w: bw, h: bh });
      rr(bx, y, bw, bh, 11);
      ctx.fillStyle = active ? 'rgba(255, 224, 102, 0.96)' : 'rgba(10, 26, 48, 0.78)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fff' : 'rgba(180,225,255,0.5)';
      ctx.lineWidth = active ? 3 : 2;
      ctx.stroke();
      drawFlag(l, bx + 8, y + 9, 28, 20);
      txt(l.toUpperCase(), bx + 53, y + 21, 15, active ? '#132238' : '#e6f4ff', 'center', 'middle');
    });
  }

  // ===== Quest Evaluation =====
  function questProgress(q) {
    if (q.type === 'totalCatch') return save.totalCatch;
    if (q.type === 'species') return save.speciesCount[q.species] || 0;
    if (q.type === 'releaseCount') return save.releaseCount;
    if (q.type === 'maxCm') return save.maxCm;
    if (q.type === 'shinyCount') return save.shinyCount;
    if (q.type === 'dexCount') return Object.keys(save.dex).length;
    if (q.type === 'holesDrilled') return save.holesDrilled;
    if (q.type === 'perfectDrills') return save.perfectDrills;
    if (q.type === 'maxCombo') return save.maxCombo;
    if (q.type === 'toolTier') return save.ownedTools.lastIndexOf(true);
    if (q.type === 'bossCount') return save.bossCount;
    return 0;
  }

  function hasClaimableQuest() {
    for (const npc of DATA.NPCS) {
      for (const q of npc.quests) {
        if (!save.claimedQuests[q.id] && questProgress(q) >= q.target) return true;
      }
    }
    return false;
  }

  // ===== Game Flow Transitions =====
  function startNewGame() {
    save = defaultSave();
    writeSave();
    resetRuntimeHoles();
    S.modal = null;
    S.paused = false;
    S.prologueStep = 0;
    S.screen = 'prologue';
    AUDIO.playBgm('intro');
    AUDIO.playSfx('start');
  }

  function continueGame() {
    resetRuntimeHoles();
    S.modal = null;
    S.paused = false;
    if (!save.prologueDone) {
      S.prologueStep = 0;
      S.screen = 'prologue';
    } else if (!save.holes.some(Boolean)) {
      openDrill(0);
    } else {
      S.screen = 'play';
    }
    AUDIO.playBgm('intro');
    AUDIO.playSfx('select');
  }

  function resetRuntimeHoles() {
    for (const h of S.holes) {
      h.state = 'empty';
      h.timer = 0;
      h.biteT = 0;
    }
  }

  function openDrill(holeIdx) {
    const reg = DATA.REGIONS[save.region];
    const tool = DATA.TOOLS[save.toolIdx];
    if (save.toolDur <= 0) {
      if (tool.repairCost === 0) {
        save.toolDur = tool.maxDur;
        toast(T().repaired, '#70e000');
      } else {
        toast(T().drillBroken, '#ff5964');
        S.modal = 'shop';
        S.shopTab = 0;
        return;
      }
    }
    S.screen = 'drill';
    S.modal = null;
    S.drill.holeIdx = holeIdx;
    S.drill.progress = 0;
    S.drill.maxProgress = reg.iceMm * 10;
    S.drill.cursor = 0.2;
    S.drill.dir = 1;
    S.drill.speed = 1.05 + save.region * 0.22;
    const halfSweet = Math.max(0.09, 0.16 - save.region * 0.015 + Math.min(0.05, save.toolIdx * 0.008));
    S.drill.sweetStart = 0.5 - halfSweet;
    S.drill.sweetEnd = 0.5 + halfSweet;
    S.drill.swingT = 0;
    S.drill.feedback = '';
    S.drill.feedbackT = 0;
    S.drill.doneT = 0;
    AUDIO.playSfx('select');
  }

  function strikeIce() {
    const d = S.drill;
    if (d.doneT > 0) return;
    const tool = DATA.TOOLS[save.toolIdx];
    if (save.toolDur <= 0) {
      if (tool.repairCost === 0) {
        save.toolDur = tool.maxDur;
      } else {
        toast(T().drillBroken, '#ff5964');
        S.screen = 'play';
        S.modal = 'shop';
        S.shopTab = 0;
        return;
      }
    }
    d.swingT = 0.24;
    const inSweet = d.cursor >= d.sweetStart && d.cursor <= d.sweetEnd;
    const nearSweet = d.cursor >= d.sweetStart - 0.12 && d.cursor <= d.sweetEnd + 0.12;
    if (inSweet) {
      const dmg = Math.round((24 + tool.power * 18) * (1 + Math.random() * 0.15));
      d.progress = Math.min(d.maxProgress, d.progress + dmg);
      save.toolDur = Math.max(0, save.toolDur - 1);
      save.perfectDrills++;
      d.powerGlow = 1;
      d.feedback = T().drillCrit;
      d.feedbackColor = '#ffe066';
      d.feedbackT = 0.7;
      S.shake = 10;
      AUDIO.playSfx('tools', 0.9);
      spawnParticles(W / 2, 690, '#b8f2ff', 20, 260);
    } else if (nearSweet) {
      const dmg = Math.round(13 + tool.power * 10);
      d.progress = Math.min(d.maxProgress, d.progress + dmg);
      save.toolDur = Math.max(0, save.toolDur - 1);
      d.powerGlow = 0.55;
      d.feedback = T().drillGood;
      d.feedbackColor = '#70e000';
      d.feedbackT = 0.6;
      S.shake = 5;
      AUDIO.playSfx('tools', 0.65);
      spawnParticles(W / 2, 690, '#e0f7ff', 10, 160);
    } else {
      save.toolDur = Math.max(0, save.toolDur - 2);
      d.feedback = T().drillMiss;
      d.feedbackColor = '#ff5964';
      d.feedbackT = 0.65;
      S.shake = 6;
      AUDIO.playSfx('mistake', 0.8);
      spawnParticles(W / 2, 690, '#ff8fa3', 8, 120);
    }

    if (d.progress >= d.maxProgress) {
      d.doneT = 0.85;
      save.holes[d.holeIdx] = true;
      save.holesDrilled++;
      writeSave();
      AUDIO.playJingle('success');
      spawnParticles(W / 2, 700, '#63d9ff', 30, 320);
      toast(T().drillDone, '#70e000');
    }
  }

  function castHole(idx) {
    if (!save.holes[idx]) {
      openDrill(idx);
      return;
    }
    const h = S.holes[idx];
    if (h.state === 'empty') {
      // Ensure bait available (fallback to free bait0)
      if (save.baitIdx > 0 && (save.baits[save.baitIdx] || 0) <= 0) save.baitIdx = 0;
      if (save.baitIdx > 0) save.baits[save.baitIdx]--;
      const bait = DATA.BAITS[save.baitIdx];
      h.state = 'waiting';
      h.timer = Math.max(1.2, (2.2 + Math.random() * 3.0) / bait.biteBoost);
      AUDIO.playSfx('move', 0.8);
      const hx = holeCenterX(idx), hy = 900;
      spawnParticles(hx, hy, '#90e0ef', 10, 130);
    } else if (h.state === 'biting') {
      startFight(idx);
    } else if (h.state === 'waiting') {
      // Recall bobber
      h.state = 'empty';
      AUDIO.playSfx('select', 0.5);
    }
  }

  function pickFish() {
    const bait = DATA.BAITS[save.baitIdx];
    const lpBonus = Math.min(0.35, save.lp * 0.012);
    // Every 10th catch = guaranteed FEVER Jackpot Boss!
    const isFeverBoss = save.feverProgress >= 9 || Math.random() < (0.03 + lpBonus * 0.25) * bait.rareBoost * 0.5;
    if (isFeverBoss) {
      const bosses = DATA.FISH.filter(f => f.rarity === 'jackpot');
      const boss = bosses[Math.floor(Math.random() * bosses.length)];
      return { fish: boss, isShiny: false, isBoss: true };
    }
    const pool = DATA.FISH.filter(f => f.region === save.region);
    const weights = pool.map(f => {
      if (f.rarity === 'common') return 42;
      if (f.rarity === 'uncommon') return 26 * bait.rareBoost;
      if (f.rarity === 'rare') return 13 * bait.rareBoost * (1 + lpBonus);
      return 6 * bait.rareBoost * (1 + lpBonus * 1.5);
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum;
    let chosen = pool[0];
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) { chosen = pool[i]; break; }
    }
    const shinyChance = Math.min(0.32, (0.07 + lpBonus * 0.4) * (bait.id === 'bait4' ? 2.2 : 1));
    const isShiny = Math.random() < shinyChance;
    return { fish: chosen, isShiny, isBoss: false };
  }

  function startFight(holeIdx) {
    const { fish, isShiny, isBoss } = pickFish();
    const line = DATA.LINES[save.lineIdx];
    const cm = Math.round(fish.minCm + Math.random() * (fish.maxCm - fish.minCm) * (isShiny ? 1.15 : 1));
    S.holes[holeIdx].state = 'empty';
    S.screen = 'fight';
    S.modal = null;
    S.fight = {
      holeIdx,
      fish,
      isShiny,
      isBoss,
      cm,
      hp: Math.round(fish.hp * (isShiny ? 1.15 : 1)),
      maxHp: Math.round(fish.hp * (isShiny ? 1.15 : 1)),
      tension: 16,
      maxTension: line.maxTension,
      angry: false,
      angryT: 1.8 + Math.random() * 1.2,
      calmCd: 0,
      stunT: 0,
      taunt: pickTaunt(fish),
      tauntT: 1.8,
      fishShake: 0,
      reelAnim: 0,
    };
    AUDIO.playSfx('float', 0.95);
    AUDIO.playBgm('fight');
    spawnParticles(W / 2, 620, isBoss ? '#ffe066' : '#63d9ff', 24, 280);
  }

  function pickTaunt(fish) {
    const arr = (fish.taunts && (fish.taunts[LANG] || fish.taunts.ko)) || ['...'];
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function reelTap() {
    const f = S.fight;
    if (S.screen !== 'fight' || !f.fish) return;
    const rod = DATA.RODS[save.rodIdx];
    const coldPenalty = save.warmth < 20 ? 0.72 : 1.0;
    const dmg = Math.round((13 + rod.power * 10) * coldPenalty * (f.stunT > 0 ? 1.35 : 1));
    f.hp = Math.max(0, f.hp - dmg);
    const tensAdd = f.angry ? (20 + save.region * 3) : (6.5 + save.region * 1.2);
    f.tension = Math.min(f.maxTension + 10, f.tension + tensAdd);
    f.fishShake = 1;
    f.reelAnim = 0.22;
    S.shake = f.angry ? 9 : 4;
    AUDIO.playSfx(f.angry ? 'error' : 'move', f.angry ? 0.65 : 0.7);
    spawnParticles(W / 2 + (Math.random() - 0.5) * 120, 560, f.angry ? '#ff5964' : '#90e0ef', 7, 170);

    if (f.tension >= f.maxTension) {
      failFight(T().fightSnap);
      return;
    }
    if (f.hp <= 0) {
      winFight();
    }
  }

  function useCalmSkill() {
    const f = S.fight;
    if (S.screen !== 'fight' || f.calmCd > 0) return;
    f.tension = Math.max(0, f.tension - f.maxTension * 0.45);
    f.angry = false;
    f.stunT = 2.0;
    f.calmCd = 5.5;
    AUDIO.playSfx('bird', 0.85);
    spawnParticles(W / 2, 540, '#70e000', 22, 240);
  }

  function failFight(reason) {
    save.combo = 0;
    writeSave();
    S.screen = 'play';
    AUDIO.playJingle('lose');
    AUDIO.playBgm('intro');
    toast(reason, '#ff5964');
  }

  function winFight() {
    const f = S.fight;
    const fish = f.fish;
    const sizeBonus = 0.85 + 0.35 * ((f.cm - fish.minCm) / Math.max(1, fish.maxCm - fish.minCm));
    const goldVal = Math.round(fish.gold * sizeBonus * (f.isShiny ? 2.5 : 1));
    const lpVal = f.isBoss ? 8 : f.isShiny ? 5 : fish.rarity === 'epic' ? 4 : fish.rarity === 'rare' ? 3 : 1;
    const isNew = !save.dex[fish.id];

    // Record stats
    save.totalCatch++;
    save.combo++;
    if (save.combo > save.maxCombo) save.maxCombo = save.combo;
    if (f.cm > save.maxCm) save.maxCm = f.cm;
    if (f.isShiny) save.shinyCount++;
    if (f.isBoss) { save.bossCount++; save.feverProgress = 0; }
    else { save.feverProgress = Math.min(9, save.feverProgress + 1); }
    save.speciesCount[fish.id] = (save.speciesCount[fish.id] || 0) + 1;
    const prev = save.dex[fish.id] || { count: 0, maxCm: 0, shiny: false };
    save.dex[fish.id] = { count: prev.count + 1, maxCm: Math.max(prev.maxCm, f.cm), shiny: prev.shiny || f.isShiny };

    // EXP & Rank up
    const expGain = Math.round(15 + fish.gold * 0.12);
    save.exp += expGain;
    const thresholds = [0, 80, 240, 550, 1100, 2200, 4200];
    let rankUp = false;
    while (save.rank < thresholds.length - 1 && save.exp >= thresholds[save.rank + 1]) {
      save.rank++;
      rankUp = true;
    }

    S.catchData = { fish, cm: f.cm, isShiny: f.isShiny, isBoss: f.isBoss, isNew, goldVal, lpVal, rankUp };
    S.screen = 'play';
    S.modal = 'catch';
    writeSave();
    AUDIO.playJingle(rankUp ? 'levelup' : 'win');
    AUDIO.playBgm('intro');
    spawnParticles(W / 2, 520, f.isBoss || f.isShiny ? '#ffe066' : '#70e000', 34, 300);
    if (hasClaimableQuest()) toast(T().questToast, '#ffe066');
  }

  function finishCatch(release) {
    const cd = S.catchData;
    if (!cd) return;
    if (release) {
      save.lp += cd.lpVal;
      save.releaseCount++;
      AUDIO.playSfx('float', 0.8);
      toast(`+ ${cd.lpVal} LP!`, '#70e000');
    } else {
      save.gold += cd.goldVal;
      AUDIO.playSfx('yum', 0.85);
      toast(`+ ${cd.goldVal} G!`, '#ffe066');
    }
    S.catchData = null;
    S.modal = null;
    writeSave();
  }

  // ===== Update Loop =====
  function update(dt) {
    S.time += dt;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 32);
    if (S.toast) { S.toast.t -= dt; if (S.toast.t <= 0) S.toast = null; }

    // Snow & bubbles
    for (const s of S.snow) {
      s.y += s.sp * dt;
      s.x += Math.sin(S.time * 1.4 + s.drift) * 18 * dt;
      if (s.y > H) { s.y = -6; s.x = Math.random() * W; }
    }
    for (const b of S.bubbles) {
      b.y -= b.sp * dt;
      if (b.y < 710) { b.y = 1230; b.x = 90 + Math.random() * 540; }
    }
    for (const u of S.underFish) {
      u.x += u.dir * u.sp * dt;
      if (u.x > W - 50) u.dir = -1;
      if (u.x < 50) u.dir = 1;
    }
    for (let i = S.particles.length - 1; i >= 0; i--) {
      const p = S.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt;
      p.life -= dt;
      if (p.life <= 0) S.particles.splice(i, 1);
    }

    if (S.paused || S.modal) return;

    // Warmth drain during active play/drill
    if (S.screen === 'play' || S.screen === 'drill') {
      if (save.heaterSec > 0) {
        save.heaterSec = Math.max(0, save.heaterSec - dt);
      } else {
        const reg = DATA.REGIONS[save.region];
        save.warmth = Math.max(0, save.warmth - reg.coldRate * dt);
      }
    }

    // Drilling update
    if (S.screen === 'drill') {
      const d = S.drill;
      if (d.swingT > 0) d.swingT = Math.max(0, d.swingT - dt);
      if (d.powerGlow > 0) d.powerGlow = Math.max(0, d.powerGlow - dt * 2.5);
      if (d.feedbackT > 0) d.feedbackT = Math.max(0, d.feedbackT - dt);
      if (d.doneT > 0) {
        d.doneT -= dt;
        if (d.doneT <= 0) { S.screen = 'play'; }
      } else {
        d.cursor += d.dir * d.speed * dt;
        if (d.cursor >= 1) { d.cursor = 1; d.dir = -1; }
        if (d.cursor <= 0) { d.cursor = 0; d.dir = 1; }
      }
    }

    // 3-Bobber Fishing update
    if (S.screen === 'play') {
      S.holes.forEach((h, i) => {
        if (!save.holes[i]) return;
        h.bobPhase += dt * (h.state === 'biting' ? 16 : 3.2);
        if (h.state === 'waiting') {
          h.timer -= dt;
          if (h.timer <= 0) {
            h.state = 'biting';
            h.biteT = 4.5;
            AUDIO.playSfx('float', 0.9);
            spawnParticles(holeCenterX(i), 900, '#ffe066', 14, 180);
          }
        } else if (h.state === 'biting') {
          h.biteT -= dt;
          if (h.biteT <= 0) {
            h.state = 'empty';
            AUDIO.playSfx('mistake', 0.5);
          }
        }
      });
    }

    // Tug-of-War Fight update
    if (S.screen === 'fight' && S.fight.fish) {
      const f = S.fight;
      const line = DATA.LINES[save.lineIdx];
      if (f.fishShake > 0) f.fishShake = Math.max(0, f.fishShake - dt * 4);
      if (f.reelAnim > 0) f.reelAnim = Math.max(0, f.reelAnim - dt);
      if (f.calmCd > 0) f.calmCd = Math.max(0, f.calmCd - dt);
      if (f.stunT > 0) {
        f.stunT = Math.max(0, f.stunT - dt);
        f.angry = false;
      } else {
        f.angryT -= dt;
        if (f.angryT <= 0) {
          f.angry = !f.angry;
          f.angryT = f.angry ? (1.2 + Math.random() * 1.1) : (1.7 + Math.random() * 1.4);
          if (f.angry) {
            f.taunt = pickTaunt(f.fish);
            f.tauntT = 2.0;
            AUDIO.playSfx('gas', 0.55);
          }
        }
      }
      f.tauntT -= dt;
      if (f.tauntT <= 0) {
        f.taunt = pickTaunt(f.fish);
        f.tauntT = 2.1;
      }
      // Natural tension cool-down + slow HP regen if player pauses too long
      const cool = (f.angry ? 12 : 24) * line.decay;
      f.tension = Math.max(0, f.tension - cool * dt);
      if (!f.angry && f.stunT <= 0) {
        f.hp = Math.min(f.maxHp, f.hp + (4 + save.region * 2.5) * dt);
      }
    }
  }

  function holeCenterX(i) { return 145 + i * 215; }

  // ===== Render Screens =====
  function render() {
    S.clickZones = [];
    ctx.save();
    if (S.shake > 0) {
      ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
    }

    if (S.screen === 'title') drawTitle();
    else if (S.screen === 'prologue') drawPrologue();
    else if (S.screen === 'drill') drawDrill();
    else if (S.screen === 'play') drawPlay();
    else if (S.screen === 'fight') drawFight();

    // Snow overlay
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (const s of S.snow) {
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }

    // Particles
    for (const p of S.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Modals
    if (S.paused) drawPauseModal();
    else if (S.modal === 'settings') drawSettingsModal();
    else if (S.modal === 'howto') drawHowtoModal();
    else if (S.modal === 'resetAsk') drawResetModal();
    else if (S.modal === 'shop') drawShopModal();
    else if (S.modal === 'quest') drawQuestModal();
    else if (S.modal === 'dex') drawDexModal();
    else if (S.modal === 'region') drawRegionModal();
    else if (S.modal === 'catch') drawCatchModal();

    // Toast banner
    if (S.toast) {
      const a = Math.min(1, S.toast.t * 2);
      ctx.save();
      ctx.globalAlpha = a;
      rr(70, 132, W - 140, 56, 28);
      ctx.fillStyle = 'rgba(10, 22, 40, 0.92)';
      ctx.fill();
      ctx.strokeStyle = S.toast.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      txt(S.toast.text, W / 2, 161, 22, S.toast.color, 'center', 'middle');
      ctx.restore();
    }

    ctx.restore();
  }

  function drawTitle() {
    if (imgReady('title_hero')) {
      ctx.drawImage(IMGS.title_hero, 0, 0, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1e88e5'); g.addColorStop(1, '#0d3b66');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    // Soft gradient at top & bottom for crisp legibility
    const topG = ctx.createLinearGradient(0, 0, 0, 310);
    topG.addColorStop(0, 'rgba(6,24,48,0.68)'); topG.addColorStop(1, 'rgba(6,24,48,0)');
    ctx.fillStyle = topG; ctx.fillRect(0, 0, W, 310);
    const botG = ctx.createLinearGradient(0, 840, 0, H);
    botG.addColorStop(0, 'rgba(6,24,48,0)'); botG.addColorStop(1, 'rgba(6,24,48,0.88)');
    ctx.fillStyle = botG; ctx.fillRect(0, 840, W, H - 840);

    // Title Logo Badge
    const bob = Math.sin(S.time * 2.4) * 5;
    txt(T().title, W / 2, 128 + bob, 62, '#ffe066', 'center', 'middle', '#0c2340', 12);
    rr(148, 174 + bob, W - 296, 44, 22);
    ctx.fillStyle = 'rgba(12, 35, 64, 0.85)'; ctx.fill();
    ctx.strokeStyle = '#7bdff2'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(T().subtitle, W / 2, 197 + bob, 22, '#e0f7ff', 'center', 'middle');

    // Language Flags Bar
    drawLangBar(W / 2, 238);

    // Main CTA Buttons
    if (hasSave) {
      drawBtn('continue', 130, 916, 460, 74, '▶ ' + T().continueBtn, '#2ec4b6', '#cbf3f0', '#fff', 30, 22);
      drawBtn('newgame', 130, 1004, 222, 62, '🔄 ' + T().newGameBtn, '#ff9f1c', '#ffe8b6', '#fff', 22, 18);
      drawBtn('howto', 368, 1004, 222, 62, '📖 ' + T().howToBtn, '#3a86ff', '#bde0fe', '#fff', 22, 18);
    } else {
      drawBtn('start', 130, 926, 460, 78, '🎣 ' + T().startBtn, '#2ec4b6', '#cbf3f0', '#fff', 32, 24);
      drawBtn('howto', 130, 1018, 460, 60, '📖 ' + T().howToBtn, '#3a86ff', '#bde0fe', '#fff', 24, 18);
    }
    drawBtn('settings', 130, 1084, 222, 58, '⚙ ' + T().settingsBtn, '#334e68', '#9fb3c8', '#fff', 22, 16);
    drawBtn('hub', 368, 1084, 222, 58, T().hubBtn, '#243b53', '#9fb3c8', '#fff', 22, 16);

    txt('2007 Original BGM × Wawa Games Style', W / 2, 1185, 16, 'rgba(220,242,255,0.8)', 'center', 'middle');
  }

  function drawPrologue() {
    drawRegionBackdrop();
    // Dim & spotlight Bear Uncle + Wawa
    ctx.fillStyle = 'rgba(8, 22, 42, 0.45)';
    ctx.fillRect(0, 0, W, H);
    if (imgReady('npc_bear')) ctx.drawImage(IMGS.npc_bear, 330, 420, 350, 350);
    if (imgReady('wawa_idle')) ctx.drawImage(IMGS.wawa_idle, 45, 500, 290, 320);

    // Fork preview badge on step 1
    if (S.prologueStep === 1 && imgReady('tool_fork')) {
      rr(285, 310, 150, 150, 26);
      ctx.fillStyle = 'rgba(255, 224, 102, 0.94)'; ctx.fill();
      ctx.strokeStyle = '#1a1f2c'; ctx.lineWidth = 5; ctx.stroke();
      ctx.drawImage(IMGS.tool_fork, 300, 325, 120, 120);
    }

    // Dialogue box
    const step = T().prologue[S.prologueStep] || T().prologue[0];
    rr(36, 790, W - 72, 290, 26);
    ctx.fillStyle = 'rgba(13, 30, 56, 0.94)'; ctx.fill();
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 4; ctx.stroke();

    // Name tag
    rr(58, 766, 220, 46, 16);
    ctx.fillStyle = '#ff8a3d'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    txt(L(DATA.NPCS[0].name), 168, 790, 24, '#fff', 'center', 'middle');

    txtWrap(step.text, 66, 834, W - 132, 38, 25, '#f0f8ff', 'left');

    drawBtn('prologue_skip', 64, 1002, 210, 58, T().skip, '#334e68', '#9fb3c8', '#fff', 22, 16);
    drawBtn('prologue_next', 420, 1002, 236, 58, T().next, '#2ec4b6', '#cbf3f0', '#fff', 24, 16);
  }

  function drawRegionBackdrop() {
    const reg = DATA.REGIONS[save.region];
    const key = 'bg_' + reg.id;
    if (imgReady(key)) {
      // Draw upper scenic winter sky & mountains cleanly across top 660px
      const im = IMGS[key];
      const scale = Math.max(W / im.naturalWidth, 680 / im.naturalHeight);
      const dw = im.naturalWidth * scale, dh = im.naturalHeight * scale;
      ctx.drawImage(im, (W - dw) / 2, 0, dw, dh);
    } else {
      ctx.fillStyle = '#2d6a9f'; ctx.fillRect(0, 0, W, 680);
    }
    // Ice sheet foreground (640..1280)
    const iceG = ctx.createLinearGradient(0, 620, 0, H);
    iceG.addColorStop(0, '#dff5ff');
    iceG.addColorStop(0.28, '#9be0ff');
    iceG.addColorStop(0.6, '#3988c4');
    iceG.addColorStop(1, '#10355c');
    ctx.fillStyle = iceG;
    ctx.fillRect(0, 630, W, H - 630);
    // Crisp snowy horizon rim
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 642);
    for (let x = 0; x <= W; x += 60) ctx.quadraticCurveTo(x + 30, 626 + (x % 120 === 0 ? 10 : -6), x + 60, 642);
    ctx.lineTo(W, 668); ctx.lineTo(0, 668); ctx.closePath(); ctx.fill();
  }

  function drawTopHud() {
    const reg = DATA.REGIONS[save.region];
    // Top bar container
    rr(14, 14, W - 28, 96, 20);
    ctx.fillStyle = 'rgba(10, 26, 48, 0.86)'; ctx.fill();
    ctx.strokeStyle = 'rgba(165, 224, 255, 0.55)'; ctx.lineWidth = 2.5; ctx.stroke();

    // Region + Temp
    txt(`📍 ${L(reg.name)} (${reg.temp}°C)`, 34, 40, 21, '#9be0ff', 'left', 'middle');
    // Rank
    const rankName = T().ranks[save.rank] || T().ranks[0];
    txt(`⭐ ${rankName}`, 34, 78, 18, '#ffe066', 'left', 'middle');

    // Gold & LP pills
    rr(315, 26, 134, 34, 12); ctx.fillStyle = 'rgba(255,215,64,0.18)'; ctx.fill();
    txt(`💰 ${save.gold.toLocaleString()}G`, 382, 43, 19, '#ffe066', 'center', 'middle');

    rr(458, 26, 98, 34, 12); ctx.fillStyle = 'rgba(112,224,0,0.18)'; ctx.fill();
    txt(`💚 ${save.lp} LP`, 507, 43, 19, '#80ff72', 'center', 'middle');

    // Warmth bar
    const wx = 315, wy = 70, ww = 241, wh = 22;
    rr(wx, wy, ww, wh, 11); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
    const wPct = Math.max(0, Math.min(1, save.warmth / 100));
    rr(wx + 2, wy + 2, Math.max(10, (ww - 4) * wPct), wh - 4, 9);
    ctx.fillStyle = save.heaterSec > 0 ? '#ff9f1c' : (wPct < 0.28 ? '#ff5964' : '#ff7b54');
    ctx.fill();
    const wLbl = save.heaterSec > 0 ? `🔥 ${Math.ceil(save.heaterSec)}s` : `🌡️ ${T().warmth} ${Math.round(save.warmth)}%`;
    txt(wLbl, wx + ww / 2, wy + wh / 2 + 1, 14, '#fff', 'center', 'middle', '#000', 2.5);

    // Sound Mute button
    S.clickZones.push({ id: 'mute', x: 570, y: 26, w: 56, h: 56 });
    rr(570, 26, 56, 56, 15);
    ctx.fillStyle = (AUDIO.bgmOn || AUDIO.sfxOn) ? 'rgba(46,196,182,0.85)' : 'rgba(100,116,139,0.75)';
    ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    txt((AUDIO.bgmOn || AUDIO.sfxOn) ? '🔊' : '🔇', 598, 55, 26);

    // Pause button
    S.clickZones.push({ id: 'pause', x: 636, y: 26, w: 56, h: 56 });
    rr(636, 26, 56, 56, 15);
    ctx.fillStyle = 'rgba(58,134,255,0.85)'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(654, 41, 7, 26); ctx.fillRect(667, 41, 7, 26);
  }

  function drawDrill() {
    const reg = DATA.REGIONS[save.region];
    const tool = DATA.TOOLS[save.toolIdx];
    const d = S.drill;

    drawRegionBackdrop();
    drawTopHud();

    // Underwater cross-section panel (classic 2007 ice cross-section!)
    // Ice slab (580..760) + Deep water (760..1280)
    const waterG = ctx.createLinearGradient(0, 740, 0, H);
    waterG.addColorStop(0, '#0f5c8c'); waterG.addColorStop(1, '#041d33');
    ctx.fillStyle = waterG; ctx.fillRect(0, 740, W, H - 740);

    // Underwater fish shadows & bubbles
    ctx.fillStyle = 'rgba(130, 220, 255, 0.22)';
    for (const b of S.bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
    for (const u of S.underFish) {
      ctx.save(); ctx.translate(u.x, u.y); ctx.scale(u.dir, 1);
      ctx.fillStyle = 'rgba(10, 35, 60, 0.45)';
      ctx.beginPath(); ctx.ellipse(0, 0, u.sz * 1.4, u.sz * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-u.sz * 1.2, 0); ctx.lineTo(-u.sz * 2.1, -u.sz * 0.6); ctx.lineTo(-u.sz * 2.1, u.sz * 0.6); ctx.fill();
      ctx.restore();
    }

    // Thick Ice Cross-Section Slab
    const slabY = 610, slabH = 148;
    const slabG = ctx.createLinearGradient(0, slabY, 0, slabY + slabH);
    slabG.addColorStop(0, '#ffffff'); slabG.addColorStop(0.3, '#c8f0ff'); slabG.addColorStop(1, '#6ec5f0');
    ctx.fillStyle = slabG; ctx.fillRect(0, slabY, W, slabH);
    ctx.strokeStyle = '#1b4965'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, slabY); ctx.lineTo(W, slabY); ctx.moveTo(0, slabY + slabH); ctx.lineTo(W, slabY + slabH); ctx.stroke();

    // Drilled cavity progress in center of ice slab!
    const pct = Math.min(1, d.progress / d.maxProgress);
    const holeDepth = pct * (slabH + 8);
    if (holeDepth > 2) {
      ctx.fillStyle = '#0e4d78';
      rr(W / 2 - 64, slabY - 2, 128, holeDepth, 16);
      ctx.fill();
      ctx.strokeStyle = '#e0f7ff'; ctx.lineWidth = 3; ctx.stroke();
    }

    // Wawa peeking beside the hole
    if (imgReady('wawa_idle')) ctx.drawImage(IMGS.wawa_idle, 48, 365, 210, 235);

    // Equipped Tool animated striking the ice (NO GLOVES — starts from FORK!)
    const tKey = 'tool_' + tool.id;
    if (imgReady(tKey)) {
      ctx.save();
      const strikeY = d.swingT > 0 ? Math.sin((d.swingT / 0.24) * Math.PI) * 58 : Math.sin(S.time * 4) * 8;
      const strikeRot = d.swingT > 0 ? -0.35 : 0;
      ctx.translate(W / 2 + 12, 510 + strikeY);
      ctx.rotate(strikeRot);
      ctx.drawImage(IMGS[tKey], -88, -88, 176, 176);
      ctx.restore();
    }

    // Left/Right Info Badges
    rr(24, 130, 320, 96, 18);
    ctx.fillStyle = 'rgba(10, 26, 48, 0.85)'; ctx.fill();
    ctx.strokeStyle = '#7bdff2'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(`⛏️ ${T().drillTitle} (#${d.holeIdx + 1})`, 42, 158, 22, '#ffe066', 'left', 'middle');
    txt(`${T().iceThick}: ${reg.iceMm}mm  (${Math.round(pct * 100)}%)`, 42, 196, 20, '#e0f7ff', 'left', 'middle');

    rr(364, 130, 332, 96, 18);
    ctx.fillStyle = 'rgba(10, 26, 48, 0.85)'; ctx.fill();
    ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(`🔧 ${L(tool.name)}`, 382, 158, 22, '#ffd166', 'left', 'middle');
    txt(`${T().durability}: ${save.toolDur} / ${tool.maxDur}`, 382, 196, 20, save.toolDur <= 3 ? '#ff5964' : '#80ff72', 'left', 'middle');

    // Vertical Power Gauge (Classic 2007 homage!)
    const px = 636, py = 330, pw = 44, ph = 240;
    rr(px, py, pw, ph, 14); ctx.fillStyle = 'rgba(10,26,48,0.85)'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    const pFill = Math.max(0.12, d.powerGlow * 0.65 + pct * 0.35);
    const pg = ctx.createLinearGradient(0, py + ph, 0, py);
    pg.addColorStop(0, '#00bbf9'); pg.addColorStop(0.5, '#ffe066'); pg.addColorStop(1, '#ff5964');
    rr(px + 5, py + ph - 5 - (ph - 10) * pFill, pw - 10, (ph - 10) * pFill, 9);
    ctx.fillStyle = pg; ctx.fill();
    txt('PWR', px + pw / 2, py - 18, 17, '#ffe066', 'center', 'middle', '#000', 3);

    // Feedback popup
    if (d.feedbackT > 0) {
      txt(d.feedback, W / 2, 330 - (0.7 - d.feedbackT) * 40, 38, d.feedbackColor, 'center', 'middle', '#0a1628', 7);
    }

    // Sweet-Spot Yellow Timing Bar!
    const bx = 64, by = 820, bw = W - 128, bh = 58;
    rr(bx, by, bw, bh, 22);
    ctx.fillStyle = 'rgba(8, 22, 42, 0.92)'; ctx.fill();
    ctx.strokeStyle = '#cfe9ff'; ctx.lineWidth = 4; ctx.stroke();

    // Yellow Center Sweet-Spot Zone
    const sx = bx + d.sweetStart * bw;
    const sw = (d.sweetEnd - d.sweetStart) * bw;
    rr(sx, by + 5, sw, bh - 10, 14);
    ctx.fillStyle = '#ffe066'; ctx.fill();
    ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 3; ctx.stroke();

    // Moving Marker
    const mx = bx + d.cursor * bw;
    rr(mx - 10, by - 10, 20, bh + 20, 8);
    ctx.fillStyle = '#ff5964'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke();

    txt(T().drillHint, W / 2, 916, 24, '#ffe066', 'center', 'middle', '#081a30', 5);

    // Big Strike Button + Back button
    drawBtn('drill_hit', 110, 964, 500, 108, `⛏️ ${L(tool.name)}!`, '#ff9f1c', '#fff3b0', '#fff', 36, 28);
    if (save.holes.some(Boolean)) {
      drawBtn('drill_back', 230, 1104, 260, 62, '◀ ' + T().drillCancel, '#334e68', '#9fb3c8', '#fff', 24, 18);
    }
  }

  function drawPlay() {
    drawRegionBackdrop();
    drawTopHud();

    // FEVER progress bar
    const fx = 34, fy = 122, fw = W - 68, fh = 32;
    rr(fx, fy, fw, fh, 16);
    ctx.fillStyle = 'rgba(10, 26, 48, 0.8)'; ctx.fill();
    const isFever = save.feverProgress >= 9;
    const fpct = isFever ? 1 : save.feverProgress / 10;
    rr(fx + 3, fy + 3, Math.max(14, (fw - 6) * fpct), fh - 6, 13);
    ctx.fillStyle = isFever ? '#ff5964' : '#ff9f1c'; ctx.fill();
    txt(isFever ? T().feverReady : `🔥 ${T().feverCount}: ${save.feverProgress}/10   |   🎣 ${L(DATA.BAITS[save.baitIdx].name)}`, W / 2, fy + fh / 2 + 1, 17, '#fff', 'center', 'middle', '#000', 3);

    // Cold warning
    if (save.warmth < 25) {
      rr(120, 164, W - 240, 36, 18);
      ctx.fillStyle = 'rgba(230, 57, 70, 0.9)'; ctx.fill();
      txt('🥶 ' + T().coldWarn, W / 2, 183, 18, '#fff', 'center', 'middle');
    }

    // Wawa sitting on the snowy shore
    if (imgReady('wawa_idle')) {
      const bob = Math.sin(S.time * 2.2) * 3;
      ctx.drawImage(IMGS.wawa_idle, 225, 392 + bob, 270, 300);
    }

    // Quick Warm Snack pill (if player owns any food)
    const ownedFoodIdx = save.foods.findIndex(c => c > 0);
    if (ownedFoodIdx >= 0) {
      const food = DATA.FOODS[ownedFoodIdx];
      drawBtn('quick_food', 540, 558, 160, 54, `${food.icon} x${save.foods[ownedFoodIdx]}`, '#e63946', '#ffd6d6', '#fff', 21, 16);
    }

    // Draw 3 Ice Holes (1, 2, 3)
    const hy = 905;
    for (let i = 0; i < 3; i++) {
      const hx = holeCenterX(i);
      const drilled = save.holes[i];
      const h = S.holes[i];
      S.clickZones.push({ id: 'hole_' + i, x: hx - 92, y: hy - 95, w: 184, h: 215 });

      // Ice rim
      ctx.save();
      ctx.beginPath(); ctx.ellipse(hx, hy, 82, 46, 0, 0, Math.PI * 2);
      ctx.fillStyle = drilled ? '#0b3d66' : '#cbeeff';
      ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = drilled ? '#ffffff' : '#6cb4d9'; ctx.stroke();

      if (!drilled) {
        // Ice crack pattern + Drill icon
        ctx.strokeStyle = '#4f9ec9'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(hx - 28, hy - 10); ctx.lineTo(hx + 6, hy + 4); ctx.lineTo(hx + 30, hy - 12); ctx.stroke();
        const tKey = 'tool_' + DATA.TOOLS[save.toolIdx].id;
        if (imgReady(tKey)) ctx.drawImage(IMGS[tKey], hx - 32, hy - 68, 64, 64);
        rr(hx - 66, hy + 56, 132, 38, 14);
        ctx.fillStyle = '#ff9f1c'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
        txt(`${i + 1}. ${T().holeLocked}`, hx, hy + 76, 17, '#fff', 'center', 'middle');
      } else {
        // Water highlight
        ctx.beginPath(); ctx.ellipse(hx, hy + 4, 62, 30, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#125e94'; ctx.fill();

        if (h.state === 'waiting' || h.state === 'biting') {
          // Fishing line from Wawa to hole
          ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(395, 535); ctx.quadraticCurveTo((395 + hx) / 2, 680, hx, hy - 8); ctx.stroke();
          // Ripples
          const rip = (S.time * (h.state === 'biting' ? 4 : 1.3) + i) % 1;
          ctx.strokeStyle = `rgba(255,255,255,${(1 - rip) * 0.7})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(hx, hy, 18 + rip * 48, 9 + rip * 22, 0, 0, Math.PI * 2); ctx.stroke();
          // Bobber
          const by = hy - 8 + Math.sin(h.bobPhase) * (h.state === 'biting' ? 12 : 4);
          ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(hx, by - 8, 13, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx, by - 8, 13, 0, Math.PI); ctx.fill();
          ctx.strokeStyle = '#1a1f2c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx, by - 8, 13, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffe066'; ctx.fillRect(hx - 2, by - 32, 4, 14);
        }

        if (h.state === 'biting') {
          const pulse = 1 + Math.sin(S.time * 18) * 0.08;
          ctx.save(); ctx.translate(hx, hy - 78); ctx.scale(pulse, pulse);
          rr(-76, -24, 152, 48, 18);
          ctx.fillStyle = '#ff3b30'; ctx.fill(); ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 4; ctx.stroke();
          txt('⚡ ' + T().holeBite, 0, 1, 22, '#ffe066', 'center', 'middle');
          ctx.restore();
        }

        // Hole status pill
        rr(hx - 66, hy + 56, 132, 38, 14);
        ctx.fillStyle = h.state === 'biting' ? '#ff3b30' : (h.state === 'waiting' ? '#1d4e89' : '#2ec4b6');
        ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
        const lbl = h.state === 'biting' ? T().holeBite : (h.state === 'waiting' ? T().holeWait : T().holeEmpty);
        txt(`${i + 1}. ${lbl}`, hx, hy + 76, 16, '#fff', 'center', 'middle');
      }
      ctx.restore();
    }

    txt(T().tapHoleHint, W / 2, 1086, 20, '#e0f7ff', 'center', 'middle', '#0a1c33', 4);

    // Bottom 5-button Wawa Dock
    const dockItems = [
      { id: 'dock_drill', icon: '⛏️', label: T().dockDrill, bg: '#ff9f1c' },
      { id: 'dock_shop', icon: '🐻', label: T().dockShop, bg: '#2ec4b6' },
      { id: 'dock_quest', icon: '📜', label: T().dockQuest, bg: '#9b5de5', badge: hasClaimableQuest() },
      { id: 'dock_dex', icon: '📖', label: T().dockDex, bg: '#3a86ff' },
      { id: 'dock_region', icon: '🗺️', label: T().dockRegion, bg: '#00bbf9' },
    ];
    const dw = 128, dh = 104, gap = 12;
    const dsx = (W - (dw * 5 + gap * 4)) / 2;
    dockItems.forEach((it, idx) => {
      const dx = dsx + idx * (dw + gap), dy = 1148;
      S.clickZones.push({ id: it.id, x: dx, y: dy, w: dw, h: dh });
      rr(dx, dy, dw, dh, 20);
      ctx.fillStyle = it.bg; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
      txt(it.icon, dx + dw / 2, dy + 38, 36);
      txt(it.label, dx + dw / 2, dy + 80, 18, '#fff', 'center', 'middle', 'rgba(0,0,0,0.45)', 3);
      if (it.badge) {
        ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(dx + dw - 14, dy + 14, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
        txt('!', dx + dw - 14, dy + 15, 18, '#ffe066', 'center', 'middle');
      }
    });
  }

  function drawFight() {
    const f = S.fight;
    drawRegionBackdrop();
    drawTopHud();

    // Dramatic battle overlay tint
    ctx.fillStyle = f.angry ? 'rgba(130, 16, 32, 0.42)' : 'rgba(6, 24, 52, 0.42)';
    ctx.fillRect(0, 114, W, H - 114);

    // Wawa straining with rod
    if (imgReady('wawa_reel')) {
      const pullX = f.reelAnim > 0 ? -10 : 0;
      ctx.drawImage(IMGS.wawa_reel, 26 + pullX, 178, 220, 200);
    }

    // Fish Battle Arena Card
    rr(42, 340, W - 84, 430, 30);
    const ag = ctx.createLinearGradient(0, 340, 0, 770);
    ag.addColorStop(0, f.angry ? '#5c1424' : '#0f4c75');
    ag.addColorStop(1, f.angry ? '#290710' : '#062038');
    ctx.fillStyle = ag; ctx.fill();
    ctx.strokeStyle = f.angry ? '#ff5964' : (f.isBoss || f.isShiny ? '#ffe066' : '#7bdff2');
    ctx.lineWidth = 6; ctx.stroke();

    // Fish name & badges
    const titleStr = (f.isBoss ? '👑 ' : f.isShiny ? '✨ ' : '') + L(f.fish.name) + ` (${f.cm}cm)`;
    txt(titleStr, W / 2, 386, 30, f.isBoss || f.isShiny ? '#ffe066' : '#fff', 'center', 'middle', '#000', 5);

    // Fish HP Bar
    const hbx = 84, hby = 418, hbw = W - 168, hbh = 28;
    rr(hbx, hby, hbw, hbh, 14); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fill();
    const hpPct = Math.max(0, f.hp / f.maxHp);
    rr(hbx + 3, hby + 3, Math.max(6, (hbw - 6) * hpPct), hbh - 6, 11);
    ctx.fillStyle = '#2ec4b6'; ctx.fill();
    txt(`${T().fightStamina} ${Math.ceil(hpPct * 100)}%`, W / 2, hby + 15, 16, '#fff', 'center', 'middle', '#000', 3);

    // Animated Comical Fish / Boss Sprite!
    const fKey = 'fish_' + f.fish.id;
    if (imgReady(fKey)) {
      ctx.save();
      const wobX = Math.sin(S.time * (f.angry ? 26 : 9)) * (f.angry ? 18 : 10);
      const wobY = Math.cos(S.time * 7) * 8;
      const rot = Math.sin(S.time * (f.angry ? 22 : 8)) * (f.angry ? 0.16 : 0.08);
      ctx.translate(W / 2 + wobX, 580 + wobY);
      ctx.rotate(rot);
      const im = IMGS[fKey];
      const maxW = f.isBoss ? 250 : 300, maxH = 220;
      const sc = Math.min(maxW / im.naturalWidth, maxH / im.naturalHeight);
      const dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
      if (f.isShiny || f.isBoss) {
        ctx.shadowColor = '#ffe066'; ctx.shadowBlur = 24;
      }
      ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }

    // Comical Speech Bubble!!
    if (f.taunt) {
      rr(120, 690, W - 240, 56, 22);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = '#1a1f2c'; ctx.lineWidth = 4; ctx.stroke();
      txt(`"${f.taunt}"`, W / 2, 719, 22, '#1a1f2c', 'center', 'middle');
    }

    // Angry Alert Banner
    if (f.angry) {
      rr(150, 260, W - 300, 52, 18);
      ctx.fillStyle = '#ff3b30'; ctx.fill();
      ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 4; ctx.stroke();
      txt(T().fightAngry, W / 2, 287, 25, '#ffe066', 'center', 'middle');
    }

    // Line Tension Meter
    const tbx = 64, tby = 804, tbw = W - 128, tbh = 42;
    rr(tbx, tby, tbw, tbh, 18); ctx.fillStyle = 'rgba(10,20,38,0.9)'; ctx.fill();
    ctx.strokeStyle = '#cfe9ff'; ctx.lineWidth = 3.5; ctx.stroke();
    const tPct = Math.min(1, f.tension / f.maxTension);
    rr(tbx + 4, tby + 4, Math.max(8, (tbw - 8) * tPct), tbh - 8, 14);
    ctx.fillStyle = tPct > 0.78 ? '#ff3b30' : tPct > 0.5 ? '#ff9f1c' : '#70e000';
    ctx.fill();
    txt(`${T().fightTension}: ${Math.round(tPct * 100)}%`, W / 2, tby + 22, 20, '#fff', 'center', 'middle', '#000', 3.5);

    // Big Mash Button + Calm Skill Button
    drawBtn(
      'fight_mash', 64, 880, W - 128, 168,
      f.angry ? '⚠️ ' + T().fightCalm : '🎣 ' + T().fightTap,
      f.angry ? '#c1121f' : '#ff9f1c', '#fff3b0', '#fff', 32, 30
    );

    const ready = f.calmCd <= 0;
    drawBtn(
      'fight_calm', 150, 1080, W - 300, 74,
      ready ? T().fightSkill : `${T().fightSkill} (${Math.ceil(f.calmCd)}s)`,
      ready ? '#2ec4b6' : '#4a5568', ready ? '#cbf3f0' : '#94a3b8', '#fff', 25, 22
    );
  }

  // ===== Modals =====
  function modalFrame(title, x, y, w, h) {
    ctx.fillStyle = 'rgba(4, 14, 28, 0.74)';
    ctx.fillRect(0, 0, W, H);
    rr(x, y, w, h, 28);
    ctx.fillStyle = '#0f2744'; ctx.fill();
    ctx.strokeStyle = '#7bdff2'; ctx.lineWidth = 4; ctx.stroke();
    // Header bar
    rr(x, y, w, 78, 28);
    ctx.fillStyle = '#183a61'; ctx.fill();
    txt(title, x + w / 2, y + 40, 30, '#ffe066', 'center', 'middle', '#071424', 5);
    // Close X
    S.clickZones.push({ id: 'modal_close', x: x + w - 66, y: y + 14, w: 50, h: 50 });
    rr(x + w - 66, y + 14, 50, 50, 14);
    ctx.fillStyle = '#e63946'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
    txt('✕', x + w - 41, y + 40, 26, '#fff', 'center', 'middle');
  }

  function drawCatchModal() {
    const cd = S.catchData;
    if (!cd) return;
    ctx.fillStyle = 'rgba(4, 14, 28, 0.78)'; ctx.fillRect(0, 0, W, H);
    rr(48, 170, W - 96, 930, 32);
    ctx.fillStyle = '#102b4a'; ctx.fill();
    ctx.strokeStyle = cd.isBoss || cd.isShiny ? '#ffe066' : '#7bdff2';
    ctx.lineWidth = 6; ctx.stroke();

    const head = cd.isBoss ? T().catchJackpot : cd.isShiny ? T().catchShiny : T().catchGreat;
    txt(head, W / 2, 232, 40, '#ffe066', 'center', 'middle', '#071424', 7);

    // Wawa happy + Caught Fish
    if (imgReady('wawa_happy')) ctx.drawImage(IMGS.wawa_happy, 76, 280, 210, 240);
    const fKey = 'fish_' + cd.fish.id;
    if (imgReady(fKey)) {
      const im = IMGS[fKey];
      const sc = Math.min(310 / im.naturalWidth, 240 / im.naturalHeight);
      const dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
      ctx.save();
      if (cd.isShiny || cd.isBoss) { ctx.shadowColor = '#ffe066'; ctx.shadowBlur = 24; }
      ctx.drawImage(im, 450 - dw / 2, 400 - dh / 2, dw, dh);
      ctx.restore();
    }

    // Species & Size
    txt(L(cd.fish.name), W / 2, 566, 38, '#fff', 'center', 'middle', '#071424', 6);
    txt(`${T().catchSize}: ${cd.cm} cm`, W / 2, 616, 26, '#9be0ff', 'center', 'middle');

    if (cd.isNew) {
      rr(W / 2 - 110, 646, 220, 38, 16); ctx.fillStyle = '#ff5964'; ctx.fill();
      txt('✨ ' + T().catchNew, W / 2, 666, 19, '#fff', 'center', 'middle');
    }
    if (cd.rankUp) {
      txt(T().catchRankUp + ' → ' + T().ranks[save.rank], W / 2, 710, 23, '#80ff72', 'center', 'middle');
    }

    // Comical reaction box
    rr(80, 738, W - 160, 112, 20);
    ctx.fillStyle = 'rgba(6, 18, 34, 0.72)'; ctx.fill();
    txtWrap(L(cd.fish.react), 104, 760, W - 208, 34, 22, '#e0f7ff', 'left');

    // Keep vs Release Buttons
    drawBtn('catch_keep', 80, 888, 268, 92, `${T().catchKeep}
+${cd.goldVal}G`.replace('\n', ' '), '#ff9f1c', '#fff3b0', '#fff', 23, 22);
    drawBtn('catch_release', 372, 888, 268, 92, `${T().catchRelease} +${cd.lpVal}LP`, '#2ec4b6', '#cbf3f0', '#fff', 23, 22);
    txt(`💰 +${cd.goldVal}G   |   💚 +${cd.lpVal} LP`, W / 2, 1020, 22, '#ffe066', 'center', 'middle');
  }

  function drawShopModal() {
    modalFrame('🐻 ' + T().shopTitle, 26, 90, W - 52, 1100);
    // Bear Uncle portrait + greeting
    if (imgReady('npc_bear')) ctx.drawImage(IMGS.npc_bear, 46, 178, 128, 128);
    rr(184, 184, 488, 114, 18);
    ctx.fillStyle = 'rgba(8, 20, 38, 0.85)'; ctx.fill();
    ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 2.5; ctx.stroke();
    txtWrap(T().shopGreeting, 202, 200, 452, 30, 19, '#f0f8ff', 'left');
    txt(`💰 ${save.gold.toLocaleString()} G`, 656, 282, 20, '#ffe066', 'right', 'middle');

    // 5 Shop Tabs
    const tabs = [T().tabTools, T().tabRods, T().tabLines, T().tabBaits, T().tabFood];
    const tw = 124, gap = 8, tsx = 46;
    tabs.forEach((lbl, i) => {
      const tx = tsx + i * (tw + gap);
      drawBtn('shop_tab_' + i, tx, 316, tw, 48, lbl, S.shopTab === i ? '#ff9f1c' : '#1e3a5f', S.shopTab === i ? '#fff' : '#64748b', '#fff', 18, 14);
    });

    // Items list
    const listY = 382;
    let items = [];
    if (S.shopTab === 0) items = DATA.TOOLS;
    else if (S.shopTab === 1) items = DATA.RODS;
    else if (S.shopTab === 2) items = DATA.LINES;
    else if (S.shopTab === 3) items = DATA.BAITS;
    else items = DATA.FOODS;

    const rowH = items.length > 6 ? 104 : 118;
    items.forEach((it, idx) => {
      const ry = listY + idx * (rowH + 8);
      rr(46, ry, W - 92, rowH, 18);
      ctx.fillStyle = 'rgba(20, 48, 82, 0.92)'; ctx.fill();
      ctx.strokeStyle = 'rgba(155, 224, 255, 0.35)'; ctx.lineWidth = 2; ctx.stroke();

      // Icon
      if (S.shopTab === 0 && imgReady('tool_' + it.id)) {
        ctx.drawImage(IMGS['tool_' + it.id], 58, ry + (rowH - 76) / 2, 76, 76);
      } else if (S.shopTab === 4) {
        txt(it.icon, 96, ry + rowH / 2, 42);
      } else {
        const ico = S.shopTab === 1 ? '🎣' : S.shopTab === 2 ? '🧵' : '🪱';
        txt(ico, 96, ry + rowH / 2, 38);
      }

      // Title + Desc
      txt(L(it.name), 148, ry + 32, 22, '#ffe066', 'left', 'middle');
      txt(L(it.desc), 148, ry + 66, 16, '#cfe9ff', 'left', 'middle');

      // Right action button(s)
      if (S.shopTab === 0) {
        const owned = save.ownedTools[idx];
        const eq = save.toolIdx === idx;
        if (eq) {
          if (save.toolDur < it.maxDur) {
            drawBtn('shop_repair_' + idx, 510, ry + 18, 148, 68, `${T().repair} ${it.repairCost}G`, '#2ec4b6', '#cbf3f0', '#fff', 18, 14);
          } else {
            drawBtn('shop_noop', 510, ry + 18, 148, 68, T().equipped, '#334e68', '#9fb3c8', '#ffe066', 18, 14);
          }
        } else if (owned) {
          drawBtn('shop_act_' + idx, 510, ry + 18, 148, 68, T().equip, '#3a86ff', '#bde0fe', '#fff', 20, 14);
        } else {
          drawBtn('shop_act_' + idx, 510, ry + 18, 148, 68, `${it.price}G`, '#ff9f1c', '#fff3b0', '#fff', 20, 14);
        }
      } else if (S.shopTab === 1 || S.shopTab === 2) {
        const owned = S.shopTab === 1 ? save.ownedRods[idx] : save.ownedLines[idx];
        const eq = (S.shopTab === 1 ? save.rodIdx : save.lineIdx) === idx;
        const lbl = eq ? T().equipped : owned ? T().equip : `${it.price}G`;
        const col = eq ? '#334e68' : owned ? '#3a86ff' : '#ff9f1c';
        drawBtn('shop_act_' + idx, 510, ry + 24, 148, 68, lbl, col, '#fff', '#fff', 20, 14);
      } else if (S.shopTab === 3) {
        const cnt = save.baits[idx] || 0;
        const eq = save.baitIdx === idx;
        txt(`${T().owned}: ${idx === 0 ? '∞' : cnt}`, 148, ry + 92, 15, '#80ff72', 'left', 'middle');
        if (idx === 0) {
          drawBtn('shop_act_' + idx, 510, ry + 20, 148, 64, eq ? T().equipped : T().equip, eq ? '#334e68' : '#3a86ff', '#fff', '#fff', 19, 14);
        } else {
          drawBtn('shop_act_' + idx, 510, ry + 20, 148, 64, `+${it.pack} (${it.price}G)`, '#ff9f1c', '#fff3b0', '#fff', 17, 14);
        }
      } else {
        const cnt = save.foods[idx] || 0;
        txt(`${T().owned}: ${cnt}`, 148, ry + 94, 16, '#80ff72', 'left', 'middle');
        if (cnt > 0) {
          drawBtn('shop_use_' + idx, 410, ry + 24, 114, 68, T().useItem, '#2ec4b6', '#cbf3f0', '#fff', 19, 14);
        }
        drawBtn('shop_act_' + idx, 534, ry + 24, 124, 68, `${it.price}G`, '#ff9f1c', '#fff3b0', '#fff', 19, 14);
      }
    });
  }

  function drawQuestModal() {
    modalFrame('📜 ' + T().questTitle, 26, 90, W - 52, 1100);
    // 5 Animal NPC Portrait Tabs!
    const tw = 122, gap = 10, sx = 46;
    DATA.NPCS.forEach((npc, i) => {
      const tx = sx + i * (tw + gap), ty = 184;
      const active = S.questNpcIdx === i;
      S.clickZones.push({ id: 'qnpc_' + i, x: tx, y: ty, w: tw, h: 122 });
      rr(tx, ty, tw, 122, 18);
      ctx.fillStyle = active ? npc.color : '#1b3554'; ctx.fill();
      ctx.strokeStyle = active ? '#ffe066' : '#5c7a99'; ctx.lineWidth = active ? 4 : 2; ctx.stroke();
      if (imgReady('npc_' + npc.id)) ctx.drawImage(IMGS['npc_' + npc.id], tx + 21, ty + 8, 80, 80);
      txt(L(npc.name), tx + tw / 2, ty + 104, 14, '#fff', 'center', 'middle', '#000', 2.5);
      // Red badge if claimable
      const canClaim = npc.quests.some(q => !save.claimedQuests[q.id] && questProgress(q) >= q.target);
      if (canClaim) {
        ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(tx + tw - 12, ty + 12, 12, 0, Math.PI * 2); ctx.fill();
        txt('!', tx + tw - 12, ty + 13, 15, '#ffe066', 'center', 'middle');
      }
    });

    const npc = DATA.NPCS[S.questNpcIdx];
    // Selected NPC card
    rr(46, 326, W - 92, 168, 22);
    ctx.fillStyle = 'rgba(12, 32, 58, 0.92)'; ctx.fill();
    ctx.strokeStyle = npc.color; ctx.lineWidth = 3.5; ctx.stroke();
    if (imgReady('npc_' + npc.id)) ctx.drawImage(IMGS['npc_' + npc.id], 58, 338, 144, 144);
    txt(L(npc.name) + ' · ' + L(npc.role), 218, 360, 22, '#ffe066', 'left', 'middle');
    txtWrap(L(npc.greet), 218, 388, 434, 30, 19, '#e0f7ff', 'left');

    // 3 Multi-Step Quests for this NPC
    npc.quests.forEach((q, qi) => {
      const qy = 516 + qi * 210;
      const cur = Math.min(q.target, questProgress(q));
      const done = !!save.claimedQuests[q.id];
      const ready = !done && cur >= q.target;

      rr(46, qy, W - 92, 192, 22);
      ctx.fillStyle = done ? 'rgba(20, 40, 56, 0.6)' : 'rgba(22, 52, 88, 0.95)'; ctx.fill();
      ctx.strokeStyle = ready ? '#ffe066' : done ? '#4a5568' : '#5aa9e6'; ctx.lineWidth = ready ? 4 : 2.5; ctx.stroke();

      txt(`${qi + 1}. ${L(q.title)}`, 72, qy + 34, 24, done ? '#94a3b8' : '#ffe066', 'left', 'middle');
      txt(L(q.desc), 72, qy + 72, 19, '#e0f7ff', 'left', 'middle');
      txt(`${T().questReward}: 💰${q.rewardGold}G  💚+${q.rewardLp}LP`, 72, qy + 106, 18, '#80ff72', 'left', 'middle');

      // Progress bar
      const pbx = 72, pby = qy + 134, pbw = 360, pbh = 32;
      rr(pbx, pby, pbw, pbh, 14); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
      rr(pbx + 3, pby + 3, Math.max(8, (pbw - 6) * (cur / q.target)), pbh - 6, 11);
      ctx.fillStyle = done ? '#64748b' : ready ? '#70e000' : '#3a86ff'; ctx.fill();
      txt(`${cur} / ${q.target}`, pbx + pbw / 2, pby + 17, 17, '#fff', 'center', 'middle', '#000', 2.5);

      if (done) {
        drawBtn('qnoop', 456, qy + 116, 196, 56, '✅ ' + T().questDone, '#334e68', '#64748b', '#cbd5e1', 20, 14);
      } else if (ready) {
        drawBtn('qclaim_' + q.id, 456, qy + 116, 196, 56, T().questClaim, '#ff9f1c', '#fff3b0', '#fff', 19, 14);
      } else {
        drawBtn('qnoop', 456, qy + 116, 196, 56, T().questProgress, '#1e3a5f', '#475569', '#94a3b8', 19, 14);
      }
    });
  }

  function drawDexModal() {
    modalFrame('📖 ' + T().dexTitle, 26, 90, W - 52, 1100);
    const total = DATA.FISH.length;
    const found = Object.keys(save.dex).length;
    txt(`${T().dexCount}: ${found} / ${total}`, W / 2, 200, 24, '#80ff72', 'center', 'middle');

    const perPage = 9;
    const maxPage = Math.ceil(total / perPage) - 1;
    const slice = DATA.FISH.slice(S.dexPage * perPage, S.dexPage * perPage + perPage);
    slice.forEach((f, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const cx = 48 + col * 212, cy = 236 + row * 276;
      const rec = save.dex[f.id];
      rr(cx, cy, 200, 260, 20);
      ctx.fillStyle = rec ? 'rgba(20, 52, 88, 0.95)' : 'rgba(10, 24, 42, 0.85)'; ctx.fill();
      ctx.strokeStyle = rec ? (f.rarity === 'jackpot' ? '#ffe066' : '#7bdff2') : '#334e68';
      ctx.lineWidth = 2.5; ctx.stroke();

      const fKey = 'fish_' + f.id;
      if (imgReady(fKey)) {
        ctx.save();
        if (!rec) ctx.filter = 'brightness(0.12)';
        const im = IMGS[fKey];
        const sc = Math.min(164 / im.naturalWidth, 126 / im.naturalHeight);
        const dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
        ctx.drawImage(im, cx + 100 - dw / 2, cy + 84 - dh / 2, dw, dh);
        ctx.restore();
      }
      txt(rec ? L(f.name) : T().dexUnknown, cx + 100, cy + 178, 19, rec ? '#ffe066' : '#64748b', 'center', 'middle');
      if (rec) {
        txt(`${T().dexMax}: ${rec.maxCm}cm`, cx + 100, cy + 208, 16, '#9be0ff', 'center', 'middle');
        txt(`x${rec.count}${rec.shiny ? ' ✨' : ''}`, cx + 100, cy + 234, 16, '#80ff72', 'center', 'middle');
      }
    });

    if (S.dexPage > 0) drawBtn('dex_prev', 60, 1094, 180, 62, '◀ PREV', '#3a86ff', '#bde0fe', '#fff', 22, 16);
    txt(`${S.dexPage + 1} / ${maxPage + 1}`, W / 2, 1125, 24, '#fff', 'center', 'middle');
    if (S.dexPage < maxPage) drawBtn('dex_next', W - 240, 1094, 180, 62, 'NEXT ▶', '#3a86ff', '#bde0fe', '#fff', 22, 16);
  }

  function drawRegionModal() {
    modalFrame('🗺️ ' + T().regionTitle, 26, 130, W - 52, 980);
    DATA.REGIONS.forEach((r, i) => {
      const ry = 234 + i * 212;
      const unlocked = save.unlockedRegions[i];
      const here = save.region === i;
      rr(50, ry, W - 100, 194, 22);
      ctx.fillStyle = here ? 'rgba(30, 82, 128, 0.96)' : 'rgba(16, 40, 68, 0.92)'; ctx.fill();
      ctx.strokeStyle = here ? '#ffe066' : '#5aa9e6'; ctx.lineWidth = here ? 4 : 2.5; ctx.stroke();

      // Thumbnail
      if (imgReady('bg_' + r.id)) {
        ctx.save(); rr(66, ry + 18, 180, 158, 14); ctx.clip();
        ctx.drawImage(IMGS['bg_' + r.id], 66, ry + 18, 180, 158);
        ctx.restore();
      }
      txt(L(r.name), 266, ry + 48, 26, '#ffe066', 'left', 'middle');
      txt(`❄️ ${r.temp}°C  |  🧊 ${r.iceMm}mm`, 266, ry + 86, 20, '#9be0ff', 'left', 'middle');
      txt(L(r.desc), 266, ry + 122, 17, '#e0f7ff', 'left', 'middle');

      if (here) {
        drawBtn('rnoop', 476, ry + 128, 176, 50, '📍 ' + T().regionHere, '#2ec4b6', '#cbf3f0', '#fff', 18, 14);
      } else if (unlocked) {
        drawBtn('region_go_' + i, 476, ry + 128, 176, 50, T().regionGo, '#3a86ff', '#bde0fe', '#fff', 20, 14);
      } else {
        drawBtn('region_buy_' + i, 476, ry + 128, 176, 50, `🔓 ${r.unlockCost}G`, '#ff9f1c', '#fff3b0', '#fff', 19, 14);
      }
    });
  }

  function drawPauseModal() {
    modalFrame('⏸ ' + T().paused, 86, 270, W - 172, 700);
    drawLangBar(W / 2, 376);
    drawBtn('pause_resume', 150, 444, W - 300, 74, '▶ ' + T().resume, '#2ec4b6', '#cbf3f0', '#fff', 26, 20);
    drawBtn('pause_settings', 150, 536, W - 300, 68, '⚙ ' + T().settingsBtn, '#3a86ff', '#bde0fe', '#fff', 24, 18);
    drawBtn('pause_howto', 150, 622, W - 300, 68, '📖 ' + T().howToBtn, '#ff9f1c', '#fff3b0', '#fff', 24, 18);
    drawBtn('pause_title', 150, 708, W - 300, 68, '🏠 ' + T().toTitle, '#334e68', '#9fb3c8', '#fff', 24, 18);
    drawBtn('hub', 150, 794, W - 300, 68, T().hubBtn, '#243b53', '#9fb3c8', '#fff', 24, 18);
  }

  function drawSettingsModal() {
    modalFrame('⚙ ' + T().settingsBtn, 76, 300, W - 152, 600);
    txt(T().langLabel, W / 2, 412, 22, '#9be0ff', 'center', 'middle');
    drawLangBar(W / 2, 440);

    txt(T().bgmLabel, 130, 540, 24, '#fff', 'left', 'middle');
    drawBtn('set_bgm', 430, 510, 174, 58, AUDIO.bgmOn ? T().on : T().off, AUDIO.bgmOn ? '#2ec4b6' : '#475569', '#fff', '#fff', 22, 16);

    txt(T().sfxLabel, 130, 630, 24, '#fff', 'left', 'middle');
    drawBtn('set_sfx', 430, 600, 174, 58, AUDIO.sfxOn ? T().on : T().off, AUDIO.sfxOn ? '#2ec4b6' : '#475569', '#fff', '#fff', 22, 16);

    drawBtn('modal_close', 200, 760, W - 400, 68, T().close, '#3a86ff', '#bde0fe', '#fff', 25, 18);
  }

  function drawHowtoModal() {
    modalFrame('📖 ' + T().howtoTitle, 44, 220, W - 88, 780);
    T().howtoLines.forEach((line, i) => {
      rr(74, 326 + i * 110, W - 148, 94, 18);
      ctx.fillStyle = 'rgba(18, 46, 78, 0.9)'; ctx.fill();
      txtWrap(line, 94, 344 + i * 110, W - 188, 30, 20, '#e0f7ff', 'left');
    });
    drawBtn('modal_close', 200, 898, W - 400, 68, T().close, '#2ec4b6', '#cbf3f0', '#fff', 25, 18);
  }

  function drawResetModal() {
    modalFrame('🔄 ' + T().newGameBtn, 76, 420, W - 152, 380);
    txtWrap(T().resetConfirm, 114, 536, W - 228, 36, 24, '#e0f7ff', 'left');
    drawBtn('reset_yes', 106, 680, 236, 72, T().yes, '#e63946', '#ffd6d6', '#fff', 22, 18);
    drawBtn('modal_close', 378, 680, 236, 72, T().no, '#334e68', '#9fb3c8', '#fff', 22, 18);
  }

  // ===== Pointer & Keyboard Input =====
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    return { x: cx * (W / rect.width), y: cy * (H / rect.height) };
  }

  function handleAction(id) {
    AUDIO.init();
    if (S.screen === 'title' && AUDIO.bgmOn && !AUDIO.currentBgm) AUDIO.playBgm('intro');

    if (id.startsWith('lang_')) { setLang(id.slice(5)); AUDIO.playSfx('select'); return; }
    if (id === 'mute') { AUDIO.toggleMute(); return; }
    if (id === 'pause') { S.paused = !S.paused; AUDIO.playSfx('select'); return; }
    if (id === 'modal_close') { S.modal = null; S.paused = false; AUDIO.playSfx('select'); return; }
    if (id === 'hub') { location.href = '../../index.html'; return; }

    // Title
    if (id === 'start') { startNewGame(); return; }
    if (id === 'continue') { continueGame(); return; }
    if (id === 'newgame') { S.modal = 'resetAsk'; AUDIO.playSfx('select'); return; }
    if (id === 'reset_yes') { startNewGame(); return; }
    if (id === 'howto') { S.modal = 'howto'; AUDIO.playSfx('select'); return; }
    if (id === 'settings') { S.modal = 'settings'; AUDIO.playSfx('select'); return; }

    // Settings
    if (id === 'set_bgm') { AUDIO.setBgm(!AUDIO.bgmOn); AUDIO.playSfx('select'); return; }
    if (id === 'set_sfx') { AUDIO.setSfx(!AUDIO.sfxOn); if (AUDIO.sfxOn) AUDIO.playSfx('select'); return; }

    // Pause
    if (id === 'pause_resume') { S.paused = false; AUDIO.playSfx('select'); return; }
    if (id === 'pause_settings') { S.paused = false; S.modal = 'settings'; AUDIO.playSfx('select'); return; }
    if (id === 'pause_howto') { S.paused = false; S.modal = 'howto'; AUDIO.playSfx('select'); return; }
    if (id === 'pause_title') { S.paused = false; S.modal = null; S.screen = 'title'; writeSave(); AUDIO.playBgm('intro'); return; }

    // Prologue
    if (id === 'prologue_skip') { save.prologueDone = true; writeSave(); openDrill(0); return; }
    if (id === 'prologue_next') {
      AUDIO.playSfx('select');
      S.prologueStep++;
      if (S.prologueStep >= T().prologue.length) { save.prologueDone = true; writeSave(); openDrill(0); }
      return;
    }

    // Drilling
    if (id === 'drill_hit') { strikeIce(); return; }
    if (id === 'drill_back') { S.screen = 'play'; AUDIO.playSfx('select'); return; }

    // Play Holes & Dock
    if (id.startsWith('hole_')) { castHole(parseInt(id.slice(5), 10)); return; }
    if (id === 'quick_food') {
      const idx = save.foods.findIndex(c => c > 0);
      if (idx >= 0) consumeFood(idx);
      return;
    }
    if (id === 'dock_drill') {
      const nextUndrilled = save.holes.indexOf(false);
      openDrill(nextUndrilled >= 0 ? nextUndrilled : 0);
      return;
    }
    if (id === 'dock_shop') { S.modal = 'shop'; AUDIO.playSfx('select'); return; }
    if (id === 'dock_quest') { S.modal = 'quest'; AUDIO.playSfx('select'); return; }
    if (id === 'dock_dex') { S.modal = 'dex'; AUDIO.playSfx('select'); return; }
    if (id === 'dock_region') { S.modal = 'region'; AUDIO.playSfx('select'); return; }

    // Fight
    if (id === 'fight_mash') { reelTap(); return; }
    if (id === 'fight_calm') { useCalmSkill(); return; }

    // Catch Result
    if (id === 'catch_keep') { finishCatch(false); return; }
    if (id === 'catch_release') { finishCatch(true); return; }

    // Shop
    if (id.startsWith('shop_tab_')) { S.shopTab = parseInt(id.slice(9), 10); AUDIO.playSfx('select'); return; }
    if (id.startsWith('shop_repair_')) {
      const idx = parseInt(id.slice(12), 10);
      const t = DATA.TOOLS[idx];
      if (save.gold < t.repairCost) { toast(T().noGold, '#ff5964'); AUDIO.playSfx('error'); return; }
      save.gold -= t.repairCost;
      save.toolDur = t.maxDur;
      writeSave(); AUDIO.playSfx('tools'); toast(T().repaired, '#70e000');
      return;
    }
    if (id.startsWith('shop_use_')) { consumeFood(parseInt(id.slice(9), 10)); return; }
    if (id.startsWith('shop_act_')) { handleShopBuyOrEquip(parseInt(id.slice(9), 10)); return; }

    // Quests
    if (id.startsWith('qnpc_')) { S.questNpcIdx = parseInt(id.slice(5), 10); AUDIO.playSfx('select'); return; }
    if (id.startsWith('qclaim_')) { claimQuest(id.slice(7)); return; }

    // Dex
    if (id === 'dex_prev') { S.dexPage = Math.max(0, S.dexPage - 1); AUDIO.playSfx('select'); return; }
    if (id === 'dex_next') { S.dexPage++; AUDIO.playSfx('select'); return; }

    // Region
    if (id.startsWith('region_go_')) {
      const idx = parseInt(id.slice(10), 10);
      save.region = idx;
      save.holes = [false, false, false];
      resetRuntimeHoles();
      S.modal = null;
      writeSave();
      AUDIO.playSfx('wind');
      openDrill(0);
      return;
    }
    if (id.startsWith('region_buy_')) {
      const idx = parseInt(id.slice(11), 10);
      const r = DATA.REGIONS[idx];
      if (save.gold < r.unlockCost) { toast(T().noGold, '#ff5964'); AUDIO.playSfx('error'); return; }
      save.gold -= r.unlockCost;
      save.unlockedRegions[idx] = true;
      save.region = idx;
      save.holes = [false, false, false];
      resetRuntimeHoles();
      S.modal = null;
      writeSave();
      AUDIO.playJingle('success');
      openDrill(0);
      return;
    }
  }

  function consumeFood(idx) {
    if ((save.foods[idx] || 0) <= 0) return;
    const fd = DATA.FOODS[idx];
    save.foods[idx]--;
    save.warmth = Math.min(100, save.warmth + fd.warmth);
    if (fd.lp) save.lp += fd.lp;
    if (fd.heaterSec) save.heaterSec = Math.max(save.heaterSec, fd.heaterSec);
    writeSave();
    AUDIO.playSfx(fd.heaterSec ? 'hot' : 'yum', 0.9);
    toast(T().ateWarm, '#ff9f1c');
  }

  function handleShopBuyOrEquip(idx) {
    if (S.shopTab === 0) {
      const it = DATA.TOOLS[idx];
      if (save.ownedTools[idx]) { save.toolIdx = idx; save.toolDur = it.maxDur; writeSave(); AUDIO.playSfx('select'); return; }
      if (save.gold < it.price) { toast(T().noGold, '#ff5964'); AUDIO.playSfx('error'); return; }
      save.gold -= it.price; save.ownedTools[idx] = true; save.toolIdx = idx; save.toolDur = it.maxDur;
      writeSave(); AUDIO.playJingle('success'); toast(T().bought, '#70e000');
    } else if (S.shopTab === 1) {
      const it = DATA.RODS[idx];
      if (save.ownedRods[idx]) { save.rodIdx = idx; writeSave(); AUDIO.playSfx('select'); return; }
      if (save.gold < it.price) { toast(T().noGold, '#ff5964'); AUDIO.playSfx('error'); return; }
      save.gold -= it.price; save.ownedRods[idx] = true; save.rodIdx = idx;
      writeSave(); AUDIO.playJingle('success'); toast(T().bought, '#70e000');
    } else if (S.shopTab === 2) {
      const it = DATA.LINES[idx];
      if (save.ownedLines[idx]) { save.lineIdx = idx; writeSave(); AUDIO.playSfx('select'); return; }
      if (save.gold < it.price) { toast(T().noGold, '#ff5964'); AUDIO.playSfx('error'); return; }
      save.gold -= it.price; save.ownedLines[idx] = true; save.lineIdx = idx;
      writeSave(); AUDIO.playJingle('success'); toast(T().bought, '#70e000');
    } else if (S.shopTab === 3) {
      const it = DATA.BAITS[idx];
      if (idx === 0) { save.baitIdx = 0; writeSave(); AUDIO.playSfx('select'); return; }
      if (save.gold < it.price) { toast(T().noGold, '#ff5964'); AUDIO.playSfx('error'); return; }
      save.gold -= it.price; save.baits[idx] = (save.baits[idx] || 0) + it.pack; save.baitIdx = idx;
      writeSave(); AUDIO.playSfx('yum'); toast(T().bought, '#70e000');
    } else {
      const it = DATA.FOODS[idx];
      if (save.gold < it.price) { toast(T().noGold, '#ff5964'); AUDIO.playSfx('error'); return; }
      save.gold -= it.price; save.foods[idx] = (save.foods[idx] || 0) + 1;
      writeSave(); AUDIO.playSfx('yum'); toast(T().bought, '#70e000');
    }
  }

  function claimQuest(qid) {
    for (const npc of DATA.NPCS) {
      for (const q of npc.quests) {
        if (q.id === qid && !save.claimedQuests[qid] && questProgress(q) >= q.target) {
          save.claimedQuests[qid] = true;
          save.gold += q.rewardGold;
          save.lp += q.rewardLp;
          if (q.rewardFood === 'food2') save.foods[2] = (save.foods[2] || 0) + 1;
          if (typeof q.unlockRegion === 'number') save.unlockedRegions[q.unlockRegion] = true;
          writeSave();
          AUDIO.playJingle('levelup');
          toast(`+${q.rewardGold}G  +${q.rewardLp}LP!`, '#ffe066');
          return;
        }
      }
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const pt = getCanvasPos(e);
    // Hit test top-most zones in reverse order
    for (let i = S.clickZones.length - 1; i >= 0; i--) {
      const z = S.clickZones[i];
      if (pt.x >= z.x && pt.x <= z.x + z.w && pt.y >= z.y && pt.y <= z.y + z.h) {
        handleAction(z.id);
        return;
      }
    }
    // Convenience tap anywhere during drill/fight
    if (!S.paused && !S.modal) {
      if (S.screen === 'drill') strikeIce();
      else if (S.screen === 'fight') reelTap();
    }
  });

  window.addEventListener('keydown', (e) => {
    AUDIO.init();
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (S.modal) { S.modal = null; return; }
      if (S.screen === 'play' || S.screen === 'drill' || S.screen === 'fight') S.paused = !S.paused;
      return;
    }
    if (S.paused || S.modal) return;
    if (S.screen === 'drill' && (e.key === ' ' || e.key === 'Enter' || e.key === '5')) { e.preventDefault(); strikeIce(); }
    else if (S.screen === 'fight' && (e.key === ' ' || e.key === 'Enter' || e.key === '5')) { e.preventDefault(); reelTap(); }
    else if (S.screen === 'play' && (e.key === '1' || e.key === '2' || e.key === '3')) { castHole(parseInt(e.key, 10) - 1); }
  });

  // Expose safe inspection hook for automated verification
  window.__WAWA_ICE__ = {
    getState: () => ({ screen: S.screen, modal: S.modal, paused: S.paused, lang: LANG, save }),
    forceBite: (idx = 0) => { save.holes[idx] = true; S.holes[idx].state = 'biting'; S.holes[idx].biteT = 6; },
    startFightNow: (idx = 0) => { save.holes[idx] = true; startFight(idx); },
    openModal: (m) => { S.modal = m; },
  };

  // Main RAF loop
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
