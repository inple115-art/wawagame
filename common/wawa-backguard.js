/* 와와게임즈 뒤로가기 방지 (아이코 버전)
   - 입력창 밖 Backspace 키로 뒤로 가는 것을 막는다
   - 게임 중 브라우저/폰 뒤로가기를 누르면 페이지를 떠나지 않고 '게임 진행 중입니다' 확인 창(계속하기 / 허브로 나가기)을 띄운다 */
(function () {
  'use strict';
  if (window.WawaBackGuard) return;
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  var isHub = !!document.getElementById('gameStage') && !/\/games\//.test(location.pathname);
  var T = {
    ko: { title: '게임 진행 중입니다', desc: '잠깐 멈췄어요. 계속할까요, 허브로 나갈까요?', resume: '계속하기', exit: '허브로 나가기', why: '↩ 뒤로가기 버튼 감지' },
    en: { title: 'Game in progress', desc: 'The game is paused. Continue, or go back to the hub?', resume: 'Continue', exit: 'Back to Hub', why: '↩ Back button detected' },
    ja: { title: 'ゲーム進行中です', desc: '一時停止しました。続けますか？それともハブに戻りますか？', resume: '続ける', exit: 'ハブに戻る', why: '↩ 戻るボタンを検出' }
  };
  function lang() {
    var q = null; try { q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase(); } catch (e) {}
    if (q && T[q]) return q;
    var s = ''; try { s = (localStorage.getItem('wawa_lang') || '').toLowerCase(); } catch (e) {}
    if (s && T[s]) return s;
    var h = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    return T[h] ? h : 'ko';
  }
  function loginOpen() { var o = document.getElementById('wawaLoginOverlay'); return !!(o && o.classList.contains('open')); }
  function editable(t) {
    if (!t || t === document || t === window) return false;
    var tag = (t.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    if (t.isContentEditable) return true;
    return false;
  }

  /* ---------- Backspace ---------- */
  window.addEventListener('keydown', function (e) {
    if (e.key !== 'Backspace') return;
    if (loginOpen()) return; // 로그인 키패드가 직접 처리
    var t = e.target;
    if (editable(t)) return;
    try { if (t && t.closest && t.closest('[contenteditable=""],[contenteditable="true"]')) return; } catch (x) {}
    e.preventDefault();
  }, true);

  /* ---------- modal ---------- */
  var ov = null;
  function build() {
    if (ov) return;
    var st = document.createElement('style');
    st.textContent = '.wa-bg-ov{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(22,12,6,.6);backdrop-filter:blur(2px);opacity:0;visibility:hidden;transition:opacity .18s,visibility .18s;font-family:"Gothic A1","Noto Sans CJK KR","Noto Sans JP",sans-serif}' +
      '.wa-bg-ov.open{opacity:1;visibility:visible}.wa-bg-panel{box-sizing:border-box;width:min(380px,100%);text-align:center;background:linear-gradient(180deg,#f9edd2,#f0d9ae);color:#4a2c18;border-radius:24px;border:5px solid #c8925a;box-shadow:0 0 0 4px #2a180d,0 20px 50px rgba(0,0,0,.6);padding:18px 16px 16px}' +
      '.wa-bg-why{display:inline-block;margin-bottom:10px;font-size:12px;font-weight:800;border-radius:999px;padding:3px 10px;background:#fff1c2;border:2px solid #e0b24a;color:#7a4510}' +
      '.wa-bg-panel h2{margin:0 0 6px;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:26px;color:#7a3f12;font-weight:400}.wa-bg-panel p{margin:0 0 14px;font-size:14px;color:#6a4327;line-height:1.45}' +
      '.wa-bg-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wa-bg-actions button{appearance:none;cursor:pointer;border-radius:14px;border:2px solid #7a4510;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:17px;padding:12px 8px;color:#3d2414;background:linear-gradient(180deg,#ffd766,#f2a33a);box-shadow:0 3px 0 #8a4e12}' +
      '.wa-bg-actions button.wood{color:#fbe7bf;background:linear-gradient(180deg,#6a4327,#4b2d1a);border-color:#c8925a;box-shadow:0 3px 0 #2a180d}';
    document.head.appendChild(st);
    ov = document.createElement('div');
    ov.className = 'wa-bg-ov'; ov.id = 'wawaBackGuardOverlay';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="wa-bg-panel"><span class="wa-bg-why" id="waBgWhy"></span><h2 id="waBgTitle"></h2><p id="waBgDesc"></p><div class="wa-bg-actions"><button type="button" id="waBgResume"></button><button type="button" class="wood" id="waBgExit"></button></div></div>';
    var host = document.body;
    if (isHub) { var stg = document.getElementById('gameStage'); if (stg && stg.classList.contains('open')) host = stg; }
    host.appendChild(ov);
    document.getElementById('waBgResume').addEventListener('click', resume);
    document.getElementById('waBgExit').addEventListener('click', exitToHub);
  }
  function modalOpen() { return !!(ov && ov.classList.contains('open')); }
  function showModal() {
    build();
    var L = T[lang()];
    document.getElementById('waBgWhy').textContent = L.why;
    document.getElementById('waBgTitle').textContent = L.title;
    document.getElementById('waBgDesc').textContent = L.desc;
    document.getElementById('waBgResume').textContent = L.resume;
    document.getElementById('waBgExit').textContent = L.exit;
    ov.classList.add('open');
  }
  function hideModal() { if (ov) ov.classList.remove('open'); }

  /* ---------- history guard ---------- */
  var armed = false;      // 가드 항목이 현재 항목 위에 올라가 있음
  var bypass = false;     // 명시적 나가기 중
  var caught = 0;
  function gameActive() {
    if (isHub) { var s = document.getElementById('gameStage'); return !!(s && s.classList.contains('open')); }
    return !embedded; // 단독 게임 페이지
  }
  function pushGuard() {
    try { history.pushState({ wawaBackGuard: true }, '', location.href); armed = true; } catch (e) {}
  }
  function arm() {
    if (armed || !gameActive()) return;
    if (isHub) { armed = true; return; } // 허브는 게임 실행 때 이미 history 항목을 올려 둔다
    pushGuard();
  }
  function onPop(e) {
    if (bypass) return;
    if (!armed) return;
    if (!gameActive() && !modalOpen()) { armed = false; return; }
    // 뒤로가기로 가드 항목이 빠졌다 → 다시 올려 두고 확인 창
    armed = false;
    try { e.stopImmediatePropagation(); } catch (x) {}
    pushGuard();
    caught++;
    showModal();
  }
  window.addEventListener('popstate', onPop, true);

  function resume() {
    hideModal();
    if (isHub) {
      try { var fr = document.getElementById('gameFrame'); if (fr) { fr.focus({ preventScroll: true }); fr.contentWindow.focus(); } } catch (e) {}
    }
  }
  function hubUrl() { return '../../index.html?lang=' + lang(); }
  function exitToHub() {
    hideModal();
    bypass = true;
    if (isHub) {
      var sb = document.getElementById('stageBack');
      // 허브의 닫기 로직을 그대로 사용 (전체화면 해제 포함)
      try {
        window.dispatchEvent(new CustomEvent('wawa-backguard-exit'));
      } catch (e) {}
      armed = false;
      setTimeout(function () { bypass = false; }, 800);
      return;
    }
    if (embedded) { try { window.parent.postMessage({ type: 'wawa-exit-game' }, '*'); } catch (e) {} return; }
    location.href = hubUrl();
  }

  // 명시적 나가기(허브 ← 목록, 게임의 허브로 버튼)는 가드를 건너뛴다
  function markBypass() { bypass = true; armed = false; hideModal(); setTimeout(function () { bypass = false; }, 800); }

  function init() {
    if (isHub) {
      var stage = document.getElementById('gameStage');
      if (stage) {
        try {
          new MutationObserver(function () {
            if (stage.classList.contains('open')) { setTimeout(arm, 0); }
            else { hideModal(); }
          }).observe(stage, { attributes: true, attributeFilter: ['class'] });
        } catch (e) {}
      }
      var sb = document.getElementById('stageBack');
      if (sb) sb.addEventListener('click', markBypass, true);
      window.addEventListener('message', function (e) {
        if (e.data && (e.data.type === 'wawa-exit-game' || e.data.type === 'wawa-back-hub')) markBypass();
      }, true);
    } else if (!embedded) {
      arm();
      window.addEventListener('pageshow', function () { arm(); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.WawaBackGuard = { arm: arm, bypass: markBypass, isOpen: modalOpen, caught: function () { return caught; }, resume: resume, exit: exitToHub };
})();
