/* ==========================================================================
   《와와의 얼음낚시》 모던 픽셀아트 캔버스 렌더러 (논리 해상도 360x540, nearest-neighbor)
   - 타이틀 / 얼음 위 대기 / 2단 얼음 깨기 / 1:2 수중 단면(삼각 광원 없음) / 4표정 힘겨루기
   - 15분 스타듀밸리식 낮->노을->밤->새벽 부드러운 색감 블렌딩
   ========================================================================== */
window.ICE_RENDERER = (function () {
  const W = 360;
  const H = 540;
  let canvas, ctx;

  // 눈송이 & 수중 기포 & 파편 파티클
  const snow = Array.from({ length: 48 }, () => ({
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
  let shakeTime = 0;
  let shakeAmp = 0;
  let animTime = 0;

  // 텐트 클릭 히트박스 (논리 좌표)
  const TENT_RECT = { x: 24, y: 248, w: 92, h: 72 };
  const KIMURA_RECT = { x: 256, y: 252, w: 72, h: 86 };

  function init(canvasEl) {
    canvas = canvasEl;
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  function triggerShake(amp = 4, sec = 0.22) {
    shakeAmp = Math.max(shakeAmp, amp);
    shakeTime = Math.max(shakeTime, sec);
  }

  function spawnParticles(x, y, color, count = 14, speed = 110) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.75);
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 35,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        size: Math.random() < 0.5 ? 3 : 5,
        color
      });
    }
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
      return {
        top: lerpRGB(dayTop, sunTop, t),
        bot: lerpRGB(dayBot, sunBot, t),
        nightAmt: t * 0.25
      };
    }
    if (clockSec < C.PHASE_SUNSET_END) {
      const t = (clockSec - C.PHASE_DAY_END) / (C.PHASE_SUNSET_END - C.PHASE_DAY_END);
      return {
        top: lerpRGB(sunTop, ngtTop, t),
        bot: lerpRGB(sunBot, ngtBot, t),
        nightAmt: 0.25 + t * 0.75
      };
    }
    if (clockSec < C.PHASE_NIGHT_END) {
      return {
        top: `rgb(${ngtTop.join(',')})`,
        bot: `rgb(${ngtBot.join(',')})`,
        nightAmt: 1.0
      };
    }
    const t = (clockSec - C.PHASE_NIGHT_END) / (C.DAY_TOTAL_SEC - C.PHASE_NIGHT_END);
    return {
      top: lerpRGB(dwnTop, dayTop, t),
      bot: lerpRGB(dwnBot, dayBot, t),
      nightAmt: Math.max(0, 1 - t * 1.1)
    };
  }

  function drawPixelBands(y0, h, colTop, colBot, bands = 6) {
    // 2~3단/계단형 픽셀 밴드 배경 (에어브러시 부드러운 그라데이션 방지)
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
    // 원경 산맥 (픽셀 계단형)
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
    // 중경 언덕/빙벽
    ctx.fillStyle = colMid;
    ctx.fillRect(0, yBase - 14, W, 16);
    if (theme === 'cave') {
      // 얼음 동굴 천장 고드름
      ctx.fillStyle = '#1b3048';
      ctx.fillRect(0, 0, W, 44);
      for (let x = 10; x < W; x += 28) {
        const h = 14 + ((x * 13) % 24);
        ctx.fillStyle = '#5a94ba';
        ctx.fillRect(x, 42, 8, h);
        ctx.fillStyle = '#9ed8f4';
        ctx.fillRect(x + 2, 42, 3, h - 4);
      }
    }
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

  function drawTent(tier, nightAmt, x, y) {
    const colors = [
      ['#8c6244', '#b88862'], // T1 낡은 천막
      ['#3b78a8', '#68a4d4'], // T2 방풍 텐트
      ['#c8523c', '#eb8064'], // T3 돔 텐트
      ['#a8d4ec', '#e8f6ff'], // T4 이글루
      ['#c88438', '#f2be68']  // T5 호화 극지 쉼터
    ];
    const [dark, light] = colors[Math.min(4, (tier || 1) - 1)];
    // 그림자
    ctx.fillStyle = 'rgba(20,30,48,0.28)';
    ctx.fillRect(x + 4, y + 58, 84, 10);
    // 외곽선 + 본체
    ctx.fillStyle = '#1e1610';
    ctx.fillRect(x + 8, y + 18, 76, 44);
    ctx.fillRect(x + 18, y + 8, 56, 12);
    ctx.fillStyle = light;
    ctx.fillRect(x + 10, y + 20, 72, 40);
    ctx.fillRect(x + 20, y + 10, 52, 12);
    ctx.fillStyle = dark;
    ctx.fillRect(x + 48, y + 20, 34, 40);
    // 입구 + 밤 랜턴 불빛
    ctx.fillStyle = nightAmt > 0.35 ? '#ffb844' : '#2c221c';
    ctx.fillRect(x + 34, y + 34, 22, 26);
    if (nightAmt > 0.35) {
      ctx.fillStyle = 'rgba(255, 200, 96, 0.25)';
      ctx.fillRect(x + 20, y + 56, 52, 14);
    }
    // 작은 픽셀 깃발
    ctx.fillStyle = '#1e1610';
    ctx.fillRect(x + 44, y - 2, 2, 12);
    ctx.fillStyle = '#e04838';
    ctx.fillRect(x + 46, y - 1, 10, 6);
  }

  function drawWawa(x, y, scale = 1, rodBend = 0) {
    const winterIm = window.ICE_ASSETS.getChar('wawaWinter');
    const im = winterIm || window.ICE_ASSETS.getChar('wawa');
    const bob = Math.round(Math.sin(animTime * 2.4) * 1.5);
    const drawW = Math.round((winterIm ? 96 : 52) * scale);
    const drawH = Math.round((winterIm ? 96 : 70) * scale);
    ctx.fillStyle = 'rgba(20,30,48,0.28)';
    ctx.fillRect(Math.round(x - drawW * 0.28), Math.round(y + drawH * 0.42), Math.round(drawW * 0.56), 6);
    if (im) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(im, Math.round(x - drawW / 2), Math.round(y - drawH / 2 + bob), drawW, drawH);
    } else {
      ctx.fillStyle = '#1e1610';
      ctx.fillRect(x - 16, y - 24 + bob, 32, 46);
      ctx.fillStyle = '#24201e';
      ctx.fillRect(x - 14, y - 22 + bob, 28, 42);
      ctx.fillStyle = '#f0c890';
      ctx.fillRect(x - 9, y - 6 + bob, 18, 12);
      ctx.fillRect(x - 7, y - 14 + bob, 4, 3);
      ctx.fillRect(x + 3, y - 14 + bob, 4, 3);
    }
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
    if (!winterIm && rodBend >= 0) {
      ctx.fillStyle = '#5e3c20';
      ctx.fillRect(x + 14, y - 6 + bob, 4, 4);
      ctx.strokeStyle = '#7c4c26';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 16, y - 4 + bob);
      ctx.quadraticCurveTo(x + 48, y - 34 + rodBend * 20, x + 64, y - 18 + rodBend * 36);
      ctx.stroke();
    } else if (winterIm && rodBend > 0.08) {
      const tipX = Math.round(x + drawW * 0.42);
      const tipY = Math.round(y - drawH * 0.05 + bob);
      ctx.strokeStyle = '#7c4c26';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tipX - 8, tipY + 6);
      ctx.quadraticCurveTo(tipX + 10, tipY - 8 + rodBend * 14, tipX + 18, tipY + rodBend * 22);
      ctx.stroke();
    }
  }

  function drawKimura(x, y) {
    const im = window.ICE_ASSETS.getChar('kimura');
    ctx.fillStyle = 'rgba(20,30,48,0.32)';
    ctx.fillRect(x + 6, y + 66, 56, 8);
    if (im) {
      // 픽셀 프레임 배지 느낌으로 깔끔하게 배치
      ctx.fillStyle = '#1e1610';
      ctx.fillRect(x + 8, y + 6, 52, 66);
      ctx.drawImage(im, x + 10, y + 8, 48, 62);
    } else {
      ctx.fillStyle = '#1e1610';
      ctx.fillRect(x + 16, y + 16, 36, 54);
    }
    // 담배 연기 픽셀
    const sm = (animTime * 1.1) % 1;
    ctx.save();
    ctx.globalAlpha = 1 - sm;
    ctx.fillStyle = '#dce4ec';
    ctx.fillRect(Math.round(x + 16 - sm * 8), Math.round(y + 22 - sm * 20), 4, 4);
    ctx.fillRect(Math.round(x + 12 - sm * 10), Math.round(y + 14 - sm * 24), 5, 4);
    ctx.restore();
  }

  function drawSnowAndParticles(dt, clipH = H) {
    ctx.fillStyle = '#ffffff';
    for (const s of snow) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.y > clipH) { s.y = -4; s.x = Math.random() * W; }
      if (s.x < -4) s.x = W + 2;
      if (s.y < clipH) ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
  }

  function drawTimeTint(clockSec, maxH) {
    const t = ((clockSec % 900) + 900) % 900 / 900;
    ctx.save();
    if (t >= 0.36 && t < 0.56) {
      const k = 1 - Math.abs((t - 0.46) / 0.10);
      ctx.fillStyle = `rgba(235, 118, 68, ${(0.24 * k).toFixed(3)})`;
      ctx.fillRect(0, 0, W, maxH);
    } else if (t >= 0.56 && t < 0.90) {
      const edge = t < 0.64 ? (t - 0.56) / 0.08 : t > 0.82 ? (0.90 - t) / 0.08 : 1;
      ctx.fillStyle = `rgba(12, 26, 62, ${(0.46 * edge).toFixed(3)})`;
      ctx.fillRect(0, 0, W, maxH);
    } else if (t >= 0.90) {
      const k = 1 - (t - 0.90) / 0.10;
      ctx.fillStyle = `rgba(56, 46, 102, ${(0.26 * k).toFixed(3)})`;
      ctx.fillRect(0, 0, W, maxH);
    }
    ctx.restore();
  }

  // ===== 1. A급 도트 타이틀 화면 =====
  function renderTitle(dt) {
    const bg = window.ICE_ASSETS.getScene('bg_title');
    if (bg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bg, 0, 0, W, H);
      drawWawa(164, 392, 0.96, 0);
    } else {
      const pal = { top: 'rgb(28,54,96)', bot: 'rgb(112,174,218)', nightAmt: 0.55 };
      drawPixelBands(0, 290, pal.top, pal.bot, 8);
      drawStars(0.65, 210);
      drawMountains(285, 0.45, 'glacier');
      drawPixelBands(285, 255, 'rgb(186,226,246)', 'rgb(120,174,210)', 6);
      drawTent(3, 0.6, 30, 268);
      drawWawa(164, 362, 1.0, 0);
    }
    drawSnowAndParticles(dt, H);
  }

  // ===== 2. 얼음 위 대기 화면 (Above-Ice) =====
  function renderAbove(dt, st, spot) {
    const pal = getSkyPalette(st.clockSec);
    const bg = window.ICE_ASSETS.getScene('bg_above_spot1');
    if (bg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bg, 0, 0, W, H);
      drawTimeTint(st.clockSec, H);
      drawStars(pal.nightAmt, 200);
    } else {
      drawPixelBands(0, 270, pal.top, pal.bot, 7);
      drawStars(pal.nightAmt, 200);
      drawMountains(270, pal.nightAmt, spot.theme);
      const iceTop = pal.nightAmt > 0.6 ? 'rgb(112,148,186)' : 'rgb(208,236,252)';
      const iceBot = pal.nightAmt > 0.6 ? 'rgb(74,106,144)'  : 'rgb(144,196,232)';
      drawPixelBands(270, 270, iceTop, iceBot, 6);
      ctx.fillStyle = pal.nightAmt > 0.6 ? '#8eb4d8' : '#f4fbff';
      ctx.fillRect(0, 270, W, 5);
    }

    // 텐트 베이스캠프 (클릭 가능)
    drawTent(st.tentTier, pal.nightAmt, TENT_RECT.x, TENT_RECT.y);

    // S11~S12 기무라 상주
    if (spot.hasKimura) {
      drawKimura(KIMURA_RECT.x, KIMURA_RECT.y);
    }

    // 얼음 구멍 상태
    if (st.holeOpen) {
      ctx.fillStyle = '#1b3554';
      ctx.fillRect(184, 394, 68, 24);
      ctx.fillStyle = '#3c7eb0';
      ctx.fillRect(188, 398, 60, 16);
      const rip = Math.round(Math.sin(animTime * 4) * 3);
      ctx.fillStyle = '#98daf8';
      ctx.fillRect(202 + rip, 404, 24, 3);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(190, 398, 56, 16);
      ctx.strokeStyle = '#6ba2c8';
      ctx.lineWidth = 2;
      ctx.strokeRect(190, 398, 56, 16);
    }

    drawWawa(158, 368, 1.15, st.holeOpen ? 0 : -1);
    drawSnowAndParticles(dt, H);
  }

  // ===== 3. 2단 타이밍 얼음 깨기 화면 =====
  function renderIceBreak(dt, st, spot, ib) {
    const pal = getSkyPalette(st.clockSec);
    drawPixelBands(0, 145, pal.top, pal.bot, 5);
    drawMountains(145, pal.nightAmt, spot.theme);

    // 얼음 단면 (중앙 145 ~ 370)
    ctx.fillStyle = '#c8ecfc';
    ctx.fillRect(0, 145, W, 225);
    ctx.fillStyle = '#9cd4f0';
    ctx.fillRect(0, 210, W, 160);
    ctx.fillStyle = '#72b4da';
    ctx.fillRect(0, 290, W, 80);

    // 하단 수중 (370 ~ 540) — 물고기 유영 미리보기
    drawPixelBands(370, 170, 'rgb(28,84,132)', 'rgb(14,40,74)', 5);
    for (let i = 0; i < 3; i++) {
      const fx = ((animTime * (28 + i * 11) + i * 130) % (W + 80)) - 40;
      const fy = 408 + i * 38;
      ctx.fillStyle = 'rgba(10, 24, 44, 0.55)';
      ctx.fillRect(Math.round(fx), fy, 36 + i * 8, 12);
      ctx.fillRect(Math.round(fx) - 8, fy + 2, 8, 8);
    }

    // 5단계 파쇄 구멍 단면
    const pct = 1 - Math.max(0, ib.remMm) / spot.mm;
    const stage = Math.min(5, Math.floor(pct * 5));
    const holeH = Math.round(pct * 210);
    ctx.fillStyle = '#1b3d60';
    ctx.fillRect(142, 152, 76, Math.max(12, holeH));
    // 픽셀 균열선
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let c = 0; c < stage; c++) {
      ctx.beginPath();
      ctx.moveTo(142 + (c % 2) * 76, 168 + c * 32);
      ctx.lineTo(142 + (c % 2 ? 98 : -22), 180 + c * 32);
      ctx.stroke();
    }

    // 중앙 가로 타이밍 바 (1단계: 노란 구간 크리티컬)
    const bx = 36, by = 188, bw = 248, bh = 22;
    ctx.fillStyle = '#1e1610';
    ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx, by, bw, bh);
    // 노란 크리 구간
    const czW = Math.round(bw * ib.critWidth);
    const czX = Math.round(bx + (bw - czW) / 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(czX, by, czW, bh);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(czX + Math.round(czW * 0.25), by, Math.round(czW * 0.5), bh);
    // 이동 커서 (공구 위치)
    const curX = Math.round(bx + ib.posX * (bw - 8));
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(curX, by - 6, 8, bh + 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(curX + 2, by - 4, 4, bh + 8);

    // 우측 세로 파워 게이지 (2단계)
    const px = 312, py = 164, pw = 24, ph = 186;
    ctx.fillStyle = '#1e1610';
    ctx.fillRect(px - 3, py - 3, pw + 6, ph + 6);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px, py, pw, ph);
    const fillH = Math.round(ib.posY * ph);
    ctx.fillStyle = ib.posY > 0.78 ? '#ef4444' : ib.posY > 0.45 ? '#f59e0b' : '#38bdf8';
    ctx.fillRect(px, py + ph - fillH, pw, fillH);

    // 남은 두께 텍스트 (픽셀 느낌)
    ctx.fillStyle = '#1e1610';
    ctx.fillRect(102, 114, 156, 26);
    ctx.fillStyle = '#fbe7bf';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`ICE: ${Math.max(0, Math.ceil(ib.remMm))} / ${spot.mm}mm (DEF ${spot.def})`, 180, 132);

    drawSnowAndParticles(dt, 160);
  }

  // ===== 4. 1:2 수중 단면 (입질 대기 & 4표정 힘겨루기) — 삼각 광원 없음! =====
  function renderUnderwater(dt, st, spot, uw, fight) {
    const splitY = 176; // 상단 1/3 (약 176px) : 하단 2/3 (364px)
    const pal = getSkyPalette(st.clockSec);
    const bgU = window.ICE_ASSETS.getScene('bg_underwater_spot1');
    if (bgU) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgU, 0, 0, W, H);
      drawTimeTint(st.clockSec, 132);
      drawStars(pal.nightAmt, 108);
    } else {
      drawPixelBands(0, 128, pal.top, pal.bot, 5);
      drawStars(pal.nightAmt, 110);
      drawMountains(128, pal.nightAmt, spot.theme);
      ctx.fillStyle = pal.nightAmt > 0.6 ? '#7ca4cc' : '#d8f0fc';
      ctx.fillRect(0, 128, W, 34);
      ctx.fillStyle = '#92c8e8';
      ctx.fillRect(0, 160, W, 16);
      ctx.fillStyle = '#5a9cc4';
      ctx.fillRect(0, 172, W, 6);
      ctx.fillStyle = '#1a4268';
      ctx.fillRect(156, 158, 48, 20);
      drawPixelBands(splitY, H - splitY, 'rgb(30,96,148)', 'rgb(10,32,62)', 9);
      ctx.fillStyle = '#0c2444';
      ctx.fillRect(0, H - 36, W, 36);
    }

    const bend = fight ? Math.min(1, fight.tension / 90 + (fight.reeling ? 0.25 : 0)) : (uw.biting ? 0.45 : 0);
    drawWawa(124, 112, 0.64, bend);

    // 기포
    ctx.fillStyle = 'rgba(180, 232, 255, 0.35)';
    for (const b of bubbles) {
      b.y += b.vy * dt;
      if (b.y < splitY + 8) { b.y = H - 20; b.x = 20 + Math.random() * (W - 40); }
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.r, b.r);
    }

    // 낚싯줄 & 바늘/미끼 (툭툭 입질 흔들림 + 확 물었을 때 강한 당김 반영)
    const pulling = fight && (fight.state === 'dart_l' || fight.state === 'dart_r');
    const pullT = pulling ? (fight.pullElapsed || 0) : 0;
    const twitchX = (!fight && uw.hookTwitch > 0) ? Math.sin(animTime * 46) * 4 * (uw.hookTwitch / 0.22) : 0;
    const chompX = (!fight && uw.biting) ? (uw.hookPullX || 0) + Math.sin(animTime * 34) * 5 : 0;
    const chompY = (!fight && uw.biting) ? (uw.hookPullY || 10) + Math.abs(Math.sin(animTime * 24)) * 5 : 0;
    const hookX = 180 + twitchX + chompX
      + (fight ? Math.sin(animTime * (pulling ? 22 : 14)) * (pulling ? 11 : 6) : 0)
      + (pulling ? (fight.state === 'dart_l' ? -1 : 1) * 6 : 0);
    const hookY = fight
      ? Math.round(splitY + 24 + (fight.distance / 100) * 280)
      : Math.min(H - 28, Math.round(uw.hookY + chompY + (uw.hookTwitch > 0 ? 3 : 0)));

    ctx.strokeStyle = fight && fight.tension > 75 ? '#ef4444' : (pulling || uw.biting) ? '#fde047' : '#e2f2ff';
    ctx.lineWidth = (pulling || uw.biting) ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(156, 110 + bend * 14);
    ctx.lineTo(180, splitY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();

    // 찌 (툭툭 시 살짝 까딱 / 확 물면 쑥 잠기며 번쩍!)
    const bobDip = uw.biting ? 9 + Math.round(Math.sin(animTime * 28) * 2) : (uw.hookTwitch > 0 ? 3 : 0);
    ctx.fillStyle = uw.biting ? '#ef4444' : '#f97316';
    ctx.fillRect(176, splitY - 6 + bobDip, 8, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(176, splitY - 6 + bobDip, 8, 5);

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

      for (const s of uw.silhouettes) {
        drawSilhouette(s, hookX, hookY);
      }
      ctx.fillStyle = uw.biting ? '#fde047' : '#f87171';
      ctx.fillRect(Math.round(hookX - 3), Math.round(hookY - 3), 6, 6);
      ctx.fillStyle = '#1b120c';
      ctx.fillRect(Math.round(hookX - 1), Math.round(hookY + 3), 2, 3);
      if (uw.biting) {
        // 수중 화면 중앙 상단: 큼직하고 선명한 HIT ! (KO/EN/JA 공통)
        const pulse = 1 + Math.sin(animTime * 16) * 0.06;
        const flash = Math.floor(animTime * 10) % 2 === 0;
        ctx.save();
        ctx.translate(180, splitY + 78);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#1b120c';
        ctx.fillRect(-92, -36, 184, 66);
        ctx.fillStyle = flash ? '#fde047' : '#fb923c';
        ctx.fillRect(-86, -30, 172, 54);
        ctx.fillStyle = '#1b120c';
        ctx.fillRect(-80, -24, 160, 42);
        ctx.font = 'bold 40px monospace';
        ctx.textAlign = 'center';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#1b120c';
        ctx.strokeText('HIT !', 3, 12);
        ctx.fillStyle = flash ? '#fff7ae' : '#fde047';
        ctx.fillText('HIT !', 0, 10);
        ctx.restore();
      }
      drawDepthGauge(uw);
    } else {
      // 힘겨루기: 걸린 물고기 + 4종 코믹 표정 말풍선!
      const fish = fight.fish;
      const pullDir = fight.state === 'dart_l' ? -1 : fight.state === 'dart_r' ? 1 : 0;
      const thrash = pulling ? Math.sin(animTime * 18) : 0;
      const fx = Math.round(hookX + pullDir * (42 + (pulling ? 8 + thrash * 7 : 0)));
      const fy = Math.round(hookY + 12 + (pulling ? Math.cos(animTime * 15) * 5 + 4 : 0));
      const spr = window.ICE_ASSETS.getFishCanvas(fish);
      const sz = fish.sil === 'large' ? 88 : fish.sil === 'small' ? 56 : 72;
      ctx.save();
      ctx.translate(fx, fy);
      if (fight.state === 'dart_l') ctx.scale(-1, 1);
      ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();

      // 4종 코믹 표정 아이콘/배지 (기세등등 / 화난 버티기 💢 / 째기 ⚡ / 그로기 @_@)
      drawFightExpression(fx, fy - sz / 2 - 14, fight);

      // 보스/히든 마크
      if (fish.type === 'boss') {
        drawPixelBadge(fx - 22, fy + sz / 2 + 4, 'BOSS', '#dc2626', '#ffffff');
      } else if (fish.type === 'hidden') {
        drawPixelBadge(fx - 22, fy + sz / 2 + 4, '✨', '#eab308', '#1e1610');
      }

      // 빼기 반격 방향 [◀] / [▶] + 반응 시간 바 (1초 / 2초 / 3초 구간, 입력 전까지 계속 깜빡임)
      if (pulling) {
        const PG = (window.ICE_BALANCE && window.ICE_BALANCE.FIGHT.PULL_GRADES) || { PERFECT_SEC: 1, NICE_SEC: 2, GOOD_SEC: 3 };
        const flash = Math.floor(animTime * 8) % 2 === 0;
        const late = pullT > PG.GOOD_SEC;
        ctx.fillStyle = '#1e1610';
        ctx.fillRect(72, splitY + 12, 216, 50);
        ctx.fillStyle = late ? '#7f1d1d' : flash ? '#facc15' : '#b45309';
        ctx.fillRect(74, splitY + 14, 212, 46);
        // 시간 바: 0~3초+ 를 채우고, 1초/2초 눈금 표시
        const bx = 82, bw = 196, by = splitY + 40;
        ctx.fillStyle = '#1e1610';
        ctx.fillRect(bx, by, bw, 10);
        const shown = Math.min(pullT, PG.GOOD_SEC + 1.0);
        const segs = [
          [0, PG.PERFECT_SEC, '#fde047'],
          [PG.PERFECT_SEC, PG.NICE_SEC, '#7dd3fc'],
          [PG.NICE_SEC, PG.GOOD_SEC, '#86efac'],
          [PG.GOOD_SEC, PG.GOOD_SEC + 1.0, '#ef4444']
        ];
        const scale = bw / (PG.GOOD_SEC + 1.0);
        for (const [s0, s1, col] of segs) {
          if (shown <= s0) break;
          ctx.fillStyle = col;
          ctx.fillRect(bx + Math.round(s0 * scale), by + 1, Math.max(1, Math.round((Math.min(shown, s1) - s0) * scale)), 8);
        }
        ctx.fillStyle = '#ffffff';
        for (const m of [PG.PERFECT_SEC, PG.NICE_SEC, PG.GOOD_SEC]) ctx.fillRect(bx + Math.round(m * scale), by, 1, 10);
        ctx.fillStyle = late ? '#fecaca' : '#1b120c';
        ctx.font = 'bold 15px monospace';
        ctx.textAlign = 'center';
        const isL = fight.state === 'dart_l';
        const cTxt = window.ICE_I18N ? window.ICE_I18N.t(isL ? 'counterLeft' : 'counterRight') : (isL ? '◀ COUNTER L' : 'COUNTER R ▶');
        ctx.fillText((isL ? '◀ ' : '') + cTxt + (isL ? '' : ' ▶'), 180, splitY + 34);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(pullT.toFixed(1) + 's', bx + bw + 0, splitY + 24);
      }

      // 판정 플로팅 텍스트
      if (fight.feedbackTimer > 0 && fight.feedbackText) {
        ctx.fillStyle = fight.feedbackColor || '#fde047';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(fight.feedbackText, 180, splitY + 86);
      }
    }

    drawSnowAndParticles(dt, splitY);
  }

  // 수심 게이지 (오른쪽): 멈춘 바늘 수심(m)과 현재 깊이 표시
  function drawDepthGauge(uw) {
    const D = (window.ICE_BALANCE && window.ICE_BALANCE.DEPTH) || { HOOK_TOP_Y: 194, HOOK_BOTTOM_Y: 492, MAX_DEPTH_M: 12 };
    const I = window.ICE_I18N;
    const gx = W - 26, gy0 = D.HOOK_TOP_Y, gy1 = D.HOOK_BOTTOM_Y;
    const ratio = Math.max(0, Math.min(1, (uw.hookY - gy0) / (gy1 - gy0)));
    ctx.fillStyle = 'rgba(8, 18, 34, 0.72)';
    ctx.fillRect(gx - 4, gy0 - 4, 14, gy1 - gy0 + 8);
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(gx, gy0, 6, gy1 - gy0);
    ctx.fillStyle = uw.linePhase === 'dropping' ? '#fde047' : '#38bdf8';
    ctx.fillRect(gx, gy0, 6, Math.round((gy1 - gy0) * ratio));
    // 눈금 (0 / 중간 / 최대)
    ctx.fillStyle = '#bae6fd';
    for (let k = 0; k <= 4; k++) ctx.fillRect(gx - 3, Math.round(gy0 + (gy1 - gy0) * k / 4), 3, 1);
    // 바늘 위치 마커
    const my = Math.round(gy0 + (gy1 - gy0) * ratio);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx - 6, my - 1, 16, 3);
    // 수심 숫자
    const m = (ratio * D.MAX_DEPTH_M).toFixed(1);
    const label = (I ? I.t('depthLabel') + ' ' : '') + m + (I ? I.t('depthUnit') : 'm');
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'right';
    const tw = Math.ceil(ctx.measureText(label).width) + 8;
    const ly = Math.max(gy0 + 12, Math.min(gy1 - 2, my + 4));
    ctx.fillStyle = 'rgba(8, 18, 34, 0.82)';
    ctx.fillRect(gx - 8 - tw, ly - 12, tw, 15);
    ctx.fillStyle = uw.linePhase === 'dropping' ? '#fde047' : '#e0f2fe';
    ctx.fillText(label, gx - 12, ly);
    // 멈춘 수심 가로 가이드선 (대기 중)
    if (uw.linePhase === 'waiting') {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      for (let x = 8; x < gx - 12 - tw; x += 10) ctx.fillRect(x, Math.round(uw.hookY), 5, 1);
    }
  }

  function drawSilhouette(s, hookX, hookY) {
    const w = s.sil === 'large' ? 68 : s.sil === 'weird' ? 54 : s.sil === 'mid' ? 46 : 30;
    const h = s.sil === 'large' ? 24 : s.sil === 'weird' ? 18 : s.sil === 'mid' ? 16 : 10;
    const isChomp = s.aiState === 'chomp';
    const isNibble = s.aiState === 'nibble';
    const x = isChomp ? Math.round((hookX || s.x) - s.dir * (w * 0.44)) : Math.round(s.x);
    const y = isChomp ? Math.round((hookY || s.y) + Math.sin(animTime * 34) * 3) : Math.round(s.y);
    ctx.save();
    ctx.translate(x, y);
    if (s.dir < 0) ctx.scale(-1, 1);
    if (isChomp) {
      ctx.rotate(Math.sin(animTime * 36) * 0.22);
    } else if (isNibble && s.nudgePulse > 0) {
      ctx.rotate(-0.08 * s.nudgePulse);
    }
    ctx.fillStyle = isChomp
      ? (s.fish.type === 'boss' ? 'rgba(130, 18, 32, 0.96)' : 'rgba(14, 38, 68, 0.94)')
      : s.fish.type === 'boss' ? 'rgba(90, 14, 24, 0.85)'
      : s.fish.type === 'hidden' ? 'rgba(40, 56, 92, 0.85)'
      : 'rgba(10, 24, 46, 0.72)';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    const wagSpeed = isChomp ? 34 : isNibble ? 14 : 8;
    const wagAmp = isChomp ? 6 : 3;
    const tailWag = Math.round(Math.sin(animTime * wagSpeed + s.y) * wagAmp);
    ctx.fillRect(-w / 2 - 10, -h / 2 + 2 + tailWag, 10, h - 4);
    ctx.fillRect(-4, -h / 2 - 4, 12, 4);
    if (isChomp) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(w / 2 - 2, -4, 6, 3);
      ctx.fillRect(w / 2 - 2, 2, 6, 3);
    } else if (isNibble && s.nudgePulse > 0.3) {
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(w / 2, -2, 4, 4);
    }
    ctx.fillStyle = isChomp ? '#fde047' : s.fish.type === 'boss' ? '#ef4444' : s.fish.type === 'hidden' ? '#fde047' : '#7dd3fc';
    ctx.fillRect(w / 2 - 8, -2, 3, 3);
    ctx.restore();

    if (s.fish.type === 'boss') {
      // 붉은 도트 BOSS 배지 (왕관 금지!)
      drawPixelBadge(x - 18, y - h / 2 - 16, 'BOSS', '#dc2626', '#ffffff');
    } else if (s.fish.type === 'hidden') {
      // ✨ 별빛 픽셀 반짝임
      const tw = Math.sin(animTime * 6 + x) > 0;
      ctx.fillStyle = tw ? '#fef08a' : '#facc15';
      ctx.fillRect(x - 12, y - h / 2 - 10, 4, 4);
      ctx.fillRect(x + 10, y - h / 2 - 6, 3, 3);
      ctx.fillRect(x, y - h / 2 - 14, 3, 3);
    }
  }

  function drawFightExpression(x, y, fight) {
    let bg = '#1e293b', fg = '#ffffff', txt = '😠';
    if (fight.state === 'angry') { bg = '#b91c1c'; fg = '#fef08a'; txt = '💢 BRACE!'; }
    else if (fight.state === 'groggy') { bg = '#0284c7'; fg = '#fef08a'; txt = '@_@ GROGGY'; }
    else if (fight.state === 'dart_l') { bg = '#d97706'; fg = '#ffffff'; txt = '⚡ ◀ DART'; }
    else if (fight.state === 'dart_r') { bg = '#d97706'; fg = '#ffffff'; txt = '⚡ DART ▶'; }
    else { bg = '#334155'; fg = '#e2e8f0'; txt = '😤 FIGHT'; }
    drawPixelBadge(Math.max(16, Math.min(W - 108, x - 44)), Math.max(184, y - 10), txt, bg, fg, 88);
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

  function render(dt, engineState) {
    if (!ctx) return;
    animTime += dt;
    ctx.save();
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      const dx = Math.round((Math.random() * 2 - 1) * shakeAmp);
      const dy = Math.round((Math.random() * 2 - 1) * shakeAmp);
      ctx.translate(dx, dy);
      if (shakeTime === 0) shakeAmp = 0;
    }

    const { screen, st, spot, ib, uw, fight } = engineState;
    if (screen === 'title') renderTitle(dt);
    else if (screen === 'above') renderAbove(dt, st, spot);
    else if (screen === 'ice_break') renderIceBreak(dt, st, spot, ib);
    else if (screen === 'underwater') renderUnderwater(dt, st, spot, uw, fight);

    ctx.restore();
  }

  return { init, render, triggerShake, spawnParticles, TENT_RECT, KIMURA_RECT, W, H };
})();
