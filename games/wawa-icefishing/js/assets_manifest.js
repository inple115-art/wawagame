/* ==========================================================================
   《와와의 얼음낚시》 픽셀아트 에셋 매니페스트 (v0.3)
   - 전 어종 52종 모던 픽셀아트 PNG + 스팟 12곳 빙판 배경 PNG + NPC 11인 투명 상반신 초상화
   ========================================================================== */
window.ICE_ASSETS = (function () {
  const FISH_PNGS = {
    smelt: "assets/fish/smelt.png?v=0.3.5",
    minnow: "assets/fish/minnow.png?v=0.3.5",
    sleeper: "assets/fish/sleeper.png?v=0.3.5",
    coreoperca: "assets/fish/coreoperca.png?v=0.3.5",
    catfish: "assets/fish/catfish.png?v=0.3.5",
    crucian_carp: "assets/fish/crucian_carp.png?v=0.3.5",
    sweetfish: "assets/fish/sweetfish.png?v=0.3.5",
    bullhead: "assets/fish/bullhead.png?v=0.3.5",
    barbel: "assets/fish/barbel.png?v=0.3.5",
    sky_gazer: "assets/fish/sky_gazer.png?v=0.3.5",
    cherry_salmon: "assets/fish/cherry_salmon.png?v=0.3.5",
    bass: "assets/fish/bass.png?v=0.3.5",
    bluegill: "assets/fish/bluegill.png?v=0.3.5",
    mirror_carp: "assets/fish/mirror_carp.png?v=0.3.5",
    swamp_eel: "assets/fish/swamp_eel.png?v=0.3.5",
    mandarin_fish: "assets/fish/mandarin_fish.png?v=0.3.5",
    lenok: "assets/fish/lenok.png?v=0.3.5",
    snow_rabbit: "assets/fish/snow_rabbit.png?v=0.3.5",
    goby: "assets/fish/goby.png?v=0.3.5",
    frozen_bungeoppang: "assets/fish/frozen_bungeoppang.png?v=0.3.5",
    halfbeak: "assets/fish/halfbeak.png?v=0.3.5",
    lamprey: "assets/fish/lamprey.png?v=0.3.5",
    dace: "assets/fish/dace.png?v=0.3.5",
    rainbow_trout: "assets/fish/rainbow_trout.png?v=0.3.5",
    sturgeon: "assets/fish/sturgeon.png?v=0.3.5",
    carp: "assets/fish/carp.png?v=0.3.5",
    snakehead: "assets/fish/snakehead.png?v=0.3.5",
    ice_turtle: "assets/fish/ice_turtle.png?v=0.3.5",
    giant_catfish: "assets/fish/giant_catfish.png?v=0.3.5",
    sky_carp: "assets/fish/sky_carp.png?v=0.3.5",
    seabass: "assets/fish/seabass.png?v=0.3.5",
    arctic_char: "assets/fish/arctic_char.png?v=0.3.5",
    salmon: "assets/fish/salmon.png?v=0.3.5",
    golden_carp: "assets/fish/golden_carp.png?v=0.3.5",
    mountain_spirit: "assets/fish/mountain_spirit.png?v=0.3.5",
    crystal_sturgeon: "assets/fish/crystal_sturgeon.png?v=0.3.5",
    glacier_kingcrab: "assets/fish/glacier_kingcrab.png?v=0.3.5",
    aurora_salmon: "assets/fish/aurora_salmon.png?v=0.3.5",
    coelacanth: "assets/fish/coelacanth.png?v=0.3.5",
    boss_s2_gold_mirror: "assets/fish/boss_s2_gold_mirror.png?v=0.4",
    boss_s4_silver_carp: "assets/fish/boss_s4_silver_carp.png?v=0.4",
    boss_s6_rock_catfish: "assets/fish/boss_s6_rock_catfish.png?v=0.4.1",
    boss_s8_mandarin: "assets/fish/boss_s8_mandarin.png?v=0.4.2",
    boss_s10_glacier_char: "assets/fish/boss_s10_glacier_char.png?v=0.4.4",
    greenland_shark: "assets/fish/greenland_shark.png?v=0.4.2",
    h_white_smelt: "assets/fish/h_white_smelt.png?v=0.3.5",
    h_gold_minnow: "assets/fish/h_gold_minnow.png?v=0.3.5",
    h_silk_carp: "assets/fish/h_silk_carp.png?v=0.4.2",
    h_gold_perch: "assets/fish/h_gold_perch.png?v=0.4.2",
    h_crimson_salmon: "assets/fish/h_crimson_salmon.png?v=0.3.5",
    h_white_snakehead: "assets/fish/h_white_snakehead.png?v=0.4.2",
    golden_mandarin: "assets/fish/golden_mandarin.png?v=0.3.5",
    h_blue_trout: "assets/fish/h_blue_trout.png?v=0.4.2",
    h_silver_emperor: "assets/fish/h_silver_emperor.png?v=0.3.5",
    h_eternal_lenok: "assets/fish/h_eternal_lenok.png?v=0.3.5",
    h_century_sturgeon: "assets/fish/h_century_sturgeon.png?v=0.3.5",
    h_colossal_squid: "assets/fish/h_colossal_squid.png?v=0.4.2",
    boss_s1_frost_smelt: "assets/fish/boss_s1_frost_smelt.png?v=0.4.4",
    boss_s3_moss_crucian: "assets/fish/boss_s3_moss_crucian.png?v=0.4.4",
    boss_s5_black_salmon: "assets/fish/boss_s5_black_salmon.png?v=0.4.4",
    boss_s7_tyrant_bass: "assets/fish/boss_s7_tyrant_bass.png?v=0.4.4",
    boss_s9_dark_snakehead: "assets/fish/boss_s9_dark_snakehead.png?v=0.4.4",
    boss_s10_dark_sturgeon: "assets/fish/boss_s10_dark_sturgeon.png?v=0.4.4",
    northern_pike: "assets/fish/northern_pike.png?v=0.4.4",
    snow_koi: "assets/fish/snow_koi.png?v=0.4.4",
    frost_trout: "assets/fish/frost_trout.png?v=0.4.4",
    ice_arowana: "assets/fish/ice_arowana.png?v=0.4.4",
    moon_snakehead: "assets/fish/moon_snakehead.png?v=0.4.4",
  };

  const CHAR_PNGS = {
    wawa: "assets/wawa_sprite.png?v=0.3.5",
    wawaWinter: "assets/wawa_winter_idle.png?v=0.3.5",
    wawaIdleRodR1: "assets/wawa_idle_rod_r1.png?v=0.3.12",
    wawaIdleRodR2: "assets/wawa_idle_rod_r2.png?v=0.3.12",
    wawaIdleRodR3: "assets/wawa_idle_rod_r3.png?v=0.3.12",
    wawaIdleRodR4: "assets/wawa_idle_rod_r4.png?v=0.3.12",
    wawaIdleRodR5: "assets/wawa_idle_rod_r5.png?v=0.3.12",
    wawaIdleRodR6: "assets/wawa_idle_rod_r6.png?v=0.3.12",
    wawaIdleRodR7: "assets/wawa_idle_rod_r7.png?v=0.3.12",
    wawaIdleRodR8: "assets/wawa_idle_rod_r8.png?v=0.3.12",
    wawaFace: "assets/wawa_face.png?v=0.3.5",
    kimura: "assets/npc_kimura.png?v=0.3.5",
    kimuraSquat: "assets/kimura_squat.png?v=0.3.5",
    wawaLandIdle: "assets/wawa_land_idle.png?v=0.3.5",
    wawaLandPullMild: "assets/wawa_land_pull_mild.png?v=0.3.5",
    wawaLandPullHard: "assets/wawa_land_pull_hard.png?v=0.3.5",
    wawaLandHeaveUp: "assets/wawa_land_heave_up.png?v=0.3.5",
    wawaLandCatchHappy: "assets/wawa_land_catch_happy.png?v=0.3.5"
  };

  const OBJ_PNGS = {
    tent: "assets/obj_tent.png?v=0.3.5",
    tent_t2: "assets/obj_tent_t2.png?v=0.3.5",
    tent_t3: "assets/obj_tent_t3.png?v=0.3.5",
    tent_t4: "assets/obj_tent_t4.png?v=0.3.5",
    tent_t5: "assets/obj_tent_t5.png?v=0.3.5",
    tent_t6: "assets/obj_tent_t6.png?v=0.3.5",
    iceHole: "assets/obj_ice_hole.png?v=0.3.5",
    iceDig1: "assets/ice_dig_1.png?v=0.5.3",
    iceDig2: "assets/ice_dig_2.png?v=0.5.3",
    iceDig3: "assets/ice_dig_3.png?v=0.5.3",
    iceDig4: "assets/ice_dig_4.png?v=0.5.3",
    iceDig5: "assets/ice_dig_5.png?v=0.5.3",
    warmth_t2: "assets/obj_warmth_t2.png?v=0.3.5",
    warmth_t3: "assets/obj_warmth_t3.png?v=0.3.5",
    warmth_t4: "assets/obj_warmth_t4.png?v=0.3.5",
    brazier: "assets/obj_brazier.png?v=0.3.24",
    brazier_w1: "assets/brazier_w1_burn.png?v=0.4.3",
    brazier_w2: "assets/brazier_w2_burn.png?v=0.4.3",
    brazier_w3: "assets/brazier_w3_burn.png?v=0.4.3",
    brazier_w4: "assets/brazier_w4_burn.png?v=0.4.3",
    brazier_w5: "assets/brazier_w5_burn.png?v=0.4.3"
  };

  const NPC_PNGS = {
    bear: "assets/npc_bear.png?v=0.3.5",
    penguin: "assets/npc_penguin.png?v=0.3.5",
    otter: "assets/npc_otter.png?v=0.3.5",
    raccoon: "assets/npc_raccoon.png?v=0.3.5",
    fox: "assets/npc_fox.png?v=0.3.5",
    rabbit: "assets/npc_rabbit.png?v=0.3.5",
    local_s6: "assets/npc_local_s6.png?v=0.3.5",
    local_s7: "assets/npc_local_s7.png?v=0.3.5",
    local_s8: "assets/npc_local_s8.png?v=0.3.5",
    local_s9: "assets/npc_local_s9.png?v=0.3.5",
    local_s10: "assets/npc_s10_note.png?v=0.5.2",
    kimura: "assets/npc_kimura.png?v=0.3.5"
  };

  const SPOT_NPC_MAP = {
    s1: "bear",
    s2: "penguin",
    s3: "raccoon",
    s4: "otter",
    s5: "rabbit",
    s6: "fox",
    s7: "local_s7",
    s8: "local_s8",
    s9: "local_s9",
    s10: "local_s10",
    s11: "kimura",
    s12: "kimura"
  };

  const SCENE_PNGS = {
    bg_title: "assets/bg_title.png?v=0.4.1",
    bg_above_spot1: "assets/bg_above_spot1.png?v=0.5.1",
    bg_above_s1: "assets/bg_above_s1.png?v=0.6",
    bg_above_s1_sunset: "assets/bg_above_s1_sunset.png?v=0.6",
    bg_above_s1_night: "assets/bg_above_s1_night.png?v=0.6",
    bg_above_s2: "assets/bg_above_s2.png?v=0.5.1",
    bg_above_s2_sunset: "assets/bg_above_s2_sunset.png?v=0.5.1",
    bg_above_s2_night: "assets/bg_above_s2_night.png?v=0.5.1",
    bg_above_s3: "assets/bg_above_s3.png?v=0.6",
    bg_above_s3_sunset: "assets/bg_above_s3_sunset.png?v=0.6",
    bg_above_s3_night: "assets/bg_above_s3_night.png?v=0.6",
    bg_above_s4: "assets/bg_above_s4.png?v=0.5.1",
    bg_above_s4_sunset: "assets/bg_above_s4_sunset.png?v=0.5.1",
    bg_above_s4_night: "assets/bg_above_s4_night.png?v=0.5.1",
    bg_above_s5: "assets/bg_above_s5.png?v=0.6",
    bg_above_s5_sunset: "assets/bg_above_s5_sunset.png?v=0.6",
    bg_above_s5_night: "assets/bg_above_s5_night.png?v=0.6",
    bg_above_s6: "assets/bg_above_s6.png?v=0.6",
    bg_above_s6_sunset: "assets/bg_above_s6_sunset.png?v=0.6",
    bg_above_s6_night: "assets/bg_above_s6_night.png?v=0.6",
    bg_above_s7: "assets/bg_above_s7.png?v=0.5.1",
    bg_above_s7_sunset: "assets/bg_above_s7_sunset.png?v=0.5.1",
    bg_above_s7_night: "assets/bg_above_s7_night.png?v=0.5.1",
    bg_above_s8: "assets/bg_above_s8.png?v=0.6",
    bg_above_s8_sunset: "assets/bg_above_s8_sunset.png?v=0.6",
    bg_above_s8_night: "assets/bg_above_s8_night.png?v=0.6",
    bg_above_s9: "assets/bg_above_s9.png?v=0.5.1",
    bg_above_s9_sunset: "assets/bg_above_s9_sunset.png?v=0.5.1",
    bg_above_s9_night: "assets/bg_above_s9_night.png?v=0.5.1",
    bg_above_s10: "assets/bg_above_s10.png?v=0.5.1",
    bg_above_s10_sunset: "assets/bg_above_s10_sunset.png?v=0.5.1",
    bg_above_s10_night: "assets/bg_above_s10_night.png?v=0.5.1",
    bg_above_s11: "assets/bg_above_s11.png?v=0.6",
    bg_above_s11_sunset: "assets/bg_above_s11_sunset.png?v=0.6",
    bg_above_s11_night: "assets/bg_above_s11_night.png?v=0.6",
    bg_above_s12: "assets/bg_above_s12.png?v=0.6",
    bg_underwater_spot1: "assets/bg_underwater_spot1.png?v=0.3.5",
    bg_tent: "assets/bg_tent.png?v=0.3.5",
    bg_shop: "assets/bg_shop.png?v=0.3.5",
    bg_worldmap: "assets/bg_worldmap.png?v=0.3.5",
    bg_hospital: "assets/bg_hospital.png?v=0.3.5"
  };

  const imgs = {};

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

  function getSpotBgUrl(spotId) {
    return SCENE_PNGS['bg_above_' + spotId] || SCENE_PNGS.bg_above_spot1;
  }

  function getNpcKey(idOrSpot) {
    return NPC_PNGS[idOrSpot] ? idOrSpot : (SPOT_NPC_MAP[idOrSpot] || null);
  }

  function getNpcUrl(idOrSpot) {
    const key = getNpcKey(idOrSpot);
    return key ? NPC_PNGS[key] : null;
  }

  function getNpc(idOrSpot) {
    const key = getNpcKey(idOrSpot);
    if (!key) return null;
    const im = imgs['npc_' + key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  function getFishCanvas(fish) {
    const key = (fish && (fish.spriteKey || fish.id)) || 'smelt';
    const im = imgs['fish_' + key] || imgs['fish_smelt'];
    if (im && im.complete && im.naturalWidth > 0) return im;
    // Minimal fallback while image loads
    const c = document.createElement('canvas');
    c.width = 48; c.height = 48;
    return c;
  }

  function getFishDataUrl(fish) {
    const key = (fish && (fish.spriteKey || fish.id)) || 'smelt';
    return FISH_PNGS[key] || FISH_PNGS.smelt;
  }

  const SKILL_EMOJI = {
    pick:"⛏", heart:"❤", bolt:"⚡", flame:"🔥", sun:"☀",
    reel:"🎣", shield:"🛡", cool:"❄", counter:"⚔", fist:"👊",
    coin:"🪙", trophy:"🏆", ripple:"🌊", clover:"🍀", star:"✨"
  };

  loadAll();
  return { getChar, getObj, getScene, getSpotBgUrl, getNpcUrl, getNpc, getNpcKey, getFishCanvas, getFishDataUrl, SKILL_EMOJI };
})();
