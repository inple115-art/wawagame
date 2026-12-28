/* ==========================================================================
   《와와의 얼음낚시》 모던 픽셀아트 캔버스 렌더러 v0.1 (논리 해상도 360x540, nearest-neighbor)
   - 타이틀 / 빙판 대기(투명 픽셀 텐트·얼음구멍·도구별 찍기/드릴/레이저 깨기·기무라 쭈그려 앉기·12지점 분위기)
   - 1:2 수중 단면(삼각 광원 없음, 툭툭 입질->확 물기 HIT!) / 4표정 힘겨루기 / 스킬 발동 배너
   ========================================================================== */
window.ICE_RENDERER = (function () {
  const W = 360;
  const BASE_H = 540;
  let H = 540;
  let topPad = 0;
  let botPad = 0;
  let canvas, ctx;

  const snow = Array.from({ length: 54 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    s: Math.random() < 0.7 ? 2 : 3,
    vx: -8 - Math.random() * 14,
    vy: 18 + Math.random() * 26
  }));
  const bubbles = Array.from({ length: 18 }, () => ({
    x: 20 + Math.random() * (W - 40),
    y: 220 + Math.random() * 300,
    r: Math.random() < 0.6 ? 2 : 3,
    vy: -14 - Math.random() * 20
  }));
  let particles = [];
  let floatTexts = [];
  let shakeTime = 0;
  let shakeAmp = 0;
  let animTime = 0;
  let skillBanner = null; // { text, color, timer, maxTimer }

  // 클릭 히트박스 (논리 좌표)
  const TENT_RECT = { x: 12, y: 234, w: 112, h: 106 };
  // v0.3.8 대기 화면 지역별 배치 (진규 위치 수정툴 JSON place_t2142). 랜딩 장면 텐트·구멍·와와는 기존 그대로.
  const ABOVE_TENT_POS = {
    s1: { x: 35, y: 300 }, s2: { x: 35, y: 300 }, s3: { x: 35, y: 300 }, s4: { x: 35, y: 300 },
    s5: { x: 35, y: 300 }, s6: { x: 35, y: 300 }, s7: { x: 35, y: 300 }, s8: { x: 35, y: 300 },
    s9: { x: 35, y: 300 }, s10: { x: 35, y: 300 }, s11: { x: 35, y: 300 }, s12: { x: 35, y: 300 }
  };
  // 11·12지역 텐트만 10% 크게 (112 -> 123). 아래 중앙 기준으로 키워 바닥이 뜨지 않게 좌상단 보정.
  const TENT_BIG = { s11: 1.1, s12: 1.1 };
  function tentRectFor(spot) {
    const p = (spot && ABOVE_TENT_POS[spot.id]) || TENT_RECT;
    const k = (spot && TENT_BIG[spot.id]) || 1;
    if (k === 1) return { x: p.x, y: p.y, w: TENT_RECT.w, h: TENT_RECT.h, size: 112 };
    const size = Math.round(112 * k);
    const x = Math.round(p.x + 56 - size / 2);
    const y = p.y + 112 - size;
    return { x, y, w: Math.round(TENT_RECT.w * k), h: Math.round(TENT_RECT.h * k), size };
  }
  // 대기 화면 얼음구멍: 전부 x 190, y 425, h 66 / 너비 s7만 96, 나머지 95
  function holeRectFor(spot) {
    const w = spot && spot.id === 's7' ? 96 : 95;
    return { x: 190, y: 425, w, h: 66 };
  }
  // 대기 화면 와와 중심
  const ABOVE_WAWA = { x: 175, y: 405 };
  const KIMURA_RECT = { x: 215, y: 185, w: 95, h: 110 };
  // 1~10지역 NPC는 가까이 세우지 않고 먼 호숫가/오두막 쪽 원경에 작게 배치
  const NPC_RECT = { x: 276, y: 206, w: 42, h: 54 };
  // 리메이크 배경 내 NPC/민가/쪽지 실좌표에 맞춘 히트박스·말풍선 기준
  const NPC_POS = {
    s1: { x: 276, y: 206 },
    s2: { x: 268, y: 242 },
    s3: { x: 268, y: 224 },
    s4: { x: 296, y: 192 },
    s5: { x: 236, y: 248 },
    s6: { x: 248, y: 252 },
    s7: { x: 234, y: 254 },
    s8: { x: 258, y: 250 },
    s9: { x: 282, y: 242 },
    s10: { x: 292, y: 292 }
  };
  // 배경 자체에 NPC·민가·쪽지가 그려진 지역은 중복 스프라이트를 겹치지 않고 말풍선만 표시한다.
  const BAKED_NPC_SPOTS = { s2: true, s3: true, s4: true, s5: true, s6: true, s7: true, s8: true, s9: true, s10: true };
  function isSingleLightSpot(spot) {
    return !!(spot && spot.id === 's12');
  }
  function npcRectFor(spot) {
    const p = (spot && NPC_POS[spot.id]) || NPC_RECT;
    return { x: p.x, y: p.y, w: NPC_RECT.w, h: NPC_RECT.h };
  }
  // 1번 나루터 뒤쪽 오른쪽 오두막 (곰아저씨가 빙어 3마리 뒤 들어가는 곳)
  const HUT_RECT = { x: 292, y: 214, w: 68, h: 76 };
  let npcView = null;
  const WARMTH_RECT = { x: 58, y: 424, w: 64, h: 70 }; // 텐트 아래쪽 앞, 새 화로대
  const HOLE_RECT = { x: 186, y: 374, w: 96, h: 66 };

  function init(canvasEl) {
    canvas = canvasEl;
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  // 스테이지가 360:540보다 길면 논리 높이를 늘려 위·아래 빈 띠를 없앤다. 장면 좌표는 그대로 두고 topPad만큼 내린다.
  function setViewHeight(logicalH) {
    const next = Math.max(BASE_H, Math.round(logicalH) || BASE_H);
    if (next === H && canvas && canvas.height === next) return false;
    H = next;
    const extra = H - BASE_H;
    topPad = Math.floor(extra / 2);
    botPad = extra - topPad;
    if (canvas) {
      canvas.width = W;
      canvas.height = H;
      ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
    }
    return true;
  }

  function sceneBgFor(screen, spot) {
    const A = window.ICE_ASSETS;
    if (!A) return null;
    if (screen === 'title') return A.getScene('bg_title');
    if (screen === 'underwater') return A.getScene('bg_underwater_spot1');
    const id = spot && spot.id;
    return (id && A.getScene('bg_above_' + id)) || A.getScene('bg_above_spot1');
  }

  function paintViewPads(screen, spot, clockSec) {
    if (topPad <= 0 && botPad <= 0) return;
    const img = sceneBgFor(screen, spot);
    ctx.imageSmoothingEnabled = false;
    if (!img) {
      ctx.fillStyle = screen === 'underwater' ? '#031e33' : '#4097de';
      if (topPad > 0) ctx.fillRect(0, 0, W, topPad);
      if (botPad > 0) ctx.fillRect(0, topPad + BASE_H, W, botPad);
      return;
    }
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const timed = screen !== 'title' && !isSingleLightSpot(spot);
    const clock = clockSec || 0;
    const keySpot = screen === 'underwater' ? { id: 'underwater' } : spot;
    const drawPad = (sx, sy, sw, sh, dx, dy, dw, dh) => {
      if (!timed) { ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh); return; }
      const pack = timeVariants(keySpot, img);
      if (!pack) { ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh); return; }
      const bl = timeBlend(clock);
      ctx.drawImage(pack[bl.a], sx, sy, sw, sh, dx, dy, dw, dh);
      if (bl.t > 0.001 && bl.a !== bl.b) {
        ctx.save();
        ctx.globalAlpha = bl.t;
        ctx.drawImage(pack[bl.b], sx, sy, sw, sh, dx, dy, dw, dh);
        ctx.restore();
      }
    };
    // 위·아래 여백은 얇은 줄을 늘리지 않고, 배경 가장자리 띠를 원래 배율(장면과 같은 배율)로 세로 반전해 이어 붙인다.
    // 여백이 띠보다 길면 반전/정방향을 번갈아 거울처럼 이어 붙여 이음새가 튀지 않게 한다.
    const kx = W / iw;
    const ky = BASE_H / ih;
    const drawPiece = (sy, sh, dy, dh, flip) => {
      if (sh <= 0 || dh <= 0) return;
      ctx.save();
      if (flip) {
        ctx.translate(0, dy + dh);
        ctx.scale(1, -1);
        dy = 0;
      }
      drawPad(0, sy, iw, sh, 0, dy, W, dh);
      ctx.restore();
    };
    const extendEdge = (pad, edge) => {
      if (pad <= 0) return;
      // 가장자리 띠: 위는 하늘 쪽 18줄, 아래는 빙판 쪽 170줄 (원본 픽셀 기준)
      const bandSrc = Math.min(ih, Math.round((edge === 'top' ? 18 : 170) * ih / BASE_H));
      const bandDst = bandSrc * ky;
      let filled = 0;
      let seg = 0;
      while (filled < pad - 0.001) {
        const len = Math.min(bandDst, pad - filled);
        const srcLen = len / ky;
        const flip = seg % 2 === 0;
        let sy;
        if (edge === 'bottom') {
          // 첫 구간(반전): 배경 맨 아래 줄이 장면 아래 끝에 붙는다. 다음 구간(정방향)은 띠 위쪽에서 다시 내려온다.
          sy = flip ? ih - srcLen : ih - bandSrc;
          const dy = topPad + BASE_H + filled - (seg === 0 ? 0 : 1);
          drawPiece(sy, srcLen, dy, len + (seg === 0 ? 0 : 1), flip);
        } else {
          sy = flip ? 0 : bandSrc - srcLen;
          const dyEnd = topPad - filled + (seg === 0 ? 0 : 1);
          drawPiece(sy, srcLen, dyEnd - len - (seg === 0 ? 0 : 1), len + (seg === 0 ? 0 : 1), flip);
        }
        filled += len;
        seg++;
      }
    };
    // 위 여백은 가장자리 띠를 거울처럼 반복하지 않는다. 맨 윗줄의 하늘색을 위로 이어, 구름·산이 반복되거나 뒤집히지 않게 한다.
    if (topPad > 0) paintTopSky(screen, spot, clock, img, timed, keySpot);
    extendEdge(botPad, 'bottom');
  }

  const topSkyCache = new Map();
  function medianOf(arr) {
    const a = arr.slice().sort((x, y) => x - y);
    return a[Math.floor(a.length / 2)];
  }
  function cleanedTopRow(srcCanvas) {
    const w = srcCanvas.width;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = 1;
    const cctx = c.getContext('2d');
    cctx.drawImage(srcCanvas, 0, 0, w, 1, 0, 0, w, 1);
    let data;
    try { data = cctx.getImageData(0, 0, w, 1); } catch (e) { return c; }
    const px = data.data;
    const rs = [], gs = [], bs = [];
    for (let x = 0; x < w; x++) {
      rs.push(px[x * 4]); gs.push(px[x * 4 + 1]); bs.push(px[x * 4 + 2]);
    }
    const mr = medianOf(rs), mg = medianOf(gs), mb = medianOf(bs);
    const dist = [];
    let close = 0;
    for (let x = 0; x < w; x++) {
      const d = Math.abs(px[x * 4] - mr) + Math.abs(px[x * 4 + 1] - mg) + Math.abs(px[x * 4 + 2] - mb);
      dist.push(d);
      if (d < 42) close++;
    }
    // 구름·천장 무늬가 세로 줄무늬로 늘어나지 않게, 윗줄은 가장자리 대표색 하나로 맞춘다.
    for (let x = 0; x < w; x++) {
      px[x * 4] = mr; px[x * 4 + 1] = mg; px[x * 4 + 2] = mb;
    }
    cctx.putImageData(data, 0, 0);
    return c;
  }
  function topSkyStrip(keySpot, img, timed, variant) {
    const key = (timed ? spotKeyOf(keySpot) : 'raw') + ':' + variant;
    const hit = topSkyCache.get(key);
    if (hit && hit.src === img) return hit.canvas;
    let src = img;
    if (timed) {
      const pack = timeVariants(keySpot, img);
      if (pack && pack[variant]) src = pack[variant];
    }
    const canvasStrip = cleanedTopRow(src);
    topSkyCache.set(key, { src: img, canvas: canvasStrip });
    return canvasStrip;
  }
  function paintTopSky(screen, spot, clock, img, timed, keySpot) {
    ctx.imageSmoothingEnabled = false;
    if (!timed) {
      const strip = topSkyStrip(keySpot, img, false, 'raw');
      ctx.drawImage(strip, 0, 0, strip.width, 1, 0, 0, W, topPad);
      return;
    }
    const pack = timeVariants(keySpot, img);
    if (!pack) {
      const strip = topSkyStrip(keySpot, img, false, 'raw');
      ctx.drawImage(strip, 0, 0, strip.width, 1, 0, 0, W, topPad);
      return;
    }
    const bl = timeBlend(clock);
    const a = topSkyStrip(keySpot, img, true, bl.a);
    ctx.drawImage(a, 0, 0, a.width, 1, 0, 0, W, topPad);
    if (bl.t > 0.001 && bl.a !== bl.b) {
      const b = topSkyStrip(keySpot, img, true, bl.b);
      ctx.save();
      ctx.globalAlpha = bl.t;
      ctx.drawImage(b, 0, 0, b.width, 1, 0, 0, W, topPad);
      ctx.restore();
    }
  }

  function triggerShake(amp = 4, sec = 0.22) {
    shakeAmp = Math.max(shakeAmp, amp);
    shakeTime = Math.max(shakeTime, sec);
  }

  function spawnParticles(x, y, color, count = 14, speed = 110, opts = {}) {
    const gravity = opts.gravity !== undefined ? opts.gravity : 260;
    const minSize = opts.small ? 2 : 3;
    const maxSize = opts.small ? 3 : 5;
    for (let i = 0; i < count; i++) {
      const a = opts.spray
        ? -Math.PI * 0.15 - Math.random() * Math.PI * 0.7
        : Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.75);
      particles.push({
        x: x + (Math.random() - 0.5) * (opts.spread || 8),
        y: y + (Math.random() - 0.5) * (opts.spread || 6),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (opts.spray ? 25 : 35),
        gravity,
        life: 0.35 + Math.random() * 0.45,
        maxLife: 0.85,
        size: Math.random() < 0.5 ? minSize : maxSize,
        color,
        shard: !!opts.shard,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 10
      });
    }
  }

  function spawnFloatText(x, y, text, color = '#fde047') {
    floatTexts.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function triggerSkillBanner(text, color = '#fde047') {
    skillBanner = { text, color, timer: 1.35, maxTimer: 1.35 };
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpRGB(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${g},${b})`;
  }

  function getSkyPalette(clockSec) {
    const C = window.ICE_BALANCE.CLOCK;
    const dayTop = [92, 152, 214], dayBot = [196, 228, 248];
    const sunTop = [94, 72, 134],  sunBot = [242, 152, 98];
    const ngtTop = [18, 28, 56],   ngtBot = [46, 68, 108];
    const dwnTop = [64, 78, 128],  dwnBot = [218, 168, 158];

    if (clockSec < C.PHASE_DAY_END) {
      const t = Math.max(0, (clockSec - (C.PHASE_DAY_END - 40)) / 40);
      return { top: lerpRGB(dayTop, sunTop, t), bot: lerpRGB(dayBot, sunBot, t), nightAmt: t * 0.25 };
    }
    if (clockSec < C.PHASE_SUNSET_END) {
      const t = (clockSec - C.PHASE_DAY_END) / (C.PHASE_SUNSET_END - C.PHASE_DAY_END);
      return { top: lerpRGB(sunTop, ngtTop, t), bot: lerpRGB(sunBot, ngtBot, t), nightAmt: 0.25 + t * 0.75 };
    }
    const daySec = C.DAY_TOTAL_SEC;
    const s = ((clockSec % daySec) + daySec) % daySec;
    if (s >= daySec - 16 || s < 12) {
      const dist = s >= daySec - 16 ? (s - (daySec - 16)) : (s + 16);
      const t = Math.max(0, Math.min(1, dist / 28));
      return { top: lerpRGB(ngtTop, dayTop, t), bot: lerpRGB(ngtBot, dayBot, t), nightAmt: Math.max(0, 1 - t) };
    }
    return { top: `rgb(${ngtTop.join(',')})`, bot: `rgb(${ngtBot.join(',')})`, nightAmt: 1.0 };
  }

  function drawPixelBands(y0, h, colTop, colBot, bands = 6) {
    const bh = Math.ceil(h / bands);
    const parse = s => s.match(/\d+/g).map(Number);
    const c1 = parse(colTop), c2 = parse(colBot);
    for (let i = 0; i < bands; i++) {
      ctx.fillStyle = lerpRGB(c1, c2, i / Math.max(1, bands - 1));
      ctx.fillRect(0, y0 + i * bh, W, bh + 1);
    }
  }

  function drawMountains(yBase, nightAmt, theme) {
    const colFar = nightAmt > 0.5 ? '#26395c' : '#8aaac8';
    const colMid = nightAmt > 0.5 ? '#1c2b48' : '#6b8eb2';
    const colSnow = nightAmt > 0.5 ? '#8ca4c4' : '#e8f4fc';
    const peaks = [
      [0, 56, 95], [60, 78, 120], [150, 62, 110], [230, 86, 130], [310, 58, 90]
    ];
    for (const [px, ph, pw] of peaks) {
      for (let row = 0; row < ph; row += 4) {
        const w = Math.round((row / ph) * pw);
        const x = Math.round(px + (pw - w) / 2);
        ctx.fillStyle = row < ph * 0.34 ? colSnow : colFar;
        ctx.fillRect(x, yBase - ph + row, w, 4);
      }
    }
    ctx.fillStyle = colMid;
    ctx.fillRect(0, yBase - 14, W, 16);
  }

  function drawStars(nightAmt, maxY) {
    if (nightAmt < 0.3) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (nightAmt - 0.3) * 1.4);
    for (let i = 0; i < 26; i++) {
      const sx = (i * 53 + 17) % W;
      const sy = 16 + ((i * 29) % Math.max(20, maxY - 24));
      const twinkle = Math.sin(animTime * 3 + i) > 0 ? 2 : 1;
      ctx.fillStyle = i % 5 === 0 ? '#fff2a8' : '#e6f2ff';
      ctx.fillRect(sx, sy, twinkle, twinkle);
    }
    ctx.restore();
  }

  // ===== 12지점별 시각 분위기 차별화 (1~3 맑은 설원 / 4~6 산악 눈보라 / 7~9 오로라·빙산 / 10~12 심연 빙하동굴) =====
  function drawSpotAtmosphere(spot, maxH, isUnderwater) {
    const order = spot ? (spot.order || 1) : 1;
    ctx.save();
    if (order >= 4 && order <= 6) {
      // 산악 피오르드 / 눈보라 지대
      ctx.fillStyle = isUnderwater ? 'rgba(12, 46, 72, 0.16)' : 'rgba(42, 68, 98, 0.14)';
      ctx.fillRect(0, 0, W, maxH);
      if (!isUnderwater) {
        // 좌우 암벽 실루엣
        ctx.fillStyle = 'rgba(28, 42, 62, 0.45)';
        ctx.fillRect(0, 145, 18, 95);
        ctx.fillRect(W - 18, 150, 18, 90);
      }
    } else if (order >= 7 && order <= 9) {
      // 극지 빙하 & 오로라 지대
      ctx.fillStyle = isUnderwater ? 'rgba(10, 34, 82, 0.24)' : 'rgba(18, 46, 94, 0.24)';
      ctx.fillRect(0, 0, W, maxH);
      if (!isUnderwater) {
        // 픽셀 오로라 리본
        for (let i = 0; i < 18; i++) {
          const ax = i * 20;
          const ay = 36 + Math.round(Math.sin(animTime * 1.4 + i * 0.45) * 14);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(52, 211, 153, 0.26)' : 'rgba(56, 189, 248, 0.22)';
          ctx.fillRect(ax, ay, 22, 18);
          ctx.fillStyle = 'rgba(167, 243, 208, 0.16)';
          ctx.fillRect(ax, ay + 14, 22, 10);
        }
      }
    } else if (order >= 10) {
      // 10~12 빙하 협곡 / 신비의 옹달샘 / 심연의 얼음 동굴
      ctx.fillStyle = isUnderwater ? 'rgba(8, 18, 54, 0.34)' : 'rgba(14, 26, 66, 0.36)';
      ctx.fillRect(0, 0, W, maxH);
      if (!isUnderwater) {
        if (spot.theme === 'cave') {
          // 심연의 얼음 동굴 천장 & 발광 수정 고드름
          ctx.fillStyle = '#0e1d36';
          ctx.fillRect(0, 0, W, 38);
          for (let x = 8; x < W; x += 26) {
            const h = 14 + ((x * 17) % 26);
            ctx.fillStyle = '#1e3a5f';
            ctx.fillRect(x, 34, 12, h);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(x + 3, 34, 4, h - 4);
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(x + 4, 34, 2, Math.max(4, h - 10));
          }
        } else if (spot.theme === 'spring') {
          // 신비의 옹달샘: 은은한 청록빛 신비 안개
          const glow = 0.14 + Math.sin(animTime * 2.2) * 0.05;
          ctx.fillStyle = `rgba(56, 220, 232, ${glow.toFixed(3)})`;
          ctx.fillRect(0, 260, W, 180);
        }
      } else if (spot.theme === 'cave') {
        // 수중 심연 발광 수정
        for (let i = 0; i < 4; i++) {
          const cx = 36 + i * 96;
          const pulse = 0.45 + Math.sin(animTime * 3 + i) * 0.25;
          ctx.fillStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
          ctx.fillRect(cx, H - 36, 8, 22);
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(cx + 2, H - 32, 3, 12);
        }
      }
    }
    ctx.restore();
  }

  // ===== 픽셀 텐트 오브젝트 (obj_tent.png + 등급 배지/야간 랜턴 글로우) =====
  function drawTent(tier, nightAmt, x, y, size = 112) {
    const t = Math.min(6, Math.max(1, tier || 1));
    const key = t <= 1 ? 'tent' : ('tent_t' + t);
    const im = window.ICE_ASSETS.getObj(key) || window.ICE_ASSETS.getObj('tent');
    const drawW = size, drawH = size;
    const k = size / 112;
    // 부드러운 바닥 접지 그림자
    ctx.fillStyle = 'rgba(14, 34, 62, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + drawW * 0.5, y + drawH * 0.84, 44 * k, 10 * k, 0, 0, Math.PI * 2);
    ctx.fill();

    if (im) {
      ctx.imageSmoothingEnabled = false;
      // 입구가 와와·호수 쪽(오른쪽)을 보도록 좌우 반전
      ctx.save();
      ctx.translate(Math.round(x) + drawW, Math.round(y));
      ctx.scale(-1, 1);
      ctx.drawImage(im, 0, 0, drawW, drawH);
      ctx.restore();
      // 야간 따뜻한 랜턴 불빛 번짐
      if (nightAmt > 0.3) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.45, nightAmt * 0.45);
        ctx.fillStyle = '#ffb844';
        ctx.beginPath();
        ctx.ellipse(x + drawW - 48 * k, y + 84 * k, 26 * k, 10 * k, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // 업그레이드 텐트 등급 미니 배지 (T2~T5)
      if (t >= 2) {
        const tierCols = ['#94a3b8', '#38bdf8', '#fb923c', '#a78bfa', '#facc15', '#f43f5e'];
        drawPixelBadge(x + 8 * k, y + 12 * k, 'T' + t, tierCols[t - 1], '#1b120c', 26);
      }
    } else {
      ctx.fillStyle = '#1e1610';
      ctx.fillRect(x + 12, y + 26, 80, 56);
      ctx.fillStyle = '#b88862';
      ctx.fillRect(x + 16, y + 30, 72, 48);
    }
  }

  // ===== v0.3.8 숨쉬기: 발은 고정, 상체(몸통 위쪽)만 아주 살짝 늘었다 줄었다 =====
  // 스프라이트를 아래쪽(다리·발)과 위쪽(상체)으로 나눠, 아래쪽은 그대로 두고 위쪽만 위로 lift px 늘려 그린다.
  // 위아래 이동이 아니라 늘어남이라 발 위치는 변하지 않는다. nearest-neighbor 유지.
  function breathLift(speed, phase) {
    return (0.5 + 0.5 * Math.sin(animTime * speed + (phase || 0))) >= 0.5 ? 1 : 0;
  }
  function drawBreathSprite(im, dx, dy, dw, dh, lift, footFrac) {
    dx = Math.round(dx); dy = Math.round(dy);
    ctx.imageSmoothingEnabled = false;
    // 기본 자세 그대로 (발 포함)
    ctx.drawImage(im, dx, dy, dw, dh);
    if (!lift) return;
    // 들이쉴 때: 발·다리(아래 footFrac)는 그대로 두고, 그 위 상체만 1px 위로 올린 그림을 상체 영역에만 덮어 그림.
    // 경계 줄이 한 줄 복제되어 상체가 살짝 늘어난 느낌이 나고, 발 픽셀은 전혀 바뀌지 않는다.
    const footH = Math.max(2, Math.round(dh * footFrac));
    const splitY = dy + dh - footH;
    ctx.save();
    ctx.beginPath();
    ctx.rect(dx, dy - lift, dw, splitY - (dy - lift));
    ctx.clip();
    ctx.drawImage(im, dx, dy - lift, dw, dh);
    ctx.restore();
  }

  const HOLD_ROD_SPR = {};
  const HOLD_REEL_SPR = {};
  const HOLD_BASE = new Image();
  HOLD_BASE.src = 'assets/wawa_idle_nrod.png?v=0.5.3';
  (function loadHoldGear() {
    for (let i = 1; i <= 8; i++) {
      const rod = new Image();
      rod.src = 'assets/rods/rod_held_r' + i + '.png?v=0.5.3';
      HOLD_ROD_SPR['r' + i] = rod;
      const reel = new Image();
      reel.src = 'assets/shop/reel_rl' + i + '.png?v=0.5.3';
      HOLD_REEL_SPR['rl' + i] = reel;
    }
  })();

  function drawHeldRodAndReel(ndx, ndy, ds, rodTier, reelTier) {
    const rod = HOLD_ROD_SPR['r' + rodTier];
    const reel = HOLD_REEL_SPR['rl' + reelTier];
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (rod && rod.complete && rod.naturalWidth) {
      ctx.drawImage(rod, ndx, ndy, rod.naturalWidth * ds, rod.naturalHeight * ds);
    }
    if (reel && reel.complete && reel.naturalWidth) {
      const dw = 32 * ds;
      const dh = 32 * ds;
      ctx.drawImage(reel, ndx + 100 * ds, ndy + 80 * ds, dw, dh);
    }
    ctx.restore();
  }

  function drawWawa(x, y, scale = 1, rodBend = 0, idleRodId = 0, idleReelId = 0) {
    const winterIm = window.ICE_ASSETS.getChar('wawaWinter');
    const im = winterIm || window.ICE_ASSETS.getChar('wawa');
    const drawW = Math.round((winterIm ? 96 : 52) * scale);
    const drawH = Math.round((winterIm ? 96 : 70) * scale);
    ctx.fillStyle = 'rgba(14, 34, 62, 0.28)';
    ctx.beginPath();
    ctx.ellipse(Math.round(x), Math.round(y + drawH * 0.44), Math.round(drawW * 0.28), 6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (im) {
      ctx.imageSmoothingEnabled = false;
      const rodIm = idleRodId ? HOLD_BASE : null;
      if (rodIm && rodIm.complete && rodIm.naturalWidth && winterIm) {
        const ds = drawW / 160;
        const ndx = x - drawW / 2;
        const ndy = y - drawH / 2 - 8 * ds;
        drawBreathSprite(rodIm, ndx, ndy, rodIm.naturalWidth * ds, rodIm.naturalHeight * ds, breathLift(1.7), 0.25);
        drawHeldRodAndReel(ndx, ndy, ds, idleRodId, idleReelId || 1);
      } else {
        drawBreathSprite(im, x - drawW / 2, y - drawH / 2, drawW, drawH, breathLift(1.7), 0.26);
      }
    }
    // 입김 픽셀
    const puffPhase = (animTime * 0.75) % 1;
    if (puffPhase < 0.55) {
      ctx.save();
      ctx.globalAlpha = (0.55 - puffPhase) * 1.15;
      ctx.fillStyle = '#eef8ff';
      const px = Math.round(x + 14 * scale + puffPhase * 20);
      const py = Math.round(y - 14 * scale - puffPhase * 11);
      ctx.fillRect(px, py, 5, 4);
      ctx.fillRect(px + 4, py - 3, 4, 3);
      ctx.restore();
    }
    if (winterIm && rodBend > 0.08) {
      const tipX = Math.round(x + drawW * 0.42);
      const tipY = Math.round(y - drawH * 0.05);
      ctx.strokeStyle = '#7c4c26';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tipX - 8, tipY + 6);
      ctx.quadraticCurveTo(tipX + 10, tipY - 8 + rodBend * 14, tipX + 18, tipY + rodBend * 22);
      ctx.stroke();
    }
  }

  // ===== S11~S12 기무라 (배경 리메이크에 직접 반영, 담배 연기만 실시간 연출) =====
  function drawKimura(x, y) {
    for (let i = 0; i < 3; i++) {
      const sm = (animTime * 0.85 + i * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - sm) * 0.72;
      ctx.fillStyle = i % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
      const sx = Math.round(x + 22 - sm * 9 + Math.sin(animTime * 4 + i) * 2.5);
      const sy = Math.round(y + 34 - sm * 24);
      ctx.fillRect(sx, sy, 3 + (sm > 0.5 ? 1 : 0), 3);
      ctx.restore();
    }
  }


  // ===== S1~S10 원경 NPC (멀리 집/호숫가 쪽에 작게 배치 + 말풍선 힌트) =====
  function drawQuestBubble(bx, by, mark) {
    if (!mark) return;
    const w = mark === '...' ? 20 : 16;
    ctx.fillStyle = '#1b120c';
    ctx.fillRect(bx - 1, by - 1, w + 2, 13);
    ctx.fillStyle = mark === '?' ? '#fde047' : mark === '!' ? '#fef3c7' : '#fef3c7';
    ctx.fillRect(bx, by, w, 11);
    ctx.fillStyle = '#1b120c';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mark, bx + w / 2, by + 6);
    ctx.textBaseline = 'alphabetic';
  }

  function drawSpotNpc(spot, x, y) {
    if (npcView && npcView.hideNpc && spot && spot.id === 's1') return;
    const w = NPC_RECT.w, h = NPC_RECT.h;
    const isBaked = !!(spot && BAKED_NPC_SPOTS[spot.id]);
    if (!isBaked) {
      const im = window.ICE_ASSETS.getNpc(spot.id);
      if (!im) return;
      ctx.fillStyle = 'rgba(14, 34, 62, 0.24)';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5, y + h - 3, Math.round(w * 0.36), 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      drawBreathSprite(im, x, y, w, h, breathLift(1.5, 1.1), 0.24);
      ctx.restore();
    }
    // 말풍선: ! 받을 수 있음 / ... 진행 중 / ? 완료 보고 (없으면 표시 안 함)
    const mark = npcView ? npcView.bubble : '...';
    let bx = isBaked ? Math.round(x + w * 0.5 - 8) : Math.round(x + w - 12);
    let by = isBaked ? Math.round(y - 12) : Math.round(y - 6);
    // v0.6 3지역 너구리는 작업대 (148, 184) 위치로 옮겨져 말풍선도 머리 위에 맞춘다.
    if (spot && spot.id === 's3') { bx = 196; by = 170; }
    drawQuestBubble(bx, by, mark);
  }

  function drawHutBubble() {
    if (!npcView || !npcView.hutBubble) return;
    drawQuestBubble(HUT_RECT.x + HUT_RECT.w - 22, HUT_RECT.y - 12, npcView.hutBubble);
  }

  // ===== 와와 옆 보온 오브젝트 (돌판+돌받침, T1 없음 / T2 모닥불 / T3 드럼통 / T4+ 난로) =====
  function drawSideWarmth(tentTier, hasWarmBuff, nightAmt, x, y, w, h, fuelId, showFuelHint) {
    const t = Math.max(1, Math.min(6, tentTier || 1));
    // 화로대는 모든 지역·단계에서 나무 받침 + 철 그릇 하나로 통일
    const im = window.ICE_ASSETS.getObj('brazier');
    const cx = x + w * 0.5;
    const baseY = y + h * 0.86;

    // 불 밑 얼음이 살짝 녹은 매끈한 자국 (구멍이 아닌 얕은 물광 반사)
    ctx.save();
    ctx.fillStyle = 'rgba(28, 78, 128, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 1, w * 0.42, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(219, 244, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 1, w * 0.36, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // v0.61: 밤이 되면 켜진 화로(T2~T6 상시 점화) 주변 빙판 위로 따뜻한 불빛이 은은하게 퍼지고 살짝 일렁인다.
    // 와와·화로 본체는 그대로 두고, 낮에는 거의 보이지 않게 아주 약하게만 그린다.
    if (t >= 2) {
      const flickA = 0.92 + Math.sin(animTime * 7.3) * 0.06 + Math.sin(animTime * 13.1 + 1.7) * 0.03;
      const flickR = 1 + Math.sin(animTime * 5.1 + 0.6) * 0.04;
      const na = Math.max(0, Math.min(1, nightAmt || 0));
      const a = (0.06 + 0.52 * na) * flickA;
      const rx = w * (1.55 + 0.55 * na) * flickR;
      const ry = h * (0.95 + 0.35 * na) * flickR;
      const gy = y + h * 0.62;
      ctx.save();
      ctx.translate(cx, gy);
      ctx.scale(1, ry / rx);
      const grd = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      grd.addColorStop(0, 'rgba(255, 206, 110, ' + Math.min(0.7, a).toFixed(3) + ')');
      grd.addColorStop(0.4, 'rgba(255, 150, 50, ' + (a * 0.62).toFixed(3) + ')');
      grd.addColorStop(0.7, 'rgba(240, 120, 40, ' + (a * 0.22).toFixed(3) + ')');
      grd.addColorStop(1, 'rgba(220, 100, 30, 0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 따뜻한 복사열 빛 번짐 (야간/보온 버프 시 더 선명)
    const flick = 0.88 + Math.sin(animTime * 11) * 0.12;
    const glowAlpha = Math.min(0.45, (0.16 + nightAmt * 0.22 + (hasWarmBuff ? 0.10 : 0)) * flick);
    const blueFuel = fuelId === 'w4' || fuelId === 'w5';
    ctx.fillStyle = hasWarmBuff
      ? (blueFuel ? `rgba(132, 208, 255, ${glowAlpha.toFixed(3)})` : `rgba(232, 97, 20, ${glowAlpha.toFixed(3)})`)
      : `rgba(255, 146, 56, ${glowAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.58, w * 0.46, h * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 개편: 장작 삭제. T2~T6 화로대는 참나무 장작 불꽃(brazier_w3_burn.png)을 상시 사용
    const lit = t >= 2;
    const burn = lit ? window.ICE_ASSETS.getObj('brazier_w3_burn') : null;
    if (burn) {
      // 4차 시안: 16프레임 가로 시트. 받침 폭을 빈 화로 폭에 맞추고 바닥을 맞춤
      const frames = 16;
      const fw = burn.naturalWidth / frames;
      const fh = burn.naturalHeight;
      const scale = w / 713;
      const fi = Math.floor(animTime * 8) % frames;
      const dx = (x + w * 0.5) - 431 * scale;
      const dy = (y + h) - 980 * scale;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(burn, fi * fw, 0, fw, fh, Math.round(dx), Math.round(dy), Math.round(fw * scale), Math.round(fh * scale));
      ctx.restore();
    } else if (im) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(im, Math.round(x), Math.round(y), w, h);
      ctx.restore();
    }

    // 비어 있고 안 타고 있으면 살짝 테두리를 남겨 클릭을 유도
    if (!lit) {
      ctx.save();
      const pulse = 0.62 + Math.sin(animTime * 3.2) * 0.18;
      ctx.strokeStyle = `rgba(255, 244, 196, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(Math.round(x) + 1, Math.round(y) + 1, Math.round(w) - 2, Math.round(h) - 2);
      ctx.setLineDash([]);
      ctx.restore();
    // 빈 화로 안내: 대기 화면에서 불이 꺼져 있을 때만. 얼음 깨기 말풍선과 같은 노란 배너.
    if (showFuelHint && !lit) {
      const I = window.ICE_I18N;
      const label = I ? I.t('tapBrazierPrompt') : '여기를 터치해 장작 추가';
      const bounceY = Math.round(Math.sin(animTime * 6) * 3);
      ctx.save();
      ctx.font = 'bold 11px "Pretendard", "Noto Sans KR", monospace';
      ctx.textAlign = 'center';
      const tw = Math.min(168, Math.ceil(ctx.measureText(label).width) + 16);
      // 화로 아래쪽. 텐트·와와·얼음 안내와 겹치지 않게 받침 바로 밑에 둔다.
      let bx = Math.round(cx - tw / 2);
      bx = Math.max(4, Math.min(W - tw - 4, bx));
      const by = Math.round(y + h + 2) + bounceY;
      ctx.fillStyle = '#1b120c';
      ctx.fillRect(bx - 2, by - 2, tw + 4, 24);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(bx, by, tw, 20);
      ctx.fillStyle = '#1b120c';
      ctx.fillText(label, bx + tw / 2, by + 14);
      ctx.restore();
    }

    } else if (!burn) {
      // 시트 로딩 전에는 예전 불꽃으로 잠깐 표시
      const flick = Math.sin(animTime * 9);
      ctx.save();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(cx - 10, y + h * 0.42);
      ctx.lineTo(cx - 4, y + h * 0.22 + flick * 2);
      ctx.lineTo(cx, y + h * 0.34);
      ctx.lineTo(cx + 5, y + h * 0.18 - flick * 2);
      ctx.lineTo(cx + 11, y + h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(cx - 5, y + h * 0.42);
      ctx.lineTo(cx, y + h * 0.28);
      ctx.lineTo(cx + 5, y + h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // ===== 빙판 위 얼음 구멍 & 도구별(찍기 / 드릴 / 레이저) 실시간 깨기 연출 =====
  function drawIceSpot(st, spot, iceFx) {
    const HR = holeRectFor(spot);
    const cx = HR.x + HR.w / 2;
    const cy = HR.y + HR.h / 2;

    if (st.holeOpen) {
      const im = window.ICE_ASSETS.getObj('iceHole');
      if (im) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, HR.x, HR.y, HR.w, HR.h);
      } else {
        ctx.fillStyle = '#0f2848';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 34, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // 뚫린 물결 반짝임
      const rip = Math.round(Math.sin(animTime * 3.8) * 4);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.fillRect(cx - 14 + rip, cy - 2, 16, 2);
      ctx.fillRect(cx - 6 - rip, cy + 4, 10, 2);
      return;
    }

    // 아직 안 뚫린 빙판 상태: 맑은 얼음 위 깨기 포인트 + 진행도별 균열 + 터치 안내!
    const maxMm = spot ? spot.mm : 10;
    const remMm = Math.max(0, Math.min(maxMm, st.holeRemMm !== undefined ? st.holeRemMm : maxMm));
    const pct = 1 - remMm / Math.max(1, maxMm);
    const pulse = 0.55 + Math.sin(animTime * 5) * 0.35;

    // 1) 타원형 터치 하이라이트 링. 파임이 시작되면 단계 그림이 보이게 링은 뺀다.
    ctx.save();
    if (pct < 0.01) {
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 38, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 진행도별 5단계 파임. 1~4단계는 ice_dig_1~4, 같은 구멍 사각형에 중심을 맞춰 그린다.
    // 1~24% / 25~49% / 50~74% / 75~99%. 100% 완성은 holeOpen에서 obj_ice_hole.
    if (pct >= 0.01) {
      const stage = pct < 0.25 ? 1 : pct < 0.50 ? 2 : pct < 0.75 ? 3 : 4;
      const dig = window.ICE_ASSETS.getObj('iceDig' + stage);
      if (dig) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(dig, HR.x, HR.y, HR.w, HR.h);
      }
    }

    ctx.restore();

    // 3) 도구별 실시간 깨기 액션 애니메이션!
    if (iceFx && iceFx.timer > 0) {
      const strikeId = iceFx.toolId || 't1';
      // 곡괭이·브레이커는 와와보다 앞에 그려야 뒤로 치켜든 머리가 몸에 가리지 않는다.
      if (strikeId !== 't4' && strikeId !== 't8') drawToolStrikeAnim(cx, cy, iceFx);
    }

    // 4) "👇 여기를 터치해 얼음 깨기!" 직관 안내 배너 + 남은 두께(mm) 게이지
    const I = window.ICE_I18N;
    const toolId = st.toolId || 't1';
    const isDrillTool = toolId === 't5' || toolId === 't6';
    const bounceY = Math.round(Math.sin(animTime * 6) * 3);
    const label = I ? I.t(isDrillTool ? 'tapDrillPrompt' : 'tapIcePrompt') : '👇 Tap here to break the ice!';
    const striking = !!(iceFx && iceFx.timer > 0);

    if (!striking) {
    ctx.save();
    ctx.font = 'bold 11px "Pretendard", "Noto Sans KR", monospace';
    ctx.textAlign = 'center';
    const tw = Math.min(220, Math.ceil(ctx.measureText(label).width) + 16);
    const bx = Math.max(8, Math.min(W - tw - 8, Math.round(cx - tw / 2)));
    const by = HR.y - 34 + bounceY;
    ctx.fillStyle = '#1b120c';
    ctx.fillRect(bx - 2, by - 2, tw + 4, 24);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx, by, tw, 20);
    ctx.fillStyle = '#1b120c';
    ctx.fillText(label, bx + tw / 2, by + 14);
    ctx.restore();
    }

    // 남은 얼음 두께 세로 바. 구멍 오른쪽(와와 반대편). 처음엔 위에서 아래까지 꽉 차고, 깎일수록 위쪽 면이 내려간다.
    const barW = 14, barH = 58;
    // 얼음 깨기는 구멍 중심을 2.7배로 확대한다. 확대 화면 오른쪽 밖으로 테두리가 잘리지 않게 둔다.
    const barX = Math.round(HR.x + HR.w + 1);
    const barY = Math.round(cy - barH / 2);
    const fillH = Math.round(barH * (1 - pct));
    ctx.fillStyle = '#1b120c';
    ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);
    if (fillH > 0) {
      ctx.fillStyle = pct > 0.65 ? '#38bdf8' : '#7dd3fc';
      ctx.fillRect(barX, barY + (barH - fillH), barW, fillH);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1b120c';
    const mmLabel = `${Math.ceil(remMm)}mm`;
    ctx.textAlign = 'right';
    const labelX = barX + barW + 1;
    ctx.strokeText(mmLabel, labelX, barY + barH + 12);
    ctx.fillText(mmLabel, labelX, barY + barH + 12);
    ctx.textAlign = 'center';
  }

  // 도구별 전용 픽셀 애니메이션: 찍기(위아래 푹푹) vs 드릴(고속 빙글빙글 회전) vs 레이저
  // v0.5.2 공구 타격 연출: 새로 그린 공구 스프라이트 사용, 공구별 모션
  const TOOL_STRIKE_SPR = {};
  (function loadToolStrikeSprites() {
    for (let i = 1; i <= 8; i++) {
      const im = new Image();
      im.src = 'assets/shop/tool_strike_t' + i + '.png?v=0.5.3';
      TOOL_STRIKE_SPR['t' + i] = im;
    }
  })();
  // 곡괭이·빙하 브레이커는 대각선 원본(tool_t4/tool_t8)을 쓴다.
  // 손잡이 끝과 뾰족한 앞날 끝(픽셀).
  const PICK_SPR = {};
  const PICK_ANCHOR = {
    t4: { gx: 18.0, gy: 152.5, tx: 143.5, ty: 89.0 },
    t8: { gx: 18.6, gy: 153.9, tx: 139.0, ty: 83.0 }
  };
  (function loadPickSprites() {
    ['t4', 't8'].forEach((id) => {
      const im = new Image();
      im.src = 'assets/shop/tool_' + id + '.png?v=0.5.3';
      PICK_SPR[id] = im;
    });
  })();
  const easeOutC = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
  const easeInC = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * c; };
  const easeIO = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };

  // 작업 끝이 (tx, ty)에 오고, 작업 끝 -> 손잡이 방향이 angle(라디안, 0 = 수직 위)만큼 기울도록 그린다.
  function drawStrikeToolSprite(id, tx, ty, angle, size) {
    const im = TOOL_STRIKE_SPR[id];
    if (!im || !im.complete || !im.naturalWidth) return false;
    const dh = size;
    const dw = size * (im.naturalWidth / im.naturalHeight);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angle);
    ctx.imageSmoothingEnabled = false;
    // 작업 끝이 이미지 아래쪽. 아래 중앙을 (tx, ty)에 맞춘다.
    ctx.drawImage(im, -dw / 2, -dh, dw, dh);
    ctx.restore();
    return true;
  }


  // 손잡이 끝(이미지 위쪽 중앙)을 피벗으로 회전. angle 0이면 작업 끝이 피벗 바로 아래.
  function drawStrikeToolFromHandle(id, hx, hy, angle, size) {
    const im = TOOL_STRIKE_SPR[id];
    if (!im || !im.complete || !im.naturalWidth) return false;
    const dh = size;
    const dw = size * (im.naturalWidth / im.naturalHeight);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, -dw / 2, 0, dw, dh);
    ctx.restore();
    return true;
  }


  function drawPickFromGrip(id, hx, hy, angle, scale) {
    const im = PICK_SPR[id];
    const a = PICK_ANCHOR[id];
    if (!im || !im.complete || !im.naturalWidth || !a) return false;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, -a.gx, -a.gy);
    ctx.restore();
    return true;
  }

  function handleForTip(tipX, tipY, angle, size) {
    // 피벗에서 작업 끝까지: 회전 후 (-size*sin(angle), size*cos(angle))
    return {
      x: tipX + size * Math.sin(angle),
      y: tipY - size * Math.cos(angle)
    };
  }

  function drawIceShard(x, y, size, rot, shade) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(rot);
    // 하늘/시안 몸통 + 흰 하이라이트. 검은 테두리 없음.
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.7, -size * 0.18);
    ctx.lineTo(size * 0.42, size);
    ctx.lineTo(-size * 0.55, size * 0.62);
    ctx.lineTo(-size * 0.78, -size * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade && shade !== '#ffffff' && shade !== '#e0f2fe' ? shade : '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.78);
    ctx.lineTo(size * 0.42, -size * 0.1);
    ctx.lineTo(size * 0.18, size * 0.62);
    ctx.lineTo(-size * 0.38, size * 0.38);
    ctx.lineTo(-size * 0.48, -size * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-size * 0.08, -size * 0.7);
    ctx.lineTo(size * 0.18, -size * 0.12);
    ctx.lineTo(-size * 0.16, size * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawImpactBurst(cx, cy, u, crit) {
    const fade = Math.max(0, 1 - u);
    ctx.save();
    ctx.globalAlpha = 0.95 * fade;
    ctx.strokeStyle = crit ? '#fde047' : '#e0f7ff';
    ctx.lineWidth = crit ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 8 + u * 34, 3 + u * 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = crit ? '#67e8f9' : '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 4 + u * 20, 2 + u * 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    const rays = crit ? 10 : 7;
    for (let i = 0; i < rays; i++) {
      const ang = -Math.PI + (i / (rays - 1)) * Math.PI;
      const len = (crit ? 16 : 11) + (i % 3) * 4 + u * 10;
      const x1 = cx + Math.cos(ang) * 6;
      const y1 = cy + Math.sin(ang) * 3;
      const x2 = cx + Math.cos(ang) * len;
      const y2 = cy + Math.sin(ang) * len * 0.55;
      ctx.strokeStyle = crit && i % 2 === 0 ? '#fde047' : '#f0fbff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.round(x1), Math.round(y1));
      ctx.lineTo(Math.round(x2), Math.round(y2));
      ctx.stroke();
      ctx.fillStyle = crit && i % 2 ? '#67e8f9' : '#ffffff';
      ctx.fillRect(Math.round(x2) - 1, Math.round(y2) - 1, 2, 2);
    }
    ctx.restore();
  }

  function drawIceChips(cx, cy, p, start, cols, count, spread) {
    if (p < start) return;
    const u = Math.min(1, (p - start) / Math.max(0.01, 1 - start));
    for (let i = 0; i < count; i++) {
      const dir = (i / (count - 1 || 1)) * 2 - 1;
      const vx = dir * spread * (0.85 + 0.35 * ((i * 7) % 3) / 2);
      const x = cx + dir * 10 + vx * (0.25 + u);
      const y = cy - 4 - (16 + (i % 3) * 7) * (0.2 + u) + 36 * u * u;
      const size = (i % 3 === 0 ? 5.2 : i % 3 === 1 ? 3.4 : 4.2) * (1 - u * 0.15);
      drawIceShard(x, y, size, (i * 0.9) + u * (i % 2 ? 5 : -4), cols[i % cols.length]);
    }
    // 고운 눈·얼음 가루
    for (let i = 0; i < count + 6; i++) {
      const dir = ((i * 5) % 11) / 5 - 1;
      const x = cx + dir * (spread + 8) * u * (0.45 + (i % 4) * 0.18);
      const y = cy - (8 + (i % 5) * 5) * u + 26 * u * u - (i % 3);
      ctx.globalAlpha = Math.max(0.15, 1 - u * 0.75);
      ctx.fillStyle = i % 2 ? '#ffffff' : '#dbeafe';
      const s = i % 3 === 0 ? 2 : 1;
      ctx.fillRect(Math.round(x), Math.round(y), s, s);
    }
    ctx.globalAlpha = 1;
  }


  function plotPix(x, y, s, color, alpha) {
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), s, s);
  }

  function plotPixelLine(x0, y0, x1, y1, color, alpha, thick) {
    let x = Math.round(x0), y = Math.round(y0);
    const xEnd = Math.round(x1), yEnd = Math.round(y1);
    const dx = Math.abs(xEnd - x), dy = Math.abs(yEnd - y);
    const sx = x < xEnd ? 1 : -1, sy = y < yEnd ? 1 : -1;
    let err = dx - dy;
    const t = thick || 1;
    for (let n = 0; n < 80; n++) {
      plotPix(x, y, t, color, alpha);
      if (x === xEnd && y === yEnd) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  function plotPixelEllipse(cx, cy, rx, ry, color, alpha) {
    const steps = Math.max(18, Math.round((rx + ry) * 2.2));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      plotPix(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1, color, alpha);
    }
  }

  function drawPixelSpark(x, y, arm, color, alpha) {
    const ix = Math.round(x), iy = Math.round(y);
    plotPix(ix, iy, 1, '#ffffff', alpha);
    for (let k = 1; k <= arm; k++) {
      plotPix(ix + k, iy, 1, color, alpha);
      plotPix(ix - k, iy, 1, color, alpha);
      plotPix(ix, iy + k, 1, color, alpha);
      plotPix(ix, iy - k, 1, color, alpha);
    }
  }

  function tipOffset(anchor, angle, scale) {
    const dx = anchor.tx - anchor.gx;
    const dy = anchor.ty - anchor.gy;
    const c = Math.cos(angle), s = Math.sin(angle);
    return { x: (dx * c - dy * s) * scale, y: (dx * s + dy * c) * scale };
  }

  // t8 전용: 시안+백색 픽셀 슬래시 호
  function drawBreakerSlash(pivot, anchor, scale, fromA, toA) {
    if (toA <= fromA + 0.02) return;
    const steps = 28;
    let prev = null;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const a = fromA + (toA - fromA) * u;
      const off = tipOffset(anchor, a, scale);
      // 날 바깥쪽으로 살짝 띄워 궤적이 스프라이트에 묻히지 않게 한다.
      const rx = off.x, ry = off.y;
      const rl = Math.hypot(rx, ry) || 1;
      const x = pivot.x + rx + (rx / rl) * 5;
      const y = pivot.y + ry + (ry / rl) * 5;
      const fade = 0.35 + 0.65 * u;
      if (prev) {
        plotPixelLine(prev.x, prev.y, x, y, '#38bdf8', 0.9 * fade, 2);
        plotPixelLine(prev.x, prev.y - 1, x, y - 1, '#a5f3fc', 0.95 * fade, 1);
        plotPixelLine(prev.x + 1, prev.y - 1, x + 1, y - 1, '#ffffff', fade, 1);
      }
      prev = { x, y };
    }
  }

  function drawBreakerImpact(cx, cy, u) {
    const fade = Math.max(0, 1 - u * 1.15);
    if (fade <= 0) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // 이중 충격파 링: 안쪽 백금/시안, 바깥 깊은 빙하청색
    const innerR = 5 + u * 22;
    const outerR = 9 + u * 36;
    plotPixelEllipse(cx, cy, innerR, innerR * 0.48, '#e0f2fe', 0.95 * fade);
    plotPixelEllipse(cx, cy, innerR + 1, (innerR + 1) * 0.48, '#67e8f9', 0.8 * fade);
    plotPixelEllipse(cx, cy, outerR, outerR * 0.46, '#0369a1', 0.9 * fade);
    plotPixelEllipse(cx, cy, outerR + 1, (outerR + 1) * 0.46, '#0c4a6e', 0.7 * fade);

    // 6갈래 방사형 얼음 균열
    if (u < 0.55) {
      const crackFade = Math.max(0, 1 - u / 0.55);
      const cracks = [
        [-1.00, -0.18, 22],
        [-0.62, -0.72, 18],
        [0.15, -0.95, 16],
        [0.78, -0.55, 20],
        [0.96, 0.22, 18],
        [-0.35, 0.78, 15]
      ];
      cracks.forEach((c, i) => {
        const len = c[2] * (0.55 + u * 0.9);
        const x2 = cx + c[0] * len;
        const y2 = cy + c[1] * len * 0.72;
        plotPixelLine(cx, cy, x2, y2, i % 2 ? '#f8fdff' : '#67e8f9', crackFade, 2);
        plotPix(x2, y2, 1, '#ffffff', crackFade);
      });
    }

    // 큰 다면체 크리스탈 파편
    const crystals = 9;
    for (let i = 0; i < crystals; i++) {
      const dir = (i / (crystals - 1)) * 2 - 1;
      const x = cx + dir * (8 + u * 34) + ((i % 3) - 1) * 3;
      const y = cy - 6 - (18 + (i % 4) * 6) * u + 28 * u * u;
      const size = (i % 2 === 0 ? 7.5 : 5.6) * (1 - u * 0.12);
      ctx.globalAlpha = Math.max(0.2, 1 - u * 0.7);
      drawIceShard(x, y, size, i * 0.7 + u * (i % 2 ? 3 : -3), i % 3 === 0 ? '#a5f3fc' : '#38bdf8');
      plotPix(x, y - size * 0.3, 1, '#ffffff', Math.max(0.2, 1 - u));
    }

    // 4각 픽셀 스파크
    for (let i = 0; i < 8; i++) {
      const dir = (i / 7) * 2 - 1;
      const x = cx + dir * (12 + u * 30);
      const y = cy - 10 - (14 + (i % 3) * 8) * u + 18 * u * u;
      const tw = (Math.floor(u * 18) + i) % 2 === 0;
      drawPixelSpark(x, y, tw ? 2 : 1, i % 2 ? '#a5f3fc' : '#ffffff', Math.max(0.15, 1 - u * 0.85));
    }
    // 십자 성광은 파편 위에 마지막에 그린다.
    const arm = Math.round(12 + (1 - u) * 16);
    const flash = Math.max(0, 1 - u * 1.05);
    for (let k = -arm; k <= arm; k++) {
      const edge = Math.abs(k) > arm - 2;
      plotPix(cx + k, cy - 1, 2, edge ? '#67e8f9' : '#ffffff', flash);
      plotPix(cx - 1, cy + k, 2, edge ? '#a5f3fc' : '#ffffff', flash);
    }
    plotPix(cx - 1, cy - 1, 3, '#ffffff', flash);
    // 짧은 대각 성광
    const darm = Math.round(arm * 0.55);
    for (let k = 1; k <= darm; k++) {
      plotPix(cx + k, cy + k, 1, '#a5f3fc', flash * 0.85);
      plotPix(cx - k, cy - k, 1, '#a5f3fc', flash * 0.85);
      plotPix(cx + k, cy - k, 1, '#38bdf8', flash * 0.8);
      plotPix(cx - k, cy + k, 1, '#38bdf8', flash * 0.8);
    }

    ctx.restore();
  }

  function drawToolStrikeAnim(cx, cy, fx) {
    const p = 1 - Math.max(0, fx.timer / fx.maxTimer); // 0 -> 1
    const id = fx.toolId || 't1';
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (fx.mode === 'drill') {
      // 오거: 날이 얼음에 박힌 채 고속 회전 — 좌우 흔들림 + 나선이 도는 느낌 + 얼음가루
      const sink = easeOutC(Math.min(1, p * 1.6)) * 8;
      const jitterX = Math.sin(animTime * 90) * 1.2;
      const wob = Math.sin(animTime * 45) * 0.035;
      const size = id === 't6' ? 70 : 66;
      drawStrikeToolSprite(id, cx + jitterX, cy + 4 + sink, wob, size);
      // 회전 표시: 날 주변 도는 하이라이트
      const ph = animTime * 30;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let k = 0; k < 3; k++) {
        const a = ph + k * Math.PI * 2 / 3;
        const ex = cx + jitterX + Math.cos(a) * 9;
        if (Math.sin(a) > -0.2) ctx.fillRect(Math.round(ex), Math.round(cy - 12 - k * 5 + ((animTime * 60) % 5)), 2, 2);
      }
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.lineWidth = 2;
      const rSpin = 12 + ((Math.floor(animTime * 40) % 4) * 3);
      ctx.beginPath();
      ctx.ellipse(cx + jitterX, cy + 2, rSpin, Math.round(rSpin * 0.45), 0, 0, Math.PI * 2);
      ctx.stroke();
      drawIceChips(cx, cy, p, 0.1, ['#e0f2fe', '#ffffff', '#bae6fd'], 7, 26);
    } else if (fx.mode === 'laser') {
      // 레이저 커터: 화면 위에서 굵은 위성 공격 빔이 얼음으로 떨어진다
      const impactY = cy + 2;
      const grow = Math.min(1, p / 0.18);
      const fade = p > 0.82 ? Math.max(0, 1 - (p - 0.82) / 0.18) : 1;
      const pulse = 0.86 + Math.sin(animTime * 28) * 0.14;
      const beamW = 26 * pulse;
      const topY = -8;
      const botY = topY + (impactY - topY) * grow;
      ctx.save();
      ctx.globalAlpha = 0.95 * fade;
      const bh = Math.max(0, botY - topY);
      const glow = ctx.createLinearGradient(cx - beamW * 1.7, 0, cx + beamW * 1.7, 0);
      glow.addColorStop(0, 'rgba(126, 34, 206, 0)');
      glow.addColorStop(0.22, 'rgba(168, 85, 247, 0.38)');
      glow.addColorStop(0.38, 'rgba(56, 189, 248, 0.72)');
      glow.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
      glow.addColorStop(0.62, 'rgba(56, 189, 248, 0.72)');
      glow.addColorStop(0.78, 'rgba(168, 85, 247, 0.38)');
      glow.addColorStop(1, 'rgba(126, 34, 206, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - beamW * 1.7, topY, beamW * 3.4, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillRect(Math.round(cx - 1), topY, 3, bh);
      if (grow >= 1) {
        const u = Math.min(1, (p - 0.18) / 0.7);
        ctx.globalAlpha = (1 - u * 0.35) * fade;
        ctx.strokeStyle = '#e9d5ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, impactY, 12 + u * 34, 5 + u * 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, impactY, 6 + u * 20, 3 + u * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        drawImpactBurst(cx, impactY, u, !!fx.crit);
        // 불꽃
        for (let i = 0; i < 8; i++) {
          const dir = (i / 7) * 2 - 1;
          const x = cx + dir * (10 + i * 3) * (0.3 + u);
          const y = impactY - (10 + (i % 3) * 8) * u + 18 * u * u;
          ctx.fillStyle = i % 2 ? '#fde047' : '#fb923c';
          ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
        }
        // 김
        for (let i = 0; i < 5; i++) {
          const x = cx - 16 + i * 8 + Math.sin(animTime * 6 + i) * 2;
          const y = impactY - 8 - u * (16 + i * 3);
          ctx.globalAlpha = 0.55 * fade * (1 - u * 0.4);
          ctx.fillStyle = '#f8fdff';
          ctx.beginPath();
          ctx.ellipse(x, y, 3.2, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(Math.round(x) - 1, Math.round(y), 2, 1);
        }
      }
      ctx.restore();
      if (grow >= 1 && !fx._impact) {
        fx._impact = true;
        triggerShake(4, 0.22);
      }
      drawIceChips(cx, impactY, p, 0.2, ['#e0f2fe', '#ffffff', '#c4b5fd', '#fde68a'], 8, 30);
    } else if (id === 't4' || id === 't8') {
      // 진규 스케치: 좌우 반전 없음. 손잡이 끝을 구멍 왼쪽에 고정하고 시계 방향으로 돈다.
      // 1) 왼쪽 위  2) 수직  3) 오른쪽 위  4) 자루가 거의 수평, 오른쪽 아래 뾰족한 날이 구멍 중앙.
      const heavy = id === 't8';
      const anchor = PICK_ANCHOR[id];
      const D = Math.PI / 180;
      // 캔버스 rotate 양수 = 시계 방향. 원본 스프라이트는 손잡이 왼쪽 아래, 머리 오른쪽 위.
      const windA = -58 * D;
      const apexA = -27 * D;
      const downA = 4 * D;
      const hitA = (id === 't8' ? 40 : 36) * D;
      const scale = 0.26;
      const dx = anchor.tx - anchor.gx;
      const dy = anchor.ty - anchor.gy;
      const cHit = Math.cos(hitA), sHit = Math.sin(hitA);
      const tipRX = (dx * cHit - dy * sHit) * scale;
      const tipRY = (dx * sHit + dy * cHit) * scale;
      // 임팩트 때 뾰족한 날 끝이 정확히 (cx, cy)에 오도록 피벗을 역산한다.
      const pivot = { x: cx - tipRX, y: cy - tipRY };
      const T_WIND = 0.12, T_HOLD1 = 0.26, T_APEX = 0.40, T_HOLD2 = 0.48, T_DOWN = 0.58, T_HIT = 0.68, T_STOP = 0.80, T_REBOUND = 0.90;
      let angle;
      if (p < T_WIND) {
        const u = easeIO(p / T_WIND);
        angle = windA;
      } else if (p < T_HOLD1) {
        angle = windA;
      } else if (p < T_APEX) {
        const u = easeIO((p - T_HOLD1) / (T_APEX - T_HOLD1));
        angle = windA + (apexA - windA) * u;
      } else if (p < T_HOLD2) {
        angle = apexA;
      } else if (p < T_DOWN) {
        const u = easeIO((p - T_HOLD2) / (T_DOWN - T_HOLD2));
        angle = apexA + (downA - apexA) * u;
      } else if (p < T_HIT) {
        const u = easeInC((p - T_DOWN) / (T_HIT - T_DOWN));
        angle = downA + (hitA - downA) * u;
      } else if (p < T_STOP) {
        angle = hitA;
      } else if (p < T_REBOUND) {
        const u = easeIO((p - T_STOP) / (T_REBOUND - T_STOP));
        angle = hitA + (apexA - hitA) * 0.18 * Math.sin(u * Math.PI);
      } else {
        const u = easeIO((p - T_REBOUND) / (1 - T_REBOUND));
        const back = hitA + (windA - hitA) * 0.22;
        angle = back + (windA - back) * u;
      }

      if (p >= T_HOLD2 && p < T_HIT + 0.04) {
        ctx.save();
        if (heavy) {
          // 슬래시는 도구 위에 그린다.
        } else {
          for (let k = 1; k <= 3; k++) {
            const ghost = angle - (angle - apexA) * (k * 0.14);
            ctx.globalAlpha = 0.22 / k;
            drawPickFromGrip(id, pivot.x, pivot.y, ghost, scale);
          }
        }
        ctx.restore();
      }
      drawPickFromGrip(id, pivot.x, pivot.y, angle, scale);
      if (heavy && p >= T_HOLD2 && p < T_HIT + 0.06) {
        ctx.save();
        drawBreakerSlash(pivot, anchor, scale, apexA, Math.min(angle, hitA));
        ctx.restore();
      }

      if (p >= T_HIT) {
        if (!fx._impact) {
          fx._impact = true;
          triggerShake(heavy ? 7 : 3, heavy ? 0.32 : 0.16);
        }
        const u = Math.min(1, (p - T_HIT) / (1 - T_HIT));
        if (heavy) {
          drawBreakerImpact(cx, cy, u);
        } else {
          ctx.save();
          ctx.globalAlpha = 1 - u;
          ctx.strokeStyle = '#e0f7ff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(cx, cy, 8 + u * 26, 4 + u * 11, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
          drawIceChips(cx, cy, p, T_HIT, ['#e0f2fe', '#ffffff', '#bae6fd'], 8, 28);
        }
        if (!heavy && u < 0.55) drawImpactBurst(cx, cy, u, !!fx.crit);
      }
    } else {
      // 포크(t1)·모종삽(t2)·끌(t3): 날은 항상 수직 아래, 위에서 아래로 직선 찍기
      let ty;
      if (p < 0.22) {
        const u = easeIO(p / 0.22);
        ty = cy - 22 - 10 * u;
      } else if (p < 0.46) {
        const u = easeInC((p - 0.22) / 0.24);
        ty = cy - 32 + 34 * u;
      } else {
        const u = (p - 0.46) / 0.54;
        ty = cy + 2 - Math.sin(Math.min(1, u) * Math.PI) * 8;
      }
      const size = id === 't3' ? 64 : id === 't2' ? 62 : 60;
      drawStrikeToolSprite(id, cx, ty, 0, size);
      if (p >= 0.44 && p < 0.72) {
        const u = Math.min(1, (p - 0.44) / 0.28);
        drawImpactBurst(cx, cy, u, !!fx.crit);
      }
      drawIceChips(cx, cy, p, 0.46, ['#e0f2fe', '#ffffff', '#bae6fd'], 6, 22);
    }
    ctx.restore();
  }

  function drawSnowAndParticles(dt, clipH = H, windMult = 1) {
    ctx.fillStyle = '#ffffff';
    for (const s of snow) {
      s.x += s.vx * windMult * dt;
      s.y += s.vy * dt;
      if (s.y > clipH) { s.y = -4; s.x = Math.random() * W; }
      if (s.x < -4) s.x = W + 2;
      if (s.y < clipH) ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += (p.gravity !== undefined ? p.gravity : 260) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.shard) {
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.rotate(p.rot || 0);
        const s = Math.max(2, p.size);
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.7, 0);
        ctx.lineTo(0, s * 0.85);
        ctx.lineTo(-s * 0.55, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.color || '#ffffff';
        ctx.fillRect(-1, -Math.round(s * 0.45), 2, Math.max(2, Math.round(s * 0.7)));
        ctx.restore();
        p.rot = (p.rot || 0) + (p.spin || 0) * dt;
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.life -= dt;
      ft.y -= 28 * dt;
      if (ft.life <= 0) { floatTexts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life / 0.3);
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1b120c';
      ctx.strokeText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }
    if (skillBanner && skillBanner.timer > 0) {
      skillBanner.timer -= dt;
      const a = Math.min(1, skillBanner.timer / 0.3);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#1b120c';
      ctx.fillRect(42, 134, W - 84, 34);
      ctx.fillStyle = skillBanner.color || '#fde047';
      ctx.fillRect(45, 137, W - 90, 28);
      ctx.fillStyle = '#1b120c';
      ctx.font = 'bold 14px "Pretendard", "Noto Sans KR", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(skillBanner.text, W / 2, 156);
      ctx.restore();
    }
  }

  // 시간대 4버전: 낮 → 노을 → 밤(유지) → 새벽 → 낮. 경계에서 두 버전을 섞어 끊기지 않게 한다.
  const todCache = new Map();

  function spotKeyOf(spot) {
    return (spot && spot.id) || 's1';
  }

  function dayifySunsetBase(data, w, h) {
    // 2지역 원본은 노을이다. 낮만 시안 s2_day_try12처럼 푸른 하늘로 돌리고, 얼음 위 노을 반사는 걷어 낸다.
    const clamp = (v) => Math.max(0, Math.min(255, v));
    const sy = h / 540;
    for (let y = 0; y < h; y++) {
      const yy = y / sy;
      const wsky = Math.max(0, Math.min(1, (300 - yy) / 70));
      const wice = Math.max(0, Math.min(1, (yy - 230) / 30)) * Math.max(0, Math.min(1, (430 - yy) / 40));
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        let rr = r, gg = g, bb = b;
        if (wice > 0) {
          const ir = 1.763 * r - 2.347 * g + 2.104 * b - 117.1;
          const ig = 0.404 * r - 0.164 * g + 0.871 * b - 24.049;
          const ib = -0.314 * r + 0.900 * g + 0.325 * b + 19.158;
          rr = r * (1 - wice) + ir * wice;
          gg = g * (1 - wice) + ig * wice;
          bb = b * (1 - wice) + ib * wice;
        }
        if (wsky > 0) {
          const sr = -0.273 * r + 1.926 * g - 0.621 * b + 0.247 * yy - 152.109;
          const sg = 0.092 * r + 1.395 * g - 0.210 * b + 0.164 * yy - 146.517;
          const sb = 0.070 * r + 0.340 * g + 0.061 * b + 0.104 * yy + 112.673;
          rr = rr * (1 - wsky) + sr * wsky;
          gg = gg * (1 - wsky) + sg * wsky;
          bb = bb * (1 - wsky) + sb * wsky;
        }
        data[i] = clamp(rr);
        data[i + 1] = clamp(gg);
        data[i + 2] = clamp(bb);
      }
    }
  }

  function gradePixels(src, mode, gentle) {
    const out = new Uint8ClampedArray(src.length);
    for (let i = 0; i < src.length; i += 4) {
      let r = src[i] / 255, g = src[i + 1] / 255, b = src[i + 2] / 255;
      if (mode === 'sunset') {
        const mr = gentle ? 1.04 : 1.08, mg = gentle ? 0.90 : 0.78, mb = gentle ? 0.80 : 0.62;
        r = r * mr + 0.10 * Math.pow(r, 1.4);
        g = g * mg + 0.03 * Math.pow(g, 1.4);
        b = b * mb - 0.02 * Math.pow(b, 1.4);
      } else if (mode === 'night') {
        const mr = gentle ? 0.62 : 0.42, mg = gentle ? 0.68 : 0.50, mb = gentle ? 0.88 : 0.78;
        r = r * mr + 0.01 * (1 - r);
        g = g * mg + 0.02 * (1 - g);
        b = b * mb + 0.06 * (1 - b);
      } else if (mode === 'dawn') {
        const mr = gentle ? 0.92 : 0.86, mg = gentle ? 0.88 : 0.78, mb = gentle ? 1.0 : 0.98;
        r = r * mr + 0.06;
        g = g * mg + 0.03;
        b = b * mb + 0.08;
      }
      out[i] = Math.max(0, Math.min(255, r * 255));
      out[i + 1] = Math.max(0, Math.min(255, g * 255));
      out[i + 2] = Math.max(0, Math.min(255, b * 255));
      out[i + 3] = src[i + 3];
    }
    return out;
  }

  function canvasFromPixels(pixels, w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const cctx = c.getContext('2d');
    const img = cctx.createImageData(w, h);
    img.data.set(pixels);
    cctx.putImageData(img, 0, 0);
    return c;
  }

  function timeVariants(spot, img) {
    const key = spotKeyOf(spot);
    // 12지역(얼음 동굴)은 낮/노을/밤 전환 없이 단일 조명 고정
    if (key === 's12') return null;
    // 1~11지역은 0px 정렬된 전용 낮/노을/밤 에셋을 직접 사용 (이중 틴트 없음)
    if (/^s([1-9]|1[01])$/.test(key) && window.ICE_ASSETS) {
      const sunImg = window.ICE_ASSETS.getScene('bg_above_' + key + '_sunset');
      const ngtImg = window.ICE_ASSETS.getScene('bg_above_' + key + '_night');
      const pack = {
        src: img,
        day: img,
        sunset: sunImg || img,
        night: ngtImg || img,
        dawn: img
      };
      if (sunImg && ngtImg) todCache.set(key, pack);
      return pack;
    }
    const hit = todCache.get(key);
    if (hit && hit.src === img) return hit;
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const cctx = c.getContext('2d');
    cctx.drawImage(img, 0, 0);
    let data;
    try {
      data = cctx.getImageData(0, 0, w, h);
    } catch (e) {
      return null;
    }
    const base = new Uint8ClampedArray(data.data);
    const pack = {
      src: img,
      day: canvasFromPixels(base, w, h),
      sunset: canvasFromPixels(gradePixels(base, 'sunset', false), w, h),
      night: canvasFromPixels(gradePixels(base, 'night', false), w, h),
      dawn: canvasFromPixels(gradePixels(base, 'dawn', false), w, h)
    };
    todCache.set(key, pack);
    return pack;
  }

  function timeBlend(clockSec) {
    const C = (window.ICE_BALANCE && window.ICE_BALANCE.CLOCK) || {};
    const daySec = C.DAY_TOTAL_SEC || 450;
    const dayEnd = C.PHASE_DAY_END || 210;
    const sunEnd = C.PHASE_SUNSET_END || 255;
    const nightEnd = C.PHASE_NIGHT_END || 420;
    const s = ((clockSec % daySec) + daySec) % daySec;
    const smooth = (t) => t * t * (3 - 2 * t);
    // 낮 유지 → 낮 끝에서 노을로 → 노을에서 밤으로 → 밤 유지 → 밤 끝에서 새벽 → 새벽에서 낮
    if (s < dayEnd - 36) return { a: 'day', b: 'day', t: 0 };
    if (s < dayEnd + 8) {
      const t = smooth((s - (dayEnd - 36)) / 44);
      return { a: 'day', b: 'sunset', t };
    }
    if (s < sunEnd - 16) return { a: 'sunset', b: 'sunset', t: 0 };
    if (s < sunEnd) {
      const t = smooth((s - (sunEnd - 16)) / 16);
      return { a: 'sunset', b: 'night', t };
    }
    // 밤은 아침 6시까지 유지하고, 6시 근처에서 새벽 없이 낮으로 넘어간다.
    if (s >= daySec - 16) {
      const t = smooth((s - (daySec - 16)) / 28);
      return { a: 'night', b: 'day', t };
    }
    if (s < 12) {
      const t = smooth((s + 16) / 28);
      return { a: 'night', b: 'day', t };
    }
    if (s < daySec - 16) return { a: 'night', b: 'night', t: 0 };
    return { a: 'night', b: 'night', t: 0 };
  }

  function drawTimedBackground(img, spot, clockSec, dx, dy, dw, dh) {
    const pack = timeVariants(spot, img);
    if (!pack) {
      ctx.drawImage(img, dx, dy, dw, dh);
      return;
    }
    const bl = timeBlend(clockSec);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pack[bl.a], dx, dy, dw, dh);
    if (bl.t > 0.001 && bl.a !== bl.b) {
      ctx.save();
      ctx.globalAlpha = bl.t;
      ctx.drawImage(pack[bl.b], dx, dy, dw, dh);
      ctx.restore();
    }
  }

  function drawTimeTint(clockSec, maxH) {
    // 배경 자체를 시간대 버전으로 바꿔 그리므로, 예전 색 덮개는 쓰지 않는다.
  }

  // ===== 1. A급 도트 타이틀 화면 =====
  function renderTitle(dt) {
    const bg = window.ICE_ASSETS.getScene('bg_title');
    if (bg) {
      ctx.imageSmoothingEnabled = false;
      // 승인된 인트로는 9:16. 화면 전체를 덮도록 가운데를 맞춰 그린다. 그림 속 와와가 있으므로 따로 그리지 않는다.
      const iw = bg.naturalWidth || bg.width;
      const ih = bg.naturalHeight || bg.height;
      const viewH = H;
      const scale = Math.max(W / iw, viewH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (W - dw) / 2;
      const dy = -topPad + (viewH - dh) / 2;
      ctx.drawImage(bg, dx, dy, dw, dh);
    } else {
      const pal = { top: 'rgb(28,54,96)', bot: 'rgb(112,174,218)', nightAmt: 0.55 };
      drawPixelBands(0, 290, pal.top, pal.bot, 8);
      drawStars(0.65, 210);
      drawMountains(285, 0.45, 'glacier');
      drawPixelBands(285, 255, 'rgb(186,226,246)', 'rgb(120,174,210)', 6);
      drawWawa(164, 362, 1.0, 0);
    }
    drawSnowAndParticles(dt, H, 1);
  }

  // ===== v0.6 지역 배경 NPC 애니메이션 (3 너구리, 5 토끼, 6 불여우, 11·12 키무라 담배 연기) =====
  const SPOT_ANIM_IMG = {};
  function spotAnimImg(name) {
    let im = SPOT_ANIM_IMG[name];
    if (!im) {
      im = new Image();
      im.src = 'assets/spotanim/' + name + '.png?v=0.6';
      SPOT_ANIM_IMG[name] = im;
    }
    return im.complete && im.naturalWidth > 0 ? im : null;
  }
  function seqIndex(tMs, seq) {
    let total = 0;
    for (const s of seq) total += s[1];
    let t = ((tMs % total) + total) % total;
    for (const s of seq) {
      if (t < s[1]) return s[0];
      t -= s[1];
    }
    return seq[seq.length - 1][0];
  }
  const S3_SEQ = [[0, 300], [1, 220], [2, 280], [0, 300], [1, 220], [2, 280], [0, 300], [1, 220], [2, 280], [3, 480], [4, 600], [5, 420]];
  const S3_FRAMES = ['f1_raise', 'f2_hit', 'f3_rebound', 'f4_wipe_start', 'f5_wipe_sweat', 'f6_rest'];
  const S5_SEQ = [[0, 2000], [1, 500], [2, 800], [3, 900], [0, 800]];
  const S5_FRAMES = ['f1_idle', 'f2_lift', 'f3_sip', 'f4_aaah'];
  const S6_SEQ = [[0, 10000], [1, 180], [2, 220], [3, 140], [4, 200], [5, 220], [6, 380], [7, 260]];
  const S6_FRAMES = ['f1_idle', 'f2_inhale1', 'f3_inhale2', 'f4_sneeze', 'f5_puff', 'f6_scatter', 'f7_sniff', 'f8_settle'];
  const KIM_SEQ = [[0, 1000], [1, 480], [2, 400], [3, 340], [4, 560], [5, 500], [6, 440], [7, 380]];
  const KIM_FRAMES = ['f1_idle', 'f2_inhale', 'f3_take_out', 'f4_exhale_start', 'f5_smoke_rise', 'f6_smoke_spread', 'f7_smoke_disperse', 'f8_put_back'];

  function drawAnimLayer(name, x, y, alpha) {
    const im = spotAnimImg(name);
    if (!im || alpha <= 0.001) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, x, y);
    ctx.restore();
  }

  // tod: 'day' | 'sunset' | 'night'. 시간대별 파일이 없는 레이어는 공용 파일을 쓴다.
  function drawSpotAnimTod(spotId, tod, alpha, tMs) {
    if (alpha <= 0.001) return;
    if (spotId === 's3') {
      const fi = seqIndex(tMs, S3_SEQ);
      drawAnimLayer('s3_raccoon_' + S3_FRAMES[fi], 148, 184, alpha);
      drawAnimLayer('s3_table_' + tod, 122, 284, alpha);
    } else if (spotId === 's5') {
      const fi = seqIndex(tMs, S5_SEQ);
      drawAnimLayer('s5_rabbit_' + S5_FRAMES[fi], 230, 228, alpha);
    } else if (spotId === 's6') {
      const fi = seqIndex(tMs, S6_SEQ);
      drawAnimLayer('s6_fox_' + tod + '_' + S6_FRAMES[fi], 0, 0, alpha);
    } else if (spotId === 's11') {
      const fi = seqIndex(tMs, KIM_SEQ);
      drawAnimLayer('s11_kimura_' + tod + '_' + KIM_FRAMES[fi], 246, 167, alpha);
    } else if (spotId === 's12') {
      const fi = seqIndex(tMs, KIM_SEQ);
      drawAnimLayer('s12_kimura_' + KIM_FRAMES[fi], 240, 140, alpha);
    }
  }

  function drawSpotAnim(spot, clockSec) {
    if (!spot) return;
    const id = spot.id;
    if (id !== 's3' && id !== 's5' && id !== 's6' && id !== 's11' && id !== 's12') return;
    const tMs = animTime * 1000;
    if (id === 's12') {
      drawSpotAnimTod(id, 'day', 1, tMs);
      return;
    }
    const bl = timeBlend(clockSec || 0);
    if (bl.t > 0.001 && bl.a !== bl.b) {
      drawSpotAnimTod(id, bl.a, 1, tMs);
      drawSpotAnimTod(id, bl.b, bl.t, tMs);
    } else {
      drawSpotAnimTod(id, bl.a, 1, tMs);
    }
  }

  // ===== 2. 얼음 위 대기 화면 (Above-Ice) =====
  function renderAbove(dt, st, spot, iceFx) {
    const singleLight = isSingleLightSpot(spot);
    const pal = getSkyPalette(st.clockSec);
    const effNight = singleLight ? 0 : pal.nightAmt;
    const bg = window.ICE_ASSETS.getScene('bg_above_' + spot.id) || window.ICE_ASSETS.getScene('bg_above_spot1');
    if (bg) {
      ctx.imageSmoothingEnabled = false;
      if (singleLight) {
        ctx.drawImage(bg, 0, 0, W, BASE_H);
      } else {
        drawTimedBackground(bg, spot, st.clockSec, 0, 0, W, BASE_H);
        drawStars(effNight * 0.65, 165);
      }
    } else {
      drawPixelBands(0, 270, pal.top, pal.bot, 7);
      drawStars(effNight, 200);
      drawMountains(270, effNight, spot.theme);
      drawPixelBands(270, 270, 'rgb(156,216,244)', 'rgb(96,164,214)', 6);
      drawSpotAtmosphere(spot, H, false);
    }

    drawSpotAnim(spot, st.clockSec);

    // 지역별 고정 텐트 & 옆 화로 단계 (1~2 T1, 3~4 T2, 5~6 T3, 7~8 T4, 9~10 T5, 11~12 T6 — 들고 다니지 않음)
    const isDev = !!(window.ICE_STORAGE && typeof window.ICE_STORAGE.isDevMode === 'function' && window.ICE_STORAGE.isDevMode());
    const reqTier = (spot && spot.reqTent) || 1;
    const spotTier = isDev ? reqTier : Math.min(st.tentTier || 1, reqTier);
    { const tr = tentRectFor(spot); drawTent(spotTier, effNight, tr.x, tr.y, tr.size || 112); }

    // 와와 옆 빈 공간 보온 오브젝트 (돌판+돌받침, 그 지역 텐트 단계 spot.reqTent를 따름 — 이전 지역 복귀 시 해당 지역 화로 유지)
    drawSideWarmth(spotTier, st.warmthBuffSec > 0, effNight, WARMTH_RECT.x, WARMTH_RECT.y, WARMTH_RECT.w, WARMTH_RECT.h, st.brazierFuelId, true);

    // 스팟별 상주 NPC (S11~S12 기무라, S1~S10 각 지역 NPC)
    if (spot.hasKimura) {
      // v0.6: 키무라 담배 연기는 배경 오버레이 애니메이션으로 그린다.
    } else {
      drawSpotNpc(spot, npcRectFor(spot).x, npcRectFor(spot).y);
      if (spot && spot.id === 's1') drawHutBubble();
    }

    // 얼음 구멍 & 도구별 실시간 깨기 포인트
    drawIceSpot(st, spot, iceFx);

    // 와와 (빙판 중앙)
    drawWawa(ABOVE_WAWA.x, ABOVE_WAWA.y, 1.12, st.holeOpen ? 0 : -1, Math.min(8, Math.max(1, parseInt(String(st.rodId || 'r1').replace(/\D/g, ''), 10) || 1)), Math.min(8, Math.max(1, parseInt(String(st.reelId || 'rl1').replace(/\D/g, ''), 10) || 1)));

    // 곡괭이·빙하 브레이커 스윙은 와와 앞에 그린다.
    if (!st.holeOpen && iceFx && iceFx.timer > 0 && (iceFx.toolId === 't4' || iceFx.toolId === 't8')) {
      const HRp = holeRectFor(spot);
      drawToolStrikeAnim(HRp.x + HRp.w / 2, HRp.y + HRp.h / 2, iceFx);
    }

    // 얼음 깨기 안내는 와와보다 나중에 그려 영어·일본어처럼 긴 문구가 몸에 가리지 않게 한다.
    if (!st.holeOpen && !(iceFx && iceFx.timer > 0)) {
      const HR = holeRectFor(spot);
      const cx = HR.x + HR.w / 2;
      const I = window.ICE_I18N;
      const toolId = st.toolId || 't1';
      const isDrillTool = toolId === 't5' || toolId === 't6';
      const bounceY = Math.round(Math.sin(animTime * 6) * 3);
      const label = I ? I.t(isDrillTool ? 'tapDrillPrompt' : 'tapIcePrompt') : '👇 Tap here to break the ice!';
      ctx.save();
      ctx.font = 'bold 11px "Pretendard", "Noto Sans KR", monospace';
      ctx.textAlign = 'center';
      const tw = Math.min(220, Math.ceil(ctx.measureText(label).width) + 16);
      const bx = Math.max(8, Math.min(W - tw - 8, Math.round(cx - tw / 2)));
      const by = HR.y - 34 + bounceY;
      ctx.fillStyle = '#1b120c';
      ctx.fillRect(bx - 2, by - 2, tw + 4, 24);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(bx, by, tw, 20);
      ctx.fillStyle = '#1b120c';
      ctx.fillText(label, bx + tw / 2, by + 14);
      ctx.restore();
    }

    const windMult = (spot && spot.order >= 4 && spot.order <= 9) ? 2.1 : 1.0;
    drawSnowAndParticles(dt, H, windMult);
  }

  // ===== 3. (구 2단 타이밍 화면은 폴백 유지) =====
  function renderIceBreak(dt, st, spot, ib, iceFx) {
    const HR = holeRectFor(spot);
    const cx = HR.x + HR.w / 2;
    const cy = HR.y + HR.h / 2;
    const zoom = 2.7;
    ctx.fillStyle = '#8ec8e4';
    ctx.fillRect(0, -topPad, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, -topPad, W, H);
    ctx.clip();
    ctx.translate(W / 2, BASE_H / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
    renderAbove(dt, st, spot, iceFx);
    ctx.restore();

    const barW = 220, barH = 16;
    const bx = (W - barW) / 2;
    const by = BASE_H + botPad - 150;
    ctx.fillStyle = '#1b120c';
    ctx.fillRect(bx - 4, by - 4, barW + 8, barH + 8);
    ctx.fillStyle = '#3b2a1e';
    ctx.fillRect(bx, by, barW, barH);
    const zone = 0.16;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx + barW * (0.5 - zone / 2), by, barW * zone, barH);
    const px = bx + barW * Math.max(0, Math.min(1, (ib && ib.posX) || 0));
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(Math.round(px) - 2, by - 5, 4, barH + 10);

    const I = window.ICE_I18N;
    const msg = I ? I.t('icePromptX') : '';
    if (msg) {
      ctx.font = 'bold 12px "Pretendard", "Noto Sans KR", monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1b120c';
      ctx.strokeText(msg, W / 2, by - 12);
      ctx.fillStyle = '#fde68a';
      ctx.fillText(msg, W / 2, by - 12);
    }
    const rem = Math.max(0, Math.ceil(typeof st.holeRemMm === 'number' ? st.holeRemMm : (spot ? spot.mm : 0)));
    ctx.font = 'bold 14px monospace';
    ctx.strokeText(rem + 'mm', W / 2, by + barH + 22);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText(rem + 'mm', W / 2, by + barH + 22);
  }

  // ===== 4. 1:2 수중 단면 (입질 대기 & 4표정 힘겨루기) — 삼각 광원 없음! =====
  function renderUnderwater(dt, st, spot, uw, fight) {
    const splitY = 176;
    const pal = getSkyPalette(st.clockSec);
    const bgU = window.ICE_ASSETS.getScene('bg_underwater_spot1');
    if (bgU) {
      ctx.imageSmoothingEnabled = false;
      drawTimedBackground(bgU, { id: 'underwater' }, st.clockSec, 0, 0, W, BASE_H);
      drawSpotAtmosphere(spot, H, true);
      drawStars(pal.nightAmt, 108);
    } else {
      drawPixelBands(0, 128, pal.top, pal.bot, 5);
      drawStars(pal.nightAmt, 110);
      drawMountains(128, pal.nightAmt, spot.theme);
      ctx.fillStyle = pal.nightAmt > 0.6 ? '#7ca4cc' : '#d8f0fc';
      ctx.fillRect(0, 128, W, 34);
      ctx.fillStyle = '#92c8e8';
      ctx.fillRect(0, 160, W, 16);
      ctx.fillStyle = '#1a4268';
      ctx.fillRect(156, 158, 48, 20);
      drawPixelBands(splitY, H - splitY, 'rgb(30,96,148)', 'rgb(10,32,62)', 9);
      drawSpotAtmosphere(spot, H, true);
    }

    // 얼음 두께 시각 표시 (10mm -> 100mm)
    if (spot) {
      const thickPx = Math.min(26, Math.max(6, Math.round(spot.mm * 0.24)));
      ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.fillRect(0, splitY - thickPx, 154, thickPx);
      ctx.fillRect(206, splitY - thickPx, W - 206, thickPx);
    }

    const bend = fight ? Math.min(1, fight.tension / 90 + (fight.reeling ? 0.25 : 0)) : (uw.biting ? 0.45 : 0);
    drawWawa(124, 96, 0.64, bend); // 수중 화면 와와: 얼음 위가 아니라 눈 덮인 지면 위에 서게 올림

    // 기포
    ctx.fillStyle = 'rgba(180, 232, 255, 0.35)';
    for (const b of bubbles) {
      b.y += b.vy * dt;
      if (b.y < splitY + 8) { b.y = H - 20; b.x = 20 + Math.random() * (W - 40); }
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.r, b.r);
    }

    const pulling = fight && (fight.state === 'dart_l' || fight.state === 'dart_r');
    const pullT = pulling ? (fight.pullElapsed || 0) : 0;
    const twitchX = (!fight && uw.hookTwitch > 0) ? Math.sin(animTime * 46) * 4 * (uw.hookTwitch / 0.22) : 0;
    const chompX = (!fight && uw.biting) ? (uw.hookPullX || 0) + Math.sin(animTime * 34) * 5 : 0;
    const chompY = (!fight && uw.biting) ? (uw.hookPullY || 10) + Math.abs(Math.sin(animTime * 24)) * 5 : 0;
    // 째기 시작 때 줄이 옆으로 6px 튀거나 흔들림 폭이 갑자기 커지지 않게, 같은 흔들림을 이어 쓴다.
    // 째기 때 물고기가 줄을 끌고 그 방향으로 옆으로 헤엄친다. 째기가 끝나면 가운데로 돌아온다.
    let dartSide = 0;
    if (fight) {
      const dartingNow = fight.state === 'dart_l' || fight.state === 'dart_r';
      const dirNow = fight.state === 'dart_l' ? -1 : fight.state === 'dart_r' ? 1 : 0;
      const wantSide = dartingNow ? dirNow * 86 : 0;
      if (typeof fight.dartSide !== 'number') fight.dartSide = 0;
      const sideStep = Math.min(0.05, Math.max(0.001, dt || 0.016));
      fight.dartSide += (wantSide - fight.dartSide) * Math.min(1, sideStep * 3.6);
      dartSide = fight.dartSide;
    }
    const hookX = 180 + twitchX + chompX
      + (fight ? Math.sin(animTime * 14) * 6 : 0)
      + dartSide;
    const hookY = fight
      ? Math.round(splitY + 24 + (fight.distance / 100) * 280)
      : Math.min(BASE_H + botPad - 28, Math.round(uw.hookY + chompY + (uw.hookTwitch > 0 ? 3 : 0)));

    // 개편: 포획 후 찌 빠진 대기 — 낚시줄·찌·바늘을 그리지 않는다
    const lineOut = !fight && uw.linePhase === 'standby';
    if (!lineOut) {
    ctx.strokeStyle = fight && fight.tension > 75 ? '#ef4444' : (pulling || uw.biting) ? '#fde047' : '#e2f2ff';
    ctx.lineWidth = (pulling || uw.biting) ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(156, 94 + bend * 14);
    ctx.lineTo(180, splitY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();

    // 풍덩 입수 연출 (낚시 시작 직후)
    if (uw.plungeTimer && uw.plungeTimer > 0) {
      const p = 1 - Math.min(1, uw.plungeTimer / 0.5);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(180, splitY + 4, 14 + p * 38, 6 + p * 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = -3; k <= 3; k++) {
        const dx = k * (8 + p * 12);
        const dy = -Math.sin(p * Math.PI) * (24 - Math.abs(k) * 3);
        ctx.fillStyle = k % 2 ? '#ffffff' : '#7dd3fc';
        ctx.fillRect(Math.round(180 + dx), Math.round(splitY + dy), 4, 4);
      }
      ctx.restore();
    }
    const bobDip = uw.biting ? 9 + Math.round(Math.sin(animTime * 28) * 2) : (uw.hookTwitch > 0 ? 3 : 0);
    ctx.fillStyle = uw.biting ? '#ef4444' : '#f97316';
    ctx.fillRect(176, splitY - 6 + bobDip, 8, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(176, splitY - 6 + bobDip, 8, 5);
    }

    if (!fight) {
      if (uw.ripples && uw.ripples.length) {
        for (const rp of uw.ripples) {
          const alpha = Math.max(0, rp.life / rp.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha * 0.85;
          ctx.strokeStyle = rp.big ? '#fde047' : '#bae6fd';
          ctx.lineWidth = rp.big ? 2 : 1.5;
          const r = rp.r + (1 - alpha) * (rp.big ? 28 : 14);
          ctx.beginPath();
          ctx.ellipse(Math.round(rp.x), Math.round(rp.y), r, r * 0.55, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      for (const s of uw.silhouettes) drawSilhouette(s, hookX, hookY);
      if (!lineOut) {
      ctx.fillStyle = uw.biting ? '#fde047' : '#f87171';
      ctx.fillRect(Math.round(hookX - 3), Math.round(hookY - 3), 6, 6);
      ctx.fillStyle = '#1b120c';
      ctx.fillRect(Math.round(hookX - 1), Math.round(hookY + 3), 2, 3);
      }
      if (uw.biting) {
        // 입질 표시: 버튼처럼 보이는 사각 패널 없이 빨간 글씨 'HIT ! !'만
        const pulse = 1 + Math.sin(animTime * 16) * 0.06;
        ctx.save();
        ctx.translate(180, splitY + 78);
        ctx.scale(pulse, pulse);
        ctx.font = 'bold 40px monospace'; ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3; ctx.strokeStyle = '#2a0808'; ctx.strokeText('HIT ! !', 0, 10);
        ctx.fillStyle = '#ef1d1d'; ctx.fillText('HIT ! !', 0, 10);
        ctx.restore();
      }
      drawDepthGauge(uw);
    } else {
      const fish = fight.fish;
      const pullDir = fight.state === 'dart_l' ? -1 : fight.state === 'dart_r' ? 1 : 0;
      const thrash = pulling ? Math.sin(animTime * 18) : (fight.state === 'angry' ? Math.sin(animTime * 28) * 0.6 : 0);
      // 걸린 입을 줄 끝(바늘)에 고정. 몸은 관성으로 흔들리며 따라오고, 째기 때 좌표가 튀지 않는다.
      const tow = stepHookedFish(fight, dt, hookX, hookY, pullDir, fish);
      let fx = tow.cx;
      let fy = tow.cy;
      const spr = window.ICE_ASSETS.getFishCanvas(fish);
      const sz = fish.sil === 'large' ? 76 : fish.sil === 'small' ? 48 : 62;

      // 상태별 시각 오라/스피드선
      if (fight.state === 'angry') {
        const aPulse = 0.35 + Math.sin(animTime * 18) * 0.25;
        ctx.strokeStyle = `rgba(239, 68, 68, ${aPulse.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(fx, fy, sz * 0.58, sz * 0.44, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pulling) {
        // 좌우 질주 스피드선
        ctx.fillStyle = '#fde047';
        for (let k = -1; k <= 1; k++) {
          const lx = fx - pullDir * (sz * 0.5 + 8 + ((Math.floor(animTime * 30 + k * 7) % 14)));
          ctx.fillRect(Math.round(lx), fy + k * 12, 16, 2);
        }
      }

      // 그로기여도 입은 바늘에 붙어 있는다.
      let grogAng = tow.ang;
      fight.grogPhys = null;

      const isBossFish = fish.type === 'boss' || !!fish.bossStage;
      if (isBossFish) {
        // 보스: 금테 대신 붉은 테 + 작은 붉은 후광
        const pulse = 0.5 + 0.5 * Math.sin(animTime * 5);
        ctx.save();
        ctx.globalAlpha = 0.22 + 0.12 * pulse;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.ellipse(fx, fy, sz * 0.62, sz * 0.46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const mouthOff = fishMouthOffset(spr, sz);
      ctx.save();
      ctx.translate(hookX, hookY);
      ctx.rotate(tow.ang);
      ctx.scale(tow.face, 1);
      ctx.translate(-mouthOff, 0);
      const swimSpr = isBossFish ? getBossRedOutlinedFish(spr) : spr;
      drawSwimFish(swimSpr, sz, fight.state);
      ctx.restore();

      // 바늘 표시: 줄 끝과 입이 만나는 점
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(Math.round(hookX - 2), Math.round(hookY - 2), 4, 4);

      // 그로기: 아주 작은 별이 옆으로 튕기고, 머리 위에 스프링 스턴
      if (fight.state === 'groggy') {
        const headY = fy - sz * 0.55;
        for (let k = 0; k < 4; k++) {
          const dir = k % 2 === 0 ? -1 : 1;
          const phase = (animTime * 2.8 + k * 0.31) % 1;
          const sx = Math.round(fx + dir * (8 + phase * 26));
          const bounce = Math.abs(Math.sin(phase * Math.PI * 2));
          const sy = Math.round(headY + 6 - bounce * 8);
          ctx.fillStyle = '#1b120c';
          ctx.fillRect(sx - 2, sy - 1, 5, 3);
          ctx.fillRect(sx - 1, sy - 2, 3, 5);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(sx - 1, sy, 3, 1);
          ctx.fillRect(sx, sy - 1, 1, 3);
        }
        // 참고 나선 느낌만 살린 새 그림. 위가 넓고 아래로 좁아지는 느슨한 스프링.
        const turns = 2.45;
        const steps = 56;
        const spin = animTime * 2.4;
        const squash = 1 + Math.sin(animTime * 9) * 0.16;
        const topY = headY - 24;
        const drop = 20 * squash;
        const strokeSpiral = (color, width) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const ang = spin + u * turns * Math.PI * 2 - 0.4;
            const rx = 14 - u * 9.5;
            const ry = 4.6 - u * 2.6;
            const x = fx + Math.cos(ang) * rx + Math.sin(u * 5.5) * 0.6;
            const y = topY + u * drop + Math.sin(ang) * ry;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };
        strokeSpiral('#1b120c', 3.2);
        strokeSpiral('#fde047', 1.5);
      }

      // 째기 중: DART 배지 대신 물고기 바로 위에 빨간 방향 삼각형 (흰 테두리 없음)
      // 째기는 화살표만 추가. 기존 FIGHT 표시는 그대로 둔다.
      drawFightExpression(fx, fy - sz / 2 - 14, fight);
      if (pulling) drawDartTriangle(fx, fy - sz / 2 - 32, fight.state === 'dart_l' ? -1 : 1);

      // 보스/희귀 마크 (왕관과 절대 중첩 금지)
      if (fish.type === 'boss') {
        drawPixelBadge(fx - 22, fy + sz / 2 + 4, 'BOSS', '#dc2626', '#ffffff');
      } else if (fish.type === 'hidden') {
        drawPixelBadge(fx - 22, fy + sz / 2 + 4, '✨', '#eab308', '#1e1610');
      }

      if (pulling) {
        // 하단 찬스 바: 얇게, 경과 초 눈금 없음. 왼→오 초록 0.5초 / 노랑 1.0초 / 빨강 0.5초 (합 2초)
        const CB = (window.ICE_BALANCE && window.ICE_BALANCE.FIGHT.CHANCE_BAR) || { GREEN_END: 0.5, YELLOW_END: 1.5, RED_END: 2.0 };
        // 그로기(찬스) 바: 더 작고 얇게, 물고기 바로 아래. 물고기 위치 fx, fy를 따라 동기화.
        const bw = 64, bh = 3;
        const bx = Math.round(Math.max(6, Math.min(W - bw - 6, fx - bw / 2)));
        const by = Math.round(fy + sz / 2 + 5);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
        const zones = [
          [0, CB.GREEN_END, '#22c55e'],
          [CB.GREEN_END, CB.YELLOW_END, '#facc15'],
          [CB.YELLOW_END, CB.RED_END, '#ef4444']
        ];
        for (const [s0, s1, col] of zones) {
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.55;
          ctx.fillRect(bx + Math.round(bw * s0 / CB.RED_END), by, Math.round(bw * (s1 - s0) / CB.RED_END), bh);
          ctx.globalAlpha = 1;
        }
        const prog = Math.min(1, pullT / CB.RED_END);
        const mx = bx + Math.round(bw * prog);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mx - 1, by - 3, 3, bh + 6);
      }

      if (fight.feedbackTimer > 0 && fight.feedbackText) {
        ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = '#1b120c';
        ctx.strokeText(fight.feedbackText, 180, splitY + 86);
        ctx.fillStyle = fight.feedbackColor || '#fde047';
        ctx.fillText(fight.feedbackText, 180, splitY + 86);
      }
    }

    drawSnowAndParticles(dt, splitY, 1);
  }

  function drawDepthGauge(uw) {
    const D = (window.ICE_BALANCE && window.ICE_BALANCE.DEPTH) || { HOOK_TOP_Y: 194, HOOK_BOTTOM_Y: 492, MAX_DEPTH_M: 12 };
    const I = window.ICE_I18N;
    const gx = W - 26, gy0 = D.HOOK_TOP_Y, gy1 = D.HOOK_BOTTOM_Y + botPad;
    const ratio = Math.max(0, Math.min(1, (uw.hookY - gy0) / (gy1 - gy0)));
    ctx.fillStyle = 'rgba(8, 18, 34, 0.72)'; ctx.fillRect(gx - 4, gy0 - 4, 14, gy1 - gy0 + 8);
    ctx.fillStyle = '#1e3a5f'; ctx.fillRect(gx, gy0, 6, gy1 - gy0);
    ctx.fillStyle = uw.linePhase === 'dropping' ? '#fde047' : '#38bdf8';
    ctx.fillRect(gx, gy0, 6, Math.round((gy1 - gy0) * ratio));
    ctx.fillStyle = '#bae6fd';
    for (let k = 0; k <= 4; k++) ctx.fillRect(gx - 3, Math.round(gy0 + (gy1 - gy0) * k / 4), 3, 1);
    const my = Math.round(gy0 + (gy1 - gy0) * ratio);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(gx - 6, my - 1, 16, 3);
    const m = (ratio * D.MAX_DEPTH_M).toFixed(1);
    const label = (I ? I.t('depthLabel') + ' ' : '') + m + (I ? I.t('depthUnit') : 'm');
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'right';
    const tw = Math.ceil(ctx.measureText(label).width) + 8;
    const ly = Math.max(gy0 + 12, Math.min(gy1 - 2, my + 4));
    ctx.fillStyle = 'rgba(8, 18, 34, 0.82)'; ctx.fillRect(gx - 8 - tw, ly - 12, tw, 15);
    ctx.fillStyle = uw.linePhase === 'dropping' ? '#fde047' : '#e0f2fe';
    ctx.fillText(label, gx - 12, ly);
    if (uw.linePhase === 'waiting') {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      for (let x = 8; x < gx - 12 - tw; x += 10) ctx.fillRect(x, Math.round(uw.hookY), 5, 1);
    }
  }

  function silhouetteShape(fish) {
    const id = (fish && fish.id) || '';
    if (id === 'swamp_eel' || id === 'lamprey') return 'eel';
    if (id === 'ice_turtle') return 'turtle';
    if (id === 'glacier_kingcrab') return 'crab';
    if (id === 'sleeper' || id === 'bullhead' || id === 'goby') return 'flat';
    if (id === 'bluegill' || id === 'crucian' || id === 'snow_rabbit' || id === 'frozen_bungeo') return 'round';
    if (id === 'catfish' || id === 'giant_catfish' || id === 'h_colossal_squid') return 'deep';
    if (fish && fish.sil === 'large') return 'deep';
    return 'stream';
  }

  function drawSilhouette(s, hookX, hookY) {
    const baseW = s.sil === 'large' ? 54 : s.sil === 'weird' ? 48 : s.sil === 'mid' ? 44 : 36;
    const baseH = s.sil === 'large' ? 19 : s.sil === 'weird' ? 17 : s.sil === 'mid' ? 16 : 13;
    const isGold = s.crown === 'gold';
    const isBoss = s.fish.type === 'boss' || !!s.fish.bossStage;
    const isHidden = s.fish.type === 'hidden';
    const isJackpot = s.fish.type === 'jackpot';
    const sizeMult = (s.sizeVar || 1) * (isGold ? 1.2 : 1.0);
    const w = Math.round(baseW * sizeMult);
    const h = Math.round(baseH * sizeMult);

    const isChomp = s.aiState === 'chomp';
    const isNibble = s.aiState === 'nibble';
    const x = isChomp ? Math.round((hookX || s.x) - s.dir * (w * 0.44)) : Math.round(s.x);
    const y = isChomp ? Math.round((hookY || s.y) + Math.sin(animTime * 34) * 3) : Math.round(s.y);

    const wagSpeed = isChomp ? 34 : isNibble ? 14 : 7.5;
    const wagAmp = isChomp ? 5 : 2.5;
    const tailWag = Math.sin(animTime * wagSpeed + s.y * 0.2) * wagAmp;

    ctx.save();
    ctx.translate(x, y);
    if (s.dir < 0) ctx.scale(-1, 1);
    if (isChomp) ctx.rotate(Math.sin(animTime * 36) * 0.20);
    else if (isNibble && s.nudgePulse > 0) ctx.rotate(-0.08 * s.nudgePulse);

    const hw = w * 0.5;
    const hh = h * 0.5;
    const tailLen = Math.round(w * 0.26);

    // 수중 실루엣: 카툰풍 둥근 몸통, 덜 뾰족한 꼬리, 어종 형태별 모양 차별화
    const shape = silhouetteShape(s.fish);
    const traceFishPath = () => {
      ctx.beginPath();
      if (shape === 'eel') {
        ctx.moveTo(hw * 1.15, -hh * 0.18);
        ctx.quadraticCurveTo(hw * 0.4, -hh * 0.62, -hw * 0.4, -hh * 0.42 + tailWag * 0.3);
        ctx.quadraticCurveTo(-hw * 1.25, -hh * 0.30 + tailWag, -hw * 1.55, tailWag);
        ctx.quadraticCurveTo(-hw * 1.25, hh * 0.34 + tailWag, -hw * 0.4, hh * 0.46 + tailWag * 0.3);
        ctx.quadraticCurveTo(hw * 0.4, hh * 0.66, hw * 1.15, hh * 0.18);
        ctx.quadraticCurveTo(hw * 1.32, 0, hw * 1.15, -hh * 0.18);
      } else if (shape === 'round') {
        ctx.ellipse(hw * 0.05, 0, hw * 0.78, hh * 1.12, 0, 0, Math.PI * 2);
      } else if (shape === 'turtle') {
        ctx.ellipse(-hw * 0.05, 0, hw * 0.86, hh * 1.05, 0, 0, Math.PI * 2);
      } else if (shape === 'crab') {
        ctx.ellipse(0, hh * 0.05, hw * 0.82, hh * 0.78, 0, 0, Math.PI * 2);
      } else if (shape === 'flat') {
        ctx.ellipse(0, 0, hw * 1.05, hh * 0.72, 0, 0, Math.PI * 2);
      } else if (shape === 'deep') {
        ctx.ellipse(hw * 0.02, 0, hw * 0.86, hh * 1.22, 0, 0, Math.PI * 2);
      } else {
        // 기본 유선형: 둥근 머리, 부드러운 꼬리자루
        ctx.moveTo(hw * 0.98, 0);
        ctx.quadraticCurveTo(hw * 0.55, -hh * 1.02, -hw * 0.05, -hh * 0.92);
        ctx.quadraticCurveTo(-hw * 0.62, -hh * 0.62, -hw * 0.86, -hh * 0.28);
        ctx.quadraticCurveTo(-hw * 0.95, 0, -hw * 0.86, hh * 0.28);
        ctx.quadraticCurveTo(-hw * 0.62, hh * 0.66, -hw * 0.05, hh * 0.96);
        ctx.quadraticCurveTo(hw * 0.55, hh * 1.04, hw * 0.98, 0);
      }
      ctx.closePath();
    };

    const traceTailPath = () => {
      ctx.beginPath();
      if (shape === 'eel' || shape === 'crab') return;
      const tx = shape === 'round' || shape === 'turtle' ? -hw * 0.62 : -hw * 0.78;
      const spread = shape === 'deep' ? 0.95 : 0.78;
      ctx.moveTo(tx, 0);
      ctx.quadraticCurveTo(tx - tailLen * 0.7, -hh * spread + tailWag, tx - tailLen * 1.15, -hh * spread * 0.72 + tailWag);
      ctx.quadraticCurveTo(tx - tailLen * 0.72, tailWag * 0.4, tx - tailLen * 1.15, hh * spread * 0.72 + tailWag);
      ctx.quadraticCurveTo(tx - tailLen * 0.7, hh * spread + tailWag, tx, 0);
      ctx.closePath();
    };

    const traceDorsalPath = () => {
      ctx.beginPath();
      if (shape === 'eel') {
        ctx.moveTo(hw * 0.5, -hh * 0.42);
        ctx.quadraticCurveTo(-hw * 0.2, -hh * 1.05, -hw * 1.1, -hh * 0.28 + tailWag * 0.4);
        ctx.quadraticCurveTo(-hw * 0.2, -hh * 0.55, hw * 0.5, -hh * 0.42);
      } else if (shape === 'crab') {
        ctx.moveTo(hw * 0.55, -hh * 0.35);
        ctx.quadraticCurveTo(hw * 1.15, -hh * 1.15, hw * 0.35, -hh * 0.85);
        ctx.quadraticCurveTo(hw * 0.7, -hh * 0.55, hw * 0.55, -hh * 0.35);
      } else if (shape === 'turtle') {
        ctx.moveTo(hw * 0.7, -hh * 0.15);
        ctx.quadraticCurveTo(hw * 1.15, -hh * 0.05, hw * 0.72, hh * 0.28);
        ctx.closePath();
        return;
      } else {
        ctx.moveTo(hw * 0.22, -hh * 0.78);
        ctx.quadraticCurveTo(-hw * 0.02, -hh * 1.42, -hw * 0.34, -hh * 0.70);
        ctx.quadraticCurveTo(-hw * 0.05, -hh * 0.86, hw * 0.22, -hh * 0.78);
      }
      ctx.closePath();
    };

    const tracePelvicPath = () => {
      ctx.beginPath();
      if (shape === 'eel' || shape === 'crab') return;
      ctx.moveTo(hw * 0.08, hh * 0.72);
      ctx.quadraticCurveTo(-hw * 0.10, hh * 1.28, -hw * 0.34, hh * 0.70);
      ctx.closePath();
    };

    // 몸통 채우기 (보스는 보스답게 더 어둡게)
    ctx.fillStyle = isBoss
      ? (isChomp ? 'rgba(18, 8, 16, 0.97)' : 'rgba(6, 10, 20, 0.94)')
      : isChomp
        ? 'rgba(10, 30, 56, 0.94)'
        : isHidden
          ? 'rgba(16, 30, 54, 0.85)'
          : 'rgba(10, 24, 46, 0.74)';

    // 보스 실루엣: 붉은 테 + 작은 붉은 후광
    if (isBoss) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(239, 68, 68, 0.85)';
      ctx.shadowBlur = 7;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      traceTailPath(); ctx.fill(); ctx.stroke();
      traceDorsalPath(); ctx.fill(); ctx.stroke();
      tracePelvicPath(); ctx.fill(); ctx.stroke();
      traceFishPath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      traceTailPath(); ctx.fill();
      traceDorsalPath(); ctx.fill();
      tracePelvicPath(); ctx.fill();
      traceFishPath(); ctx.fill();
    }

    // 히든 물고기: 몸에 약간 반짝거림
    if (isHidden) {
      for (let i = 0; i < 4; i++) {
        const phase = Math.sin(animTime * 6.5 + i * 1.9 + s.y * 0.1);
        if (phase > 0.15) {
          ctx.fillStyle = phase > 0.65 ? 'rgba(255, 255, 230, 0.92)' : 'rgba(254, 240, 138, 0.65)';
          const sx = Math.round((-0.55 + i * 0.36) * hw);
          const sy = Math.round(((i % 2 === 0 ? -0.25 : 0.22)) * hh);
          ctx.fillRect(sx, sy, 2, 2);
        }
      }
    }

    // 입질 / 콱! 이펙트
    if (isChomp) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(Math.round(hw - 1), -4, 5, 2);
      ctx.fillRect(Math.round(hw - 1), 2, 5, 2);
    } else if (isNibble && s.nudgePulse > 0.3) {
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(Math.round(hw), -2, 3, 3);
    }

    // 눈빛 색상 규칙:
    // - 보스 / 히든 / 월척(금관): 빨간색
    // - 일반: 노란색
    // - 대박(비금관): 기존 하늘색 유지
    const isRedEye = isBoss || isHidden || isGold;
    const eyeCol = isRedEye ? '#ef4444' : isJackpot ? '#7dd3fc' : '#fde047';
    const ex = Math.round(hw - Math.max(7, w * 0.20));
    const ey = Math.round(-hh * 0.22);
    ctx.fillStyle = eyeCol;
    ctx.fillRect(ex, ey, 3, 3);
    if (isRedEye) {
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(ex, ey, 1, 1);
    }
    ctx.restore();

    if (s.fish.type === 'boss') {
      drawPixelBadge(x - 18, y - Math.round(h / 2) - 18, 'BOSS', '#dc2626', '#ffffff');
    }
  }

  // 파이팅 중 헤엄 모션: 스프라이트를 쪼개 물결치게 하지 않고 통째로 그린다 (몸통이 미역처럼 휘지 않게).
  // 헤엄 느낌은 꼬리 쪽(뒤 28%)만 세로 1px 안에서 살짝 흔들어 준다. 가로는 정수 픽셀로 잘라 도트가 찢어지지 않게 한다.
  function drawSwimFish(spr, sz, state) {
    if (!spr || !spr.width) return;
    const speed = state === 'angry' ? 16 : (state === 'dart_l' || state === 'dart_r') ? 13 : state === 'groggy' ? 4 : 8;
    const tailAmp = state === 'groggy' ? 0.5 : 1;
    const tailSrc = Math.max(1, Math.round(spr.width * 0.28));
    const tailDst = sz * (tailSrc / spr.width);
    const bodySrc = spr.width - tailSrc;
    const wag = Math.round(Math.sin(animTime * speed) * tailAmp);
    ctx.drawImage(spr, tailSrc, 0, bodySrc, spr.height, -sz / 2 + tailDst, -sz / 2, sz - tailDst, sz);
    ctx.drawImage(spr, 0, 0, tailSrc, spr.height, -sz / 2, -sz / 2 + wag, tailDst + 0.5, sz);
  }

  // 줄 끝(바늘)에 입이 걸린 물고기. 바늘을 따라 올라오고, 방향과 흔들림은 스프링으로 이어진다.

  // 스프라이트는 오른쪽이 머리. 투명 여백을 뺀 오른쪽 끝(입)을 줄 끝 바늘에 맞춘다.
  const mouthFracCache = new Map();
  function fishMouthOffset(spr, sz) {
    if (!spr || !spr.width) return sz * 0.42;
    const key = spr.src || spr;
    let frac = mouthFracCache.get(key);
    if (frac == null) {
      frac = 0.92;
      try {
        const c = document.createElement('canvas');
        c.width = spr.width; c.height = spr.height;
        const g = c.getContext('2d');
        g.drawImage(spr, 0, 0);
        const data = g.getImageData(0, 0, c.width, c.height).data;
        let right = -1;
        for (let x = c.width - 1; x >= 0 && right < 0; x--) {
          for (let y = 0; y < c.height; y++) {
            if (data[(y * c.width + x) * 4 + 3] > 20) { right = x; break; }
          }
        }
        if (right >= 0) frac = (right + 1) / c.width;
      } catch (e) { frac = 0.92; }
      mouthFracCache.set(key, frac);
    }
    return (frac - 0.5) * sz;
  }

  function stepHookedFish(fight, dt, hookX, hookY, pullDir, fish) {
    const sz = fish.sil === 'large' ? 76 : fish.sil === 'small' ? 48 : 62;
    const sprNow = window.ICE_ASSETS && window.ICE_ASSETS.getFishCanvas ? window.ICE_ASSETS.getFishCanvas(fish) : null;
    const mouth = fishMouthOffset(sprNow, sz);
    let p = fight.tow;
    if (!p) p = fight.tow = { face: 1, ang: 0.12, vel: 0, prevHookY: hookY, prevHookX: hookX };
    const step = Math.min(0.05, Math.max(0.001, dt || 0.016));
    const wantFace = fight.state === 'dart_l' ? -1 : 1;
    p.face += (wantFace - p.face) * Math.min(1, step * 8);
    // 방향이 바뀔 때 0을 지나 반대쪽으로 넘어가게 한다. 중간에 납작하게 멈추지 않음.
    if (wantFace < 0 && p.face > 0 && p.face < 0.28) p.face = -0.28;
    else if (wantFace > 0 && p.face < 0 && p.face > -0.28) p.face = 0.28;
    else if (Math.abs(p.face) < 0.28) p.face = wantFace < 0 ? -0.28 : 0.28;

    const hookVy = (hookY - p.prevHookY) / step;
    const hookVx = (hookX - p.prevHookX) / step;
    p.prevHookY = hookY;
    p.prevHookX = hookX;

    const darting = fight.state === 'dart_l' || fight.state === 'dart_r';
    // 끌려 올라올 때는 머리가 위. 오른쪽을 보는 스프라이트는 -90도, 왼쪽이면 +90도.
    const headUp = (p.face < 0 ? 1 : -1) * (Math.PI / 2);
    let target = 0.14 + Math.sin(animTime * 3.1) * 0.06;
    if (darting) target = pullDir * 0.38;
    else if (fight.reeling) target = headUp + Math.sin(animTime * 4.2) * 0.08;
    else if (fight.state === 'angry') target = 0.06 + Math.sin(animTime * 12) * 0.14;
    else if (fight.state === 'groggy') target = 0.48 + Math.sin(animTime * 2.2) * 0.07;
    if (!fight.reeling || darting) {
      target += Math.max(-0.22, Math.min(0.32, hookVy * 0.0035));
      target += Math.max(-0.16, Math.min(0.16, -hookVx * 0.0025));
    }

    p.vel += (-36 * (p.ang - target) - 7.0 * p.vel) * step;
    p.ang += p.vel * step;
    const lim = (!darting && fight.reeling) ? 1.85 : 1.0;
    p.ang = Math.max(-lim, Math.min(lim, p.ang));

    const localX = -mouth * p.face;
    const cx = hookX + Math.cos(p.ang) * localX;
    const cy = hookY + Math.sin(p.ang) * localX;
    return { cx: cx, cy: cy, ang: p.ang, face: p.face };
  }

  function drawDartTriangle(x, y, dir) {
    // 째기 방향: 빨간 삼각형 세 개를 가로로 나란히, 물고기가 가는 쪽을 가리킴. 물고기 좌표를 따라 같이 움직임.
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(dir, 1);
    ctx.fillStyle = '#ef4444';
    for (let i = 0; i < 3; i++) {
      const ox = -i * 18;
      ctx.beginPath();
      ctx.moveTo(10 + ox, 0);
      ctx.lineTo(-6 + ox, -8);
      ctx.lineTo(-6 + ox, 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 그로기 끌림: 중력 + 줄 길이 제약. 구멍(위) 쪽으로 줄이 짧아지며 대각선으로 끌려온다
  function stepGroggyPhysics(fight, dt, hookX, hookY, baseX, baseY) {
    const anchorX = 180;
    const anchorY = 176;
    let p = fight.grogPhys;
    if (!p) {
      p = fight.grogPhys = { x: baseX + 34, y: baseY + 10, vx: 40, vy: 20, side: 1 };
    }
    const lineLen = Math.max(36, Math.hypot(hookX - anchorX, hookY - anchorY) + 18);
    // 중력
    p.vy += 210 * dt;
    // 끌림: 줄이 당기는 방향으로 약하게
    const dx = anchorX - p.x;
    const dy = anchorY - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    const pull = fight.reeling ? 70 : 28;
    p.vx += (dx / dist) * pull * dt;
    p.vy += (dy / dist) * pull * dt;
    // 옆으로 처지는 대각선 느낌
    p.vx += p.side * 70 * dt;
    p.vx *= Math.pow(0.12, dt);
    p.vy *= Math.pow(0.18, dt);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    // 줄 길이 제약
    const ddx = p.x - anchorX;
    const ddy = p.y - anchorY;
    const d = Math.hypot(ddx, ddy) || 1;
    if (d > lineLen) {
      p.x = anchorX + ddx / d * lineLen;
      p.y = anchorY + ddy / d * lineLen;
      const nx = ddx / d, ny = ddy / d;
      const vn = p.vx * nx + p.vy * ny;
      if (vn > 0) { p.vx -= vn * nx; p.vy -= vn * ny; }
    }
    p.x = Math.max(28, Math.min(332, p.x));
    p.y = Math.max(anchorY + 28, Math.min(330, p.y));
    const ang = Math.atan2(p.y - anchorY, p.x - anchorX) - Math.PI / 2;
    return { x: p.x, y: p.y, ang: Math.max(-0.9, Math.min(0.9, ang * 0.55)) };
  }

  function drawFightExpression(x, y, fight) {
    let bg = '#334155', fg = '#e2e8f0', txt = '😤 FIGHT';
    if (fight.state === 'angry') { bg = '#b91c1c'; fg = '#fef08a'; txt = '💢 BRACE!'; }
    else if (fight.state === 'groggy') { return; }
    else if (fight.state === 'dart_l' || fight.state === 'dart_r') { bg = '#334155'; fg = '#e2e8f0'; txt = '😤 FIGHT'; }
    drawPixelBadge(Math.max(16, Math.min(W - 108, x - 44)), Math.max(184, y - 10), txt, bg, fg, 92);
  }

  function drawPixelBadge(x, y, text, bg, fg, w = 44) {
    ctx.fillStyle = '#1e1610';
    ctx.fillRect(x - 2, y - 2, w + 4, 18);
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = fg;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, x + w / 2, y + 10);
  }


  // ===== 5. 포획 랜딩 연출 (v3 기반 + 월척·보스 고정 길이 C자 휨·낮은 손·큰 구멍·보스 붉은 테두리/후광) =====
  const LAND_GRIPS = {
    idle:        [70, 77],
    pull_mild:   [72, 69],
    pull_hard:   [72, 74],
    heave_up:    [82, 39],
    catch_happy: [77, 68]
  };
  const LAND_CFG = {
    normal: { total: 1.80, tPull: 0.25, tHard: 99.0, tEmerge: 0.65, snapDur: 0.22, tHappy: 0.95, bendMax: 0.28, apex: 102, wag: 2.2, shake: 0.0 },
    // 희귀·월척·대물: 일반의 1.5배 느리게 (2.70 / 1.80)
    big:    { total: 2.70, tPull: 0.30, tHard: 0.62, tEmerge: 1.30, snapDur: 0.40, tHappy: 1.78, bendMax: 1.00, apex: 112, wag: 3.4, shake: 1.0 },
    // 보스: 일반의 2배 이상 느리게 (3.80 / 1.80 ≈ 2.11)
    boss:   { total: 3.80, tPull: 0.36, tHard: 0.78, tEmerge: 2.05, snapDur: 0.52, tHappy: 2.70, bendMax: 1.14, apex: 120, wag: 4.4, shake: 2.0 }
  };
  const bossOutlineCache = new WeakMap();

  function getBossRedOutlinedFish(spr) {
    if (!spr || !spr.width || !spr.height) return spr;
    const cached = bossOutlineCache.get(spr);
    if (cached) return cached;
    const pad = 2;
    const c = document.createElement('canvas');
    c.width = spr.width + pad * 2;
    c.height = spr.height + pad * 2;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const mask = document.createElement('canvas');
    mask.width = spr.width;
    mask.height = spr.height;
    const mg = mask.getContext('2d');
    mg.imageSmoothingEnabled = false;
    mg.drawImage(spr, 0, 0);
    mg.globalCompositeOperation = 'source-in';
    mg.fillStyle = '#dc2626';
    mg.fillRect(0, 0, mask.width, mask.height);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx === 0 && dy === 0) continue;
        if (Math.abs(dx) + Math.abs(dy) <= 3) {
          g.drawImage(mask, pad + dx, pad + dy);
        }
      }
    }
    g.drawImage(spr, pad, pad);
    bossOutlineCache.set(spr, c);
    return c;
  }

  function computeLandingRodPts(gx, gy, bend, liftUp, vibDeg) {
    const ROD_LEN = 76;
    const N = 38;
    const ds = ROD_LEN / N;
    let theta0Deg, dthetaDeg, power;
    if (bend >= 0) {
      const u = Math.max(0, Math.min(1.2, bend));
      const k = Math.min(1, u);
      const baseAngle = -38 - 14 * Math.max(0, Math.min(1, liftUp));
      theta0Deg = baseAngle + (-62 - baseAngle) * k + vibDeg * 0.25;
      dthetaDeg = 116 * u + vibDeg * 1.1;
      power = 1.12;
    } else {
      const k = -bend;
      theta0Deg = -38 - 14 * Math.max(0, Math.min(1, liftUp)) - 5 * k;
      dthetaDeg = -14 * k;
      power = 1.25;
    }
    const th0 = (theta0Deg * Math.PI) / 180;
    const dth = (dthetaDeg * Math.PI) / 180;
    const pts = [[gx, gy]];
    let x = gx, y = gy;
    for (let i = 0; i < N; i++) {
      const frac = (i + 0.5) / N;
      const th = th0 + dth * Math.pow(frac, power);
      x += ds * Math.cos(th);
      y += ds * Math.sin(th);
      pts.push([x, y]);
    }
    return pts;
  }

  // v0.5.2 랜딩 낚싯대: 장착 낚싯대(r1~r8)·릴(rl1~rl8) 반영, 그립·릴·테이퍼 블랭크·가이드·톱가이드
  const LAND_ROD_PAL = {
    1: { dark: '#7a4824', main: '#d6a84e', hi: '#f0ce78', grip: '#6b3f1e', gripHi: '#9a6432', wrap: '#5c3a1c' },
    2: { dark: '#465c40', main: '#e8d678', hi: '#faf0b4', grip: '#3a4a34', gripHi: '#5e7856', wrap: '#2c3a28' },
    3: { dark: '#1c1c20', main: '#3a3e46', hi: '#969aa2', grip: '#23252b', gripHi: '#4a4e58', wrap: '#141418' },
    4: { dark: '#3e4a5c', main: '#96a8ba', hi: '#d6e2ec', grip: '#2c3442', gripHi: '#56647a', wrap: '#232a36' },
    5: { dark: '#244878', main: '#569cd6', hi: '#b0dcf6', grip: '#1c3458', gripHi: '#3a6aa0', wrap: '#162a48' },
    6: { dark: '#7896b0', main: '#dcecf6', hi: '#ffffff', grip: '#4a6278', gripHi: '#8fb0c8', wrap: '#3a4e60' },
    7: { dark: '#1c6078', main: '#5ccedc', hi: '#bef6fa', grip: '#164a5e', gripHi: '#3a9ab0', wrap: '#103a4a' },
    8: { dark: '#48246e', main: '#9c5cce', hi: '#78e6b0', grip: '#341a50', gripHi: '#6e3e9a', wrap: '#28143e' }
  };
  const LAND_REEL_PAL = {
    1: { main: '#b07a3a', dark: '#5c3a1c', hi: '#d6a860', knob: '#c44034' },
    2: { main: '#d6c460', dark: '#786e30', hi: '#f0e496', knob: '#c44034' },
    3: { main: '#343840', dark: '#18181c', hi: '#6e747e', knob: '#c44034' },
    4: { main: '#92a4b8', dark: '#465466', hi: '#d6e2ec', knob: '#c44034' },
    5: { main: '#4892ce', dark: '#204676', hi: '#a0d6f2', knob: '#c44034' },
    6: { main: '#d6e8f4', dark: '#789cb8', hi: '#ffffff', knob: '#c44034' },
    7: { main: '#4ec4d6', dark: '#1c647c', hi: '#baf4f8', knob: '#c44034' },
    8: { main: '#9656c6', dark: '#46246c', hi: '#7ee2b0', knob: '#7ee2b0' }
  };
  function gearTierOf(id, fallback) {
    const n = parseInt(String(id || '').replace(/\D/g, ''), 10);
    return Math.min(8, Math.max(1, n || fallback || 1));
  }

  const LAND_ROD_SPR = {};
  (function loadLandRodSprites() {
    for (let i = 1; i <= 8; i++) {
      const im = new Image();
      im.src = 'assets/rods/rod_land_r' + i + '.png?v=0.5.3';
      LAND_ROD_SPR['r' + i] = im;
    }
  })();

  // 랜딩: 릴·가이드 없이 장착 낚싯대 본체만 곡선을 따라 그린다. 낚싯줄은 호출부에서 팁부터 그린다.
  function drawLandingRod(pts, st, t) {
    if (!pts || pts.length < 2) return;
    st = st || {};
    const tier = gearTierOf(st.rodId, 1);
    const im = LAND_ROD_SPR['r' + tier];
    if (!im || !im.complete || !im.naturalWidth) return;

    const dx0 = pts[1][0] - pts[0][0];
    const dy0 = pts[1][1] - pts[0][1];
    const d0 = Math.hypot(dx0, dy0) || 1;
    const BUTT = 16;
    const all = [];
    for (let k = 3; k >= 1; k--) all.push([pts[0][0] - (dx0 / d0) * BUTT * k / 3, pts[0][1] - (dy0 / d0) * BUTT * k / 3]);
    for (const p of pts) all.push(p);

    const cum = [0];
    for (let i = 1; i < all.length; i++) cum.push(cum[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
    const total = cum[cum.length - 1] || 1;
    const at = (s) => {
      const d = Math.max(0, Math.min(1, s)) * total;
      let i = 1;
      while (i < cum.length - 1 && cum[i] < d) i++;
      const seg = (cum[i] - cum[i - 1]) || 1;
      const u = (d - cum[i - 1]) / seg;
      return {
        x: all[i - 1][0] + (all[i][0] - all[i - 1][0]) * u,
        y: all[i - 1][1] + (all[i][1] - all[i - 1][1]) * u,
        tx: (all[i][0] - all[i - 1][0]) / seg,
        ty: (all[i][1] - all[i - 1][1]) / seg
      };
    };

    const iw = im.naturalWidth;
    const ih = im.naturalHeight;
    const scale = total / ih;
    const rows = ih;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < rows; y++) {
      // 이미지 위 = 팁(s=1), 아래 = 버트(s=0)
      const s = 1 - (y + 0.5) / rows;
      const q = at(s);
      const rot = Math.atan2(q.tx, -q.ty);
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(rot);
      const dh = (total / rows) + 0.8;
      ctx.drawImage(im, 0, y, iw, 1, -iw * scale / 2, -dh / 2, iw * scale, dh);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLandingSweat(x, y, ph) {
    const sx = Math.round(x - ph * 10);
    const sy = Math.round(y - 6 * Math.sin(ph * Math.PI) + ph * 8);
    ctx.fillStyle = '#aae8ff';
    ctx.fillRect(sx + 1, sy, 2, 2);
    ctx.fillRect(sx, sy + 2, 4, 3);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(sx + 1, sy + 5, 2, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 1, sy + 2, 1, 1);
  }

  function renderHaul(dt, st, spot, haul) {
    if (!haul || !haul.fish) { renderAbove(dt, st, spot, null); return; }
    const grade = haul.grade || (haul.fish.type === 'boss' ? 'boss' : (haul.crown === 'gold' || haul.fish.type === 'hidden') ? 'big' : 'normal');
    const cfg = LAND_CFG[grade] || LAND_CFG.normal;
    const isBoss = haul.fish.type === 'boss';
    const isBigLike = grade === 'big' || grade === 'boss';
    const t = Math.max(0, Math.min(cfg.total, cfg.total - haul.timer));

    const pal = getSkyPalette(st.clockSec);
    const bg = window.ICE_ASSETS.getScene('bg_above_' + spot.id) || window.ICE_ASSETS.getScene('bg_above_spot1');
    const isDev = !!(window.ICE_STORAGE && typeof window.ICE_STORAGE.isDevMode === 'function' && window.ICE_STORAGE.isDevMode());
    const reqTier = (spot && spot.reqTent) || 1;
    const spotTier = isDev ? reqTier : Math.min(st.tentTier || 1, reqTier);

    ctx.save();
    const zoom = 1.32;
    const camX = 48;
    const camY = 122;
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    const singleLight = isSingleLightSpot(spot);
    const effNight = singleLight ? 0 : pal.nightAmt;
    if (bg) {
      ctx.imageSmoothingEnabled = false;
      if (singleLight) {
        ctx.drawImage(bg, 0, 0, W, BASE_H);
      } else {
        drawTimedBackground(bg, spot, st.clockSec, 0, 0, W, BASE_H);
        drawStars(effNight * 0.65, 165);
      }
    } else {
      drawPixelBands(0, 270, pal.top, pal.bot, 7);
      drawStars(effNight, 200);
      drawMountains(270, effNight, spot.theme);
      drawPixelBands(270, 270, 'rgb(156,216,244)', 'rgb(96,164,214)', 6);
    }

    drawSpotAnim(spot, st.clockSec);
    drawTent(spotTier, effNight, TENT_RECT.x, TENT_RECT.y);
    drawSideWarmth(spotTier, st.warmthBuffSec > 0, effNight, WARMTH_RECT.x, WARMTH_RECT.y, WARMTH_RECT.w, WARMTH_RECT.h, st.brazierFuelId);
    if (!spot.hasKimura) {
      drawSpotNpc(spot, npcRectFor(spot).x, npcRectFor(spot).y);
      if (spot && spot.id === 's1') drawHutBubble();
    }

    // 기존보다 조금 더 큰 얼음 구멍 (112x76)
    const holeCx = 236;
    const holeCy = 412;
    const holeW = 112;
    const holeH = 76;
    const holeIm = window.ICE_ASSETS.getObj('iceHole');
    if (holeIm) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(holeIm, Math.round(holeCx - holeW / 2), Math.round(holeCy - holeH / 2), holeW, holeH);
    } else {
      ctx.fillStyle = '#0f2848';
      ctx.beginPath();
      ctx.ellipse(holeCx, holeCy, 42, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 와와 포즈·위치·휨 계산 (월척/희귀/보스는 구멍 쪽에 더 바짝 붙임)
    const wawaBaseX = isBigLike ? 104 : 84;
    const wawaBaseY = 306;
    let pose = 'idle';
    let bend = 0;
    let liftUp = 0;
    let wxOff = 0, wyOff = 0, vibX = 0, vibY = 0, vibDeg = 0;
    let sweatOn = false;

    const easeOut = (u) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
    const easeInOut = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };

    if (t < cfg.tPull) {
      pose = 'idle';
      bend = 0.04 * Math.sin(t * 8);
    } else if (t < cfg.tEmerge) {
      const tp = t - cfg.tPull;
      const pullDur = cfg.tEmerge - cfg.tPull;
      const u = tp / pullDur;
      pose = t < cfg.tHard ? 'pull_mild' : 'pull_hard';
      bend = cfg.bendMax * easeOut(Math.min(1, u * 1.18));
      wxOff = -4 * easeOut(u);
      if (isBigLike && t >= cfg.tHard) {
        sweatOn = true;
        const sh = cfg.shake * (0.55 + 0.45 * u);
        vibX = Math.sin(t * 48) * sh;
        vibY = Math.cos(t * 56) * sh * 0.55;
        vibDeg = Math.sin(t * 42) * (grade === 'boss' ? 4.2 : 2.6);
      }
    } else if (t < cfg.tEmerge + cfg.snapDur) {
      const u = (t - cfg.tEmerge) / cfg.snapDur;
      // 일반은 손 들어 올림(heave_up), 월척/희귀/보스는 손 안 들고 낮은 자세 유지
      pose = isBigLike ? 'pull_hard' : 'heave_up';
      bend = cfg.bendMax * (1 - easeOut(u)) - 0.14 * Math.sin(u * Math.PI);
      liftUp = easeOut(u);
      wxOff = -4 * (1 - u);
    } else if (t < cfg.tHappy) {
      const u = (t - (cfg.tEmerge + cfg.snapDur)) / Math.max(0.01, cfg.tHappy - (cfg.tEmerge + cfg.snapDur));
      pose = isBigLike ? 'catch_happy' : 'heave_up';
      bend = -0.06 * Math.sin(u * Math.PI * 2) * (1 - u);
      liftUp = 1.0 - 0.25 * u;
    } else {
      const th = t - cfg.tHappy;
      pose = 'catch_happy';
      bend = 0.03 * Math.sin(th * 6);
      liftUp = 0.72;
      wyOff = -Math.abs(Math.sin(th * 7.5)) * (grade === 'boss' ? 2.5 : 1.5);
    }

    const wx = Math.round(wawaBaseX + wxOff + vibX);
    const wy = Math.round(wawaBaseY + wyOff + vibY);

    ctx.fillStyle = 'rgba(14, 34, 62, 0.30)';
    ctx.beginPath();
    ctx.ellipse(wx + 56, wy + 106, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const poseKeyMap = {
      idle: 'wawaLandIdle',
      pull_mild: 'wawaLandPullMild',
      pull_hard: 'wawaLandPullHard',
      heave_up: 'wawaLandHeaveUp',
      catch_happy: 'wawaLandCatchHappy'
    };
    const wawaSpr = window.ICE_ASSETS.getChar(poseKeyMap[pose]) || window.ICE_ASSETS.getChar('wawaWinter');
    if (wawaSpr) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(wawaSpr, wx, wy, 112, 112);
    }

    if (sweatOn) {
      drawLandingSweat(wx + 38, wy + 26, (t * 2.2) % 1);
      if (isBoss) drawLandingSweat(wx + 32, wy + 34, (t * 2.2 + 0.5) % 1);
    }

    const gripOff = LAND_GRIPS[pose] || LAND_GRIPS.idle;
    const gx = wx + gripOff[0];
    const gy = wy + gripOff[1];
    const rodPts = computeLandingRodPts(gx, gy, bend, liftUp, vibDeg);
    drawLandingRod(rodPts, st, t);
    const tip = rodPts[rodPts.length - 1];

    const fish = haul.fish;
    const rawFishSpr = window.ICE_ASSETS.getFishCanvas(fish);
    const fishSpr = isBoss ? getBossRedOutlinedFish(rawFishSpr) : rawFishSpr;
    const fishLen = isBoss ? 84 : grade === 'big' ? 62 : 44;

    // 구멍 속에서 머리부터 올라오게, 당기기 시작 직후부터 천천히 나온다.
    const emergeStart = cfg.tPull;
    const riseDur = Math.max(0.7, (cfg.tHappy - emergeStart) * 0.72);
    if (t < emergeStart) {
      ctx.strokeStyle = '#e8f6ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tip[0], tip[1]);
      ctx.lineTo(holeCx, holeCy + 2);
      ctx.stroke();

      const rph = (t * (isBoss ? 3.2 : 2.2)) % 1;
      ctx.save();
      ctx.globalAlpha = 0.7 * (1 - rph);
      ctx.strokeStyle = isBoss ? '#fca5a5' : '#bae6fd';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(holeCx, holeCy + 1, 10 + rph * 26, 4 + rph * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      const te = t - emergeStart;
      // 시작 때 머리가 구멍 안에 있게 중심을 더 아래에 둔다. 아래쪽은 구멍 밑으로 잘린다.
      const startY = holeCy + 12 + fishLen * 0.52;
      const hangMouthY = Math.max(tip[1] + 14, holeCy - cfg.apex - fishLen * 0.25);
      const hangCenterY = hangMouthY + fishLen * 0.44;
      const baseTargetX = holeCx - (isBigLike ? 26 : 18);

      // 물리엔진 느낌의 위로 달려 올라오기: 가속 튕김 -> 관성 오버슈트 -> 줄 탄성/진자 흔들림
      if (!haul._phys || t < haul._phys.tPrev - 0.05) {
        const drops = [];
        for (let k = 0; k < 14; k++) {
          const spread = ((k / 13) - 0.5) * 2;
          drops.push({
            x: holeCx + spread * 14,
            y: holeCy - 2,
            vx: spread * (38 + (k % 3) * 22),
            vy: -(115 + (k % 4) * 34),
            gold: grade === 'big' && k % 3 === 0,
            light: k % 2 === 0
          });
        }
        haul._phys = {
          x: holeCx,
          y: startY,
          vx: 0,
          vy: -(isBoss ? 255 : grade === 'big' ? 305 : 345),
          ang: 0,
          angV: (isBigLike ? 1.8 : 2.4),
          cleared: false,
          tPrev: t,
          drops
        };
      }
      const ph = haul._phys;
      const rawStep = Math.max(0, Math.min(0.05, t - ph.tPrev));
      ph.tPrev = t;
      const sub = 2;
      const hdt = rawStep / sub;
      for (let s = 0; s < sub && hdt > 0; s++) {
        // 1) 위로 가속 튕김 + 목표 높이에서 줄 탄성/중력 오버슈트 정착
        const dy = ph.y - hangCenterY;
        const rushBoost = (!ph.cleared && dy > 10) ? (isBoss ? -520 : -680) : 0;
        const kY = ph.cleared ? 54 : 38;
        const cY = ph.cleared ? 6.4 : 3.2;
        const ay = -kY * dy - cY * ph.vy + rushBoost + (ph.cleared ? 22 : 0);
        ph.vy += ay * hdt;
        ph.y += ph.vy * hdt;
        if (!ph.cleared && ph.y <= hangCenterY + 6) {
          ph.cleared = true;
          ph.vx -= isBigLike ? 52 : 68;
        }
        // 2) 구멍 빠져나온 뒤 와와 쪽으로 관성 진자 이동
        const outOfHole = ph.y < holeCy + 4;
        const tx = outOfHole ? baseTargetX : holeCx;
        const kX = outOfHole ? 24 : 90;
        const cX = outOfHole ? 3.8 : 12;
        const ax = -kX * (ph.x - tx) - cX * ph.vx + (outOfHole ? Math.sin(te * 7.5) * (isBigLike ? 16 : 11) : 0);
        ph.vx += ax * hdt;
        ph.x += ph.vx * hdt;
        // 3) 머리는 위(-90도)를 유지하되, 가로 관성 + 펄떡임 토크로 자연스럽게 흔들림
        const thrash = Math.sin(te * 18) * (isBoss ? 12 : 9.5) * Math.exp(-te * 0.45);
        const tiltTarget = Math.max(-0.26, Math.min(0.26, -ph.vx * 0.0042));
        const angA = -48 * (ph.ang - tiltTarget) - 5.6 * ph.angV + thrash;
        ph.angV += angA * hdt;
        ph.ang = Math.max(-0.36, Math.min(0.36, ph.ang + ph.angV * hdt));
        // 4) 포물선 물방울 물리
        for (let k = 0; k < ph.drops.length; k++) {
          const d = ph.drops[k];
          d.vy += 420 * hdt;
          d.x += d.vx * hdt;
          d.y += d.vy * hdt;
        }
      }

      const riseU = Math.max(0, Math.min(1, (startY - ph.y) / Math.max(1, startY - hangCenterY)));
      const fishCx = ph.x;
      const fishCy = ph.y;
      const headRot = -Math.PI / 2 + ph.ang;
      const mouthX = fishCx + Math.cos(headRot) * (fishLen * 0.44);
      const mouthY = fishCy + Math.sin(headRot) * (fishLen * 0.44);

      if (te < 0.78) {
        const sp = te / 0.78;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - sp);
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(holeCx, holeCy, 16 + sp * 40, 7 + sp * 16, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < ph.drops.length; k++) {
          const d = ph.drops[k];
          if (d.y > holeCy + 14) continue;
          ctx.fillStyle = d.gold ? '#fde047' : (d.light ? '#ffffff' : '#7dd3fc');
          ctx.fillRect(Math.round(d.x), Math.round(d.y), 3, 3);
        }
        ctx.restore();
      }

      // 팽팽한 줄(살짝 관성 휨 포함)을 입 위치에 연결
      const lineEndX = mouthY < holeCy ? mouthX : holeCx;
      const lineEndY = mouthY < holeCy ? mouthY : holeCy + 2;
      const lineMidX = (tip[0] + lineEndX) * 0.5 + ph.vx * 0.035;
      const lineMidY = (tip[1] + lineEndY) * 0.5 + Math.max(0, -ph.vy * 0.02);
      ctx.strokeStyle = '#e8f6ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tip[0], tip[1]);
      ctx.quadraticCurveTo(lineMidX, lineMidY, lineEndX, lineEndY);
      ctx.stroke();

      if (isBoss) {
        const pulse = 0.88 + 0.12 * Math.sin(t * 14);
        const rad = 36 * pulse;
        ctx.save();
        [[1.0, 0.16], [0.72, 0.28], [0.46, 0.42]].forEach(([k, a]) => {
          ctx.globalAlpha = a * riseU;
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(fishCx, fishCy, rad * k, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(camX, camY, W / zoom, (holeCy + 10) - camY);
      ctx.clip();
      ctx.translate(fishCx, fishCy);
      ctx.rotate(headRot);
      ctx.scale(1, -1);
      ctx.imageSmoothingEnabled = false;
      const asp = (fishSpr.height || 1) / (fishSpr.width || 1);
      const dw = fishLen;
      const dh = Math.max(18, Math.round(fishLen * asp));
      ctx.drawImage(fishSpr, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }

    // 등급별 랜딩 이펙트
    if (t >= cfg.tEmerge) {
      const te = t - cfg.tEmerge;
      if (grade === 'normal' && te < 0.45) {
        ctx.fillStyle = '#e0f2fe';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('·', holeCx, holeCy - 18 - te * 30);
      } else if (grade === 'big') {
        for (let k = 0; k < 8; k++) {
          const ang = animTime * 2.4 + k * (Math.PI * 2 / 8);
          const rr = 28 + (k % 3) * 8;
          const sx = Math.round(holeCx - 18 + Math.cos(ang) * rr);
          const sy = Math.round(holeCy - 70 + Math.sin(ang) * rr * 0.7);
          ctx.fillStyle = k % 2 ? '#fde047' : '#fff7ae';
          ctx.fillRect(sx, sy, 3, 3);
        }
      } else if (grade === 'boss') {
        for (let k = 0; k < 10; k++) {
          const ang = -animTime * 1.8 + k * (Math.PI * 2 / 10);
          const rr = 40 + Math.sin(animTime * 6 + k) * 6;
          const sx = Math.round(holeCx - 20 + Math.cos(ang) * rr);
          const sy = Math.round(holeCy - 78 + Math.sin(ang) * rr * 0.65);
          ctx.fillStyle = k % 2 ? '#ef4444' : '#fca5a5';
          ctx.fillRect(sx, sy, 4, 4);
        }
      }
    }

    ctx.restore();

    const windMult = (spot && spot.order >= 4 && spot.order <= 9) ? 2.1 : 1.0;
    drawSnowAndParticles(dt, H, windMult);

    const I = window.ICE_I18N;
    const msg = I ? I.t('haulSuccess') : 'HAULING UP!!';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1b120c';
    ctx.strokeText(msg, W / 2, 168);
    ctx.fillStyle = isBoss ? '#fca5a5' : '#fde047';
    ctx.fillText(msg, W / 2, 168);
  }

  function render(dt, engineState) {
    if (!ctx) return;
    animTime += dt;
    ctx.save();
    paintViewPads(engineState.screen, engineState.spot, (engineState.st && typeof engineState.st.clockSec === "number") ? engineState.st.clockSec : (engineState.clockSec || 0));
    ctx.translate(0, topPad);
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      const dx = Math.round((Math.random() * 2 - 1) * shakeAmp);
      const dy = Math.round((Math.random() * 2 - 1) * shakeAmp);
      ctx.translate(dx, dy);
      if (shakeTime === 0) shakeAmp = 0;
    }

    const { screen, st, spot, ib, uw, fight, iceFx, haul } = engineState;
    npcView = engineState.npcView || null;
    if (screen === 'title') renderTitle(dt);
    else if (screen === 'above') renderAbove(dt, st, spot, iceFx);
    else if (screen === 'ice_break') renderIceBreak(dt, st, spot, ib, iceFx);
    else if (screen === 'underwater') renderUnderwater(dt, st, spot, uw, fight);
    else if (screen === 'haul') renderHaul(dt, st, spot, haul);

    ctx.restore();
  }

  return {
    init, render, triggerShake, spawnParticles, spawnFloatText, triggerSkillBanner, setViewHeight,
    TENT_RECT, tentRectFor, holeRectFor, KIMURA_RECT, NPC_RECT, npcRectFor, HOLE_RECT, HUT_RECT, WARMTH_RECT, W,
    get H() { return H; },
    get topPad() { return topPad; },
    get botPad() { return botPad; },
    BASE_H
  };
})();
