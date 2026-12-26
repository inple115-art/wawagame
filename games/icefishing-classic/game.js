(() => {
  const W = 176, H = 220;
  const SAVE_KEY = 'icefishing_classic_2007_v1';

  // Equipment & Item static specs from original h2/h3 texts
  const TOOLS = [
    { id: 0, power: 3,  price: 0,      sprite: 'tool_0', hole: 'hole_1' },
    { id: 1, power: 6,  price: 600,    sprite: 'tool_1', hole: 'hole_4' },
    { id: 2, power: 8,  price: 1500,   sprite: 'tool_2', hole: 'hole_6' },
    { id: 3, power: 10, price: 3200,   sprite: 'tool_3', hole: 'hole_8' },
    { id: 4, power: 12, price: 6000,   sprite: 'tool_4', hole: 'hole_29' },
    { id: 5, power: 15, price: 11000,  sprite: 'tool_5', hole: 'hole_31' },
    { id: 6, power: 18, price: 18000,  sprite: 'tool_6', hole: 'hole_9' },
    { id: 7, power: 20, price: 28000,  sprite: 'tool_7', hole: 'hole_11' },
  ];
  const POLES = [
    { id: 0, flex: 3, price: 0,     sprite: 'pole_0' },
    { id: 1, flex: 4, price: 1200,  sprite: 'pole_1' },
    { id: 2, flex: 5, price: 3500,  sprite: 'pole_2' },
    { id: 3, flex: 6, price: 8500,  sprite: 'pole_3' },
    { id: 4, flex: 7, price: 18000, sprite: 'pole_4' },
  ];
  const LINES = [
    { id: 0, tension: 60, price: 0,    sprite: 'line_0' },
    { id: 1, tension: 63, price: 700,  sprite: 'line_1' },
    { id: 2, tension: 66, price: 1800, sprite: 'line_2' },
    { id: 3, tension: 69, price: 4200, sprite: 'line_3' },
    { id: 4, tension: 72, price: 9000, sprite: 'line_4' },
  ];
  const BAITS = [
    { id: 0, price: 50,   pack: 10, sprite: 'bait_0' },
    { id: 1, price: 100,  pack: 10, sprite: 'bait_1' },
    { id: 2, price: 180,  pack: 10, sprite: 'bait_2' },
    { id: 3, price: 300,  pack: 10, sprite: 'bait_3' },
    { id: 4, price: 450,  pack: 10, sprite: 'bait_4' },
    { id: 5, price: 650,  pack: 10, sprite: 'bait_5' },
    { id: 6, price: 900,  pack: 10, sprite: 'bait_6' },
    { id: 7, price: 1200, pack: 10, sprite: 'bait_7' },
    { id: 8, price: 1600, pack: 10, sprite: 'bait_8' },
    { id: 9, price: 2200, pack: 10, sprite: 'bait_9' },
  ];
  const FOODS = [
    { id: 0,  heal: 15,  price: 120,  rare: false, sprite: 'item_0' },
    { id: 1,  heal: 20,  price: 180,  rare: false, sprite: 'item_1' },
    { id: 2,  heal: 30,  price: 280,  rare: false, sprite: 'item_2' },
    { id: 3,  heal: 40,  price: 400,  rare: false, sprite: 'item_3' },
    { id: 4,  heal: 50,  price: 550,  rare: false, sprite: 'item_4' },
    { id: 5,  heal: 70,  price: 800,  rare: false, sprite: 'item_5' },
    { id: 6,  heal: 90,  price: 1100, rare: false, sprite: 'item_6' },
    { id: 7,  heal: 130, price: 1600, rare: false, sprite: 'item_7' },
    { id: 8,  heal: 150, price: 2200, rare: false, sprite: 'item_8' },
    { id: 9,  heal: 200, price: 3200, rare: false, sprite: 'item_9' },
    { id: 10, heal: 220, price: 0,    rare: true,  sprite: 'item_10' },
    { id: 11, heal: 250, price: 0,    rare: true,  sprite: 'item_11' },
    { id: 12, heal: 280, price: 0,    rare: true,  sprite: 'item_12' },
    { id: 13, heal: 320, price: 0,    rare: true,  sprite: 'item_13' },
    { id: 14, heal: 400, price: 0,    rare: true,  sprite: 'item_14' },
  ];
  const HOTS = [
    { id: 0,  sec: 60,  price: 150,  rare: false, sprite: 'item_15' },
    { id: 1,  sec: 80,  price: 220,  rare: false, sprite: 'item_16' },
    { id: 2,  sec: 100, price: 320,  rare: false, sprite: 'item_17' },
    { id: 3,  sec: 130, price: 450,  rare: false, sprite: 'item_18' },
    { id: 4,  sec: 150, price: 600,  rare: false, sprite: 'item_19' },
    { id: 5,  sec: 180, price: 800,  rare: false, sprite: 'item_20' },
    { id: 6,  sec: 200, price: 1000, rare: false, sprite: 'item_21' },
    { id: 7,  sec: 300, price: 1500, rare: false, sprite: 'item_22' },
    { id: 8,  sec: 480, price: 2400, rare: false, sprite: 'item_23' },
    { id: 9,  sec: 500, price: 3000, rare: false, sprite: 'item_24' },
    { id: 10, sec: 600, price: 0,    rare: true,  sprite: 'item_25' },
    { id: 11, sec: 720, price: 0,    rare: true,  sprite: 'item_26' },
    { id: 12, sec: 840, price: 0,    rare: true,  sprite: 'item_27' },
    { id: 13, sec: 960, price: 0,    rare: true,  sprite: 'item_28' },
    { id: 14, sec: 1200,price: 0,    rare: true,  sprite: 'item_29' },
  ];

  // 23 fish base stats (price, exp, baseLen cm, fightPower)
  const FISH_STATS = [
    { price: 80,   exp: 12,  len: 12,  pow: 14 }, // 0 빙어
    { price: 110,  exp: 16,  len: 14,  pow: 16 }, // 1 피래미
    { price: 160,  exp: 22,  len: 18,  pow: 20 }, // 2 꺽지
    { price: 240,  exp: 30,  len: 32,  pow: 26 }, // 3 메기
    { price: 210,  exp: 28,  len: 24,  pow: 23 }, // 4 붕어
    { price: 290,  exp: 36,  len: 22,  pow: 28 }, // 5 빠가사리
    { price: 340,  exp: 42,  len: 35,  pow: 31 }, // 6 누치
    { price: 390,  exp: 48,  len: 28,  pow: 33 }, // 7 끄리
    { price: 460,  exp: 56,  len: 38,  pow: 38 }, // 8 배스
    { price: 540,  exp: 65,  len: 44,  pow: 42 }, // 9 향어
    { price: 620,  exp: 74,  len: 48,  pow: 45 }, // 10 드렁허리
    { price: 750,  exp: 88,  len: 42,  pow: 50 }, // 11 쏘가리
    { price: 820,  exp: 95,  len: 36,  pow: 52 }, // 12 풀망둑
    { price: 900,  exp: 105, len: 30,  pow: 54 }, // 13 학공치
    { price: 1050, exp: 120, len: 40,  pow: 58 }, // 14 황어
    { price: 1250, exp: 140, len: 46,  pow: 62 }, // 15 무지개송어
    { price: 1500, exp: 165, len: 58,  pow: 68 }, // 16 잉어
    { price: 1850, exp: 195, len: 68,  pow: 74 }, // 17 가물치
    { price: 2200, exp: 230, len: 64,  pow: 78 }, // 18 강준치
    { price: 2600, exp: 270, len: 72,  pow: 84 }, // 19 농어
    { price: 5500, exp: 350, len: 45,  pow: 76, jackpot: true }, // 20 토끼
    { price: 7500, exp: 450, len: 52,  pow: 82, jackpot: true }, // 21 거북이
    { price: 12000,exp: 650, len: 99,  pow: 92, jackpot: true }, // 22 산신령
  ];

  // 11 Quests mapped to 11 spots (npc: 0=이장, 1=부인, 2=아들, 3=며느리, 4=손녀)
  const QUEST_DEFS = [
    { id: 0,  spot: 0,  npc: 0, req: [{ fish: 0, count: 5 }], rewardMoney: 800,  rewardFood: 10 },
    { id: 1,  spot: 1,  npc: 4, req: [{ fish: 1, count: 5 }], rewardMoney: 1200, rewardHot: 10 },
    { id: 2,  spot: 2,  npc: 2, req: [{ fish: 0, count: 15 }, { fish: 3, count: 3 }], rewardMoney: 2200, rewardFood: 11 },
    { id: 3,  spot: 3,  npc: 4, req: [{ fish: 4, count: 10 }], rewardMoney: 2800, rewardHot: 11 },
    { id: 4,  spot: 4,  npc: 0, req: [{ fish: 9, count: 3 }], rewardMoney: 3800, rewardFood: 12 },
    { id: 5,  spot: 5,  npc: 3, req: [{ fish: 11, count: 3 }], rewardMoney: 5000, rewardHot: 12 },
    { id: 6,  spot: 6,  npc: 1, req: [{ fish: 13, count: 3 }, { fish: 5, count: 5 }, { fish: 9, count: 1 }], rewardMoney: 6500, rewardFood: 13 },
    { id: 7,  spot: 7,  npc: 2, req: [{ fish: 15, count: 5 }, { fish: 16, count: 1 }], rewardMoney: 8500, rewardHot: 13 },
    { id: 8,  spot: 8,  npc: 3, req: [{ fish: 16, count: 3 }], rewardMoney: 10500, rewardFood: 14 },
    { id: 9,  spot: 9,  npc: 1, req: [{ fish: 17, count: 1 }, { fish: 19, count: 5 }], rewardMoney: 14000, rewardHot: 14 },
    { id: 10, spot: 10, npc: 4, req: [{ fish: 18, count: 9 }, { fish: 19, count: 9 }], rewardMoney: 25000, rewardFood: 14 },
  ];

  // 11 Spots specs (temp, ice mm, reqLv)
  const SPOTS = [
    { id: 0,  temp: -5,  iceMm: 8,  reqLv: 1 },
    { id: 1,  temp: -7,  iceMm: 10, reqLv: 2 },
    { id: 2,  temp: -9,  iceMm: 13, reqLv: 3 },
    { id: 3,  temp: -11, iceMm: 15, reqLv: 4 },
    { id: 4,  temp: -12, iceMm: 18, reqLv: 5 },
    { id: 5,  temp: -14, iceMm: 20, reqLv: 6 },
    { id: 6,  temp: -15, iceMm: 23, reqLv: 7 },
    { id: 7,  temp: -17, iceMm: 26, reqLv: 8 },
    { id: 8,  temp: -18, iceMm: 29, reqLv: 9 },
    { id: 9,  temp: -20, iceMm: 32, reqLv: 10 },
    { id: 10, temp: -22, iceMm: 36, reqLv: 11 },
  ];

  // Sprite cache
  const imgs = {};
  function loadImg(key, src) {
    const im = new Image();
    im.src = src;
    imgs[key] = im;
    return im;
  }
  function getImg(key) {
    const im = imgs[key];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  }

  function preloadSprites() {
    loadImg('world_map', 'assets/world_map.png');
    // Title & PNGs
    ['logo','stm','ok','end_0','end_1','end_2','end_3','end_4','end_5'].forEach(k => loadImg('png_' + k, `assets/png/${k}.png`));
    for (let i = 0; i <= 18; i++) loadImg('tbg_' + i, `assets/png/bg_${i}.png`);
    // Fish 0..22
    for (let i = 0; i < 23; i++) loadImg('fish_' + i, `assets/sprites/fish_${i}.png`);
    // NPCs 0..4
    for (let i = 0; i < 5; i++) loadImg('npc_' + i, `assets/sprites/npc_${i}.png`);
    // Tools, poles, lines, baits, items
    for (let i = 0; i < 8; i++) loadImg('tool_' + i, `assets/sprites/tool_${i}.png`);
    for (let i = 0; i < 5; i++) loadImg('pole_' + i, `assets/sprites/pole_${i}.png`);
    for (let i = 0; i < 5; i++) loadImg('line_' + i, `assets/sprites/line_${i}.png`);
    for (let i = 0; i < 10; i++) loadImg('bait_' + i, `assets/sprites/bait_${i}.png`);
    for (let i = 0; i < 30; i++) loadImg('item_' + i, `assets/sprites/item_${i}.png`);
    // Drilling hole sprites
    [0,1,4,6,8,9,10,11,14,15,16,17,18,19,27,28,29,31].forEach(i => loadImg('hole_' + i, `assets/sprites/hole_${i}.png`));
    // Fishing bg & elements
    [0,1,2,3,5,6,8,10,12,14,15,16,17,18,19,24,25,30].forEach(i => loadImg('bg_' + i, `assets/sprites/bg_${i}.png`));
    [0,1,2,3,4,8,9,10,12,13,14,15,16,17,18,27,28,29].forEach(i => loadImg('fishing_' + i, `assets/sprites/fishing_${i}.png`));
    // Characters & reactions
    [6,10,12,13,26,29,30].forEach(i => loadImg('ch_' + i, `assets/sprites/ch_${i}.png`));
    [12,13,14,15,18,19,23,25,26,38].forEach(i => loadImg('ch2_' + i, `assets/sprites/ch2_${i}.png`));
    [0,4,5,7,12,14,17,18].forEach(i => loadImg('men_' + i, `assets/sprites/men_${i}.png`));
    // VS Fight sprites
    [0,1,5,9,10,17,22,23].forEach(i => loadImg('vs_' + i, `assets/sprites/vs_${i}.png`));
  }

  let origData = null;
  fetch('assets/data/original_data.json').then(r => r.json()).then(d => { origData = d; }).catch(() => {});

  // Default Save State
  function createDefaultSave() {
    return {
      money: 500,
      level: 1,
      exp: 0,
      lp: 0,
      hp: 100,
      maxHp: 100,
      caughtTotal: 0,
      ownedTools: [0],
      ownedPoles: [0],
      ownedLines: [0],
      equipTool: 0,
      equipPole: 0,
      equipLine: 0,
      equipBait: 0,
      baits: { 0: 30 },
      foods: { 0: 2 },
      hots: { 0: 1 },
      creel: [], // [{fish, len, price, grade}]
      acceptedQuests: {}, // qid -> { progress: {fishId: count} }
      completedQuests: [],
      seenQuests: [],
    };
  }

  let save = createDefaultSave();
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) save = { ...createDefaultSave(), ...JSON.parse(raw) };
    } catch {}
  }
  function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
  }
  loadSave();

  function expForNext(lv) { return Math.floor(60 * Math.pow(1.48, lv - 1)); }

  // Game Runtime State
  const state = {
    screen: 'TITLE', // TITLE, HUB, MAP, QUEST_DIALOG, DRILL, FISHING, FIGHT, CATCH, SHOP, ITEMS, CREEL, PROFILE, HELP, SUBMENU
    prevScreen: 'HUB',
    t: 0,
    cursor: 0,
    subTab: 0,
    scroll: 0,
    toast: null, // { text, timer, color }
    spotId: 0,
    // Quest dialog
    questDialog: null, // { qid, pages, pageIdx, mode: 'intro'|'retreat'|'info' }
    // Drilling
    drill: null,
    // Fishing
    fishing: null,
    // Fight
    fight: null,
    // Catch result
    catchRes: null,
    // Item drawer in fishing
    itemDrawer: false,
    itemDrawerTab: 0,
    itemDrawerCursor: 0,
    // Help
    helpTab: 0,
    helpPage: 0,
    // Clickable hitboxes rebuilt every frame
    hitboxes: [],
  };

  function showToast(text, color = '#ffe566', dur = 1.8) {
    state.toast = { text, color, timer: dur };
  }

  // ---- HELPER: Draw retro pixel box & text ----
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  function drawBox(x, y, w, h, bg = '#fff7e0', border = '#241400', r = 3) {
    ctx.fillStyle = border;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  }

  function drawText(text, x, y, color = '#1a1000', size = 9, align = 'left', outline = null) {
    ctx.font = `bold ${size}px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans JP", sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    if (outline) {
      ctx.fillStyle = outline;
      ctx.fillText(text, x - 1, y);
      ctx.fillText(text, x + 1, y);
      ctx.fillText(text, x, y - 1);
      ctx.fillText(text, x, y + 1);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function wrapLines(text, maxChars = 18) {
    const raw = String(text || '').replace(/\$/g, '\n').split('\n');
    const out = [];
    for (const seg of raw) {
      let line = '';
      for (const ch of seg) {
        line += ch;
        if (line.length >= maxChars) { out.push(line); line = ''; }
      }
      if (line.length || !seg.length) out.push(line);
    }
    return out;
  }

  function addHit(x, y, w, h, fn) {
    state.hitboxes.push({ x, y, w, h, fn });
  }

  // ---- SCENERY: Shared snowy village top header (matching Ref #1) ----
  function drawWinterSkyAndVillage(temp, isNight = false) {
    // Sky
    const hour = new Date().getHours();
    const sunset = !isNight && (hour >= 17 && hour < 20);
    const night = isNight || (hour >= 20 || hour < 6);
    ctx.fillStyle = night ? '#1c2b59' : sunset ? '#f5986e' : '#85b8f2';
    ctx.fillRect(0, 0, W, 38);

    // Distant hills
    const m1 = getImg('bg_1');
    const m2 = getImg('bg_2');
    if (m1) ctx.drawImage(m1, 8, 2);
    if (m2) ctx.drawImage(m2, 92, 4);

    // Moon or sun
    const cel = getImg(night ? 'bg_24' : 'bg_25');
    if (cel && (night || sunset)) ctx.drawImage(cel, 146, 2, 16, 16);

    // Shoreline snow & brown bank
    const shore = getImg('bg_0');
    if (shore) ctx.drawImage(shore, 0, 14);
    else {
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 16, W, 12);
      ctx.fillStyle = '#db9200'; ctx.fillRect(0, 26, W, 5);
    }

    // Village houses & trees on horizon (Ref #1 layout!)
    const h1 = getImg('bg_12'), h2 = getImg('bg_6'), h3 = getImg('bg_8'), h4 = getImg('bg_10'), tree = getImg('bg_14'), dock = getImg('bg_30');
    if (h1) ctx.drawImage(h1, 44, 4);
    if (h2) ctx.drawImage(h2, 54, 8, 12, 10);
    if (tree) { ctx.drawImage(tree, 70, 5); ctx.drawImage(tree, 80, 9); }
    if (h3) ctx.drawImage(h3, 92, 4);
    if (tree) ctx.drawImage(tree, 108, 5);
    if (h1) ctx.drawImage(h1, 142, 4);
    if (h4) ctx.drawImage(h4, 154, 2);
    if (dock) ctx.drawImage(dock, 26, 20);

    // Frozen ice sheet
    ctx.fillStyle = night ? '#6f94c4' : '#b6dbff';
    ctx.fillRect(0, 35, W, H - 35);

    // Ice cracks & snow patches
    const c1 = getImg('bg_16'), c2 = getImg('bg_17');
    if (c1) { ctx.drawImage(c1, 66, 44); ctx.drawImage(c1, 130, 66); }
    if (c2) { ctx.drawImage(c2, 102, 52); ctx.drawImage(c2, 84, 78); }

    // Top-left jagged -5°C temperature badge (Ref #1!)
    ctx.fillStyle = '#240c00';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(48, 0); ctx.lineTo(44, 10); ctx.lineTo(50, 15);
    ctx.lineTo(36, 18); ctx.lineTo(24, 22); ctx.lineTo(12, 19); ctx.lineTo(0, 21);
    ctx.closePath(); ctx.fill();
    drawText(`${temp}°C`, 22, 5, '#ffffff', 9, 'center');
  }

  // ---- FLOW TRANSITIONS ----
  function goHub() {
    state.screen = 'HUB';
    state.cursor = 0;
    window.RetroAudio.playSeq('intro', true);
  }

  function enterSpot(spotId) {
    const sp = SPOTS[spotId];
    if (save.level < sp.reqLv) {
      window.RetroAudio.playSfx('error');
      showToast(`${I18N.t('lockedSpot')} (${I18N.t('spotRequire')} ${sp.reqLv})`, '#ff7a7a');
      return;
    }
    state.spotId = spotId;
    window.RetroAudio.playSfx('start');
    // Check if spot has an unaccepted, uncompleted quest -> show original NPC quest dialogue!
    const q = QUEST_DEFS.find(q => q.spot === spotId);
    if (q && !save.completedQuests.includes(q.id) && !save.acceptedQuests[q.id]) {
      openQuestDialog(q.id, 'intro');
      return;
    }
    startDrilling(spotId);
  }

  function openQuestDialog(qid, mode = 'intro') {
    const qDef = QUEST_DEFS[qid];
    let pages = [];
    if (I18N.getLang() === 'ko' && origData && origData.quests && origData.quests[qid]) {
      pages = origData.quests[qid].dialog.slice();
    } else {
      pages = [I18N.t('questAims')[qid]];
    }
    if (!pages.length) pages = [I18N.t('questAims')[qid]];
    state.questDialog = { qid, npc: qDef.npc, pages, pageIdx: 0, mode, choice: 0 };
    state.screen = 'QUEST_DIALOG';
  }

  function startDrilling(spotId) {
    const sp = SPOTS[spotId];
    state.toast = null;
    state.screen = 'DRILL';
    state.drill = {
      iceTotal: sp.iceMm,
      iceLeft: sp.iceMm,
      phase: 'aim', // aim -> power -> strike -> done
      aimX: 0.15,
      aimDir: 1,
      aimSpeed: 1.15 + spotId * 0.08,
      aimQuality: 0, // 0..1
      powerVal: 0.1,
      powerDir: 1,
      powerSpeed: 1.65 + spotId * 0.07,
      strikeTimer: 0,
      lastHitText: '',
      lastHitColor: '#fff',
      shake: 0,
      bubbles: Array.from({ length: 8 }, (_, i) => ({ x: 14 + (i * 19) % 130, y: 175 + (i * 11) % 34, s: 12 + (i % 3) * 8 })),
      bgFish: [
        { x: 56, y: 196, dir: 1, sp: 16, col: '#5ecbff' },
        { x: 118, y: 186, dir: -1, sp: 22, col: '#35d07f' },
      ],
    };
  }

  function startFishing() {
    state.screen = 'FISHING';
    state.itemDrawer = false;
    window.RetroAudio.stopBgm();
    window.RetroAudio.playSfx('wind', 0.45);
    state.fishing = {
      heatTimer: 0,
      coldTick: 0,
      speech: null, // { text, sprite, timer }
      slots: [0, 1, 2].map(i => ({
        id: i,
        x: 34 + i * 54,
        y: 126 + (i === 1 ? 14 : 0),
        state: 'idle', // idle, waiting, biting
        timer: 0,
        biteWindow: 0,
        bobPhase: i * 1.7,
        fishId: 0,
      })),
    };
  }

  function pickFishForSpot(spotId, baitId, forceJackpot) {
    if (forceJackpot) {
      return 20 + Math.floor(Math.random() * 3); // 20=토끼, 21=거북이, 22=산신령
    }
    if (origData && origData.mapFishRange && origData.mapFishWeight) {
      const [mStart, mEnd] = origData.mapFishRange[spotId] || [0, 2];
      const mWeights = origData.mapFishWeight[spotId] || [500, 500];
      const [bStart, bEnd] = origData.baitFishRange[baitId] || [0, 8];
      const bWeights = origData.baitFishWeight[baitId] || [];
      const pool = [];
      let sum = 0;
      for (let f = mStart; f < mEnd; f++) {
        const mw = mWeights[f - mStart] || 100;
        const bw = (f >= bStart && f < bEnd) ? (bWeights[f - bStart] || 100) : 35;
        const w = mw * bw;
        pool.push({ f, w });
        sum += w;
      }
      if (sum > 0) {
        let r = Math.random() * sum;
        for (const p of pool) {
          r -= p.w;
          if (r <= 0) return Math.min(22, p.f);
        }
      }
    }
    return Math.min(19, spotId * 2 + Math.floor(Math.random() * 2));
  }

  function startFight(slotIndex, fishId) {
    const fStat = FISH_STATS[fishId] || FISH_STATS[0];
    const pole = POLES[save.equipPole];
    const line = LINES[save.equipLine];
    state.screen = 'FIGHT';
    window.RetroAudio.playSeq('fight', true);
    const taunts = I18N.t('fishTaunts');
    state.fight = {
      slotIndex,
      fishId,
      progress: 35, // 0..100 (100 = caught, 0 = escaped)
      tension: 10,  // 0..100 (100 = line snap)
      maxTension: line.tension + 40, // 100..112
      pullPower: 4.4 + pole.flex * 0.72,
      fishPull: 8 + fStat.pow * 0.24,
      angry: false,
      angryTimer: 1.6 + Math.random() * 1.6,
      taunt: taunts[Math.floor(Math.random() * taunts.length)],
      tauntTimer: 2.2,
      gem: null, // { type: 0..6, timer }
      gemCooldown: 2.5 + Math.random() * 2.5,
      buff: null, // { type, timer }
      shake: 0,
      mashAnim: 0,
      resultDelay: 0,
      outcome: null, // 'win' | 'snap' | 'escape'
    };
  }

  function finishCatch(fishId) {
    const fStat = FISH_STATS[fishId] || FISH_STATS[0];
    const len = Math.max(8, Math.round(fStat.len * (0.78 + Math.random() * 0.48)));
    const grade = len >= fStat.len * 1.12 ? 2 : len >= fStat.len * 0.94 ? 1 : 0; // 0=매운탕감, 1=회무침감, 2=횟감
    const mult = grade === 2 ? 1.45 : grade === 1 ? 1.15 : 0.9;
    const price = Math.round(fStat.price * mult);
    const expGain = Math.round(fStat.exp * mult);

    save.caughtTotal += 1;
    save.exp += expGain;
    let leveledUp = false;
    while (save.level < 11 && save.exp >= expForNext(save.level)) {
      save.exp -= expForNext(save.level);
      save.level += 1;
      save.maxHp += 10;
      save.hp = save.maxHp;
      leveledUp = true;
    }

    // Check jackpot bonus rare drop!
    let rareDropped = null;
    if (fStat.jackpot) {
      save.lp = 0;
      if (Math.random() < 0.7) {
        const fid = 10 + Math.floor(Math.random() * 5);
        save.foods[fid] = (save.foods[fid] || 0) + 1;
        rareDropped = I18N.t('foods')[fid];
      }
    }

    // Update active quests!
    let questCleared = null;
    for (const qidStr of Object.keys(save.acceptedQuests)) {
      const qid = Number(qidStr);
      const qDef = QUEST_DEFS[qid];
      const qState = save.acceptedQuests[qid];
      if (!qDef || !qState) continue;
      if (qDef.req.some(r => r.fish === fishId)) {
        qState.progress[fishId] = (qState.progress[fishId] || 0) + 1;
      }
      const done = qDef.req.every(r => (qState.progress[r.fish] || 0) >= r.count);
      if (done) {
        delete save.acceptedQuests[qid];
        if (!save.completedQuests.includes(qid)) save.completedQuests.push(qid);
        save.money += qDef.rewardMoney;
        if (qDef.rewardFood !== undefined) save.foods[qDef.rewardFood] = (save.foods[qDef.rewardFood] || 0) + 1;
        if (qDef.rewardHot !== undefined) save.hots[qDef.rewardHot] = (save.hots[qDef.rewardHot] || 0) + 1;
        questCleared = qDef;
      }
    }

    persistSave();
    window.RetroAudio.stopBgm();
    window.RetroAudio.playSeq(leveledUp ? 'levelup' : 'win', false);

    state.catchRes = {
      fishId, len, grade, price, expGain, leveledUp, rareDropped, questCleared,
      lpGain: fStat.jackpot ? 35 : Math.min(35, 12 + Math.floor(fishId * 1.1)),
    };
    state.screen = 'CATCH';
  }

  // ---- INPUT HANDLER (Keyboard + Keypad + Canvas Tap) ----
  function handleKey(key) {
    window.RetroAudio.init();
    const k = key === ' ' || key === 'Enter' ? '5' : key;

    if (k === '*') {
      if (['FISHING', 'DRILL', 'FIGHT'].includes(state.screen)) {
        state.prevScreen = state.screen;
        state.screen = 'SUBMENU';
        state.cursor = 0;
        window.RetroAudio.playSfx('select');
        return;
      } else if (state.screen === 'SUBMENU') {
        state.screen = state.prevScreen;
        window.RetroAudio.playSfx('move');
        return;
      }
    }

    if (state.screen === 'TITLE') {
      window.RetroAudio.playSfx('select');
      goHub();
      return;
    }

    if (state.screen === 'HUB') {
      const len = 6;
      if (k === 'ArrowUp' || k === '2') { state.cursor = (state.cursor + len - 1) % len; window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowDown' || k === '8') { state.cursor = (state.cursor + 1) % len; window.RetroAudio.playSfx('move'); }
      else if (k === '5') {
        window.RetroAudio.playSfx('select');
        if (state.cursor === 0) { state.screen = 'MAP'; state.cursor = Math.min(state.spotId, save.level - 1); }
        else if (state.cursor === 1) { state.prevScreen = 'HUB'; state.screen = 'PROFILE'; }
        else if (state.cursor === 2) { state.screen = 'SHOP'; state.subTab = 0; state.cursor = 0; state.scroll = 0; }
        else if (state.cursor === 3) { state.screen = 'ITEMS'; state.subTab = 0; state.cursor = 0; state.scroll = 0; }
        else if (state.cursor === 4) { state.screen = 'CREEL'; state.cursor = 0; state.scroll = 0; }
        else if (state.cursor === 5) { state.prevScreen = 'HUB'; state.screen = 'HELP'; state.helpTab = 0; state.helpPage = 0; }
      }
      return;
    }

    if (state.screen === 'MAP') {
      if (k === 'Escape') { window.RetroAudio.playSfx('move'); goHub(); return; }
      if (k === 'ArrowLeft' || k === '4' || k === 'ArrowUp' || k === '2') {
        state.cursor = (state.cursor + 10) % 11; window.RetroAudio.playSfx('move');
      } else if (k === 'ArrowRight' || k === '6' || k === 'ArrowDown' || k === '8') {
        state.cursor = (state.cursor + 1) % 11; window.RetroAudio.playSfx('move');
      } else if (k === '5') {
        enterSpot(state.cursor);
      }
      return;
    }

    if (state.screen === 'QUEST_DIALOG') {
      const qd = state.questDialog;
      if (qd.mode === 'info') {
        if (k === '5' || k === 'Escape' || k === '0') {
          state.screen = state.prevScreen;
          window.RetroAudio.playSfx('move');
        }
        return;
      }
      if (qd.mode === 'retreat') {
        if (k === 'ArrowLeft' || k === '4' || k === 'ArrowRight' || k === '6') {
          qd.choice = 1 - qd.choice; window.RetroAudio.playSfx('move');
        } else if (k === '5') {
          window.RetroAudio.playSfx('select');
          if (qd.choice === 0) goHub();
          else state.screen = 'FISHING';
        } else if (k === 'Escape') { state.screen = 'FISHING'; }
        return;
      }
      // intro quest dialog
      if (qd.pageIdx < qd.pages.length - 1) {
        if (k === '5' || k === 'ArrowRight' || k === '6') {
          qd.pageIdx += 1; window.RetroAudio.playSfx('move');
        } else if (k === 'Escape') {
          qd.pageIdx = qd.pages.length - 1; window.RetroAudio.playSfx('move');
        }
      } else {
        if (k === 'ArrowLeft' || k === '4' || k === 'ArrowRight' || k === '6') {
          qd.choice = 1 - qd.choice; window.RetroAudio.playSfx('move');
        } else if (k === '5') {
          window.RetroAudio.playSfx('select');
          if (qd.choice === 0) {
            save.acceptedQuests[qd.qid] = { progress: {} };
            persistSave();
            showToast(I18N.t('questTitle') + ' OK!', '#7dff9e');
          }
          startDrilling(state.spotId);
        } else if (k === 'Escape') {
          startDrilling(state.spotId);
        }
      }
      return;
    }

    if (state.screen === 'DRILL') {
      const d = state.drill;
      if (k === 'Escape') { goHub(); return; }
      if (k === '5') {
        if (d.phase === 'aim') {
          // Center yellow zone is 0.42 .. 0.58
          const dist = Math.abs(d.aimX - 0.5);
          d.aimQuality = dist <= 0.085 ? 1.0 : dist <= 0.18 ? 0.65 : 0.25;
          d.phase = 'power';
          d.powerVal = 0.05;
          d.powerDir = 1;
          window.RetroAudio.playSfx('select');
        } else if (d.phase === 'power') {
          const tool = TOOLS[save.equipTool];
          const dmg = Math.max(1, Math.round(tool.power * (0.45 + d.aimQuality * 0.55) * (0.4 + d.powerVal * 0.9)));
          d.iceLeft = Math.max(0, d.iceLeft - dmg);
          d.phase = 'strike';
          d.strikeTimer = 0.55;
          d.shake = 0.28;
          if (d.aimQuality >= 1.0 && d.powerVal >= 0.72) {
            d.lastHitText = `${I18N.t('drillCrit')} -${dmg}mm`;
            d.lastHitColor = '#ffe44d';
            window.RetroAudio.playSfx('boom');
          } else if (d.aimQuality <= 0.3) {
            d.lastHitText = `${I18N.t('drillMiss')} -${dmg}mm`;
            d.lastHitColor = '#ff8a8a';
            window.RetroAudio.playSfx('mistake');
          } else {
            d.lastHitText = `${I18N.t('drillHit')} -${dmg}mm`;
            d.lastHitColor = '#99f3ff';
            window.RetroAudio.playSfx('tools');
          }
        }
      }
      return;
    }

    if (state.screen === 'FISHING') {
      const f = state.fishing;
      if (state.itemDrawer) {
        if (k === 'Escape' || k === '#') { state.itemDrawer = false; window.RetroAudio.playSfx('move'); return; }
        if (k === 'ArrowLeft' || k === '4' || k === 'ArrowRight' || k === '6') {
          state.itemDrawerTab = 1 - state.itemDrawerTab; state.itemDrawerCursor = 0; window.RetroAudio.playSfx('move'); return;
        }
        const ownedList = getOwnedDrawerItems(state.itemDrawerTab);
        if (k === 'ArrowUp' || k === '2') { state.itemDrawerCursor = Math.max(0, state.itemDrawerCursor - 1); window.RetroAudio.playSfx('move'); }
        else if (k === 'ArrowDown' || k === '8') { state.itemDrawerCursor = Math.min(Math.max(0, ownedList.length - 1), state.itemDrawerCursor + 1); window.RetroAudio.playSfx('move'); }
        else if (k === '5' && ownedList[state.itemDrawerCursor]) {
          useDrawerItem(state.itemDrawerTab, ownedList[state.itemDrawerCursor].id);
        }
        return;
      }

      if (k === '#') { state.itemDrawer = true; state.itemDrawerCursor = 0; window.RetroAudio.playSfx('select'); return; }
      if (k === '0') {
        state.prevScreen = 'FISHING';
        const activeIds = Object.keys(save.acceptedQuests).map(Number);
        const qid = activeIds.length ? activeIds[0] : state.spotId;
        state.questDialog = { qid, npc: QUEST_DEFS[qid].npc, pages: [], pageIdx: 0, mode: 'info', choice: 0 };
        state.screen = 'QUEST_DIALOG';
        window.RetroAudio.playSfx('select');
        return;
      }
      if (k === 'Escape') {
        attemptRetreat();
        return;
      }
      if (k === '1' || k === '2' || k === '3') {
        interactBobber(Number(k) - 1);
      } else if (k === '5') {
        // Smart action: hook any biting bobber first, else cast first idle bobber!
        const biting = f.slots.find(s => s.state === 'biting');
        if (biting) interactBobber(biting.id);
        else {
          const idle = f.slots.find(s => s.state === 'idle');
          if (idle) interactBobber(idle.id);
        }
      }
      return;
    }

    if (state.screen === 'FIGHT') {
      const ft = state.fight;
      if (ft.outcome) return;
      if (k === '5') {
        ft.mashAnim = 0.14;
        const pMult = (ft.buff && ft.buff.type === 3) ? 1.55 : 1.0;
        ft.progress = Math.min(100, ft.progress + ft.pullPower * pMult);
        if (ft.angry && !(ft.buff && ft.buff.type === 0)) {
          const tMult = (ft.buff && ft.buff.type === 4) ? 0.45 : 1.0;
          ft.tension += 11.5 * tMult;
          ft.shake = 0.18;
          window.RetroAudio.playSfx('error', 0.45);
        } else {
          ft.tension += 2.2;
          window.RetroAudio.playSfx('move', 0.35);
        }
        if (ft.tension >= ft.maxTension) {
          ft.outcome = 'snap';
          ft.resultDelay = 1.4;
          window.RetroAudio.stopBgm();
          window.RetroAudio.playSeq('fail', false);
        } else if (ft.progress >= 100) {
          ft.outcome = 'win';
          ft.resultDelay = 0.55;
        }
      } else if (k === '#' && ft.gem) {
        triggerFightGem(ft);
      }
      return;
    }

    if (state.screen === 'CATCH') {
      const cr = state.catchRes;
      if (k === '5') {
        save.creel.push({ fish: cr.fishId, len: cr.len, price: cr.price, grade: cr.grade });
        persistSave();
        window.RetroAudio.playSfx('select');
        showToast(I18N.t('keptMsg'), '#80ffaa');
        state.screen = 'FISHING';
        if (state.fishing) state.fishing.slots.forEach(s => { if (s.state === 'biting') s.state = 'idle'; });
      } else if (k === '#') {
        save.lp = Math.min(100, save.lp + cr.lpGain);
        persistSave();
        window.RetroAudio.playSfx('success');
        showToast(`${I18N.t('releasedMsg')}${cr.lpGain}`, '#ffd966');
        state.screen = 'FISHING';
        if (state.fishing) state.fishing.slots.forEach(s => { if (s.state === 'biting') s.state = 'idle'; });
      }
      return;
    }

    if (state.screen === 'SHOP') {
      if (k === 'Escape') { goHub(); return; }
      const list = getShopList(state.subTab);
      if (k === 'ArrowLeft' || k === '4') { state.subTab = (state.subTab + 3) % 4; state.cursor = 0; state.scroll = 0; window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowRight' || k === '6') { state.subTab = (state.subTab + 1) % 4; state.cursor = 0; state.scroll = 0; window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowUp' || k === '2') { state.cursor = Math.max(0, state.cursor - 1); window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowDown' || k === '8') { state.cursor = Math.min(list.length - 1, state.cursor + 1); window.RetroAudio.playSfx('move'); }
      else if (k === '5') { buyOrEquipShop(state.subTab, state.cursor); }
      return;
    }

    if (state.screen === 'ITEMS') {
      if (k === 'Escape') { goHub(); return; }
      const list = state.subTab === 0 ? FOODS.filter(x => !x.rare) : HOTS.filter(x => !x.rare);
      if (k === 'ArrowLeft' || k === '4' || k === 'ArrowRight' || k === '6') {
        state.subTab = 1 - state.subTab; state.cursor = 0; state.scroll = 0; window.RetroAudio.playSfx('move');
      } else if (k === 'ArrowUp' || k === '2') { state.cursor = Math.max(0, state.cursor - 1); window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowDown' || k === '8') { state.cursor = Math.min(list.length - 1, state.cursor + 1); window.RetroAudio.playSfx('move'); }
      else if (k === '5') { buyItemShop(state.subTab, list[state.cursor]); }
      return;
    }

    if (state.screen === 'CREEL') {
      if (k === 'Escape') { goHub(); return; }
      if (k === 'ArrowUp' || k === '2') { state.cursor = Math.max(0, state.cursor - 1); window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowDown' || k === '8') { state.cursor = Math.min(Math.max(0, save.creel.length - 1), state.cursor + 1); window.RetroAudio.playSfx('move'); }
      else if (k === '5' && save.creel.length) {
        const it = save.creel.splice(state.cursor, 1)[0];
        save.money += it.price;
        state.cursor = Math.min(state.cursor, Math.max(0, save.creel.length - 1));
        persistSave();
        window.RetroAudio.playSfx('select');
        showToast(`+${it.price}${I18N.t('currency')}`, '#ffe45e');
      } else if (k === '#' && save.creel.length) {
        const total = save.creel.reduce((s, x) => s + x.price, 0);
        save.creel = [];
        save.money += total;
        state.cursor = 0;
        persistSave();
        window.RetroAudio.playSfx('select');
        showToast(`+${total}${I18N.t('currency')}`, '#ffe45e');
      }
      return;
    }

    if (state.screen === 'PROFILE') {
      if (k === 'Escape' || k === '5') { state.screen = state.prevScreen; window.RetroAudio.playSfx('move'); }
      return;
    }

    if (state.screen === 'HELP') {
      if (k === 'Escape') { state.screen = state.prevScreen; window.RetroAudio.playSfx('move'); return; }
      const pages = getHelpPages(state.helpTab);
      if (k === 'ArrowLeft' || k === '4') { state.helpTab = (state.helpTab + 4) % 5; state.helpPage = 0; window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowRight' || k === '6') { state.helpTab = (state.helpTab + 1) % 5; state.helpPage = 0; window.RetroAudio.playSfx('move'); }
      else if (k === '5' || k === 'ArrowDown' || k === '8') { state.helpPage = (state.helpPage + 1) % pages.length; window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowUp' || k === '2') { state.helpPage = (state.helpPage + pages.length - 1) % pages.length; window.RetroAudio.playSfx('move'); }
      return;
    }

    if (state.screen === 'SUBMENU') {
      const len = 6;
      if (k === 'Escape') { state.screen = state.prevScreen; window.RetroAudio.playSfx('move'); return; }
      if (k === 'ArrowUp' || k === '2') { state.cursor = (state.cursor + len - 1) % len; window.RetroAudio.playSfx('move'); }
      else if (k === 'ArrowDown' || k === '8') { state.cursor = (state.cursor + 1) % len; window.RetroAudio.playSfx('move'); }
      else if (k === '5') {
        window.RetroAudio.playSfx('select');
        if (state.cursor === 0) state.screen = state.prevScreen;
        else if (state.cursor === 1) state.screen = 'PROFILE';
        else if (state.cursor === 2) attemptRetreat();
        else if (state.cursor === 3) { state.screen = 'HELP'; state.helpTab = 0; state.helpPage = 0; }
        else if (state.cursor === 4) openModal();
        else if (state.cursor === 5) { state.screen = 'TITLE'; window.RetroAudio.playSeq('intro', true); }
      }
    }
  }

  function attemptRetreat() {
    const q = QUEST_DEFS.find(q => q.spot === state.spotId);
    if (q && save.acceptedQuests[q.id]) {
      const npcLine = (I18N.getLang() === 'ko' && origData && origData.npcRetreat)
        ? origData.npcRetreat[q.npc]
        : I18N.t('retreatAsk');
      state.questDialog = { qid: q.id, npc: q.npc, pages: [npcLine], pageIdx: 0, mode: 'retreat', choice: 1 };
      state.screen = 'QUEST_DIALOG';
      return;
    }
    goHub();
  }

  function interactBobber(idx) {
    const slot = state.fishing.slots[idx];
    if (!slot) return;
    if (slot.state === 'idle') {
      const baitCnt = save.baits[save.equipBait] || 0;
      if (baitCnt <= 0) {
        // Fallback to any owned bait
        const anyB = Object.keys(save.baits).find(k => save.baits[k] > 0);
        if (anyB !== undefined) save.equipBait = Number(anyB);
        else {
          window.RetroAudio.playSfx('error');
          showToast(I18N.t('needBait'), '#ff8080');
          return;
        }
      }
      save.baits[save.equipBait] -= 1;
      persistSave();
      slot.state = 'waiting';
      const hour = new Date().getHours();
      const nightBonus = (hour >= 17 || hour < 6) ? 0.78 : 1.0;
      slot.timer = (1.8 + Math.random() * 3.2) * nightBonus;
      window.RetroAudio.playSfx('float');
    } else if (slot.state === 'biting') {
      const fid = slot.fishId;
      slot.state = 'idle';
      window.RetroAudio.playSfx('select');
      startFight(idx, fid);
    } else if (slot.state === 'waiting') {
      // Pull up early
      slot.state = 'idle';
      window.RetroAudio.playSfx('move');
    }
  }

  function triggerFightGem(ft) {
    const type = ft.gem.type;
    ft.gem = null;
    window.RetroAudio.playSfx('select');
    const name = I18N.t('fightItems')[type] || 'Skill';
    showToast(`${I18N.t('fightGem')} [${name}]`, '#7df3ff', 1.5);
    if (type === 5) ft.progress = Math.min(99, ft.progress + 18); // 화살 당기기
    else if (type === 6) ft.progress = Math.min(99, ft.progress + 32); // 총알 당기기
    else if (type === 1) { ft.angry = false; ft.angryTimer = 3.2; ft.buff = { type: 1, timer: 3.0 }; } // 스턴
    else if (type === 2) { ft.buff = { type: 2, timer: 3.5 }; } // 고정
    else if (type === 4) { ft.tension = Math.max(0, ft.tension - 28); ft.buff = { type: 4, timer: 4.5 }; } // 인장감소
    else ft.buff = { type, timer: 4.5 };
  }

  function getOwnedDrawerItems(tab) {
    const src = tab === 0 ? FOODS : HOTS;
    const bag = tab === 0 ? save.foods : save.hots;
    return src.filter(it => (bag[it.id] || 0) > 0).map(it => ({ ...it, count: bag[it.id] }));
  }

  function useDrawerItem(tab, id) {
    if (tab === 0) {
      const fd = FOODS[id];
      if (!fd || !(save.foods[id] > 0)) return;
      save.foods[id] -= 1;
      save.hp = Math.min(save.maxHp, save.hp + fd.heal);
      persistSave();
      window.RetroAudio.playSfx('yum');
      const comic = Math.random() < 0.5;
      setTimeout(() => window.RetroAudio.playSfx(comic ? 'belch' : 'gas'), 280);
      state.fishing.speech = { text: comic ? I18N.t('burpMsg') : I18N.t('fartMsg'), sprite: comic ? 'ch2_13' : 'ch2_15', timer: 2.2 };
      state.itemDrawer = false;
    } else {
      const ht = HOTS[id];
      if (!ht || !(save.hots[id] > 0)) return;
      save.hots[id] -= 1;
      state.fishing.heatTimer += ht.sec;
      persistSave();
      window.RetroAudio.playSfx('hot');
      state.fishing.speech = { text: I18N.t('warmMsg'), sprite: 'ch2_25', timer: 2.2 };
      state.itemDrawer = false;
    }
  }

  function getShopList(tab) {
    return tab === 0 ? TOOLS : tab === 1 ? POLES : tab === 2 ? LINES : BAITS;
  }

  function buyOrEquipShop(tab, idx) {
    const item = getShopList(tab)[idx];
    if (!item) return;
    if (tab === 3) {
      if (save.money < item.price) { window.RetroAudio.playSfx('error'); showToast(I18N.t('notEnoughMoney'), '#ff7a7a'); return; }
      save.money -= item.price;
      save.baits[item.id] = (save.baits[item.id] || 0) + item.pack;
      save.equipBait = item.id;
      persistSave();
      window.RetroAudio.playSfx('select');
      showToast(`${I18N.t('bought')} (+${item.pack})`, '#80ffaa');
      return;
    }
    const ownedKey = tab === 0 ? 'ownedTools' : tab === 1 ? 'ownedPoles' : 'ownedLines';
    const eqKey = tab === 0 ? 'equipTool' : tab === 1 ? 'equipPole' : 'equipLine';
    if (save[ownedKey].includes(item.id)) {
      save[eqKey] = item.id;
      persistSave();
      window.RetroAudio.playSfx('select');
      showToast(I18N.t('equippedMsg'), '#7df3ff');
      return;
    }
    if (save.money < item.price) { window.RetroAudio.playSfx('error'); showToast(I18N.t('notEnoughMoney'), '#ff7a7a'); return; }
    save.money -= item.price;
    save[ownedKey].push(item.id);
    save[eqKey] = item.id;
    persistSave();
    window.RetroAudio.playSfx('select');
    showToast(I18N.t('bought'), '#80ffaa');
  }

  function buyItemShop(tab, item) {
    if (!item) return;
    if (save.money < item.price) { window.RetroAudio.playSfx('error'); showToast(I18N.t('notEnoughMoney'), '#ff7a7a'); return; }
    save.money -= item.price;
    const bag = tab === 0 ? save.foods : save.hots;
    bag[item.id] = (bag[item.id] || 0) + 1;
    persistSave();
    window.RetroAudio.playSfx('select');
    showToast(I18N.t('bought'), '#80ffaa');
  }

  function getHelpPages(tab) {
    if (I18N.getLang() === 'ko' && origData && origData.helpPages) {
      const k = 'h' + (tab + 1);
      if (origData.helpPages[k] && origData.helpPages[k].length) return origData.helpPages[k];
    }
    const arr = I18N.t('helpTexts');
    return [arr ? arr[tab] : ''];
  }

  // ---- UPDATE LOOP ----
  function update(dt) {
    state.t += dt;
    if (state.toast) {
      state.toast.timer -= dt;
      if (state.toast.timer <= 0) state.toast = null;
    }

    if (state.screen === 'DRILL' && state.drill) {
      const d = state.drill;
      if (d.shake > 0) d.shake = Math.max(0, d.shake - dt);
      d.bubbles.forEach(b => {
        b.y -= b.s * dt;
        if (b.y < 166) { b.y = 212; b.x = 12 + Math.random() * 120; }
      });
      d.bgFish.forEach(bf => {
        bf.x += bf.dir * bf.sp * dt;
        if (bf.x > 132) bf.dir = -1;
        if (bf.x < 16) bf.dir = 1;
      });
      if (d.phase === 'aim') {
        d.aimX += d.aimDir * d.aimSpeed * dt;
        if (d.aimX >= 0.92) { d.aimX = 0.92; d.aimDir = -1; }
        if (d.aimX <= 0.08) { d.aimX = 0.08; d.aimDir = 1; }
      } else if (d.phase === 'power') {
        d.powerVal += d.powerDir * d.powerSpeed * dt;
        if (d.powerVal >= 1) { d.powerVal = 1; d.powerDir = -1; }
        if (d.powerVal <= 0) { d.powerVal = 0; d.powerDir = 1; }
      } else if (d.phase === 'strike') {
        d.strikeTimer -= dt;
        if (d.strikeTimer <= 0) {
          if (d.iceLeft <= 0) {
            showToast(I18N.t('drillBreak'), '#7dff9e', 1.5);
            startFishing();
          } else {
            d.phase = 'aim';
          }
        }
      }
    }

    if (state.screen === 'FISHING' && state.fishing) {
      const f = state.fishing;
      if (f.speech) {
        f.speech.timer -= dt;
        if (f.speech.timer <= 0) f.speech = null;
      }
      if (f.heatTimer > 0) {
        f.heatTimer = Math.max(0, f.heatTimer - dt);
      } else {
        f.coldTick += dt;
        if (f.coldTick >= 3.2) {
          f.coldTick = 0;
          save.hp = Math.max(0, save.hp - (1 + Math.floor(state.spotId / 4)));
          if (save.hp <= 22 && save.hp > 0 && !f.speech) {
            window.RetroAudio.playSfx('hungry', 0.5);
            f.speech = { text: I18N.t('hungryMsg'), sprite: 'ch2_12', timer: 2.2 };
          }
          if (save.hp <= 0) {
            save.hp = Math.floor(save.maxHp * 0.5);
            persistSave();
            showToast(I18N.t('coldFaint'), '#ff8080', 2.4);
            goHub();
            return;
          }
        }
      }
      for (const s of f.slots) {
        s.bobPhase += dt * 4;
        if (s.state === 'waiting') {
          s.timer -= dt;
          if (s.timer <= 0) {
            s.state = 'biting';
            s.biteWindow = 2.6;
            s.fishId = pickFishForSpot(state.spotId, save.equipBait, save.lp >= 100);
            window.RetroAudio.playSfx('float');
          }
        } else if (s.state === 'biting') {
          s.biteWindow -= dt;
          if (s.biteWindow <= 0) {
            s.state = 'idle';
            window.RetroAudio.playSfx('mistake', 0.45);
            showToast(I18N.t('missedBite'), '#ff9e7a', 1.1);
          }
        }
      }
    }

    if (state.screen === 'FIGHT' && state.fight) {
      const ft = state.fight;
      if (ft.shake > 0) ft.shake = Math.max(0, ft.shake - dt);
      if (ft.mashAnim > 0) ft.mashAnim = Math.max(0, ft.mashAnim - dt);
      if (ft.outcome) {
        ft.resultDelay -= dt;
        if (ft.resultDelay <= 0) {
          if (ft.outcome === 'win') finishCatch(ft.fishId);
          else {
            state.screen = 'FISHING';
            const missLines = (I18N.getLang() === 'ko' && origData && origData.vsEndStr) ? origData.vsEndStr : null;
            const msg = ft.outcome === 'snap' ? I18N.t('fightSnap')
              : (missLines ? missLines[Math.floor(Math.random() * missLines.length)] : I18N.t('fightEscaped'));
            showToast(msg, '#ff8888', 2.0);
          }
        }
        return;
      }

      if (ft.buff) {
        ft.buff.timer -= dt;
        if (ft.buff.timer <= 0) ft.buff = null;
      }
      // Fish AI: switch between calm and angry (red)
      ft.angryTimer -= dt;
      if (ft.angryTimer <= 0) {
        ft.angry = !ft.angry;
        ft.angryTimer = ft.angry ? (1.1 + Math.random() * 1.1) : (1.5 + Math.random() * 1.8);
      }
      // Taunts
      ft.tauntTimer -= dt;
      if (ft.tauntTimer <= 0) {
        const taunts = I18N.t('fishTaunts');
        ft.taunt = taunts[Math.floor(Math.random() * taunts.length)];
        ft.tauntTimer = 2.4;
      }
      // Gem spawn
      if (!ft.gem) {
        ft.gemCooldown -= dt;
        if (ft.gemCooldown <= 0) {
          ft.gem = { type: Math.floor(Math.random() * 7), timer: 3.6 };
          ft.gemCooldown = 4.5 + Math.random() * 3.0;
        }
      } else {
        ft.gem.timer -= dt;
        if (ft.gem.timer <= 0) ft.gem = null;
      }
      // Fish pulls back & tension cools down
      const frozen = ft.buff && (ft.buff.type === 1 || ft.buff.type === 2);
      if (!frozen) {
        ft.progress = Math.max(0, ft.progress - ft.fishPull * (ft.angry ? 1.35 : 0.85) * dt);
      }
      ft.tension = Math.max(0, ft.tension - 24 * dt);
      if (ft.progress <= 0) {
        ft.outcome = 'escape';
        ft.resultDelay = 1.2;
        window.RetroAudio.stopBgm();
        window.RetroAudio.playSeq('lose', false);
      }
    }
  }

  // ---- RENDERING (176x220 Authentic Pixel Art) ----
  function render() {
    state.hitboxes = [];
    ctx.clearRect(0, 0, W, H);

    if (state.screen === 'TITLE') renderTitle();
    else if (state.screen === 'HUB') renderHub();
    else if (state.screen === 'MAP') renderMap();
    else if (state.screen === 'QUEST_DIALOG') renderQuestDialog();
    else if (state.screen === 'DRILL') renderDrill();
    else if (state.screen === 'FISHING') renderFishing();
    else if (state.screen === 'FIGHT') renderFight();
    else if (state.screen === 'CATCH') renderCatch();
    else if (state.screen === 'SHOP') renderShop();
    else if (state.screen === 'ITEMS') renderItems();
    else if (state.screen === 'CREEL') renderCreel();
    else if (state.screen === 'PROFILE') renderProfile();
    else if (state.screen === 'HELP') renderHelp();
    else if (state.screen === 'SUBMENU') renderSubmenu();

    // Global toast banner
    if (state.toast) {
      drawBox(8, 26, W - 16, 16, '#1b1106', '#ffd24d');
      drawText(state.toast.text, W / 2, 30, state.toast.color, 8, 'center');
    }
  }

  // 1. TITLE SCREEN (Ref #2 faithful!)
  function renderTitle() {
    // Vivid sky blue
    ctx.fillStyle = '#2596ff';
    ctx.fillRect(0, 0, W, H);
    // Drifting clouds
    const c1 = getImg('tbg_3'), c2 = getImg('tbg_4');
    const cx = Math.floor((state.t * 10) % (W + 60)) - 40;
    if (c1) ctx.drawImage(c1, cx, 14);
    if (c2) ctx.drawImage(c2, (cx + 100) % (W + 50) - 30, 56);

    // Top-right 12 badge
    const b18 = getImg('tbg_18');
    if (b18) ctx.drawImage(b18, W - 19, 4);

    // Hero composite (bg_0 top mountain spirit, bg_1 protagonist & bass, bg_2 ice fish splash)
    const b0 = getImg('tbg_0'), b1 = getImg('tbg_1'), b2 = getImg('tbg_2');
    if (b0) ctx.drawImage(b0, 3, 12);
    if (b1) ctx.drawImage(b1, -6, 70);
    if (b2) ctx.drawImage(b2, -26, 146);

    // Upside-down rabbit top-left (bg_11)
    const b11 = getImg('tbg_11');
    if (b11) ctx.drawImage(b11, 4, Math.round(Math.sin(state.t * 3) * 2));

    // Title letters 얼 음 낚 시 (bg_7..10)
    const bounce = Math.round(Math.sin(state.t * 4) * 1.5);
    const l7 = getImg('tbg_7'), l8 = getImg('tbg_8'), l9 = getImg('tbg_9'), l10 = getImg('tbg_10');
    if (l7) ctx.drawImage(l7, 32, 148 + bounce);
    if (l8) ctx.drawImage(l8, 66, 142 - bounce);
    if (l9) ctx.drawImage(l9, 92, 148 + bounce);
    if (l10) ctx.drawImage(l10, 120, 150 - bounce);

    // v1.0.1 & Press Any Key
    drawText('v1.0.1', 4, H - 14, '#ffffff', 9, 'left', '#000');
    if (Math.floor(state.t * 2.4) % 2 === 0) {
      const b13 = getImg('tbg_13');
      if (b13) ctx.drawImage(b13, Math.floor((W - b13.width) / 2), H - 24);
      else drawText('Press Any Key', W / 2, H - 20, '#ffe84d', 9, 'center', '#000');
    }
    addHit(0, 0, W, H, () => handleKey('5'));
  }

  // 2. HUB MAIN MENU
  function renderHub() {
    drawWinterSkyAndVillage(-5);
    // Protagonist greeting on left
    const men = getImg('men_0'), eyes = getImg('men_4');
    if (men) ctx.drawImage(men, 10, 44);
    if (eyes) ctx.drawImage(eyes, 17, 64);

    // Status card top-right
    drawBox(56, 38, 114, 42, '#fff9e6', '#2b1b0a');
    const rank = I18N.t('ranks')[Math.min(10, save.level - 1)];
    drawText(`Lv.${save.level} ${rank}`, 61, 42, '#1d3c73', 8);
    drawText(`${I18N.t('money')}: ${save.money.toLocaleString()}${I18N.t('currency')}`, 61, 54, '#8a4500', 8);
    drawText(`${I18N.t('hp')}:${save.hp}  ${I18N.t('lp')}:${save.lp}%`, 61, 66, '#0c6b3a', 8);

    // 6 Menu items
    const items = I18N.t('mainMenu');
    drawBox(10, 86, W - 20, 126, '#f2f8ff', '#1d3b66');
    items.forEach((label, i) => {
      const y = 92 + i * 19;
      const sel = state.cursor === i;
      if (sel) {
        ctx.fillStyle = '#2578e0';
        ctx.fillRect(14, y - 1, W - 28, 17);
      }
      drawText((sel ? '▶ ' : '  ') + label, 20, y + 3, sel ? '#ffffff' : '#162c4a', 9);
      addHit(14, y - 1, W - 28, 17, () => { state.cursor = i; handleKey('5'); });
    });
  }

  // 3. WORLD MAP (Stitched original 2007 reservoir map!)
  function renderMap() {
    ctx.fillStyle = '#d9efff';
    ctx.fillRect(0, 0, W, H);
    drawBox(4, 4, W - 8, 18, '#235a9c', '#0e2847');
    drawText(I18N.t('mainMenu')[0], W / 2, 8, '#ffffff', 9, 'center');

    // Stitched world_map.png (128x128) centered
    const wm = getImg('world_map');
    const mx = 24, my = 26;
    drawBox(mx - 2, my - 2, 132, 132, '#ffffff', '#2d4b73');
    if (wm) ctx.drawImage(wm, mx, my);

    const spots = (origData && origData.mapSpots) ? origData.mapSpots : [
      [48,42],[71,38],[75,71],[81,57],[110,66],[105,85],[52,78],[71,100],[89,114],[118,112],[16,78]
    ];
    spots.forEach(([sx, sy], i) => {
      const px = mx + sx, py = my + sy;
      const unlocked = save.level >= SPOTS[i].reqLv;
      const isSel = state.cursor === i;
      const hasQuest = !save.completedQuests.includes(i);
      ctx.fillStyle = isSel ? '#ff2a2a' : unlocked ? '#2078ff' : '#8899aa';
      ctx.beginPath(); ctx.arc(px, py, isSel ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();
      if (hasQuest && unlocked) {
        drawText('!', px, py - 11, '#ffdd00', 8, 'center', '#000');
      }
      addHit(px - 8, py - 8, 16, 16, () => {
        if (state.cursor === i) enterSpot(i);
        else { state.cursor = i; window.RetroAudio.playSfx('move'); }
      });
    });

    // Selected Spot Info Panel
    const sp = SPOTS[state.cursor];
    const unlocked = save.level >= sp.reqLv;
    drawBox(6, 160, W - 12, 54, '#fff9e6', '#2b1b0a');
    drawText(`« ${I18N.t('maps')[state.cursor]} » (${sp.temp}°C)`, W / 2, 165, '#193b75', 9, 'center');
    drawText(`Ice: ${sp.iceMm}mm | ${I18N.t('spotRequire')}: ${sp.reqLv}${unlocked ? ' ✓' : ' 🔒'}`, W / 2, 179, unlocked ? '#0f6b3a' : '#c03030', 8, 'center');
    drawText(I18N.t('enterSpot'), W / 2, 195, '#6e4312', 8, 'center');
    addHit(6, 160, W - 12, 54, () => enterSpot(state.cursor));
  }

  // 4. QUEST DIALOG (Original NPC portrait + multi-page text)
  function renderQuestDialog() {
    drawWinterSkyAndVillage(SPOTS[state.spotId].temp);
    const qd = state.questDialog;
    const npcImg = getImg('npc_' + qd.npc);

    // Big dialog panel
    drawBox(6, 44, W - 12, 168, '#fffaf0', '#241400');
    drawBox(10, 48, W - 20, 38, '#e8f3ff', '#31578a');
    if (npcImg) ctx.drawImage(npcImg, 14, 51, 32, 32);
    drawText(I18N.t('npcs')[qd.npc], 52, 54, '#1b3b6f', 9);
    drawText(I18N.t('questAims')[qd.qid], 52, 68, '#8a3d00', 7);

    if (qd.mode === 'info') {
      const qDef = QUEST_DEFS[qd.qid];
      const qState = save.acceptedQuests[qd.qid];
      drawText(I18N.t('questTitle'), 14, 94, '#1c4c8c', 9);
      if (!qState) {
        drawText(I18N.t('questNone'), 14, 114, '#666', 8);
      } else {
        qDef.req.forEach((r, idx) => {
          const cur = qState.progress[r.fish] || 0;
          drawText(`• ${I18N.t('fish')[r.fish]}: ${cur} / ${r.count}`, 16, 112 + idx * 16, cur >= r.count ? '#0a7a3a' : '#222', 8);
        });
        drawText(`${I18N.t('questReward')} ${qDef.rewardMoney}${I18N.t('currency')}`, 14, 166, '#9c4e00', 8);
      }
      drawBox(56, 188, 64, 18, '#2b7de9', '#0f2d59');
      drawText('OK (5)', W / 2, 193, '#fff', 8, 'center');
      addHit(0, 0, W, H, () => handleKey('5'));
      return;
    }

    // Text body
    const pageText = qd.pages[qd.pageIdx] || '';
    const lines = wrapLines(pageText, 18);
    lines.slice(0, 7).forEach((ln, idx) => {
      drawText(ln, 14, 94 + idx * 12, '#1d140a', 8);
    });

    const isLast = qd.mode === 'retreat' || qd.pageIdx >= qd.pages.length - 1;
    if (!isLast) {
      drawText(`(${qd.pageIdx + 1}/${qd.pages.length}) ▶ 5`, W - 14, 196, '#2366c2', 8, 'right');
      addHit(6, 44, W - 12, 168, () => handleKey('5'));
    } else {
      drawText(qd.mode === 'retreat' ? I18N.t('retreatAsk') : I18N.t('questAccept'), W / 2, 173, '#7a2c00', 8, 'center');
      // Yes / No buttons
      const ySel = qd.choice === 0;
      drawBox(20, 188, 60, 18, ySel ? '#2882f0' : '#e6eef8', '#153a6b');
      drawText(I18N.t('yes'), 50, 193, ySel ? '#fff' : '#223', 8, 'center');
      drawBox(96, 188, 60, 18, !ySel ? '#d94848' : '#e6eef8', '#5c1818');
      drawText(I18N.t('no'), 126, 193, !ySel ? '#fff' : '#223', 8, 'center');
      addHit(20, 188, 60, 18, () => { qd.choice = 0; handleKey('5'); });
      addHit(96, 188, 60, 18, () => { qd.choice = 1; handleKey('5'); });
    }
  }

  // 5. ICE HOLE DRILLING MINIGAME (100% faithful to Reference Screenshot #1!)
  function renderDrill() {
    const d = state.drill;
    const sp = SPOTS[state.spotId];
    const sx = d.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    const sy = d.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    ctx.save();
    ctx.translate(sx, sy);

    drawWinterSkyAndVillage(sp.temp);

    // Protagonist head looking down at the drilling box (Ref #1!)
    const men = getImg('men_0'), eyes = getImg(d.phase === 'strike' ? 'men_5' : 'men_4');
    if (men) ctx.drawImage(men, 11, 55);
    if (eyes) ctx.drawImage(eyes, 22, 74);

    // Main brown/orange drilling box (x=4..172, y=102..216)
    ctx.fillStyle = '#240c00';
    ctx.fillRect(4, 102, 168, 114);

    // Top timing chamber (y=105..148)
    ctx.fillStyle = '#b66d00'; // outer brown-gold
    ctx.fillRect(6, 105, 164, 43);
    ctx.fillStyle = '#ffae00'; // middle amber
    ctx.fillRect(32, 105, 106, 43);
    ctx.fillStyle = '#ffff00'; // center yellow critical zone
    ctx.fillRect(78, 105, 18, 43);

    // Red dashed lines bordering the yellow zone (Ref #1!)
    ctx.fillStyle = '#ff0000';
    for (let dy = 106; dy < 148; dy += 4) {
      ctx.fillRect(77, dy, 2, 2);
      ctx.fillRect(96, dy, 2, 2);
    }

    // Moving tool (red glove or equipped tool!)
    const toolDef = TOOLS[save.equipTool];
    const toolImg = getImg(toolDef.hole) || getImg('hole_1');
    const tx = Math.round(14 + d.aimX * 124);
    const ty = d.phase === 'strike' ? 124 : 105;
    if (toolImg) ctx.drawImage(toolImg, tx - Math.floor(toolImg.width / 2), ty);

    // Ice thickness label above ice layer ("8mm")
    drawText(`${d.iceLeft}mm`, 14, 138, '#240c00', 8);

    // Ice cross-section layer (y=148..168, Ref #1!)
    ctx.fillStyle = '#0024a8';
    ctx.fillRect(6, 148, 164, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 150, 164, 5);
    ctx.fillStyle = '#b6dbff';
    ctx.fillRect(6, 155, 164, 10);

    // Crack progress on ice layer
    const frac = 1 - d.iceLeft / Math.max(1, d.iceTotal);
    if (frac > 0) {
      const crack = getImg(frac > 0.5 ? 'hole_18' : 'hole_19');
      if (crack) ctx.drawImage(crack, 74, 149);
      ctx.fillStyle = '#0048aa';
      ctx.fillRect(80, 150, 14, Math.round(16 * frac));
    }

    // Vertical double-arrow & "8mm ->" indicator inside ice cross-section (Ref #1!)
    drawText(`↕ ${d.iceTotal}mm →`, 10, 153, '#3355cc', 8);

    // Blue underwater chamber below ice (y=168..213)
    ctx.fillStyle = '#246db6';
    ctx.fillRect(6, 168, 164, 45);
    // Bubbles
    const bub = getImg('hole_16');
    d.bubbles.forEach(b => {
      if (bub) ctx.drawImage(bub, Math.round(b.x), Math.round(b.y));
      else { ctx.strokeStyle = '#fff'; ctx.strokeRect(b.x, b.y, 3, 3); }
    });
    // Swimming underwater fish silhouettes (Ref #1!)
    d.bgFish.forEach(bf => {
      ctx.fillStyle = bf.col;
      ctx.beginPath(); ctx.ellipse(bf.x, bf.y, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000';
      ctx.fillRect(bf.x + (bf.dir > 0 ? 3 : -4), bf.y - 2, 2, 2);
    });

    // Right-side vertical Power gauge (Ref #1!)
    ctx.fillStyle = '#240c00';
    ctx.fillRect(137, 112, 23, 82);
    ctx.fillStyle = '#8b4500';
    ctx.fillRect(139, 114, 19, 78);
    if (d.phase === 'power' || d.phase === 'strike') {
      const ph = Math.round(d.powerVal * 76);
      const grad = ctx.createLinearGradient(0, 190, 0, 114);
      grad.addColorStop(0, '#ffea00');
      grad.addColorStop(0.5, '#ff7700');
      grad.addColorStop(1, '#ff1100');
      ctx.fillStyle = grad;
      ctx.fillRect(139, 192 - ph, 19, ph);
    }
    const powLbl = getImg('hole_15');
    if (powLbl) ctx.drawImage(powLbl, 131, 187);
    else drawText('Power', 148, 192, '#ffdd00', 8, 'center', '#000');

    // Hint or Hit feedback banner
    if (d.phase === 'strike') {
      drawText(d.lastHitText, W / 2, 86, d.lastHitColor, 10, 'center', '#000');
    } else {
      const hint = d.phase === 'aim' ? I18N.t('drillHint1') : I18N.t('drillHint2');
      drawBox(56, 78, 114, 17, '#fff9e6', '#240c00');
      drawText(hint, 113, 82, '#a33d00', 7, 'center');
    }

    ctx.restore();
    addHit(0, 0, W, H, () => handleKey('5'));
  }

  // 6. 3-BOBBER ICE FISHING SCREEN
  function renderFishing() {
    const f = state.fishing;
    const sp = SPOTS[state.spotId];
    drawWinterSkyAndVillage(sp.temp);

    // Top-right HUD (HP, LP, Money)
    drawBox(54, 2, 118, 22, 'rgba(18,32,54,0.88)', '#5ea4e6');
    drawText(`${I18N.t('hp')}`, 58, 5, '#80ffaa', 7);
    ctx.fillStyle = '#223'; ctx.fillRect(76, 6, 42, 5);
    ctx.fillStyle = save.hp > 25 ? '#2bd97c' : '#ff4d4d';
    ctx.fillRect(76, 6, Math.round(42 * save.hp / save.maxHp), 5);
    drawText(`${save.money}${I18N.t('currency')}`, 168, 5, '#ffe566', 7, 'right');

    drawText(`${I18N.t('lp')}`, 58, 14, '#ffd966', 7);
    ctx.fillStyle = '#223'; ctx.fillRect(76, 15, 42, 5);
    ctx.fillStyle = '#ffbb00';
    ctx.fillRect(76, 15, Math.round(42 * save.lp / 100), 5);
    const baitCnt = save.baits[save.equipBait] || 0;
    drawText(`B:${baitCnt}`, 168, 14, '#a6dcff', 7, 'right');

    // Protagonist sitting on the ice (top-center)
    const body = getImg('ch_10'), head = getImg('ch_12');
    if (body) ctx.drawImage(body, 74, 62);
    if (head) ctx.drawImage(head, 72, 42);
    const chEye = getImg('ch_6');
    if (chEye) ctx.drawImage(chEye, 76, 51);

    // Golden Crown Fish above head when LP == 100 (original h1_5 rule!)
    if (save.lp >= 100) {
      const crown = getImg('fishing_27');
      if (crown) ctx.drawImage(crown, 79, 28 + Math.round(Math.sin(state.t * 6) * 2));
      drawText(I18N.t('jackpotReady'), W / 2, 34, '#ffe84d', 7, 'center', '#000');
    }

    // Campfire next to protagonist when heater is active!
    if (f.heatTimer > 0) {
      const fire = getImg(Math.floor(state.t * 8) % 2 === 0 ? 'ch2_25' : 'ch2_26');
      if (fire) ctx.drawImage(fire, 114, 62);
      drawText(`🔥${Math.ceil(f.heatTimer)}s`, 124, 52, '#ff6600', 7, 'center', '#fff');
    }

    // Comic speech bubble (burp / fart / hungry / warm)
    if (f.speech) {
      drawBox(8, 34, 102, 22, '#ffffff', '#241400');
      const spImg = getImg(f.speech.sprite);
      if (spImg) ctx.drawImage(spImg, 11, 37, 16, 16);
      drawText(f.speech.text, 30, 41, '#1a1000', 7);
    }

    // 3 Ice Holes & 3 Bobbers (1, 2, 3)
    const holeBg = getImg('bg_15');
    f.slots.forEach((s, i) => {
      if (holeBg) ctx.drawImage(holeBg, s.x - 22, s.y - 10, 44, 22);
      else {
        ctx.fillStyle = '#1f70c9';
        ctx.beginPath(); ctx.ellipse(s.x, s.y, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Slot badge (1, 2, 3)
      const badge = getImg('fishing_' + (16 + i));
      if (badge) ctx.drawImage(badge, s.x - 6, s.y + 13);
      else drawText(String(i + 1), s.x, s.y + 14, '#fff', 8, 'center', '#000');

      if (s.state === 'waiting') {
        // Fishing line from rod
        ctx.strokeStyle = '#334'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(86, 68); ctx.lineTo(s.x, s.y - 4); ctx.stroke();
        const bob = getImg('fishing_' + (8 + (Math.floor(s.bobPhase) % 3)));
        if (bob) ctx.drawImage(bob, s.x - 6, s.y - 8 + Math.round(Math.sin(s.bobPhase) * 1.5));
      } else if (s.state === 'biting') {
        ctx.strokeStyle = '#ff2222'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(86, 68); ctx.lineTo(s.x, s.y + 2); ctx.stroke();
        const spl = getImg(Math.floor(state.t * 14) % 2 === 0 ? 'fishing_14' : 'fishing_15');
        if (spl) ctx.drawImage(spl, s.x - 8, s.y - 6);
        drawText('! ' + I18N.t('biteAlert'), s.x, s.y - 22, '#ff2200', 8, 'center', '#fff');
      }

      addHit(s.x - 24, s.y - 20, 48, 46, () => interactBobber(i));
    });

    // Bottom HUD bar (0 QUEST, # ITEM, * MENU)
    drawBox(4, H - 26, W - 8, 22, '#162842', '#5287bf');
    const qIcon = getImg('fishing_28');
    if (qIcon) ctx.drawImage(qIcon, 8, H - 21);
    else drawText('0:Q', 10, H - 19, '#ffd966', 7);
    drawText(I18N.t('fishHint'), W / 2 + 12, H - 19, '#e6f3ff', 7, 'center');
    addHit(6, H - 26, 46, 22, () => handleKey('0'));
    addHit(54, H - 26, 62, 22, () => handleKey('#'));
    addHit(118, H - 26, 54, 22, () => handleKey('*'));

    // Item Drawer Overlay (#)
    if (state.itemDrawer) renderItemDrawer();
  }

  function renderItemDrawer() {
    drawBox(10, 48, W - 20, 134, '#fffaf0', '#241400');
    const tabs = I18N.t('itemTabs');
    tabs.forEach((lbl, i) => {
      const sel = state.itemDrawerTab === i;
      drawBox(14 + i * 74, 52, 70, 16, sel ? '#2578e0' : '#dde8f5', '#1b3b6f');
      drawText(lbl, 49 + i * 74, 56, sel ? '#fff' : '#223', 8, 'center');
      addHit(14 + i * 74, 52, 70, 16, () => { state.itemDrawerTab = i; state.itemDrawerCursor = 0; });
    });
    const list = getOwnedDrawerItems(state.itemDrawerTab);
    if (!list.length) {
      drawText('-', W / 2, 108, '#888', 9, 'center');
    } else {
      list.slice(0, 5).forEach((it, idx) => {
        const y = 74 + idx * 20;
        const sel = state.itemDrawerCursor === idx;
        if (sel) { ctx.fillStyle = '#ffe599'; ctx.fillRect(14, y - 1, W - 28, 18); }
        const sp = getImg(it.sprite);
        if (sp) ctx.drawImage(sp, 16, y, 16, 16);
        const name = (state.itemDrawerTab === 0 ? I18N.t('foods') : I18N.t('hots'))[it.id];
        const info = state.itemDrawerTab === 0 ? `+${it.heal}HP` : `${it.sec}s`;
        drawText(`${name} x${it.count}`, 36, y + 4, '#1a1000', 8);
        drawText(info, W - 18, y + 4, '#0c6b3a', 7, 'right');
        addHit(14, y - 1, W - 28, 18, () => useDrawerItem(state.itemDrawerTab, it.id));
      });
    }
  }

  // 7. FISH BATTLE SCREEN (5-Key Mash + Tension + Gem + fight.mmf!)
  function renderFight() {
    const ft = state.fight;
    const sx = ft.shake > 0 ? Math.round((Math.random() - 0.5) * 5) : 0;
    const sy = ft.shake > 0 ? Math.round((Math.random() - 0.5) * 5) : 0;
    ctx.save();
    ctx.translate(sx, sy);

    // Dramatic water battle background
    ctx.fillStyle = ft.angry ? '#5e1424' : '#0f3c78';
    ctx.fillRect(0, 0, W, H);
    // Speed lines
    ctx.fillStyle = ft.angry ? 'rgba(255,60,60,0.2)' : 'rgba(100,200,255,0.16)';
    for (let i = 0; i < 6; i++) {
      const ly = ((Math.floor(state.t * 140) + i * 38) % H);
      ctx.fillRect(0, ly, W, 6);
    }

    // Top bar: Fish Name & Reel Progress
    drawBox(6, 6, W - 12, 28, '#102138', '#7ac2ff');
    drawText(I18N.t('fish')[ft.fishId], 12, 10, ft.angry ? '#ff6666' : '#ffe855', 9);
    drawText(`${Math.round(ft.progress)}%`, W - 12, 10, '#fff', 8, 'right');
    // Progress track
    ctx.fillStyle = '#081220'; ctx.fillRect(12, 23, W - 24, 7);
    ctx.fillStyle = '#2bd97c'; ctx.fillRect(12, 23, Math.round((W - 24) * ft.progress / 100), 7);

    // Fish portrait (center-top)
    const fImg = getImg('fish_' + ft.fishId);
    const fx = Math.round(W / 2 + Math.sin(state.t * (ft.angry ? 22 : 8)) * (ft.angry ? 8 : 4));
    const fy = 66 + Math.round(Math.cos(state.t * 6) * 3);
    if (fImg) {
      ctx.drawImage(fImg, fx - Math.floor(fImg.width * 0.75), fy - 18, Math.round(fImg.width * 1.5), Math.round(fImg.height * 1.5));
      if (ft.angry && Math.floor(state.t * 16) % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.38)';
        ctx.beginPath(); ctx.arc(fx, fy + 4, 28, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Fish comic taunt bubble
    drawBox(8, 38, 108, 16, '#fff', '#222');
    drawText(ft.taunt, 13, 42, ft.angry ? '#c00' : '#111', 7);

    // Protagonist pulling at bottom
    const pHead = getImg('vs_10'), pArm = getImg('vs_9');
    const pullOff = ft.mashAnim > 0 ? 4 : 0;
    if (pArm) ctx.drawImage(pArm, 42, 134 + pullOff);
    if (pHead) ctx.drawImage(pHead, 10, 136 + pullOff);

    // Line Tension Meter (using original vs_0 jagged bar!)
    const tRatio = Math.min(1, ft.tension / ft.maxTension);
    drawBox(6, 114, W - 12, 18, '#1b0d0d', '#ff8844');
    const vs0 = getImg('vs_0');
    ctx.save();
    ctx.beginPath(); ctx.rect(8, 116, Math.round((W - 16) * tRatio), 14); ctx.clip();
    if (vs0) ctx.drawImage(vs0, 8, 115, W - 16, 15);
    else { ctx.fillStyle = tRatio > 0.7 ? '#ff2222' : '#ffaa00'; ctx.fillRect(8, 116, W - 16, 14); }
    ctx.restore();
    drawText(ft.angry ? I18N.t('fightDanger') : 'LINE TENSION', W / 2, 119, '#fff', 7, 'center', '#000');

    // Battle Gem popup (#)
    if (ft.gem) {
      const gemImg = getImg('vs_5');
      drawBox(118, 142, 50, 32, '#1f2654', '#7df3ff');
      if (gemImg) ctx.drawImage(gemImg, 135, 145);
      drawText('# GEM!', 143, 163, '#ffe855', 7, 'center');
      addHit(114, 138, 58, 40, () => triggerFightGem(ft));
    }

    // Outcome overlay ("뚝!" on snap)
    if (ft.outcome === 'snap') {
      const snap = getImg('vs_23');
      if (snap) ctx.drawImage(snap, W / 2 - 14, 96);
      drawText(I18N.t('fightSnap'), W / 2, 188, '#ff7a7a', 9, 'center', '#000');
    } else if (ft.outcome === 'escape') {
      drawText(I18N.t('fightEscaped'), W / 2, 188, '#ffd966', 9, 'center', '#000');
    } else {
      // Big Mash Prompt
      drawBox(10, H - 30, W - 20, 24, ft.angry ? '#9c1c1c' : '#ff8c00', '#fff');
      drawText(ft.angry ? I18N.t('fightDanger') : I18N.t('fightMash'), W / 2, H - 23, '#fff', 9, 'center', '#000');
    }

    ctx.restore();
    addHit(0, 0, W, H, () => handleKey('5'));
  }

  // 8. CATCH RESULT SCREEN (Ref #3 "잘했어~" layout!)
  function renderCatch() {
    const cr = state.catchRes;
    ctx.fillStyle = '#e8f5ff';
    ctx.fillRect(0, 0, W, H);
    drawBox(6, 6, W - 12, H - 12, '#ffffff', '#224c8c');

    drawText(I18N.t('catchTitle'), W / 2, 14, '#1b4799', 12, 'center');

    // Fish portrait + Dish grade icon
    const fImg = getImg('fish_' + cr.fishId);
    if (fImg) ctx.drawImage(fImg, Math.floor(W / 2 - fImg.width * 0.75), 34, Math.round(fImg.width * 1.5), Math.round(fImg.height * 1.5));

    const dish = getImg('png_end_' + cr.grade);
    if (dish) ctx.drawImage(dish, 14, 88, 36, 26);

    drawText(`${I18N.t('fish')[cr.fishId]} (${cr.len}cm)`, W / 2, 86, '#1a1000', 10, 'center');
    drawText(`${I18N.t('grades')[cr.grade]} · ${cr.price}${I18N.t('currency')}`, W / 2 + 12, 102, '#9c4e00', 8, 'center');
    drawText(`EXP +${cr.expGain}`, W / 2 + 12, 115, '#196b38', 8, 'center');

    let infoY = 130;
    if (cr.leveledUp) {
      drawText(`★ ${I18N.t('levelUp')} Lv.${save.level} ★`, W / 2, infoY, '#ff6600', 9, 'center');
      infoY += 13;
    }
    if (cr.questCleared) {
      drawText(`★ ${I18N.t('questDone')} +${cr.questCleared.rewardMoney}${I18N.t('currency')}`, W / 2, infoY, '#0f7a3e', 8, 'center');
      infoY += 12;
    }
    if (cr.rareDropped) {
      drawText(`★ ${I18N.t('rareDrop')}: ${cr.rareDropped}`, W / 2, infoY, '#8b24c9', 7, 'center');
    }

    // Two choice buttons: Keep (5) / Release (#)
    drawBox(14, 162, W - 28, 20, '#2882f0', '#0f3066');
    drawText(I18N.t('keepBtn'), W / 2, 167, '#fff', 8, 'center');
    addHit(14, 162, W - 28, 20, () => handleKey('5'));

    drawBox(14, 186, W - 28, 20, '#22a362', '#0b4a2b');
    drawText(`${I18N.t('releaseBtn')} +${cr.lpGain}`, W / 2, 191, '#fff', 8, 'center');
    addHit(14, 186, W - 28, 20, () => handleKey('#'));
  }

  // 9. EQUIPMENT SHOP (구멍가게 - Tools/Poles/Lines/Baits)
  function renderShop() {
    ctx.fillStyle = '#e8f4ff'; ctx.fillRect(0, 0, W, H);
    drawBox(4, 4, W - 8, 18, '#235a9c', '#0e2847');
    drawText(`${I18N.t('mainMenu')[2]} · ${save.money.toLocaleString()}${I18N.t('currency')}`, W / 2, 8, '#ffe866', 8, 'center');

    // 4 Tabs
    const tabs = I18N.t('shopTabs');
    tabs.forEach((lbl, i) => {
      const sel = state.subTab === i;
      drawBox(4 + i * 42, 24, 40, 16, sel ? '#2578e0' : '#d5e4f5', '#1b3b6f');
      drawText(lbl, 24 + i * 42, 28, sel ? '#fff' : '#223', 7, 'center');
      addHit(4 + i * 42, 24, 40, 16, () => { state.subTab = i; state.cursor = 0; state.scroll = 0; });
    });

    const list = getShopList(state.subTab);
    if (state.cursor < state.scroll) state.scroll = state.cursor;
    if (state.cursor >= state.scroll + 7) state.scroll = state.cursor - 6;

    const names = state.subTab === 0 ? I18N.t('tools') : state.subTab === 1 ? I18N.t('poles') : state.subTab === 2 ? I18N.t('lines') : I18N.t('baits');
    const ownedKey = state.subTab === 0 ? 'ownedTools' : state.subTab === 1 ? 'ownedPoles' : 'ownedLines';
    const eqKey = state.subTab === 0 ? 'equipTool' : state.subTab === 1 ? 'equipPole' : 'equipLine';

    drawBox(4, 42, W - 8, 152, '#ffffff', '#224c8c');
    list.slice(state.scroll, state.scroll + 7).forEach((it, idx) => {
      const realIdx = state.scroll + idx;
      const y = 46 + idx * 21;
      const sel = state.cursor === realIdx;
      if (sel) { ctx.fillStyle = '#fff0b3'; ctx.fillRect(6, y - 1, W - 12, 19); }
      const sp = getImg(it.sprite);
      if (sp) ctx.drawImage(sp, 8, y, 16, 16);
      drawText(names[it.id], 28, y + 4, '#1a1000', 8);

      let rightTxt = '';
      let rCol = '#9c4e00';
      if (state.subTab === 3) {
        rightTxt = `x${save.baits[it.id] || 0} (${it.price})`;
      } else if (save[eqKey] === it.id) {
        rightTxt = I18N.t('equipped'); rCol = '#0f7a3e';
      } else if (save[ownedKey].includes(it.id)) {
        rightTxt = I18N.t('equip'); rCol = '#1c5db8';
      } else {
        rightTxt = `${it.price}${I18N.t('currency')}`;
      }
      drawText(rightTxt, W - 10, y + 4, rCol, 7, 'right');
      addHit(6, y - 1, W - 12, 19, () => { state.cursor = realIdx; buyOrEquipShop(state.subTab, realIdx); });
    });

    drawBox(4, 197, W - 8, 19, '#1b3b6f', '#0a1c38');
    drawText('5: ' + I18N.t('buy') + '/' + I18N.t('equip') + '  CLR: ' + I18N.t('keyBack'), W / 2, 202, '#fff', 7, 'center');
    addHit(4, 197, W - 8, 19, () => goHub());
  }

  // 10. ITEMS SHOP (Food / Heaters)
  function renderItems() {
    ctx.fillStyle = '#e8f4ff'; ctx.fillRect(0, 0, W, H);
    drawBox(4, 4, W - 8, 18, '#235a9c', '#0e2847');
    drawText(`${I18N.t('mainMenu')[3]} · ${save.money.toLocaleString()}${I18N.t('currency')}`, W / 2, 8, '#ffe866', 8, 'center');

    const tabs = I18N.t('itemTabs');
    tabs.forEach((lbl, i) => {
      const sel = state.subTab === i;
      drawBox(6 + i * 84, 24, 80, 16, sel ? '#2578e0' : '#d5e4f5', '#1b3b6f');
      drawText(lbl, 46 + i * 84, 28, sel ? '#fff' : '#223', 8, 'center');
      addHit(6 + i * 84, 24, 80, 16, () => { state.subTab = i; state.cursor = 0; state.scroll = 0; });
    });

    const list = state.subTab === 0 ? FOODS.filter(x => !x.rare) : HOTS.filter(x => !x.rare);
    if (state.cursor < state.scroll) state.scroll = state.cursor;
    if (state.cursor >= state.scroll + 7) state.scroll = state.cursor - 6;

    const names = state.subTab === 0 ? I18N.t('foods') : I18N.t('hots');
    const bag = state.subTab === 0 ? save.foods : save.hots;

    drawBox(4, 42, W - 8, 152, '#ffffff', '#224c8c');
    list.slice(state.scroll, state.scroll + 7).forEach((it, idx) => {
      const realIdx = state.scroll + idx;
      const y = 46 + idx * 21;
      const sel = state.cursor === realIdx;
      if (sel) { ctx.fillStyle = '#fff0b3'; ctx.fillRect(6, y - 1, W - 12, 19); }
      const sp = getImg(it.sprite);
      if (sp) ctx.drawImage(sp, 8, y, 16, 16);
      drawText(`${names[it.id]} (x${bag[it.id] || 0})`, 28, y + 4, '#1a1000', 8);
      drawText(`${it.price}${I18N.t('currency')}`, W - 10, y + 4, '#9c4e00', 7, 'right');
      addHit(6, y - 1, W - 12, 19, () => { state.cursor = realIdx; buyItemShop(state.subTab, it); });
    });

    drawBox(4, 197, W - 8, 19, '#1b3b6f', '#0a1c38');
    drawText('5: ' + I18N.t('buy') + '  CLR: ' + I18N.t('keyBack'), W / 2, 202, '#fff', 7, 'center');
    addHit(4, 197, W - 8, 19, () => goHub());
  }

  // 11. CREEL (어망 - Sell Caught Fish)
  function renderCreel() {
    ctx.fillStyle = '#e8f4ff'; ctx.fillRect(0, 0, W, H);
    drawBox(4, 4, W - 8, 18, '#235a9c', '#0e2847');
    drawText(`${I18N.t('mainMenu')[4]} (${save.creel.length}) · ${save.money}${I18N.t('currency')}`, W / 2, 8, '#ffe866', 8, 'center');

    drawBox(4, 24, W - 8, 168, '#ffffff', '#224c8c');
    if (!save.creel.length) {
      drawText(I18N.t('emptyCreel'), W / 2, 98, '#777', 9, 'center');
    } else {
      if (state.cursor < state.scroll) state.scroll = state.cursor;
      if (state.cursor >= state.scroll + 7) state.scroll = state.cursor - 6;
      save.creel.slice(state.scroll, state.scroll + 7).forEach((it, idx) => {
        const realIdx = state.scroll + idx;
        const y = 28 + idx * 23;
        const sel = state.cursor === realIdx;
        if (sel) { ctx.fillStyle = '#fff0b3'; ctx.fillRect(6, y - 1, W - 12, 21); }
        const fImg = getImg('fish_' + it.fish);
        if (fImg) ctx.drawImage(fImg, 8, y + 1, 22, 16);
        drawText(`${I18N.t('fish')[it.fish]} ${it.len}cm`, 34, y + 5, '#1a1000', 8);
        drawText(`${it.price}${I18N.t('currency')}`, W - 10, y + 5, '#0f7a3e', 8, 'right');
        addHit(6, y - 1, W - 12, 21, () => { state.cursor = realIdx; handleKey('5'); });
      });
    }

    drawBox(4, 195, 82, 20, '#22a362', '#0b4a2b');
    drawText(`# ${I18N.t('sellAll')}`, 45, 200, '#fff', 8, 'center');
    addHit(4, 195, 82, 20, () => handleKey('#'));

    drawBox(90, 195, 82, 20, '#1b3b6f', '#0a1c38');
    drawText(`CLR ${I18N.t('keyBack')}`, 131, 200, '#fff', 8, 'center');
    addHit(90, 195, 82, 20, () => goHub());
  }

  // 12. PROFILE (개인정보)
  function renderProfile() {
    ctx.fillStyle = '#e8f4ff'; ctx.fillRect(0, 0, W, H);
    drawBox(6, 6, W - 12, H - 12, '#fffaf0', '#224c8c');
    drawText(I18N.t('mainMenu')[1], W / 2, 13, '#1b3b6f', 10, 'center');

    const men = getImg('men_0'), eyes = getImg('men_4');
    if (men) ctx.drawImage(men, 14, 32);
    if (eyes) ctx.drawImage(eyes, 24, 51);

    const rank = I18N.t('ranks')[Math.min(10, save.level - 1)];
    drawText(`Lv.${save.level} ${rank}`, 62, 36, '#1b3b6f', 9);
    drawText(`${I18N.t('exp')}: ${save.exp}/${expForNext(save.level)}`, 62, 50, '#0f6b3a', 8);
    drawText(`${I18N.t('money')}: ${save.money.toLocaleString()}${I18N.t('currency')}`, 62, 64, '#9c4e00', 8);

    const rows = [
      `${I18N.t('hp')}: ${save.hp} / ${save.maxHp}   ${I18N.t('lp')}: ${save.lp}%`,
      `${I18N.t('caught')}: ${save.caughtTotal}   Q: ${save.completedQuests.length}/11`,
      `Tool: ${I18N.t('tools')[save.equipTool]}`,
      `Rod: ${I18N.t('poles')[save.equipPole]}`,
      `Line: ${I18N.t('lines')[save.equipLine]}`,
      `Bait: ${I18N.t('baits')[save.equipBait]} (x${save.baits[save.equipBait] || 0})`,
    ];
    rows.forEach((r, i) => drawText(r, 14, 92 + i * 16, '#222', 8));

    drawBox(48, 190, 80, 18, '#2578e0', '#0f3066');
    drawText('OK (5)', W / 2, 195, '#fff', 8, 'center');
    addHit(0, 0, W, H, () => handleKey('5'));
  }

  // 13. HELP (게임방법 h1~h5)
  function renderHelp() {
    ctx.fillStyle = '#e8f4ff'; ctx.fillRect(0, 0, W, H);
    drawBox(4, 4, W - 8, 18, '#235a9c', '#0e2847');
    drawText(I18N.t('mainMenu')[5], W / 2, 8, '#fff', 9, 'center');

    const tabs = I18N.t('helpTabs');
    tabs.forEach((lbl, i) => {
      const sel = state.helpTab === i;
      drawBox(4 + i * 34, 24, 32, 15, sel ? '#2578e0' : '#d5e4f5', '#1b3b6f');
      drawText(lbl.slice(0, 3), 20 + i * 34, 27, sel ? '#fff' : '#223', 7, 'center');
      addHit(4 + i * 34, 24, 32, 15, () => { state.helpTab = i; state.helpPage = 0; });
    });

    const pages = getHelpPages(state.helpTab);
    const lines = wrapLines(pages[state.helpPage] || '', 19);
    drawBox(4, 42, W - 8, 148, '#fffaf0', '#224c8c');
    lines.slice(0, 11).forEach((ln, i) => drawText(ln, 10, 48 + i * 12, '#1d140a', 8));

    drawBox(4, 194, 82, 20, '#2578e0', '#0f3066');
    drawText(`Next (${state.helpPage + 1}/${pages.length})`, 45, 199, '#fff', 8, 'center');
    addHit(4, 194, 82, 20, () => handleKey('5'));

    drawBox(90, 194, 82, 20, '#1b3b6f', '#0a1c38');
    drawText(`CLR ${I18N.t('keyBack')}`, 131, 199, '#fff', 8, 'center');
    addHit(90, 194, 82, 20, () => handleKey('Escape'));
  }

  // 14. IN-GAME SUBMENU (*)
  function renderSubmenu() {
    drawWinterSkyAndVillage(SPOTS[state.spotId].temp);
    drawBox(20, 36, W - 40, 146, '#fffaf0', '#1b3b6f');
    drawText(I18N.t('menuTitle'), W / 2, 43, '#1b3b6f', 9, 'center');
    const items = I18N.t('subMenu');
    items.forEach((lbl, i) => {
      const y = 60 + i * 19;
      const sel = state.cursor === i;
      if (sel) { ctx.fillStyle = '#2578e0'; ctx.fillRect(26, y - 1, W - 52, 17); }
      drawText((sel ? '▶ ' : '  ') + lbl, 32, y + 3, sel ? '#fff' : '#1a2d4a', 8);
      addHit(26, y - 1, W - 52, 17, () => { state.cursor = i; handleKey('5'); });
    });
  }

  // ---- DOM EVENTS & MODAL ----
  canvas.addEventListener('pointerdown', (e) => {
    window.RetroAudio.init();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (W / rect.width);
    const y = (e.clientY - rect.top) * (H / rect.height);
    for (let i = state.hitboxes.length - 1; i >= 0; i--) {
      const h = state.hitboxes[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        h.fn();
        return;
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    const map = { 'Enter': '5', ' ': '5', 'Backspace': 'Escape' };
    const k = map[e.key] || e.key;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','1','2','3','4','5','6','8','0','#','*','Escape'].includes(k)) {
      e.preventDefault();
      handleKey(k);
    }
  });

  document.querySelectorAll('[data-key]').forEach(btn => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleKey(btn.dataset.key);
    });
  });

  // Language & Settings Modal
  const modal = document.getElementById('modal-overlay');
  function openModal() { modal.classList.remove('hidden'); syncSettingsUI(); }
  function closeModal() { modal.classList.add('hidden'); }
  function syncSettingsUI() {
    const bBgm = document.getElementById('toggle-bgm');
    const bSfx = document.getElementById('toggle-sfx');
    bBgm.textContent = window.RetroAudio.bgmOn ? 'ON' : 'OFF';
    bBgm.classList.toggle('on', window.RetroAudio.bgmOn);
    bSfx.textContent = window.RetroAudio.sfxOn ? 'ON' : 'OFF';
    bSfx.classList.toggle('on', window.RetroAudio.sfxOn);
    document.getElementById('btn-sound').textContent = (window.RetroAudio.bgmOn || window.RetroAudio.sfxOn) ? '🔊' : '🔇';
  }

  document.getElementById('btn-menu').addEventListener('click', openModal);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('btn-resume').addEventListener('click', closeModal);
  document.getElementById('btn-help-open').addEventListener('click', () => {
    closeModal();
    state.prevScreen = state.screen;
    state.screen = 'HELP';
    state.helpTab = 0; state.helpPage = 0;
  });
  document.getElementById('btn-title-back').addEventListener('click', () => {
    closeModal();
    state.screen = 'TITLE';
    window.RetroAudio.playSeq('intro', true);
  });
  document.getElementById('btn-reset-save').addEventListener('click', () => {
    if (confirm(I18N.t('resetConfirm'))) {
      save = createDefaultSave();
      persistSave();
      closeModal();
      state.screen = 'TITLE';
    }
  });
  document.getElementById('toggle-bgm').addEventListener('click', () => {
    window.RetroAudio.setBgm(!window.RetroAudio.bgmOn);
    syncSettingsUI();
  });
  document.getElementById('toggle-sfx').addEventListener('click', () => {
    window.RetroAudio.setSfx(!window.RetroAudio.sfxOn);
    syncSettingsUI();
  });
  document.getElementById('btn-sound').addEventListener('click', () => {
    const next = !(window.RetroAudio.bgmOn || window.RetroAudio.sfxOn);
    window.RetroAudio.setBgm(next);
    window.RetroAudio.setSfx(next);
    syncSettingsUI();
  });

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => I18N.setLang(btn.dataset.lang));
  });

  // Expose debug/test helper for verification
  window.__ICE_CLASSIC__ = {
    getState: () => ({ screen: state.screen, spotId: state.spotId, lang: I18N.getLang(), save }),
    handleKey,
    openQuest: (qid = 0) => openQuestDialog(qid, 'intro'),
    startDrill: (spotId = 0) => startDrilling(spotId),
    startFishing: () => startFishing(),
    startFight: (fishId = 0) => startFight(0, fishId),
    triggerBite: (slot = 0, fishId = 0) => {
      if (state.fishing && state.fishing.slots[slot]) {
        state.fishing.slots[slot].state = 'biting';
        state.fishing.slots[slot].biteWindow = 10;
        state.fishing.slots[slot].fishId = fishId;
      }
    },
  };

  // Boot
  preloadSprites();
  I18N.applyDom();
  syncSettingsUI();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
