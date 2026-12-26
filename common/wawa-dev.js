/* 와와게임즈 공통 개발자 모드 (DEV) — 일시정지 메뉴 안 DEV 버튼(window.WawaDev.open) · 비밀번호 4516 · 전 스테이지 해금 · 스테이지 바로가기
   일반 저장은 백업해 두고 DEV 모드를 끄면 그대로 되돌린다. 솔리테어는 제외. */
(function () {
  'use strict';
  var GAMES = {
    bungeoppang: { key: 'wawa_bungeoppang_save_v1', max: 30, coins: true, upMax: [10, 10, 10, 10] },
    burger:      { key: 'wawa_burger_save_v2',      max: 20, coins: true, upMax: [5, 5, 2, 5] },
    brick:       { key: 'wawa_brick_progress',      max: 50 },
    sacheonseong:{ key: 'wawa_sacheonseong_save_v1', max: 60 },
    sokoban:     { key: 'wawa_sokoban_v2',          max: 30 }
  };
  var m = location.pathname.match(/\/games\/([a-z0-9_-]+)\//i);
  var gid = m ? m[1].toLowerCase() : '';
  var G = GAMES[gid];
  if (!G) return;

  var ON_KEY = 'wawa_dev_on';
  var BK_PREFIX = 'wawa_dev_backup_';
  var JUMP_KEY = 'wawa_dev_jump';
  var PASS = '4516';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  // DEV 모드는 허브 상단바의 GM(inple) 전용 DEV ON/OFF 토글(localStorage wawa_gm_dev_mode)로만 켜진다.
  function gmDevOn() {
    try { return !!(window.WawaAccount && typeof window.WawaAccount.isDevMode === 'function' && window.WawaAccount.isDevMode()); } catch (e) { return false; }
  }
  function isOn() { return gmDevOn(); }

  // 이 게임의 일반 저장을 백업 (이미 백업이 있으면 유지)
  function backupGame(id) {
    var g = GAMES[id]; if (!g) return;
    var bk = BK_PREFIX + id;
    if (lsGet(bk) !== null) return;
    var raw = lsGet(g.key);
    lsSet(bk, JSON.stringify({ had: raw !== null, raw: raw }));
  }
  function restoreGame(id) {
    var g = GAMES[id]; if (!g) return;
    var bk = BK_PREFIX + id;
    var b = lsGet(bk);
    if (b === null) return;
    try {
      var o = JSON.parse(b);
      if (o && o.had) lsSet(g.key, o.raw); else lsDel(g.key);
    } catch (e) {}
    lsDel(bk);
  }
  function unlockAll() {
    var raw = lsGet(G.key);
    var obj = {};
    try { obj = raw ? JSON.parse(raw) : {}; } catch (e) { obj = {}; }
    if (!obj || typeof obj !== 'object') obj = {};
    obj.unlocked = G.max;
    if (gid === 'brick') obj.started = true;
    lsSet(G.key, JSON.stringify(obj));
  }

  // ---- 게임 스크립트가 저장을 읽기 전에 처리 ----
  ssDel(ON_KEY); // 예전 비밀번호 방식의 DEV 상태는 더 이상 쓰지 않는다
  var startedOn = isOn();
  if (startedOn) {
    backupGame(gid);
    unlockAll();
  } else {
    // DEV 모드가 아닌데 백업이 남아 있으면(탭 닫힘 등) 일반 저장으로 되돌린다
    for (var id in GAMES) restoreGame(id);
    ssDel(JUMP_KEY);
  }

  var pendingJump = isOn() ? parseInt(ssGet(JUMP_KEY) || '', 10) : NaN;
  ssDel(JUMP_KEY);

  // ---- 언어 ----
  var TXT = {
    ko: { title: '개발자 모드', prompt: '비밀번호를 입력하세요', ok: '확인', cancel: '취소', wrong: '비밀번호가 틀렸어요',
          panel: '개발자 모드 · 스테이지 바로가기', pick: '스테이지를 누르면 바로 시작해요', exit: '일반 모드로 돌아가기', close: '닫기',
          coins: '+99,999 코인', upmax: '업그레이드 Max', on: 'DEV ON', off: 'DEV' },
    en: { title: 'Developer Mode', prompt: 'Enter password', ok: 'OK', cancel: 'Cancel', wrong: 'Wrong password',
          panel: 'Developer Mode · Stage Jump', pick: 'Tap a stage to start it right away', exit: 'Exit DEV Mode', close: 'Close',
          coins: '+99,999 Coins', upmax: 'Upgrades Max', on: 'DEV ON', off: 'DEV' },
    ja: { title: '開発者モード', prompt: 'パスワードを入力してください', ok: 'OK', cancel: 'キャンセル', wrong: 'パスワードが違います',
          panel: '開発者モード · ステージ選択', pick: 'ステージをタップするとすぐ始まります', exit: '通常モードに戻る', close: '閉じる',
          coins: '+99,999 コイン', upmax: 'アップグレード Max', on: 'DEV ON', off: 'DEV' }
  };
  function lang() {
    var l = '';
    try { l = (new URLSearchParams(location.search).get('lang') || '').toLowerCase(); } catch (e) {}
    if (!TXT[l]) l = (lsGet('wawa_lang') || '').toLowerCase();
    return TXT[l] ? l : 'ko';
  }
  function T(k) { return TXT[lang()][k]; }

  // ---- 스테이지 시작 (각 게임의 디버그 훅 사용) ----
  function startStage(n) {
    try {
      if (gid === 'bungeoppang' && window.__BUNGEO_DEBUG) { window.__BUNGEO_DEBUG.startStage(n, true); return true; }
      if (gid === 'burger' && window.__BURGER_DEBUG) { window.__BURGER_DEBUG.startStage(n, true); return true; }
      if (gid === 'sacheonseong' && window.__SACHEON_DEBUG) { window.__SACHEON_DEBUG.startStage(n); return true; }
      if (gid === 'brick' && window.__wawa) {
        var S = window.__wawa.S;
        S.paused = false; S.confirmReset = false;
        S.score = 0; S.lives = 3; S.parts = []; S.floats = []; S.caught = [];
        window.__wawa.loadStage(n - 1); return true;
      }
      if (gid === 'sokoban' && window.__sokoban) {
        var K = window.__sokoban;
        K.loadLevel(n - 1);
        if (n !== 1 && K.tutSkip) K.tutSkip();
        return true;
      }
    } catch (e) { console.error('[wawa-dev]', e); }
    return false;
  }

  // ---- UI ----
  var CSS = ''
    + '.wawaDevMask{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;'
    + 'font-family:system-ui,-apple-system,"Segoe UI","Noto Sans KR","Noto Sans JP",sans-serif}'
    + '.wawaDevBox{background:#1f2129;color:#f1f1f5;border:1px solid #3a3d4a;border-radius:14px;padding:18px 18px 14px;width:min(320px,88vw);'
    + 'box-shadow:0 10px 30px rgba(0,0,0,.5);box-sizing:border-box}'
    + '.wawaDevBox.wide{width:min(420px,92vw)}'
    + '.wawaDevBox h3{margin:0 0 10px;font-size:17px;text-align:center;color:#ffd166}'
    + '.wawaDevBox p{margin:0 0 10px;font-size:13px;text-align:center;color:#c9cbd6}'
    + '.wawaDevBox input{width:100%;box-sizing:border-box;height:40px;border-radius:9px;border:1px solid #4a4e5e;background:#12131a;color:#fff;'
    + 'font-size:20px;text-align:center;letter-spacing:6px;outline:none}'
    + '.wawaDevBox input:focus{border-color:#ffbf3c}'
    + '.wawaDevErr{min-height:18px;margin:6px 0 4px;font-size:12px;text-align:center;color:#ff6b6b}'
    + '.wawaDevRow{display:flex;gap:8px;margin-top:6px}'
    + '.wawaDevRow button,.wawaDevExtra button,.wawaDevExit{flex:1;height:36px;border-radius:9px;border:1px solid #4a4e5e;background:#2c2f3a;color:#f1f1f5;font-size:13px;font-weight:700;cursor:pointer}'
    + '.wawaDevRow button.pri{background:#e0a020;border-color:#ffbf3c;color:#1b1405}'
    + '.wawaDevGrid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-height:52vh;overflow:auto;padding:2px}'
    + '.wawaDevGrid button{height:36px;border-radius:8px;border:1px solid #4caf50;background:#243a28;color:#d9ffd9;font-size:14px;font-weight:700;cursor:pointer;padding:0}'
    + '.wawaDevGrid button:hover{background:#2f5236}'
    + '.wawaDevExtra{display:flex;gap:8px;margin-top:10px}'
    + '.wawaDevExtra button{background:#2a3148;border-color:#5b6aa0}'
    + '.wawaDevExit{width:100%;margin-top:10px;background:#4a2530!important;border-color:#a0485c!important}'
    + '.wawaDevClose{width:100%;margin-top:6px;height:32px;border-radius:9px;border:1px solid #4a4e5e;background:transparent;color:#c9cbd6;font-size:12px;cursor:pointer}';

  var mask;
  function closeMask() { if (mask) { mask.remove(); mask = null; } }
  function makeMask(wide) {
    closeMask();
    mask = document.createElement('div');
    mask.className = 'wawaDevMask';
    mask.id = 'wawaDevMask';
    var box = document.createElement('div');
    box.className = 'wawaDevBox' + (wide ? ' wide' : '');
    mask.appendChild(box);
    ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'click'].forEach(function (ev) {
      mask.addEventListener(ev, function (e) { e.stopPropagation(); });
    });
    mask.addEventListener('pointerdown', function (e) { if (e.target === mask) closeMask(); });
    document.body.appendChild(mask);
    return box;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function openPassword() {
    var box = makeMask(false);
    box.appendChild(el('h3', '', T('title')));
    box.appendChild(el('p', '', T('prompt')));
    var inp = el('input');
    inp.type = 'password';
    inp.inputMode = 'numeric';
    inp.setAttribute('inputmode', 'numeric');
    inp.setAttribute('autocomplete', 'off');
    inp.maxLength = 12;
    inp.id = 'wawaDevPw';
    box.appendChild(inp);
    var err = el('div', 'wawaDevErr', '');
    err.id = 'wawaDevErr';
    box.appendChild(err);
    var row = el('div', 'wawaDevRow');
    var cancel = el('button', '', T('cancel'));
    var ok = el('button', 'pri', T('ok'));
    cancel.type = ok.type = 'button';
    cancel.id = 'wawaDevCancel'; ok.id = 'wawaDevOk';
    row.appendChild(cancel); row.appendChild(ok);
    box.appendChild(row);
    function submit() {
      if (inp.value.trim() === PASS) {
        ssSet(ON_KEY, '1');
        backupGame(gid);
        unlockAll();
        location.reload();
      } else {
        err.textContent = T('wrong');
        inp.value = '';
        inp.focus();
      }
    }
    ok.addEventListener('click', submit);
    cancel.addEventListener('click', closeMask);
    inp.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      else if (e.key === 'Escape') closeMask();
    });
    inp.addEventListener('keyup', function (e) { e.stopPropagation(); });
    setTimeout(function () { inp.focus(); }, 30);
  }

  function openPanel() {
    var box = makeMask(true);
    box.appendChild(el('h3', '', T('panel')));
    box.appendChild(el('p', '', T('pick')));
    var grid = el('div', 'wawaDevGrid');
    grid.id = 'wawaDevGrid';
    for (var n = 1; n <= G.max; n++) {
      (function (n) {
        var b = el('button', '', String(n));
        b.type = 'button';
        b.dataset.stage = n;
        b.addEventListener('click', function () {
          closeMask();
          if (!startStage(n)) { ssSet(JUMP_KEY, String(n)); location.reload(); }
        });
        grid.appendChild(b);
      })(n);
    }
    box.appendChild(grid);
    if (G.coins) {
      var ex = el('div', 'wawaDevExtra');
      var c = el('button', '', T('coins')); c.type = 'button'; c.id = 'wawaDevCoins';
      var u = el('button', '', T('upmax')); u.type = 'button'; u.id = 'wawaDevUpMax';
      c.addEventListener('click', function () { tweakSave(function (o) { o.coins = (o.coins | 0) + 99999; }); });
      u.addEventListener('click', function () { tweakSave(function (o) { o.up = G.upMax.slice(); }); });
      ex.appendChild(c); ex.appendChild(u);
      box.appendChild(ex);
    }
    var exit = el('button', 'wawaDevExit', T('exit'));
    exit.type = 'button'; exit.id = 'wawaDevExit';
    exit.addEventListener('click', function () {
      ssDel(ON_KEY);
      ssDel(JUMP_KEY);
      for (var id in GAMES) restoreGame(id);
      try { if (window.WawaAccount && window.WawaAccount.setDevMode) window.WawaAccount.setDevMode(false); } catch (e) {}
      location.reload();
    });
    box.appendChild(exit);
    var cl = el('button', 'wawaDevClose', T('close'));
    cl.type = 'button';
    cl.addEventListener('click', closeMask);
    box.appendChild(cl);
  }
  function tweakSave(fn) {
    var raw = lsGet(G.key), o = {};
    try { o = raw ? JSON.parse(raw) : {}; } catch (e) { o = {}; }
    fn(o);
    o.unlocked = G.max;
    lsSet(G.key, JSON.stringify(o));
    location.reload();
  }

  function openModal() {
    if (mask) return;
    if (!isOn()) return;
    openPanel();
  }

  // DEV 창이 떠 있는 동안 키 입력이 게임(일시정지 토글 등)으로 새지 않게 막는다
  function guardKeys(e) {
    if (!mask) return;
    var inside = e.target && mask.contains(e.target);
    if (e.key === 'Escape') {
      if (e.type === 'keydown') { e.preventDefault(); closeMask(); }
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      return;
    }
    // 입력칸 등 DEV 창 안의 키 입력은 그대로 두고, 창 밖(게임)으로 가는 키만 막는다
    if (!inside) {
      if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    }
  }

  function init() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    // 떠 있는 DEV 버튼은 만들지 않는다 — 각 게임의 일시정지 메뉴 안 DEV 버튼이 window.WawaDev.open() 을 부른다
    ['keydown', 'keyup', 'keypress'].forEach(function (ev) { window.addEventListener(ev, guardKeys, true); });

    if (pendingJump >= 1 && pendingJump <= G.max) {
      var tries = 0;
      (function attempt() {
        if (startStage(pendingJump) || ++tries > 40) return;
        setTimeout(attempt, 50);
      })();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  var devReloadQueued = false;
  function onDevModeChange() {
    if (devReloadQueued) return;
    devReloadQueued = true;
    setTimeout(function () { location.reload(); }, 30);
  }
  window.addEventListener('wawa:devmode-change', onDevModeChange);
  window.addEventListener('storage', function (e) {
    if (!e || e.key === null || e.key === 'wawa_gm_dev_mode' || e.key === 'wawa_account_session_v1') {
      if (isOn() !== startedOn) onDevModeChange();
    }
  });

  window.WawaDev = {
    open: openModal,
    close: closeMask,
    isActive: isOn,
    isOpen: function () { return !!mask; },
    label: function () { return isOn() ? T('on') : T('off'); },
    game: gid,
    max: G.max
  };
  window.__WAWA_DEV = { isOn: isOn, game: gid, max: G.max, startStage: startStage, open: openModal };
})();
