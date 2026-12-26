/* ==========================================================================
   《와와의 얼음낚시》 픽셀아트 에셋 매니페스트 & 프로시저럴 도트 폴백 (v0.1)
   - 승인된 10종 물고기 PNG + 와와/기무라/NPC 6인 + 빙판 오브젝트(텐트·얼음구멍) + 전 장면 배경 PNG
   - 나머지 42종 물고기는 정수 격자 모던 도트 폴백 생성
   ========================================================================== */
window.ICE_ASSETS = (function () {
  const FISH_PNGS = {
    smelt: "assets/fish/smelt.png",
    crucian_carp: "assets/fish/crucian_carp.png",
    mandarin_fish: "assets/fish/mandarin_fish.png",
    rainbow_trout: "assets/fish/rainbow_trout.png",
    snakehead: "assets/fish/snakehead.png",
    cherry_salmon: "assets/fish/cherry_salmon.png",
    frozen_bungeoppang: "assets/fish/frozen_bungeoppang.png",
    golden_mandarin: "assets/fish/golden_mandarin.png",
    coelacanth: "assets/fish/coelacanth.png",
    greenland_shark: "assets/fish/greenland_shark.png"
  };

  const CHAR_PNGS = {
    wawa: "assets/wawa_sprite.png",
    wawaWinter: "assets/wawa_winter_idle.png",
    wawaFace: "assets/wawa_face.png",
    kimura: "assets/npc_kimura.png",
    kimuraSquat: "assets/kimura_squat.png"
  };

  const OBJ_PNGS = {
    tent: "assets/obj_tent.png",
    iceHole: "assets/obj_ice_hole.png"
  };

  const NPC_PNGS = {
    bear: "assets/npc_bear.png",
    penguin: "assets/npc_penguin.png",
    otter: "assets/npc_otter.png",
    raccoon: "assets/npc_raccoon.png",
    fox: "assets/npc_fox.png",
    kimura: "assets/npc_kimura.png"
  };

  const SPOT_NPC_MAP = {
    s1: "bear",
    s2: "penguin",
    s3: "otter",
    s4: "raccoon",
    s5: "fox",
    s11: "kimura",
    s12: "kimura"
  };

  const SCENE_PNGS = {
    bg_title: "assets/bg_title.png",
    bg_above_spot1: "assets/bg_above_spot1.png",
    bg_underwater_spot1: "assets/bg_underwater_spot1.png",
    bg_tent: "assets/bg_tent.png",
    bg_shop: "assets/bg_shop.png",
    bg_worldmap: "assets/bg_worldmap.png",
    bg_hospital: "assets/bg_hospital.png"
  };

  const imgs = {};
  const procCache = {};

  function loadAll() {
    for (const [k, src] of Object.entries(FISH_PNGS)) {
      const im = new Image(); im.src = src; imgs['fish_' + k] = im;
    }
    for (const [k, src] of Object.entries(CHAR_PNGS)) {
      const im = new Image(); im.src = src; imgs[k] = im;
    }
    for (const [k, src] of Object.entries(OBJ_PNGS)) {
      const im = new Image(); im.src = src; imgs['obj_' + k] = im;
    }
    for (const [k, src] of Object.entries(NPC_PNGS)) {
      const im = new Image(); im.src = src; imgs['npc_' + k] = im;
    }
    for (const [k, src] of Object.entries(SCENE_PNGS)) {
      const im = new Image(); im.src = src; imgs['scene_' + k] = im;
    }
  }

  function getChar(key) {
    const im = imgs[key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  function getObj(key) {
    const im = imgs['obj_' + key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  function getScene(key) {
    const im = imgs['scene_' + key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  function getNpcUrl(idOrSpot) {
    const key = NPC_PNGS[idOrSpot] ? idOrSpot : SPOT_NPC_MAP[idOrSpot];
    return key ? NPC_PNGS[key] : null;
  }

  // 프로시저럴 모던 픽셀아트 물고기 생성기 (40x24 논리 격자 -> 먹색 외곽선 + 2단 셀 셰이딩)
  function getFishCanvas(fish) {
    if (fish.spriteKey) {
      const im = imgs['fish_' + fish.spriteKey];
      if (im && im.complete && im.naturalWidth > 0) return im;
    }
    if (procCache[fish.id]) return procCache[fish.id];

    const c = document.createElement('canvas');
    c.width = 40; c.height = 24;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const [body, belly, fin] = fish.palette || ["#6a9ec0", "#dceef8", "#3a6484"];
    const out = "#1e1610";

    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };

    if (fish.sil === 'weird' && fish.id === 'h_colossal_squid') {
      px(6, 7, 18, 10, out); px(7, 8, 16, 8, body); px(9, 10, 12, 4, belly);
      px(2, 5, 6, 14, fin);
      for (let i = 0; i < 4; i++) px(23, 6 + i * 3, 13, 2, i % 2 ? fin : body);
      px(20, 9, 2, 2, "#fff"); px(21, 9, 1, 1, "#111");
    } else if (fish.sil === 'weird') {
      px(5, 8, 26, 8, out); px(6, 9, 24, 6, body); px(8, 12, 20, 3, belly);
      px(2, 7, 5, 10, fin); px(14, 5, 8, 3, fin);
      px(26, 10, 2, 2, "#fff"); px(27, 10, 1, 1, "#111");
    } else if (fish.sil === 'large') {
      px(7, 5, 24, 14, out); px(8, 6, 22, 12, body); px(10, 12, 18, 5, belly);
      px(2, 4, 6, 16, out); px(3, 5, 4, 14, fin);
      px(14, 2, 9, 4, fin); px(16, 18, 6, 3, fin);
      px(26, 9, 3, 3, "#fff"); px(27, 10, 2, 2, "#111");
    } else if (fish.sil === 'small') {
      px(9, 8, 20, 8, out); px(10, 9, 18, 6, body); px(12, 12, 14, 3, belly);
      px(4, 7, 5, 10, fin); px(17, 6, 5, 2, fin);
      px(25, 10, 2, 2, "#fff"); px(26, 10, 1, 1, "#111");
    } else {
      px(7, 6, 23, 12, out); px(8, 7, 21, 10, body); px(10, 12, 17, 4, belly);
      px(2, 5, 6, 14, fin); px(15, 3, 8, 3, fin); px(16, 17, 5, 3, fin);
      px(25, 9, 3, 3, "#fff"); px(26, 10, 2, 2, "#111");
    }
    if (fish.type === 'hidden') {
      px(12, 4, 2, 2, "#fff6a0"); px(31, 6, 2, 2, "#fff6a0");
    }
    procCache[fish.id] = c;
    return c;
  }

  function getFishDataUrl(fish) {
    if (fish.spriteKey) return FISH_PNGS[fish.spriteKey];
    return getFishCanvas(fish).toDataURL();
  }

  const SKILL_EMOJI = {
    pick:"⛏", heart:"❤", bolt:"⚡", flame:"🔥", sun:"☀",
    reel:"🎣", shield:"🛡", cool:"❄", counter:"⚔", fist:"👊",
    coin:"🪙", trophy:"🏆", ripple:"🌊", clover:"🍀", star:"✨"
  };

  loadAll();
  return { getChar, getObj, getScene, getNpcUrl, getFishCanvas, getFishDataUrl, SKILL_EMOJI };
})();
