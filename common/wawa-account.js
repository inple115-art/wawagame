/* 와와게임즈 계정 로그인 · 계정별 저장 · 저장 이력 로그 · 랭킹 (아이코 버전)
   - ID 자유 입력 + 숫자 4자리 PIN(화면 키패드), PIN은 솔트 해시로만 저장
   - 계정별 게임 저장 분리(localStorage 키 스냅샷 교체) + 저장 이력 로그
   - 허브 상단 계정 바 + 계정/로그 모달 + 랭킹 모달
   - 클라우드 서버(https://wawa-ranking.apps.grok.bot)와 자동 동기화, window.WAWA_CLOUD_API_URL 로 주소 변경 가능('' 이면 끔)
   - 서버가 Private/오프라인/CORS/비-JSON이면 조용히 이 기기 저장·로컬 랭킹으로 동작 */
(function () {
  'use strict';
  if (window.WawaAccount) return;

  var STORE_KEY = 'wawa_accounts_store_v1';
  var SESS_KEY = 'wawa_account_session_v1';
  var OWNER_KEY = 'wawa_account_owner_v1';
  var GUEST_SS = 'wawa_guest_session_v1';
  var LANG_KEY = 'wawa_lang';
  var LOG_MAX = 300;
  var LOG_MERGE_MS = 4000;

  var GAMES = [
    { id: 'bungeoppang', keys: ['wawa_bungeoppang_save_v1', 'wawa_bungeoppang_tut_seen_v1'], ko: '와와의 붕어빵가게', en: "Wawa's Bungeoppang Shop", ja: 'ワワのたい焼き' },
    { id: 'burger', keys: ['wawa_burger_save_v2', 'wawa_burger_tut_seen_v1', 'wawa_burger_first_guide_v1', 'wawa_burger_challenge_v1', 'wawa_burger_challenge_best_v1'], ko: '와와의 햄버거가게', en: "Wawa's Burger Shop", ja: 'ワワのバーガー' },
    { id: 'brick', keys: ['wawa_brick_progress', 'wawa_brick_best'], ko: '와와 벽돌깨기', en: 'Wawa Breakout', ja: 'ワワのブロック崩し' },
    { id: 'sacheonseong', keys: ['wawa_sacheonseong_save_v1'], ko: '와와 사천성', en: 'Wawa Sacheonseong', ja: 'ワワ四川省' },
    { id: 'solitaire', keys: ['wawa_solitaire_stats', 'wawa_solitaire_booklet_seen'], ko: '와와 솔리테어', en: 'Wawa Solitaire', ja: 'ワワ ソリティア' },
    { id: 'sokoban', keys: ['wawa_sokoban_v2'], ko: '소코반 - 상자옮기기', en: 'Sokoban - Box Push', ja: '倉庫番 - 箱運び' },
    { id: 'adventure', keys: ['wawa_adventure_best_bones_v1'], ko: '와와의 모험', en: "Wawa's Adventure", ja: 'ワワの冒険' },
    { id: 'icefishing', keys: ['wawa_icefishing_save_v1', 'wawa_icefishing_v3_save'], ko: '와와의 얼음낚시', en: "Wawa's Ice Fishing", ja: 'ワワの氷釣り' }
  ];
  // 클라우드 랭킹 점수(floors)는 서버가 0~100000 정수만 받고, 계정별 최고값만 유지한다.
  // 2026-12-27: 와와게임즈 전체 8개 게임 모두 클라우드 랭킹에 올린다.
  var CLOUD_SCORE_GAMES = {
    brick: true, adventure: true, bungeoppang: true, burger: true,
    sacheonseong: true, solitaire: true, sokoban: true, icefishing: true
  };
  var CLOUD_SCORE_MAX = 100000;
  var KEY2GAME = {};
  GAMES.forEach(function (g) { g.keys.forEach(function (k) { KEY2GAME[k] = g.id; }); });

  var T = {
    ko: {
      loginTitle: '이름(ID)으로 시작해요',
      loginSub: '이메일·인증 없이 이름과 숫자 4자리만 넣으면 바로 시작해요. 처음 쓰는 이름이면 계정이 자동으로 만들어져요.',
      newIdTitle: '새 ID가 만들어졌어요!', newIdBody: function (id) { return '앞으로 게임 이어하기 플레이 데이터가 "' + id + '" 이름으로 저장돼요. 다른 기기나 브라우저에서 이어할 때 필요하니 이 ID와 숫자 4자리를 꼭 기억해 주세요!'; }, newIdOk: '기억했어요, 시작하기',
      idRemember: '⚠️ 이름 = ID예요! 모든 게임의 저장·이어하기 기록은 이 이름에 그대로 저장돼요. 주의해서 꼭 기억해 주세요! 다른 기기나 브라우저에서 이어하려면 이 이름(ID)과 숫자 4자리 비밀번호가 필요해요.',
      idLabel: '이름 (ID)', idHint: '기억하기 쉬운 이름 (한글·영어·숫자)', idPh: '이름을 입력하세요',
      pinLabel: '비밀번호 (숫자 4자리)', show: '👁 보기', hide: '🙈 숨기기', clear: '초기화',
      submitStart: '시작하기',
      cloudNote: '☁ 클라우드 서버와 동기화돼요.',
      errEmptyId: '이름을 입력해 주세요.',
      errTaken: '이미 사용 중인 이름(ID)이에요. 본인 계정이면 비밀번호를 확인하거나, 다른 이름을 입력해 주세요.',
      errNoAccount: '없는 아이디예요. 새 계정을 만들어 보세요.', errWrongPin: '비밀번호가 맞지 않아요. 다시 입력해 주세요.',
      errPin4: '비밀번호 숫자 4자리를 입력해 주세요.',
      okCreated: '계정을 만들었어요! 반가워요, ', okLogin: '다시 만나서 반가워요, ', carried: ' 지금까지 플레이한 기록도 계정에 저장했어요.',
      synced: '☁ 동기화됨', localOnly: '📱 이 기기에 저장', guestName: '비로그인',
      logBtn: '📋 계정/로그', rankBtn: '🏆 랭킹', logout: '로그아웃', loginBtn: '로그인', switchAcct: '계정 전환',
      savedToast: function (g) { return '☁ ' + g + ' 계정에 자동 저장!'; },
      drawerTitle: '계정 및 저장 로그', acctK: '계정', modeK: '저장 방식', createdK: '가입', pinK: '저장된 비밀번호', pinHashed: '해시로만 저장 (원본 숫자 저장 안 함)',
      cloudMode: '클라우드 계정', localMode: '계정 · 이 기기에 저장', guestMode: '비로그인 · 계정 저장 없음', savesK: '저장 횟수', times: function (n) { return n + '회'; },
      savedTitle: '게임별 저장 데이터', logTitle: '저장 이력 로그', noLog: '아직 저장 기록이 없어요. 게임을 플레이하면 자동으로 쌓여요.',
      guestLogNote: '비로그인 상태예요. 로그인하면 계정별로 저장되고 저장 기록이 남아요.',
      noSave: '저장 없음', devMobile: '📱 모바일', devDesktop: '🖥 PC', logoutToast: '로그아웃했어요.', close: '닫기',
      stage: function (n) { return '스테이지 ' + n; }, coins: function (n) { return '🪙 ' + n.toLocaleString(); }, stars: function (n) { return '★ ' + n; },
      best: function (n) { return '최고 ' + n.toLocaleString(); }, wins: function (n) { return n + '승'; }, cleared: function (n) { return '클리어 ' + n; }, bones: function (n) { return '뼈다귀 ' + n.toLocaleString() + '개'; },
      rankTitle: '랭킹', rankLocal: '이 기기에 저장된 계정들의 기록이에요.', rankCloud: '☁ 현재 랭킹 순위', rankLoading: '현재 랭킹 순위를 불러오는 중…', rankPage: '🏆 랭킹 페이지 가기', rankEmpty: '아직 기록이 없어요. 로그인하고 플레이하면 랭킹에 올라가요.',
      me: '나', rankCol: '순위', idCol: '아이디', recCol: '기록', myRank: function (r) { return '내 순위: ' + r + '위'; }, myNoRec: '내 기록: 아직 없음',
      needRelogin: '클라우드 미연결 · 로그아웃 후 다시 로그인하면 랭킹에 올라가요',
      scoreLabel: '점수'
    },
    en: {
      loginTitle: 'Start with your name (ID)',
      loginSub: 'No email or verification needed. Just enter a name and a 4-digit PIN to start. If the name is new, your account is created automatically.',
      newIdTitle: 'New ID Created!', newIdBody: function (id) { return 'Your game save & continue data will be stored under "' + id + '". Please remember this ID and your 4-digit PIN so you can continue anytime on any device!'; }, newIdOk: 'Got it, Start!',
      idRemember: '⚠️ Name = ID! All game save & continue data is stored under this exact name, so be careful and remember it! You need this name (ID) and your 4-digit PIN to continue on other devices or browsers.',
      idLabel: 'Name (ID)', idHint: 'Easy-to-remember name (letters & numbers)', idPh: 'Enter your name',
      pinLabel: 'Password (4-digit PIN)', show: '👁 Show', hide: '🙈 Hide', clear: 'Clear',
      submitStart: 'Start',
      cloudNote: '☁ Synced with the cloud server.',
      errEmptyId: 'Please enter a name.',
      errTaken: "This name (ID) is already taken. Check your PIN if it's yours, or try a different name.",
      errNoAccount: 'No account with that ID. Try creating one.', errWrongPin: 'Wrong PIN. Please try again.',
      errPin4: 'Please enter your 4-digit PIN.',
      okCreated: 'Account created! Welcome, ', okLogin: 'Welcome back, ', carried: ' Your progress so far was saved to this account.',
      synced: '☁ Synced', localOnly: '📱 Saved on this device', guestName: 'Not logged in',
      logBtn: '📋 Account/Log', rankBtn: '🏆 Ranking', logout: 'Log Out', loginBtn: 'Log In', switchAcct: 'Switch Account',
      savedToast: function (g) { return '☁ ' + g + ' saved to your account!'; },
      drawerTitle: 'Account & Save Log', acctK: 'Account', modeK: 'Storage', createdK: 'Created', pinK: 'Stored password', pinHashed: 'Stored as a hash only (no plain digits)',
      cloudMode: 'Cloud account', localMode: 'Account · saved on this device', guestMode: 'Not logged in · no account save', savesK: 'Saves', times: function (n) { return n + ''; },
      savedTitle: 'Saved data per game', logTitle: 'Save History Log', noLog: 'No saves yet. Play a game and saves will be logged automatically.',
      guestLogNote: 'You are not logged in. Log in to save per account and keep a save history.',
      noSave: 'No save', devMobile: '📱 Mobile', devDesktop: '🖥 PC', logoutToast: 'Logged out.', close: 'Close',
      stage: function (n) { return 'Stage ' + n; }, coins: function (n) { return '🪙 ' + n.toLocaleString(); }, stars: function (n) { return '★ ' + n; },
      best: function (n) { return 'Best ' + n.toLocaleString(); }, wins: function (n) { return n + ' wins'; }, cleared: function (n) { return 'Cleared ' + n; }, bones: function (n) { return n.toLocaleString() + (n === 1 ? ' bone' : ' bones'); },
      rankTitle: 'Ranking', rankLocal: 'Records of accounts saved on this device.', rankCloud: '☁ Current rankings', rankLoading: 'Loading current rankings…', rankPage: '🏆 Go to Ranking Page', rankEmpty: 'No records yet. Log in and play to join the ranking.',
      me: 'ME', rankCol: 'Rank', idCol: 'ID', recCol: 'Record', myRank: function (r) { return 'My rank: #' + r; }, myNoRec: 'My record: none yet',
      needRelogin: 'Cloud not linked · Log out & back in to submit rankings',
      scoreLabel: 'Score'
    },
    ja: {
      loginTitle: '名前(ID)で始めよう',
      loginSub: 'メールや認証はいりません。名前と数字4桁を入れるだけで始められます。初めて使う名前なら、アカウントが自動で作られます。',
      newIdTitle: '新しいIDが作成されました！', newIdBody: function (id) { return '今後の続きから遊ぶプレイデータは「' + id + '」の名前で保存されます。別の端末でも引き継げるよう、このIDと4桁の数字を必ず覚えておいてください！'; }, newIdOk: '覚えました・はじめる',
      idRemember: '⚠️ 名前 = IDです！すべてのゲームの保存・続きから遊ぶデータは、この名前にそのまま保存されます。注意して必ず覚えておいてください！ほかの端末やブラウザで続けるには、この名前(ID)と数字4桁のパスワードが必要です。',
      idLabel: '名前 (ID)', idHint: '覚えやすい名前（文字・数字）', idPh: '名前を入力してください',
      pinLabel: 'パスワード（数字4桁）', show: '👁 表示', hide: '🙈 隠す', clear: 'クリア',
      submitStart: 'はじめる',
      cloudNote: '☁ クラウドサーバーと同期します。',
      errEmptyId: '名前を入力してください。',
      errTaken: 'この名前(ID)はすでに使われています。ご自身のアカウントなら暗証番号を確認するか、別の名前を入力してください。',
      errNoAccount: 'そのIDのアカウントはありません。新しく作成してみてください。', errWrongPin: 'パスワードが違います。もう一度入力してください。',
      errPin4: 'パスワードの数字4桁を入力してください。',
      okCreated: 'アカウントを作成しました！ようこそ、', okLogin: 'おかえりなさい、', carried: ' これまでのプレイ記録もアカウントに保存しました。',
      synced: '☁ 同期済み', localOnly: '📱 この端末に保存', guestName: 'ログインなし',
      logBtn: '📋 アカウント/ログ', rankBtn: '🏆 ランキング', logout: 'ログアウト', loginBtn: 'ログイン', switchAcct: 'アカウント切替',
      savedToast: function (g) { return '☁ ' + g + ' をアカウントに自動保存！'; },
      drawerTitle: 'アカウントと保存ログ', acctK: 'アカウント', modeK: '保存方法', createdK: '登録', pinK: '保存されたパスワード', pinHashed: 'ハッシュのみ保存（元の数字は保存しません）',
      cloudMode: 'クラウドアカウント', localMode: 'アカウント · この端末に保存', guestMode: 'ログインなし · アカウント保存なし', savesK: '保存回数', times: function (n) { return n + '回'; },
      savedTitle: 'ゲーム別の保存データ', logTitle: '保存履歴ログ', noLog: 'まだ保存記録がありません。ゲームをプレイすると自動で記録されます。',
      guestLogNote: 'ログインしていません。ログインするとアカウントごとに保存され、保存履歴が残ります。',
      noSave: '保存なし', devMobile: '📱 モバイル', devDesktop: '🖥 PC', logoutToast: 'ログアウトしました。', close: '閉じる',
      stage: function (n) { return 'ステージ' + n; }, coins: function (n) { return '🪙 ' + n.toLocaleString(); }, stars: function (n) { return '★ ' + n; },
      best: function (n) { return 'ベスト' + n.toLocaleString(); }, wins: function (n) { return n + '勝'; }, cleared: function (n) { return 'クリア' + n; }, bones: function (n) { return 'ホネ ' + n.toLocaleString() + '個'; },
      rankTitle: 'ランキング', rankLocal: 'この端末に保存されたアカウントの記録です。', rankCloud: '☁ 現在のランキング順位', rankLoading: '現在のランキングを読み込み中…', rankPage: '🏆 ランキングページへ', rankEmpty: 'まだ記録がありません。ログインしてプレイするとランキングに載ります。',
      me: '自分', rankCol: '順位', idCol: 'ID', recCol: '記録', myRank: function (r) { return '自分の順位：' + r + '位'; }, myNoRec: '自分の記録：まだなし',
      needRelogin: 'クラウド未接続・再ログインするとランキングに登録されます',
      scoreLabel: 'スコア'
    }
  };

  /* ---------- raw storage (bypass our own hooks) ---------- */
  var rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem, rawGet = Storage.prototype.getItem;
  function lsGet(k) { try { return rawGet.call(localStorage, k); } catch (e) { return null; } }
  function lsSet(k, v) { try { rawSet.call(localStorage, k, String(v)); } catch (e) {} }
  function lsDel(k) { try { rawRemove.call(localStorage, k); } catch (e) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  function jGet(k) { try { var v = lsGet(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

  function db() { var d = jGet(STORE_KEY); if (!d || typeof d !== 'object' || !d.accounts) d = { v: 1, accounts: {}, guest: { saves: {} } }; if (!d.guest) d.guest = { saves: {} }; return d; }
  function saveDb(d) { lsSet(STORE_KEY, JSON.stringify(d)); }

  /* ---------- salted PIN hash (pure JS SHA-256, iterated) ---------- */
  function sha256hex(ascii) {
    function rr(n, x) { return (x >>> n) | (x << (32 - n)); }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), result = '', words = [], asciiBitLength = ascii.length * 8;
    var hash = sha256hex.h = sha256hex.h || [], k = sha256hex.k = sha256hex.k || [], primeCounter = k.length;
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, .5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) {
      var j = ascii.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = (asciiBitLength);
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7] + (rr(6, e) ^ rr(11, e) ^ rr(25, e)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(7, w15) ^ rr(18, w15) ^ (w15 >>> 3)) + w[i - 7] + (rr(17, w2) ^ rr(19, w2) ^ (w2 >>> 10))) | 0);
        var temp2 = (rr(2, a) ^ rr(13, a) ^ rr(22, a)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; result += ((b < 16) ? '0' : '') + b.toString(16); }
    return result;
  }
  function utf8(s) { return unescape(encodeURIComponent(s)); }
  function newSalt() { var a = new Uint8Array(8); (window.crypto || window.msCrypto).getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function hashPin(pin, salt) { var h = utf8('wawa-account|' + salt + '|' + pin); for (var i = 0; i < 1500; i++) h = sha256hex(h + salt); return 'sha256$' + h; }

  /* ---------- environment ---------- */
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  var isHub = !!document.getElementById('gameStage') && !/\/games\//.test(location.pathname);
  var lang = 'ko';
  function detectLang() {
    var q = null;
    try { q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase(); } catch (e) {}
    if (q && T[q]) return q;
    var s = (lsGet(LANG_KEY) || '').toLowerCase();
    if (s && T[s]) return s;
    var h = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (h && T[h]) return h;
    return 'ko';
  }
  function t() { return T[lang] || T.ko; }
  function gname(id) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i][lang] || GAMES[i].ko; return id; }
  function device() { return (window.innerWidth <= 760 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) ? 'mobile' : 'desktop'; }
  // 예전 DEV 키 + 허브 상단바 GM DEV ON/OFF(wawa_gm_dev_mode). DEV 중에는 계정 저장·클라우드 동기화를 막는다.
  function devOn() { if (ssGet('wawa_dev_on') === '1' || lsGet('wawa_dev_mode') === '1') return true; try { return isDevMode(); } catch (e) { return false; } }

  /* ---------- GM (inple) · DEV 모드 ---------- */
  var GM_DEV_KEY = 'wawa_gm_dev_mode';
  var GM_FLAG_PREFIX = 'wawa_gm_flag_';
  function isGm() {
    var id = sessionId();
    if (!id) return false;
    if (String(id).toLowerCase() === 'inple') return true;
    var acc = null;
    try { acc = db().accounts[id]; } catch (e) {}
    if (acc && (acc.isGm === true || String(acc.username || acc.name || '').toLowerCase() === 'inple')) return true;
    return lsGet(GM_FLAG_PREFIX + id) === '1';
  }
  function isDevMode() {
    if (!isGm()) return false;
    return lsGet(GM_DEV_KEY) === '1';
  }
  function applyDevAttr() {
    try { document.documentElement.dataset.wawaDev = isDevMode() ? '1' : '0'; } catch (e) {}
  }
  var lastDevState = null;
  function notifyDevChange(force) {
    var on = isDevMode();
    applyDevAttr();
    renderGmDevBtn();
    if (force || lastDevState !== on) {
      lastDevState = on;
      try { window.dispatchEvent(new CustomEvent('wawa:devmode-change', { detail: { enabled: on } })); } catch (e) {}
    }
  }
  function setDevMode(enabled) {
    enabled = !!enabled && isGm();
    lsSet(GM_DEV_KEY, enabled ? '1' : '0');
    try { document.documentElement.dataset.wawaDev = enabled ? '1' : '0'; } catch (e) {}
    lastDevState = enabled;
    renderGmDevBtn();
    try { window.dispatchEvent(new CustomEvent('wawa:devmode-change', { detail: { enabled: enabled } })); } catch (e) {}
    return enabled;
  }
  function rememberGmFlag(id, data) {
    if (!id || !data || typeof data !== 'object') return;
    var u = data.user && typeof data.user === 'object' ? data.user : data;
    var flag = null;
    if (u.isGm === true || data.isGm === true) flag = true;
    else if (u.isGm === false || data.isGm === false) flag = false;
    if (flag === null) return;
    if (flag) lsSet(GM_FLAG_PREFIX + id, '1'); else lsDel(GM_FLAG_PREFIX + id);
    try { var d = db(); if (d.accounts[id]) { d.accounts[id].isGm = flag; saveDb(d); } } catch (e) {}
  }

  function sessionId() {
    var s = jGet(SESS_KEY);
    if (s && typeof s === 'object') s = s.id;
    if (!s || typeof s !== 'string') return null;
    var d = db();
    return d.accounts[s] ? s : null;
  }
  function isLoggedIn() { return !!sessionId(); }
  function guestChosen() { return ssGet(GUEST_SS) === '1'; }
  var CLOUD_DEFAULT = 'https://wawa-ranking.apps.grok.bot';
  function cloudUrl() { var u = window.WAWA_CLOUD_API_URL; if (typeof u === 'string') return u.replace(/\/+$/, ''); return CLOUD_DEFAULT; }

  /* ---------- per-account save snapshots ---------- */
  function readLive() {
    var o = {};
    for (var k in KEY2GAME) { var v = lsGet(k); if (v !== null) o[k] = v; }
    return o;
  }
  function writeLive(saves) {
    saves = saves || {};
    for (var k in KEY2GAME) {
      if (Object.prototype.hasOwnProperty.call(saves, k) && saves[k] !== null && saves[k] !== undefined) lsSet(k, saves[k]);
      else lsDel(k);
    }
  }
  function snapshotOwner(d, owner) {
    var live = readLive();
    if (owner && owner !== '__guest__') { if (d.accounts[owner]) d.accounts[owner].saves = live; }
    else d.guest.saves = live;
  }
  function currentOwner() { var s = sessionId(); return s ? s : '__guest__'; }

  // 페이지 로드 시: 저장된 소유자와 현재 세션이 다르면(다른 탭에서 로그인/로그아웃 등) 맞춰 준다
  (function reconcileOnLoad() {
    if (devOn()) return;
    var owner = lsGet(OWNER_KEY);
    var cur = currentOwner();
    if (owner === null) { lsSet(OWNER_KEY, cur); return; }
    if (owner !== cur) {
      var d = db();
      snapshotOwner(d, owner);
      saveDb(d);
      writeLive(cur === '__guest__' ? d.guest.saves : (d.accounts[cur] && d.accounts[cur].saves));
      lsSet(OWNER_KEY, cur);
    }
  })();

  function hasAnyProgress(saves) { for (var k in saves) if (saves[k]) return true; return false; }

  function reloadForAccountChange() {
    if (isHub) {
      var stage = document.getElementById('gameStage');
      var fr = document.getElementById('gameFrame');
      renderAll();
      if (stage && fr && stage.classList.contains('open') && fr.src && fr.src !== 'about:blank') { try { fr.contentWindow.location.reload(); } catch (e) {} }
      return;
    }
    try { location.reload(); } catch (e) {}
  }

  /* ---------- summaries ---------- */
  function pj(s) { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
  function summarize(gid, saves) {
    var L = t(); saves = saves || {};
    var parts = [], rank = 0, has = false;
    if (gid === 'bungeoppang' || gid === 'burger') {
      var s = pj(saves[gid === 'burger' ? 'wawa_burger_save_v2' : 'wawa_bungeoppang_save_v1']);
      if (s) {
        has = true;
        var st = Math.max(1, num(s.unlocked) || 1), stars = 0;
        if (Array.isArray(s.stars)) stars = s.stars.reduce(function (a, b) { return a + Math.max(0, num(b)); }, 0);
        else if (s.stars && typeof s.stars === 'object') { for (var sk2 in s.stars) stars += Math.max(0, num(s.stars[sk2])); }
        parts.push(L.stage(st), L.coins(num(s.coins)), L.stars(stars));
        rank = st * 100000 + stars * 1000 + num(s.coins);
      }
      if (gid === 'burger') { var cb = num(saves['wawa_burger_challenge_best_v1']); if (cb) { has = true; parts.push(L.best(cb)); } }
    } else if (gid === 'brick') {
      var p = pj(saves['wawa_brick_progress']); var bb = num(saves['wawa_brick_best']);
      if (p || bb) {
        has = true;
        var cl = p && Array.isArray(p.cleared) ? p.cleared.length : 0;
        var un = p ? Math.max(1, num(p.unlocked) || 1) : 1;
        if (p) parts.push(L.stage(un), L.cleared(cl));
        if (bb) parts.push(L.best(bb));
        // 가장 높이 간 사람 1위: 도달 최고 스테이지 -> 클리어 수 -> 최고 점수
        rank = un * 1000000 + cl * 10000 + Math.min(9999, Math.floor(bb / 10));
      }
    } else if (gid === 'sacheonseong') {
      var sd = pj(saves['wawa_sacheonseong_save_v1']);
      if (sd) {
        has = true;
        var sum = 0, c2 = 0; for (var kk in (sd.bestScores || {})) { sum += num(sd.bestScores[kk]); c2++; }
        parts.push(L.stage(Math.max(1, num(sd.unlocked) || 1)));
        if (sum) parts.push(L.scoreLabel + ' ' + sum.toLocaleString());
        rank = sum * 1000 + Math.max(1, num(sd.unlocked) || 1) * 10 + c2;
      }
    } else if (gid === 'solitaire') {
      var ss = pj(saves['wawa_solitaire_stats']);
      if (ss) { has = true; parts.push(L.wins(num(ss.wins)), L.best(num(ss.best))); rank = num(ss.best) * 1000 + num(ss.wins); }
    } else if (gid === 'adventure') {
      var rawB = saves['wawa_adventure_best_bones_v1'];
      var bo = pj(rawB);
      if (bo && typeof bo === 'object') bo = bo.bones != null ? bo.bones : bo.best;
      var bones = Math.max(0, Math.floor(num(bo != null ? bo : rawB)));
      if (rawB != null && rawB !== '' && bones > 0) {
        has = true;
        parts.push(L.bones(bones));
        rank = bones;
      }
    } else if (gid === 'icefishing') {
      var ic = pj(saves['wawa_icefishing_save_v1']) || pj(saves['wawa_icefishing_v3_save']);
      if (ic && typeof ic === 'object') {
        has = true;
        var icScore = ic.metrics && typeof ic.metrics === 'object' ? Math.max(0, Math.floor(num(ic.metrics.totalScore))) : 0;
        var icCaught = Math.max(0, Math.floor(num(ic.totalCatch)));
        var icGold = Math.max(0, Math.floor(num(ic.gold)));
        if (icScore > 0) parts.push(L.scoreLabel + ' ' + icScore.toLocaleString());
        parts.push('🪙 ' + icGold.toLocaleString());
        if (icCaught > 0) parts.push(lang === 'en' ? ('Caught ' + icCaught) : lang === 'ja' ? ('釣果 ' + icCaught) : ('잡은 물고기 ' + icCaught));
        rank = icScore > 0 ? icScore : icGold;
      }
    } else if (gid === 'sokoban') {
      var sk = pj(saves['wawa_sokoban_v2']);
      if (sk) {
        has = true;
        var c3 = 0; if (sk.best && typeof sk.best === 'object') for (var kb in sk.best) if (sk.best[kb] != null) c3++;
        parts.push(L.stage(Math.max(1, num(sk.unlocked) || 1)), L.cleared(c3));
        rank = c3 * 1000 + Math.max(1, num(sk.unlocked) || 1);
      }
    }
    return { has: has, text: has ? parts.join(' · ') : L.noSave, rank: rank };
  }

  /* ---------- auto-save hook ---------- */
  var pending = {};
  function recordSave(key) {
    var gid = KEY2GAME[key]; if (!gid) return;
    if (devOn()) return;
    var id = sessionId(); if (!id) return; // 비로그인: 계정 저장/로그 동기화 건너뜀
    if (lsGet(OWNER_KEY) !== id) return;
    clearTimeout(pending[gid]);
    pending[gid] = setTimeout(function () { commitSave(gid, id); }, 350);
  }
  function commitSave(gid, id) {
    try {
      if (sessionId() !== id || devOn()) return;
      var d = db(); var acc = d.accounts[id]; if (!acc) return;
      var g = null; GAMES.forEach(function (x) { if (x.id === gid) g = x; });
      var live = readLive(); var changed = false;
      acc.saves = acc.saves || {};
      g.keys.forEach(function (k) {
        var before = Object.prototype.hasOwnProperty.call(acc.saves, k) ? acc.saves[k] : null;
        var now = Object.prototype.hasOwnProperty.call(live, k) ? live[k] : null;
        if (before !== now) changed = true;
      });
      if (!changed) {
        if (CLOUD_SCORE_GAMES[gid]) cloudPostScore(id, gid, acc);
        return;
      }
      var removed = g.keys.filter(function (k) { return Object.prototype.hasOwnProperty.call(acc.saves, k) && !Object.prototype.hasOwnProperty.call(live, k); });
      g.keys.forEach(function (k) { if (Object.prototype.hasOwnProperty.call(live, k)) acc.saves[k] = live[k]; else delete acc.saves[k]; });
      var sum = summarize(gid, live);
      acc.log = acc.log || [];
      var last = acc.log.length ? acc.log[acc.log.length - 1] : null;
      var now = Date.now();
      if (last && last.game === gid && now - last.ts < LOG_MERGE_MS) { last.ts = now; last.summary = sum.text; last.device = device(); }
      else { acc.log.push({ ts: now, game: gid, summary: sum.text, device: device() }); acc.saveCount = (acc.saveCount || 0) + 1; }
      if (acc.log.length > LOG_MAX) acc.log = acc.log.slice(-LOG_MAX);
      saveDb(d);
      cloudPutSave(id, gid, acc, removed);
      if (!embedded || isHub) toast(t().savedToast(gname(gid)));
      else { try { window.parent.postMessage({ type: 'wawa-account-saved', game: gid }, '*'); } catch (e) {} }
      renderAll();
    } catch (e) {}
  }
  function flushPendingSaves() {
    try {
      var id = sessionId();
      if (!id || devOn()) return;
      for (var gid in pending) {
        if (pending[gid]) {
          clearTimeout(pending[gid]);
          delete pending[gid];
          commitSave(gid, id);
        }
      }
    } catch (e) {}
  }
  function installHooks() {
    try {
      Storage.prototype.setItem = function (k, v) {
        var r = rawSet.apply(this, arguments);
        try { if (this === window.localStorage && KEY2GAME[k]) recordSave(k); } catch (e) {}
        return r;
      };
      Storage.prototype.removeItem = function (k) {
        var r = rawRemove.apply(this, arguments);
        try { if (this === window.localStorage && KEY2GAME[k]) recordSave(k); } catch (e) {}
        return r;
      };
    } catch (e) {}
  }
  installHooks();

  /* ---------- cloud hooks (wawa-ranking server; silent local fallback while unreachable/Private) ---------- */
  var TOKEN_KEY = 'wawa_cloud_tokens_v1';
  var CLOUD_TIMEOUT_MS = 8000;
  var cloudToken = null;
  var cloudOnline = false;
  function loadTokens() { var o = jGet(TOKEN_KEY); return (o && typeof o === 'object') ? o : {}; }
  function tokenFor(id) { var o = loadTokens(); return (id && typeof o[id] === 'string') ? o[id] : null; }
  function setTokenFor(id, tok) {
    cloudToken = tok || null;
    if (!id) return;
    var o = loadTokens();
    if (tok) o[id] = tok; else delete o[id];
    lsSet(TOKEN_KEY, JSON.stringify(o));
  }
  function cloudReq(path, method, body, opts) {
    opts = opts || {};
    var base = cloudUrl();
    if (!base || !window.fetch) return Promise.resolve({ offline: true });
    var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
    var timer = null;
    var h = { 'Accept': 'application/json' };
    if (body !== undefined) h['Content-Type'] = 'application/json';
    var tok = (opts.token !== undefined) ? opts.token : cloudToken;
    if (tok && opts.auth !== false) h.Authorization = 'Bearer ' + tok;
    var init = { method: method || 'GET', headers: h, redirect: 'manual', credentials: 'omit', cache: 'no-store' };
    if (ctrl) init.signal = ctrl.signal;
    if (body !== undefined) {
      init.body = JSON.stringify(body);
      if (opts.keepalive && init.body.length < 58000) init.keepalive = true;
    }
    var timeout = new Promise(function (resolve) { timer = setTimeout(function () { try { ctrl && ctrl.abort(); } catch (e) {} resolve({ offline: true, timeout: true }); }, CLOUD_TIMEOUT_MS); });
    var req = fetch(base + path, init).then(function (r) {
      if (!r || r.type === 'opaqueredirect' || r.type === 'opaque' || r.status === 0 || (r.status >= 300 && r.status < 400)) return { offline: true };
      var ct = '';
      try { ct = (r.headers && r.headers.get('content-type')) || ''; } catch (e) {}
      if (ct.toLowerCase().indexOf('application/json') < 0) return { offline: true, status: r.status };
      if (r.status >= 500) return { offline: true, status: r.status };
      return r.text().then(function (txt) {
        var data;
        try { data = JSON.parse(txt); } catch (e) { return { offline: true, status: r.status }; }
        if (r.ok) { cloudOnline = true; return { ok: true, status: r.status, data: data }; }
        return { ok: false, offline: false, status: r.status, data: data };
      }, function () { return { offline: true, status: r.status }; });
    }).catch(function () { return { offline: true }; });
    return Promise.race([req, timeout]).then(function (res) {
      clearTimeout(timer);
      if (res && res.offline) cloudOnline = false;
      return res || { offline: true };
    }, function () { clearTimeout(timer); cloudOnline = false; return { offline: true }; });
  }

  function stringifyPayload(v) { if (v == null) return null; if (typeof v === 'string') return v; try { return JSON.stringify(v); } catch (e) { return String(v); } }
  // 게임에서 저장 키를 지운 경우(초기화 등) 서버에는 삭제 표시를 올려 두고, 복원할 때 그 키를 지운다 (서버에 삭제 API 없음)
  var DELETED_MARK = '__wawaDeleted';
  function isDeletedPayload(v) {
    if (v && typeof v === 'object' && !Array.isArray(v) && v.payload !== undefined && Object.keys(v).length <= 4) v = v.payload;
    if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { return false; } }
    return !!(v && typeof v === 'object' && !Array.isArray(v) && v[DELETED_MARK] === true);
  }
  function countSaveRows(saves) {
    if (!saves || typeof saves !== 'object') return 0;
    var n = 0;
    function hit(k) { if (k && KEY2GAME[k]) n++; }
    if (Array.isArray(saves)) { saves.forEach(function (row) { if (row && typeof row === 'object') hit(row.saveKey || row.key); }); return n; }
    Object.keys(saves).forEach(function (k) {
      var v = saves[k];
      if (KEY2GAME[k]) { n++; return; }
      if (v && typeof v === 'object') {
        if (Array.isArray(v)) { v.forEach(function (row) { if (row && typeof row === 'object') hit(row.saveKey || row.key); }); return; }
        if (v.saveKey && KEY2GAME[v.saveKey]) { n++; return; }
        Object.keys(v).forEach(function (kk) { hit(kk); });
      }
    });
    return n;
  }
  function normalizeSaves(saves) {
    if (!saves || typeof saves !== 'object') return null;
    var out = {};
    function put(k, v) { if (k && KEY2GAME[k] && isDeletedPayload(v)) { delete out[k]; return; } if (k && KEY2GAME[k]) { var sv = stringifyPayload(v && typeof v === 'object' && !Array.isArray(v) && v.payload !== undefined ? v.payload : v); if (sv !== null) out[k] = sv; } }
    if (Array.isArray(saves)) {
      saves.forEach(function (row) { if (row && typeof row === 'object') put(row.saveKey || row.key, row.payload); });
      return out;
    }
    Object.keys(saves).forEach(function (k) {
      var v = saves[k];
      if (KEY2GAME[k]) { put(k, v); return; }
      if (v && typeof v === 'object') {
        if (Array.isArray(v)) { v.forEach(function (row) { if (row && typeof row === 'object') put(row.saveKey || row.key, row.payload); }); return; }
        if (v.saveKey && KEY2GAME[v.saveKey]) { put(v.saveKey, v.payload); return; }
        Object.keys(v).forEach(function (kk) { put(kk, v[kk]); });
      }
    });
    return out;
  }
  function normalizeLogs(logs) {
    if (!Array.isArray(logs)) return null;
    return logs.map(function (e) {
      if (!e || typeof e !== 'object') return null;
      var ts = e.ts || e.time || (e.createdAt ? Date.parse(e.createdAt) : 0) || (e.savedAt ? Date.parse(e.savedAt) : 0) || Date.now();
      return { ts: num(ts), game: e.game || e.gameId || '', summary: e.summary || '', device: e.device || 'desktop' };
    }).filter(Boolean);
  }
  function applyCloudState(id, data) {
    try {
      if (!data || typeof data !== 'object' || !id) return;
      var saves = normalizeSaves(data.saves);
      var hadRows = countSaveRows(data.saves) > 0;
      var logs = normalizeLogs(data.logs || data.log);
      var d = db(); var acc = d.accounts[id]; if (!acc) return;
      if (saves && (Object.keys(saves).length || hadRows)) {
        acc.saves = saves;
        if (sessionId() === id && lsGet(OWNER_KEY) === id && !devOn()) writeLive(saves);
      }
      acc.cloudHadSaves = hadRows;
      if (logs && logs.length) { acc.log = logs.slice(-LOG_MAX); }
      saveDb(d);
    } catch (e) {}
  }
  function sumStarsField(st) {
    if (Array.isArray(st)) return st.reduce(function (a, b) { return a + Math.max(0, num(b)); }, 0);
    if (st && typeof st === 'object') { var tot = 0; for (var k in st) tot += Math.max(0, num(st[k])); return tot; }
    return 0;
  }
  function cloudScoreOf(gid, saves) {
    saves = saves || {};
    var s = summarize(gid, saves);
    if (!s.has) return null;
    var v;
    if (gid === 'brick') {
      var p = pj(saves['wawa_brick_progress']); var bb = Math.max(0, num(saves['wawa_brick_best']));
      var cl = p && Array.isArray(p.cleared) ? p.cleared.length : 0;
      var un = p ? Math.max(1, num(p.unlocked) || 1) : 1;
      if (un <= 1 && cl === 0 && bb <= 0) return null;
      v = Math.min(99, un) * 1000 + Math.min(99, cl) * 10 + Math.min(9, Math.floor(bb / 1000));
    } else if (gid === 'bungeoppang' || gid === 'burger') {
      // 스테이지(최대 30)*1000 + 별 합계(최대 90)*10 + 코인/챌린지 구간(0~9, 100당 1) -> 순서: 스테이지 > 별 > 코인
      var shop = pj(saves[gid === 'burger' ? 'wawa_burger_save_v2' : 'wawa_bungeoppang_save_v1']);
      var chBest = gid === 'burger' ? Math.max(0, num(saves['wawa_burger_challenge_best_v1'])) : 0;
      if (!shop && !chBest) return null;
      var sst = shop ? Math.max(1, Math.min(30, num(shop.unlocked) || 1)) : 1;
      var sstars = shop ? sumStarsField(shop.stars) : 0;
      var scoin = shop ? Math.max(0, num(shop.coins)) : 0;
      // 게임을 열기만 해도 기본 저장(스테이지 1·별 0·코인 0)이 기록되므로, 실제 진행이 없으면 랭킹에 올리지 않는다
      if (sst <= 1 && Math.floor(sstars) === 0 && scoin <= 0 && chBest <= 0) return null;
      v = sst * 1000 + Math.min(90, Math.floor(sstars)) * 10 + Math.min(9, Math.floor((scoin + chBest) / 100));
    } else if (gid === 'sacheonseong') {
      // 사천성: 도달 스테이지(최대 99)*1000 + 클리어 수(최대 99)*10 + 총점 구간(0~9, 1000점당 1)
      var sd = pj(saves['wawa_sacheonseong_save_v1']);
      if (!sd) return null;
      var sun = Math.max(1, Math.min(99, num(sd.unlocked) || 1));
      var sc2 = 0, ssum = 0;
      if (sd.bestScores && typeof sd.bestScores === 'object') {
        for (var skk in sd.bestScores) { var sv = Math.max(0, num(sd.bestScores[skk])); if (sv > 0) { ssum += sv; sc2++; } }
      }
      if (sun <= 1 && sc2 === 0 && ssum <= 0) return null;
      v = sun * 1000 + Math.min(99, sc2) * 10 + Math.min(9, Math.floor(ssum / 1000));
    } else if (gid === 'solitaire') {
      // 솔리테어: 승리 수(최대 99)*1000 + 최고 점수/5(최대 999, 솔리테어 점수는 5의 배수라 4995점까지 정확)
      var ss = pj(saves['wawa_solitaire_stats']);
      if (!ss) return null;
      var swins = Math.max(0, Math.floor(num(ss.wins)));
      var sbest = Math.max(0, Math.floor(num(ss.best)));
      if (swins <= 0 && sbest <= 0) return null;
      v = Math.min(99, swins) * 1000 + Math.min(999, Math.floor(sbest / 5));
      if (v <= 0) v = 1;
    } else if (gid === 'sokoban') {
      // 소코반: 클리어 수(최대 99)*1000 + 도달 스테이지(최대 99)
      var sk = pj(saves['wawa_sokoban_v2']);
      if (!sk) return null;
      var kc = 0;
      if (sk.best && typeof sk.best === 'object') { for (var kb in sk.best) if (sk.best[kb] != null) kc++; }
      var kun = Math.max(1, Math.min(99, num(sk.unlocked) || 1));
      if (kc <= 0 && kun <= 1) return null;
      v = Math.min(99, kc) * 1000 + kun;
    } else if (gid === 'icefishing') {
      // 얼음낚시: metrics.totalScore 우선, 없으면 도감/레벨/골드로 계산 (서버 0~100000)
      var ic = pj(saves['wawa_icefishing_save_v1']) || pj(saves['wawa_icefishing_v3_save']);
      if (!ic || typeof ic !== 'object') return null;
      var dexCount = ic.dex && typeof ic.dex === 'object' ? Object.keys(ic.dex).length : 0;
      var icCatch = Math.max(0, Math.floor(num(ic.totalCatch)));
      var icLv = Math.max(1, Math.floor(num(ic.lv) || 1));
      var icGold = Math.max(0, Math.floor(num(ic.gold)));
      var mScore = ic.metrics && typeof ic.metrics === 'object' ? Math.max(0, Math.floor(num(ic.metrics.totalScore))) : 0;
      if (icCatch <= 0 && dexCount <= 0 && icLv <= 1 && icGold <= 0) return null;
      v = mScore > 0 ? mScore : (dexCount * 300 + icLv * 120 + Math.floor(icGold / 10));
      if (v <= 0) v = 1;
    } else {
      v = s.rank;
      if (v <= 0) return null;
    }
    v = Math.max(0, Math.floor(num(v)));
    if (v <= 0) return null;
    return Math.min(CLOUD_SCORE_MAX, v);
  }
  var postedScoreCache = {};
  function cloudPostScore(id, gid, acc, force) {
    if (!cloudUrl() || !id || !CLOUD_SCORE_GAMES[gid] || devOn()) return Promise.resolve(null);
    var tok = tokenFor(id); if (!tok) return Promise.resolve(null);
    var v = cloudScoreOf(gid, (acc && acc.saves) || {});
    if (v == null) return Promise.resolve(null);
    var ck = id + ':' + gid;
    if (!force && postedScoreCache[ck] === v) return Promise.resolve(null);
    postedScoreCache[ck] = v;
    return cloudReq('/api/scores', 'POST', { game: gid, floors: v, timeSec: 0 }, { token: tok, keepalive: true }).then(function (res) {
      if (!res || !res.ok) delete postedScoreCache[ck];
      return res;
    }).catch(function () { delete postedScoreCache[ck]; return null; });
  }
  function cloudTextFromScore(gid, v) {
    var L = t(); v = Math.max(0, Math.floor(num(v)));
    if (gid === 'adventure') return L.bones(v);
    if (gid === 'brick' || gid === 'sacheonseong') {
      if (v < 1000) return L.scoreLabel + ' ' + v.toLocaleString();
      return L.stage(Math.floor(v / 1000)) + ' · ' + L.cleared(Math.floor((v % 1000) / 10));
    }
    if ((gid === 'bungeoppang' || gid === 'burger') && v >= 1000) {
      return L.stage(Math.floor(v / 1000)) + ' · ' + L.stars(Math.floor((v % 1000) / 10));
    }
    if (gid === 'solitaire') {
      if (v < 1000) return L.best(v * 5);
      return L.wins(Math.floor(v / 1000)) + ' · ' + L.best((v % 1000) * 5);
    }
    if (gid === 'sokoban' && v >= 1000) {
      return L.cleared(Math.floor(v / 1000)) + ' · ' + L.stage(v % 1000);
    }
    return L.scoreLabel + ' ' + v.toLocaleString();
  }
  function mergedSavesFor(id) {
    var d = db(); var acc = d.accounts[id];
    var saves = {}; var k;
    if (acc && acc.saves) { for (k in acc.saves) saves[k] = acc.saves[k]; }
    if (lsGet(OWNER_KEY) === id) { var live = readLive(); for (k in live) saves[k] = live[k]; }
    return saves;
  }
  // 페이지를 열거나 로그인했을 때: 이미 저장된 모든 게임 진행도로 랭킹 점수를 올린다(서버는 계정별 최고값만 유지).
  function cloudBackfillScores(id, onlyGid) {
    try {
      if (!cloudUrl() || !id || devOn() || sessionId() !== id) return Promise.resolve();
      if (!tokenFor(id)) return Promise.resolve();
      var merged = { saves: mergedSavesFor(id) };
      var ps = [];
      GAMES.forEach(function (g) {
        if (!CLOUD_SCORE_GAMES[g.id]) return;
        if (onlyGid && g.id !== onlyGid) return;
        ps.push(cloudPostScore(id, g.id, merged));
      });
      return Promise.all(ps);
    } catch (e) { return Promise.resolve(); }
  }
  function pushAllSaves(id) {
    try {
      var d = db(); var acc = d.accounts[id]; if (!acc) return;
      GAMES.forEach(function (g) { if (g.keys.some(function (k) { return acc.saves && acc.saves[k] != null; })) cloudPutSave(id, g.id, acc); });
    } catch (e) {}
  }
  function cloudAuth(kind, id, pin) {
    if (!cloudUrl()) return Promise.resolve({ offline: true });
    return cloudReq(kind === 'signup' ? '/api/auth/register' : '/api/auth/login', 'POST', { username: id, pin: pin }, { auth: false }).then(function (res) {
      if (!res || res.offline) return { offline: true };
      if (res.ok) {
        var data = res.data || {};
        if (data.token) setTokenFor(id, String(data.token));
        rememberGmFlag(id, data);
        return { ok: true, data: data };
      }
      var code = (res.data && typeof res.data === 'object' && res.data.error) ? String(res.data.error) : '';
      if (kind === 'signup' && res.status === 409) return { authError: 409, code: code };
      if (kind === 'login' && (res.status === 401 || res.status === 404)) return { authError: res.status, code: code };
      if (res.status >= 400 && res.status < 500) return { rejected: res.status, code: code };
      return { offline: true };
    });
  }
  function cloudMe() {
    var id = sessionId(); if (!id || !cloudUrl()) return Promise.resolve(null);
    var tok = tokenFor(id); if (!tok) return Promise.resolve(null);
    cloudToken = tok;
    return cloudReq('/api/auth/me', 'GET', undefined, { token: tok }).then(function (res) {
      if (!res || !res.ok) { if (res && !res.offline && res.status === 401) setTokenFor(id, null); return null; }
      applyCloudState(id, res.data);
      rememberGmFlag(id, res.data);
      cloudBackfillScores(id);
      renderAll();
      notifyDevChange(false);
      return res.data;
    }).catch(function () { return null; });
  }
  function cloudPutSave(id, gid, acc, removed) {
    if (!cloudUrl() || !id || devOn()) return;
    var tok = tokenFor(id);
    if (!tok) return;
    var g = null; GAMES.forEach(function (x) { if (x.id === gid) g = x; });
    if (!g) return;
    var sum = summarize(gid, acc.saves || {});
    g.keys.forEach(function (k) {
      if (!acc.saves || !Object.prototype.hasOwnProperty.call(acc.saves, k)) {
        if (!removed || removed.indexOf(k) < 0) return;
        var gone = {}; gone[DELETED_MARK] = true;
        cloudReq('/api/save', 'PUT', { gameId: gid, saveKey: k, payload: gone, summary: sum.text, device: device() }, { token: tok }).catch(function () {});
        return;
      }
      var raw = acc.saves[k], payload = raw;
      if (typeof raw === 'string') { try { payload = JSON.parse(raw); } catch (e) { payload = raw; } }
      cloudReq('/api/save', 'PUT', { gameId: gid, saveKey: k, payload: payload, summary: sum.text, device: device() }, { token: tok, keepalive: true }).catch(function () {});
    });
    cloudPostScore(id, gid, acc);
  }
  function extractRows(data) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== 'object') return null;
    var c = [data.list, data.rows, data.scores, data.ranking, data.items, data.entries, data.data];
    for (var i = 0; i < c.length; i++) if (Array.isArray(c[i])) return c[i];
    return null;
  }
  function cloudScores(gid) {
    if (!cloudUrl()) return Promise.resolve(null);
    var id = sessionId(); var tok = id ? (tokenFor(id) || cloudToken) : null;
    return cloudReq('/api/scores?game=' + encodeURIComponent(gid) + '&limit=20', 'GET', undefined, { token: tok, auth: true }).then(function (res) {
      if (!res || !res.ok) { delete cloudRank[gid]; cloudRankOk[gid] = false; return null; }
      var rows = extractRows(res.data);
      if (!rows) { delete cloudRank[gid]; cloudRankOk[gid] = false; return null; }
      cloudRank[gid] = rows.map(function (r) {
        r = r || {};
        var nm = String(r.id != null ? r.id : (r.username != null ? r.username : (r.name != null ? r.name : (r.maskedId || r.masked || ''))));
        var sc = num(r.score != null ? r.score : (r.rankScore != null ? r.rankScore : r.floors));
        return { id: nm, score: sc, summary: r.summary || '', isMe: !!r.isMe, masked: nm.indexOf('*') >= 0, cloudScore: r.floors != null };
      });
      cloudRankOk[gid] = true;
      return cloudRank[gid];
    }).catch(function () { delete cloudRank[gid]; cloudRankOk[gid] = false; return null; });
  }

  /* ---------- DOM ---------- */
  var CSS = '' +
  '.wa-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(22,12,6,.78);backdrop-filter:blur(4px);opacity:0;visibility:hidden;transition:opacity .18s ease,visibility .18s;font-family:"Gothic A1","Noto Sans CJK KR","Noto Sans KR","Noto Sans JP",sans-serif;box-sizing:border-box}' +
  '.wa-ov *{box-sizing:border-box}' +
  '.wa-ov.open{opacity:1;visibility:visible}' +
  '.wa-panel{width:min(420px,100%);max-height:calc(100dvh - 24px);overflow-y:auto;background:linear-gradient(180deg,#f9edd2,#f0d9ae);color:#4a2c18;border-radius:24px;border:5px solid #c8925a;box-shadow:0 0 0 4px #2a180d,0 20px 50px rgba(0,0,0,.6);padding:12px 16px 10px}' +
  '.wa-head{text-align:center}.wa-title{margin:0;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:25px;color:#7a3f12;line-height:1.15;font-weight:400}' +
  '.wa-sub{margin:5px 0 0;font-size:13px;color:#6a4327;line-height:1.45;word-break:keep-all}html[lang="ja"] .wa-sub,html[lang="en"] .wa-sub{word-break:normal}' +
  '.wa-langs{display:flex;width:max-content;margin:6px auto 0;gap:4px;padding:3px 6px;border-radius:999px;background:linear-gradient(180deg,#4b2d1a,#3a2416);border:2px solid #c8925a}' +
  '.wa-langs button{appearance:none;cursor:pointer;border:2px solid rgba(200,146,90,.55);background:none;color:#fbe7bf;border-radius:9px;font-size:12px;font-weight:800;padding:3px 8px}' +
  '.wa-langs button.on{background:rgba(255,196,70,.28);border-color:#ffd24a;color:#ffd24a}' +
  '.wa-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0;padding:4px;border-radius:16px;background:#e6cd9f;border:2px solid #c8925a}' +
  '.wa-tab{appearance:none;cursor:pointer;border:2px solid transparent;border-radius:12px;padding:9px 6px;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:17px;color:#6a4327;background:none}' +
  '.wa-tab.on{color:#3d2414;background:linear-gradient(180deg,#ffd766,#f2a33a);border-color:#7a4510;box-shadow:0 2px 0 #8a4e12}' +
  '.wa-label{display:flex;justify-content:space-between;align-items:baseline;font-weight:800;font-size:13px;color:#6a4327;margin:0 2px 5px}.wa-label .hint{font-weight:600;font-size:11.5px;color:#8a6444}' +
  '.wa-id{width:100%;font-family:inherit;font-weight:700;font-size:18px;color:#3d2414;padding:11px 13px;border-radius:14px;border:3px solid #c8925a;background:#fff8e6;box-shadow:inset 0 2px 4px rgba(90,50,20,.15);outline:none}' +
  '.wa-id:focus{border-color:#f2a33a;box-shadow:0 0 0 3px rgba(255,210,74,.55),inset 0 2px 4px rgba(90,50,20,.15)}' +
  '.wa-pinhead{display:flex;justify-content:space-between;align-items:center;margin:8px 2px 4px}.wa-pinhead .wa-label{margin:0}' +
  '.wa-eye{appearance:none;cursor:pointer;border:2px solid #c8925a;background:#fff8e6;color:#6a4327;border-radius:999px;font-size:12px;font-weight:800;padding:3px 9px}' +
  '.wa-pins{display:flex;justify-content:center;gap:10px;cursor:pointer;border-radius:14px;padding:2px;outline:none}' +
  '.wa-pin{width:50px;height:48px;border-radius:14px;border:3px solid #c8925a;background:#fff8e6;display:grid;place-items:center;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:28px;color:#7a3f12;box-shadow:inset 0 2px 4px rgba(90,50,20,.15)}' +
  '.wa-pin.next{border-color:#f2a33a;box-shadow:0 0 0 3px rgba(255,210,74,.5),inset 0 2px 4px rgba(90,50,20,.15)}' +
  '.wa-pin .dot{width:18px;height:18px;border-radius:50%;background:#7a3f12}' +
  '.wa-pins.shake{animation:waShake .32s}@keyframes waShake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}' +
  '.wa-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:8px}' +
  '.wa-key{appearance:none;cursor:pointer;height:46px;border-radius:14px;border:2px solid #c8925a;background:linear-gradient(180deg,#fff8e6,#f3dfb6);color:#4a2c18;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:26px;box-shadow:0 3px 0 #b98a55;user-select:none;touch-action:manipulation}' +
  '.wa-key:active{transform:translateY(2px);box-shadow:0 1px 0 #b98a55;background:#ffe7a8}' +
  '.wa-key.fn{font-size:17px;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#e9d3a8,#d9bb88);color:#5a381c}' +
  '.wa-msg{min-height:18px;margin:6px 2px 0;font-size:13px;font-weight:800;text-align:center;line-height:1.35}.wa-msg.err{color:#b3261e}.wa-msg.ok{color:#2f6b2a}' +
  '.wa-btn{appearance:none;cursor:pointer;border-radius:14px;border:2px solid #7a4510;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:16px;line-height:1.1;padding:9px 14px;color:#3d2414;background:linear-gradient(180deg,#ffd766,#f2a33a);box-shadow:0 3px 0 #8a4e12}' +
  '.wa-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #8a4e12}.wa-btn:disabled{cursor:not-allowed;filter:grayscale(.6) brightness(.8);opacity:.7}' +
  '.wa-btn.wood{color:#fbe7bf;background:linear-gradient(180deg,#6a4327,#4b2d1a);border-color:#c8925a;box-shadow:0 3px 0 #2a180d}' +
  '.wa-btn.small{font-size:14px;padding:7px 10px;border-radius:12px}' +
  '.wa-submit{width:100%;margin-top:4px;font-size:20px;padding:11px 10px;border-radius:16px}' +
  '.wa-guestwrap{text-align:center;margin-top:7px}.wa-guest{appearance:none;cursor:pointer;background:none;border:0;color:#7a5636;font-size:14px;font-weight:800;text-decoration:underline;text-underline-offset:3px;padding:4px 6px;font-family:inherit}' +
  '.wa-guestnote{display:block;font-size:11.5px;color:#8a6444;margin-top:2px}.wa-note{margin:5px 0 0;text-align:center;font-size:11px;color:#9a7550}' +
  '.wa-newid{z-index:2147483500}.wa-newid .wa-panel{width:min(380px,100%);text-align:center;padding:20px 18px 16px}' +
  '.wa-newid-id{margin:14px auto 12px;padding:12px 10px;border-radius:16px;background:#fff8e6;border:3px dashed #e0a526;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:30px;color:#7a3f12;word-break:break-all;line-height:1.2}' +
  '.wa-newid-body{margin:0 2px 14px;font-size:14px;font-weight:700;color:#5a381c;line-height:1.55;word-break:keep-all}html[lang="ja"] .wa-newid-body,html[lang="en"] .wa-newid-body{word-break:normal}' +
  '.wa-remember{margin:8px 0 2px;padding:8px 11px;border-radius:12px;background:#fff1c2;border:2px solid #e0a526;color:#6a3a10;font-size:12.5px;font-weight:800;line-height:1.45;text-align:center;word-break:keep-all}html[lang="ja"] .wa-remember,html[lang="en"] .wa-remember{word-break:normal}' +
  '.wa-x{appearance:none;cursor:pointer;width:36px;height:36px;border-radius:50%;border:2px solid #7a4510;background:linear-gradient(180deg,#ffd766,#f2a33a);color:#3d2414;font-size:18px;font-weight:900;box-shadow:0 2px 0 #8a4e12;flex:none}' +
  '.wa-dhead{display:flex;align-items:center;justify-content:space-between;gap:8px}.wa-dhead h2{margin:0;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:24px;color:#7a3f12;font-weight:400}' +
  '.wa-card{margin-top:12px;padding:10px 12px;border-radius:16px;background:#fff8e6;border:2px solid #d9b27a;font-size:13px;line-height:1.6}.wa-card .k{color:#8a6444;font-weight:700;margin-right:6px}' +
  '.wa-sec{margin:14px 0 8px;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:18px;color:#7a3f12;font-weight:400;display:flex;align-items:center;gap:8px}' +
  '.wa-count{font-family:inherit;font-weight:800;font-size:12px;background:#f2a33a;color:#3d2414;border-radius:999px;padding:2px 9px}' +
  '.wa-sgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.wa-sitem{padding:6px 8px;border-radius:12px;background:#fff8e6;border:2px solid #d9b27a;min-width:0}' +
  '.wa-sitem .n{font-weight:800;font-size:12.5px;line-height:1.2}.wa-sitem .p{font-size:11.5px;color:#7a5636;margin-top:2px}' +
  '.wa-log{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.wa-logrow{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;padding:7px 10px;border-radius:12px;background:#fff8e6;border:2px solid #d9b27a;font-size:12.5px}' +
  '.wa-logrow .t{color:#8a6444;font-variant-numeric:tabular-nums;white-space:nowrap}.wa-logrow .g{font-weight:800;color:#6a3a10}.wa-logrow .s{grid-column:2;color:#5a381c}.wa-logrow .d{grid-column:1;font-size:11px;color:#8a6444}' +
  '.wa-empty{padding:14px;border-radius:12px;background:#fff8e6;border:2px dashed #d9b27a;text-align:center;color:#8a6444;font-size:13px}' +
  '.wa-foot{margin-top:14px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}' +
  '.wa-rtabs{display:flex;gap:6px;overflow-x:auto;margin:10px 0 8px;padding-bottom:2px}.wa-rtab{flex:none;appearance:none;cursor:pointer;border-radius:999px;border:2px solid #c8925a;background:#fff8e6;color:#6a4327;font-weight:800;font-size:12.5px;padding:6px 11px;font-family:inherit;white-space:nowrap}' +
  '.wa-rtab.on{background:linear-gradient(180deg,#ffd766,#f2a33a);border-color:#7a4510;color:#3d2414}' +
  '.wa-rnote{font-size:12px;color:#8a6444;margin:0 2px 6px}.wa-myrank{font-size:13px;font-weight:800;color:#7a3f12;margin:6px 2px}' +
  '.wa-rfoot{display:flex;justify-content:center;margin:12px 0 2px}.wa-rankpage{display:inline-flex;align-items:center;justify-content:center;min-width:min(260px,100%);text-decoration:none;text-align:center}' +
  '.wa-rlist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}' +
  '.wa-rrow{display:grid;grid-template-columns:38px 1fr auto;align-items:center;gap:8px;padding:7px 10px;border-radius:12px;background:#fff8e6;border:2px solid #d9b27a;font-size:13.5px}' +
  '.wa-rrow .rk{font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:18px;color:#7a3f12;text-align:center}' +
  '.wa-rrow .rid{font-weight:800;color:#4a2c18;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;gap:6px;min-width:0}' +
  '.wa-rrow .rr{font-size:12px;color:#6a4327;text-align:right}' +
  '.wa-rrow.me{background:#fff1c2;border-color:#e0a526;box-shadow:0 0 0 2px rgba(255,196,70,.6)}' +
  '.wa-me{flex:none;font-size:11px;font-weight:900;border-radius:999px;padding:1px 7px;background:#d9482b;color:#fff}' +
  '#wawaAcctBar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 auto 14px;max-width:100%;padding:8px 10px;border-radius:16px;background:linear-gradient(180deg,rgba(75,45,26,.94),rgba(58,36,22,.94));border:3px solid #c8925a;box-shadow:0 0 0 3px #2a180d,0 6px 14px rgba(0,0,0,.4);font-family:"Gothic A1","Noto Sans CJK KR",sans-serif}' +
  '#wawaAcctBar .wa-who{display:flex;align-items:center;gap:7px;font-family:"Do Hyeon","Gothic A1",sans-serif;font-size:19px;color:#ffd24a;min-width:0;flex:1 1 auto}' +
  '#wawaAcctBar .wa-who .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:38vw}' +
  '#wawaAcctBar .wa-badge{font-size:11px;font-weight:800;border-radius:999px;padding:3px 8px;white-space:nowrap;background:#8a5a32;color:#fff3dc}' +
  '#wawaAcctBar .wa-acts{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}' +
  '.wa-toast{position:fixed;left:50%;bottom:max(22px,env(safe-area-inset-bottom));transform:translate(-50%,20px);z-index:2147483600;background:rgba(42,24,13,.95);color:#ffe7a8;border:2px solid #c8925a;border-radius:999px;padding:9px 18px;font-weight:800;font-size:14px;box-shadow:0 6px 18px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;max-width:92vw;text-align:center;font-family:"Gothic A1","Noto Sans CJK KR",sans-serif}' +
  '.wa-toast.show{opacity:1;transform:translate(-50%,0)}' +
  '#wawaAcctBar .wa-gmdev{font-family:"Gothic A1","Noto Sans CJK KR",sans-serif;font-weight:900;letter-spacing:.5px;font-size:12.5px;padding:6px 10px;border-radius:10px;border:2px solid #6b7280;background:#2b2f3a;color:#c9cbd6;cursor:pointer;white-space:nowrap;line-height:1.2}' +
  '#wawaAcctBar .wa-gmdev.on{border-color:#ffbf3c;background:#46320a;color:#ffd166;box-shadow:0 0 0 2px rgba(255,191,60,.35)}' +
  '#wawaAcctBar .wa-gmdev[hidden]{display:none}' +
  '@media (max-width:480px){#wawaAcctBar .wa-acts{width:100%;margin-left:0}#wawaAcctBar .wa-acts .wa-btn{flex:1;padding:7px 6px;font-size:13.5px}.wa-sgrid{grid-template-columns:1fr 1fr}}' +
  '@media (max-height:820px){.wa-key{height:42px;font-size:24px}.wa-pin{width:46px;height:44px;font-size:25px}.wa-title{font-size:23px}}' +
  '@media (max-height:700px){.wa-key{height:38px}.wa-pin{width:42px;height:40px}}';

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var pin = '', pinVisible = false, revealIdx = -1, revealTimer = null;
  var loginEl, drawerEl, rankEl, toastEl, barEl, newIdEl;
  var newIdPending = null; // { id: 새 ID, after: 확인 뒤 실행할 동작 }
  var NEW_ID_SS = 'wawa_new_id_notice_v1';
  var rankGame = 'bungeoppang';
  var cloudRank = {};
  var cloudRankOk = {}; // 게임별 클라우드(현재 랭킹) 조회 성공 여부: true 성공, false 실패(이 기기 기록으로 대체), undefined 아직 모름
  var RANK_PAGE_URL = 'https://wawa-ranking.apps.grok.bot/';

  function buildDom() {
    var st = document.createElement('style'); st.id = 'wawaAccountCss'; st.textContent = CSS; document.head.appendChild(st);
    loginEl = el('<div class="wa-ov" id="wawaLoginOverlay" role="dialog" aria-modal="true" aria-labelledby="waLoginTitle">' +
      '<div class="wa-panel"><div class="wa-head"><h2 class="wa-title" id="waLoginTitle"></h2><p class="wa-sub" id="waLoginSub"></p>' +
      '<div class="wa-langs" id="waLangs"><button type="button" data-walang="ko">한국어</button><button type="button" data-walang="en">English</button><button type="button" data-walang="ja">日本語</button></div></div>' +
      '<form id="waForm" autocomplete="off" novalidate>' +
      '<label class="wa-label" for="waId"><span id="waIdLabel"></span><span class="hint" id="waIdHint"></span></label>' +
      '<input class="wa-id" id="waId" type="text" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<div class="wa-pinhead"><div class="wa-label"><span id="waPinLabel"></span></div><button type="button" class="wa-eye" id="waEye"></button></div>' +
      '<div class="wa-pins" id="waPins" tabindex="0" role="group" aria-label="PIN"><div class="wa-pin"></div><div class="wa-pin"></div><div class="wa-pin"></div><div class="wa-pin"></div></div>' +
      '<div class="wa-keys" id="waKeys"></div><div class="wa-msg" id="waMsg" aria-live="polite"></div>' +
      '<button type="submit" class="wa-btn wa-submit" id="waSubmit" disabled></button></form>' +
      '<p class="wa-remember" id="waRemember"></p>' +
      '<p class="wa-note" id="waNote"></p></div></div>');
    document.body.appendChild(loginEl);
    newIdEl = el('<div class="wa-ov wa-newid" id="wawaNewIdOverlay" role="dialog" aria-modal="true" aria-labelledby="waNewIdTitle">' +
      '<div class="wa-panel"><h2 class="wa-title" id="waNewIdTitle"></h2><div class="wa-newid-id" id="waNewIdValue"></div>' +
      '<p class="wa-newid-body" id="waNewIdBody"></p><button type="button" class="wa-btn wa-submit" id="waNewIdOk"></button></div></div>');
    document.body.appendChild(newIdEl);
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'B'];
    $('waKeys').innerHTML = keys.map(function (k) {
      if (k === 'C') return '<button type="button" class="wa-key fn" data-k="C" id="waKeyClear"></button>';
      if (k === 'B') return '<button type="button" class="wa-key fn" data-k="B" aria-label="backspace"><svg viewBox="0 0 32 22" width="30" height="21" aria-hidden="true"><path d="M10 2h19a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H10L2 11z" fill="none" stroke="#5a381c" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 7l8 8M23 7l-8 8" stroke="#5a381c" stroke-width="2.2" stroke-linecap="round"/></svg></button>';
      return '<button type="button" class="wa-key" data-k="' + k + '">' + k + '</button>';
    }).join('');

    drawerEl = el('<div class="wa-ov" id="wawaLogOverlay" role="dialog" aria-modal="true" aria-labelledby="waDrawerTitle"><div class="wa-panel" style="width:min(460px,100%)">' +
      '<div class="wa-dhead"><h2 id="waDrawerTitle"></h2><button type="button" class="wa-x" id="waDrawerClose" aria-label="close">✕</button></div>' +
      '<div class="wa-card" id="waAcctCard"></div><div class="wa-sec"><span id="waSavedTitle"></span></div><div class="wa-sgrid" id="waSaveGrid"></div>' +
      '<div class="wa-sec"><span id="waLogTitle"></span><span class="wa-count" id="waLogCount"></span></div><ul class="wa-log" id="waLogList"></ul>' +
      '<div class="wa-foot" id="waDrawerFoot"></div></div></div>');
    document.body.appendChild(drawerEl);

    rankEl = el('<div class="wa-ov" id="wawaRankOverlay" role="dialog" aria-modal="true" aria-labelledby="waRankTitle"><div class="wa-panel" style="width:min(480px,100%)">' +
      '<div class="wa-dhead"><h2 id="waRankTitle"></h2><button type="button" class="wa-x" id="waRankClose" aria-label="close">✕</button></div>' +
      '<div class="wa-rtabs" id="waRankTabs" role="tablist"></div><p class="wa-rnote" id="waRankNote"></p><div class="wa-myrank" id="waMyRank"></div>' +
      '<ol class="wa-rlist" id="waRankList"></ol>' +
      '<div class="wa-rfoot"><a class="wa-btn wa-rankpage" id="waRankPage" target="_top" rel="noopener" href="' + RANK_PAGE_URL + '"></a></div></div></div>');
    document.body.appendChild(rankEl);

    toastEl = el('<div class="wa-toast" id="wawaAcctToast" role="status" aria-live="polite"></div>');
    document.body.appendChild(toastEl);

    if (isHub) {
      barEl = el('<section id="wawaAcctBar" aria-live="polite"><div class="wa-who"><span aria-hidden="true">👤</span><span class="nm" id="waBarName"></span><span class="wa-badge" id="waBarBadge"></span></div>' +
        '<div class="wa-acts"><button type="button" class="wa-btn small" id="waBarLog"></button><button type="button" class="wa-btn small" id="waBarRank"></button><button type="button" class="wa-btn small wood" id="waBarAuth"></button><button type="button" class="wa-gmdev" id="waBarGmDev" hidden aria-pressed="false">DEV OFF</button></div></section>');
      var header = document.querySelector('main.wrap > header') || document.querySelector('header');
      if (header && header.parentNode) header.parentNode.insertBefore(barEl, header.nextSibling);
      else document.body.appendChild(barEl);
    }
    wire();
  }

  var toastTimer = null;
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200); }

  /* ---------- login modal ---------- */
  function loginOpen() { return loginEl && loginEl.classList.contains('open'); }
  window.WawaAccountLoginOpen = loginOpen;
  function openLogin(m) {
    pin = ''; revealIdx = -1; setMsg('');
    $('waId').value = '';
    setMsg('');
    loginEl.classList.add('open');
    renderPin();
  }
  function closeLogin() { loginEl.classList.remove('open'); }
  function setMsg(text, kind) { var m = $('waMsg'); m.textContent = text || ''; m.className = 'wa-msg' + (kind ? ' ' + kind : ''); }
  function renderPin() {
    var boxes = $('waPins').children;
    for (var i = 0; i < 4; i++) {
      var b = boxes[i]; var filled = i < pin.length;
      b.className = 'wa-pin' + (i === pin.length && pin.length < 4 ? ' next' : '');
      if (!filled) b.innerHTML = '';
      else if (pinVisible || i === revealIdx) b.textContent = pin[i];
      else b.innerHTML = '<span class="dot"></span>';
    }
    var idOk = $('waId').value.trim().length > 0;
    $('waSubmit').disabled = !(idOk && pin.length === 4);
    $('waEye').textContent = pinVisible ? t().hide : t().show;
  }
  function pinPush(d) {
    if (pin.length >= 4) return;
    pin += d; revealIdx = pin.length - 1;
    clearTimeout(revealTimer); revealTimer = setTimeout(function () { revealIdx = -1; renderPin(); }, 650);
    if ($('waMsg').classList.contains('err')) setMsg('');
    renderPin();
  }
  function pinPop() { if (!pin.length) return; pin = pin.slice(0, -1); revealIdx = -1; renderPin(); }
  function pinClear() { pin = ''; revealIdx = -1; renderPin(); }

  function switchToAccount(d, id) {
    // 이전 소유자 저장 → 새 계정 저장 복원
    var prevOwner = lsGet(OWNER_KEY) || '__guest__';
    if (!devOn()) snapshotOwner(d, prevOwner);
    lsSet(SESS_KEY, JSON.stringify({ id: id }));
    ssDel(GUEST_SS);
    saveDb(d);
    if (!devOn()) writeLive(d.accounts[id].saves);
    lsSet(OWNER_KEY, id);
  }

  var authBusy = false;
  function shakePins() { var pb = $('waPins'); pb.classList.remove('shake'); void pb.offsetWidth; pb.classList.add('shake'); }

  function finishSignup(id, p, cloudData) {
    var L = t();
    var d = db();
    var wasLogged = isLoggedIn();
    var prevId = sessionId();
    if (Object.prototype.hasOwnProperty.call(d.accounts, id)) { setMsg(L.errTaken, 'err'); return; }
    var salt = newSalt();
    var prevOwner = lsGet(OWNER_KEY) || '__guest__';
    if (!devOn()) snapshotOwner(d, prevOwner);
    var carry = (!wasLogged && d.guest && d.guest.saves) ? JSON.parse(JSON.stringify(d.guest.saves)) : {};
    var carried = !wasLogged && hasAnyProgress(carry);
    d.accounts[id] = { id: id, salt: salt, pinHash: hashPin(p, salt), createdAt: Date.now(), saves: carry, log: [], saveCount: 0 };
    if (carried) {
      GAMES.forEach(function (g) {
        var has = g.keys.some(function (k) { return carry[k] != null; });
        if (has) { var sm = summarize(g.id, carry); d.accounts[id].log.push({ ts: Date.now(), game: g.id, summary: sm.text, device: device() }); d.accounts[id].saveCount++; }
      });
    }
    lsSet(SESS_KEY, JSON.stringify({ id: id })); ssDel(GUEST_SS);
    saveDb(d);
    if (!devOn()) writeLive(carry);
    lsSet(OWNER_KEY, id);
    if (cloudData) { applyCloudState(id, cloudData); if (carried) pushAllSaves(id); cloudBackfillScores(id); }
    closeLogin();
    renderAll();
    toast(L.okCreated + id + '!' + (carried ? L.carried : ''));
    var needReload = (wasLogged && prevId !== id) || (!isHub && carried);
    showNewIdNotice(id, needReload ? reloadForAccountChange : null);
  }

  function finishLogin(id, p, cloudData) {
    var L = t();
    var d = db();
    var prevId = sessionId();
    var acc = Object.prototype.hasOwnProperty.call(d.accounts, id) ? d.accounts[id] : null;
    if (!acc) {
      if (!cloudData) { setMsg(L.errNoAccount, 'err'); return; }
      var salt = newSalt();
      acc = d.accounts[id] = { id: id, salt: salt, pinHash: hashPin(p, salt), createdAt: Date.now(), saves: {}, log: [], saveCount: 0 };
    } else if (!cloudData && hashPin(p, acc.salt) !== acc.pinHash) {
      setMsg(L.errWrongPin, 'err'); pinClear(); shakePins(); return;
    } else if (cloudData && hashPin(p, acc.salt) !== acc.pinHash) {
      var salt2 = newSalt(); acc.salt = salt2; acc.pinHash = hashPin(p, salt2);
    }
    if (prevId === id) {
      if (cloudData) {
        applyCloudState(id, cloudData);
        if (!countSaveRows(cloudData.saves)) pushAllSaves(id);
        cloudBackfillScores(id);
      }
      closeLogin(); renderAll(); return;
    }
    switchToAccount(d, id);
    if (cloudData) {
      applyCloudState(id, cloudData);
      if (!countSaveRows(cloudData.saves)) pushAllSaves(id);
      cloudBackfillScores(id);
    }
    closeLogin();
    renderAll();
    toast(L.okLogin + id + '!');
    reloadForAccountChange();
  }

  function localAcc(id) { var d = db(); return Object.prototype.hasOwnProperty.call(d.accounts, id) ? d.accounts[id] : null; }
  function localPinOk(id, p) { var a = localAcc(id); return !!a && hashPin(p, a.salt) === a.pinHash; }
  // 서버가 비공개였을 때 이 브라우저에만 만들어진(클라우드 토큰 없는) 계정을 서버에 올리고 기록을 밀어 올린다
  // 서버가 비공개였을 때 이 브라우저에만 만들어진(클라우드 토큰 없는) 계정을 서버에 올리고 기록을 밀어 올린다
  function claimLocalAccount(id, p) {
    return cloudAuth('signup', id, p).then(function (r) {
      if (r && r.ok) return { ok: true, data: r.data || {} };
      if (r && r.authError === 409) {
        return cloudAuth('login', id, p).then(function (lr) {
          if (lr && lr.ok) return { ok: true, data: lr.data || {} };
          if (lr && (lr.authError === 401 || lr.authError === 409)) return { dup: true };
          return { offline: true };
        });
      }
      return { offline: true };
    }).then(function (res) {
      authBusy = false; renderPin();
      if (res && res.dup) { setMsg(t().errTaken, 'err'); pinClear(); shakePins(); return; }
      finishLogin(id, p, res && res.ok ? res.data : null);
      if (res && res.ok) pushAllSaves(id);
    }).catch(function () { authBusy = false; renderPin(); finishLogin(id, p, null); });
  }

  function doneBusy() { authBusy = false; renderPin(); }
  function showTaken() { setMsg(t().errTaken, 'err'); pinClear(); shakePins(); }
  function showRejected(r) {
    var L = t();
    if (r && r.code === 'INVALID_PIN') setMsg(L.errPin4, 'err');
    else setMsg(L.errEmptyId, 'err');
  }

  // 통합 시작: 로그인 시도 → 없는 이름이면 자동 생성 → 바로 시작
  function submitAuth() {
    if (authBusy) return;
    var L = t();
    var id = $('waId').value.trim();
    if (!id) { setMsg(L.errEmptyId, 'err'); $('waId').focus(); return; }
    if (pin.length !== 4) { setMsg(L.errPin4, 'err'); return; }
    var p = pin;
    authBusy = true;
    $('waSubmit').disabled = true;
    cloudAuth('login', id, p).then(function (r) {
      // 1) 서버에 있고 비밀번호 일치 → 로그인 + 클라우드 이어하기
      if (r && r.ok) { doneBusy(); finishLogin(id, p, r.data || {}); return; }
      // 2) 서버에 있지만 비밀번호 불일치
      if (r && r.authError === 401) { doneBusy(); showTaken(); return; }
      // 3) 서버에 없는 이름
      if (r && r.authError === 404) {
        if (localAcc(id)) {
          // 예전에 이 기기에만 만들어진 계정
          if (localPinOk(id, p)) {
            if (!tokenFor(id)) { claimLocalAccount(id, p); return; }
            doneBusy(); finishLogin(id, p, null); return;
          }
          doneBusy(); showTaken(); return;
        }
        return cloudAuth('signup', id, p).then(function (sr) {
          if (sr && sr.ok) { doneBusy(); finishSignup(id, p, sr.data || {}); return; }
          if (sr && sr.authError === 409) {
            // 동시에 같은 이름이 먼저 만들어진 경우: 다시 로그인 확인
            return cloudAuth('login', id, p).then(function (lr) {
              doneBusy();
              if (lr && lr.ok) { finishLogin(id, p, lr.data || {}); return; }
              if (lr && lr.offline) { localStart(id, p); return; }
              showTaken();
            });
          }
          doneBusy();
          if (sr && sr.rejected) { showRejected(sr); return; }
          localStart(id, p); // 생성 중 서버 연결 끊김 → 이 기기에 생성
        });
      }
      doneBusy();
      if (r && r.rejected) { showRejected(r); return; }
      // 4) 서버 오프라인 → 이 기기 계정으로 처리
      localStart(id, p);
    }).catch(function () { doneBusy(); localStart(id, p); });
  }

  function localStart(id, p) {
    if (localAcc(id)) {
      if (localPinOk(id, p)) finishLogin(id, p, null);
      else showTaken();
      return;
    }
    finishSignup(id, p, null);
  }


  function logout() {
    var d = db();
    var id = sessionId();
    if (id && !devOn()) snapshotOwner(d, id);
    saveDb(d);
    lsDel(SESS_KEY);
    ssDel(GUEST_SS);
    if (!devOn()) writeLive(d.guest.saves);
    lsSet(OWNER_KEY, '__guest__');
    cloudToken = null;
    closeDrawer();
    renderAll();
    toast(t().logoutToast);
    openLogin('login');
    if (!isHub) { try { sessionStorage.setItem('wawa_reload_after_logout', '1'); } catch (e) {} }
  }

  /* ---------- new ID notice (처음 만들어진 ID를 기억하도록 한 번 안내) ---------- */
  function showNewIdNotice(id, after) {
    newIdPending = { id: id, after: after || null };
    ssSet(NEW_ID_SS, id);
    renderNewIdNotice();
    newIdEl.classList.add('open');
    try { $('waNewIdOk').focus(); } catch (e) {}
  }
  function renderNewIdNotice() {
    if (!newIdEl || !newIdPending) return;
    var L = t();
    $('waNewIdTitle').textContent = L.newIdTitle;
    $('waNewIdValue').textContent = newIdPending.id;
    $('waNewIdBody').textContent = L.newIdBody(newIdPending.id);
    $('waNewIdOk').textContent = L.newIdOk;
  }
  function newIdOpen() { return !!(newIdEl && newIdEl.classList.contains('open')); }
  function closeNewIdNotice() {
    if (!newIdOpen()) return;
    newIdEl.classList.remove('open');
    ssDel(NEW_ID_SS);
    var after = newIdPending && newIdPending.after;
    newIdPending = null;
    if (after) after();
  }

  /* ---------- account/log drawer ---------- */
  function fmtTime(ts) {
    var d = new Date(ts); function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getMonth() + 1) + '/' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function openDrawer() { renderDrawer(); drawerEl.classList.add('open'); }
  function closeDrawer() { drawerEl.classList.remove('open'); }
  function renderDrawer() {
    var L = t(); var d = db(); var id = sessionId();
    $('waDrawerTitle').textContent = L.drawerTitle;
    var card = $('waAcctCard'), grid = $('waSaveGrid'), list = $('waLogList');
    if (id) {
      var acc = d.accounts[id];
      var saves = readLive();
      card.innerHTML = '<div><span class="k">' + L.acctK + '</span>👤 ' + esc(id) + '</div>' +
        '<div><span class="k">' + L.modeK + '</span>' + (cloudOnline ? L.cloudMode : L.localMode) + '</div>' +
        '<div><span class="k">' + L.createdK + '</span>' + fmtTime(acc.createdAt || Date.now()) + '</div>' +
        '<div><span class="k">' + L.savesK + '</span>' + L.times(acc.saveCount || 0) + '</div>' +
        '<div><span class="k">' + L.pinK + '</span>' + L.pinHashed + '</div>';
      $('waSavedTitle').textContent = L.savedTitle;
      grid.innerHTML = GAMES.map(function (g) { var s = summarize(g.id, saves); return '<div class="wa-sitem" data-game="' + g.id + '"><div class="n">' + esc(gname(g.id)) + '</div><div class="p">' + esc(s.text) + '</div></div>'; }).join('');
      $('waLogTitle').textContent = L.logTitle;
      var logs = (acc.log || []).slice().reverse();
      $('waLogCount').textContent = L.times(acc.saveCount || 0);
      list.innerHTML = logs.length ? logs.map(function (e) {
        return '<li class="wa-logrow" data-game="' + esc(e.game) + '"><span class="t">' + fmtTime(e.ts) + '</span><span class="g">' + esc(gname(e.game)) + '</span><span class="d">' + (e.device === 'mobile' ? L.devMobile : L.devDesktop) + '</span><span class="s">' + esc(e.summary || '') + '</span></li>';
      }).join('') : '<li class="wa-empty">' + L.noLog + '</li>';
      $('waDrawerFoot').innerHTML = '<button type="button" class="wa-btn small" id="waDrawerSwitch">' + L.switchAcct + '</button><button type="button" class="wa-btn small wood" id="waDrawerLogout">' + L.logout + '</button>';
    } else {
      card.innerHTML = '<div><span class="k">' + L.acctK + '</span>' + L.guestName + '</div><div><span class="k">' + L.modeK + '</span>' + L.guestMode + '</div><div>' + L.guestLogNote + '</div>';
      $('waSavedTitle').textContent = L.savedTitle;
      var live = readLive();
      grid.innerHTML = GAMES.map(function (g) { var s = summarize(g.id, live); return '<div class="wa-sitem" data-game="' + g.id + '"><div class="n">' + esc(gname(g.id)) + '</div><div class="p">' + esc(s.text) + '</div></div>'; }).join('');
      $('waLogTitle').textContent = L.logTitle; $('waLogCount').textContent = L.times(0);
      list.innerHTML = '<li class="wa-empty">' + L.guestLogNote + '</li>';
      $('waDrawerFoot').innerHTML = '<button type="button" class="wa-btn small" id="waDrawerLogin">' + L.loginBtn + '</button>';
    }
    var sw = $('waDrawerSwitch'); if (sw) sw.onclick = function () { closeDrawer(); openLogin('login'); };
    var lo = $('waDrawerLogout'); if (lo) lo.onclick = function () { logout(); if (!isHub) reloadForAccountChange(); };
    var li = $('waDrawerLogin'); if (li) li.onclick = function () { closeDrawer(); openLogin('login'); };
  }

  /* ---------- ranking ---------- */
  function maskId(id) {
    var chars = Array.from(String(id));
    if (chars.length <= 1) return (chars[0] || '') + '*';
    return chars[0] + new Array(chars.length).join('*');
  }
  function localRanking(gid) {
    var d = db(); var rows = [];
    Object.keys(d.accounts).forEach(function (id) {
      var acc = d.accounts[id];
      var saves = (sessionId() === id) ? readLive() : (acc.saves || {});
      var s = summarize(gid, saves);
      if (s.has) rows.push({ id: id, rank: s.rank, text: s.text });
    });
    rows.sort(function (a, b) { return b.rank - a.rank || (a.id < b.id ? -1 : 1); });
    return rows;
  }
  function openRank(gameId) {
    // 게임 슬러그를 주면 그 게임 탭, 없으면(허브 계정 바 랭킹) 전체 랭킹의 첫 탭
    if (typeof gameId === 'string' && GAMES.some(function (g) { return g.id === gameId; })) rankGame = gameId;
    else rankGame = GAMES[0].id;
    renderRank(); rankEl.classList.add('open');
    try { var on = rankEl.querySelector('.wa-rtab.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    flushPendingSaves();
    if (cloudUrl()) {
      var meId = sessionId();
      var pre = (meId && tokenFor(meId)) ? cloudBackfillScores(meId, rankGame) : Promise.resolve();
      pre.then(function () { return cloudScores(rankGame); }).then(function () { renderRank(); renderTexts(); });
    }
  }
  function closeRank() { rankEl.classList.remove('open'); }
  function renderRank() {
    var L = t(); var me = sessionId();
    $('waRankTitle').textContent = '🏆 ' + L.rankTitle;
    $('waRankPage').textContent = L.rankPage;
    $('waRankPage').setAttribute('href', RANK_PAGE_URL + '?lang=' + encodeURIComponent(lang));
    $('waRankTabs').innerHTML = GAMES.filter(function (g) { return !g.noRank; }).map(function (g) { return '<button type="button" class="wa-rtab' + (g.id === rankGame ? ' on' : '') + '" data-rgame="' + g.id + '" role="tab">' + esc(gname(g.id)) + '</button>'; }).join('');
    var rows;
    if (cloudUrl() && cloudRankOk[rankGame] === undefined && !cloudRank[rankGame]) {
      // 클라우드 응답 전에는 '이 기기' 기록 대신 불러오는 중 표시
      $('waRankNote').textContent = L.rankLoading; $('waMyRank').textContent = '';
      $('waRankList').innerHTML = '<li class="wa-empty">' + L.rankLoading + '</li>';
      return;
    }
    if (cloudRankOk[rankGame] === true) {
      // 현재(클라우드) 랭킹 순위: 모든 게임 공통
      rows = (cloudRank[rankGame] || []).map(function (r) { return { id: String(r.id), rank: num(r.score), text: r.summary || (r.cloudScore ? cloudTextFromScore(rankGame, r.score) : (L.scoreLabel + ' ' + num(r.score).toLocaleString())), isMe: r.isMe, masked: r.masked }; });
      rows.sort(function (a, b) { return b.rank - a.rank; });
      $('waRankNote').textContent = L.rankCloud;
    } else { rows = localRanking(rankGame); $('waRankNote').textContent = L.rankLocal; }
    var myIdx = -1;
    rows.forEach(function (r, i) { if (r.isMe || (me && r.id === me)) myIdx = i; });
    $('waMyRank').textContent = me ? (myIdx >= 0 ? L.myRank(myIdx + 1) : (!tokenFor(me) && cloudUrl() ? L.needRelogin : L.myNoRec)) : '';
    $('waRankList').innerHTML = rows.length ? rows.map(function (r, i) {
      var mine = !!r.isMe || (!!me && r.id === me);
      var shown = (mine || r.masked) ? r.id : maskId(r.id);
      return '<li class="wa-rrow' + (mine ? ' me' : '') + '" data-me="' + (mine ? '1' : '0') + '"><span class="rk">' + (i + 1) + '</span><span class="rid"><span class="ridtxt">' + esc(shown) + '</span>' + (mine ? '<span class="wa-me">' + L.me + '</span>' : '') + '</span><span class="rr">' + esc(r.text) + '</span></li>';
    }).join('') : '<li class="wa-empty">' + L.rankEmpty + '</li>';
  }

  /* ---------- rendering ---------- */
  function renderTexts() {
    var L = t();
    $('waLoginTitle').textContent = L.loginTitle;
    $('waLoginSub').textContent = L.loginSub;
    $('waIdLabel').textContent = L.idLabel; $('waIdHint').textContent = L.idHint; $('waId').placeholder = L.idPh;
    $('waPinLabel').textContent = L.pinLabel;
    $('waKeyClear').textContent = L.clear;
    $('waSubmit').textContent = L.submitStart;
    $('waRemember').textContent = L.idRemember;
    $('waNote').textContent = cloudOnline ? L.cloudNote : '';
    $('waNote').style.display = cloudOnline ? '' : 'none';
    document.querySelectorAll('#waLangs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-walang') === lang); });
    if (barEl) {
      var id = sessionId();
      $('waBarName').textContent = id ? id : L.guestName;
      $('waBarBadge').textContent = id ? (cloudOnline && tokenFor(id) ? L.synced : L.localOnly) : L.guestMode;
      $('waBarLog').textContent = L.logBtn; $('waBarRank').textContent = L.rankBtn;
      $('waBarAuth').textContent = id ? L.logout : L.loginBtn;
      renderGmDevBtn();
    }
  }
  var GM_DEV_TIP = {
    ko: { on: 'GM 개발자 모드 켜짐 · 누르면 꺼짐', off: 'GM 개발자 모드 꺼짐 · 누르면 켜짐' },
    en: { on: 'GM developer mode ON · tap to turn off', off: 'GM developer mode OFF · tap to turn on' },
    ja: { on: 'GM開発者モード ON · タップでOFF', off: 'GM開発者モード OFF · タップでON' }
  };
  function renderGmDevBtn() {
    var b = $('waBarGmDev');
    if (!b) return;
    var gm = isGm();
    b.hidden = !gm;
    var on = gm && isDevMode();
    b.textContent = on ? 'DEV ON' : 'DEV OFF';
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    var tip = (GM_DEV_TIP[lang] || GM_DEV_TIP.ko)[on ? 'on' : 'off'];
    b.title = tip; b.setAttribute('aria-label', tip);
  }

  function renderAll() {
    if (!loginEl) return;
    lang = detectLang();
    renderTexts(); renderPin();
    if (drawerEl.classList.contains('open')) renderDrawer();
    if (rankEl.classList.contains('open')) renderRank();
    if (newIdOpen()) renderNewIdNotice();
  }

  function setLangFromModal(l) {
    if (!T[l]) return;
    lsSet(LANG_KEY, l);
    try { var u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(history.state, '', u); } catch (e) {}
    // 허브/게임 자체 언어 버튼과 맞추기 위해 가능하면 해당 버튼을 눌러 준다
    var btn = document.querySelector('#langSwitch button[data-lang="' + l + '"]');
    if (btn && isHub) { btn.click(); }
    else { location.reload(); return; }
    lang = l; renderAll();
  }

  function wire() {
    $('waId').addEventListener('input', renderPin);
    $('waEye').addEventListener('click', function () { pinVisible = !pinVisible; renderPin(); });
    $('waPins').addEventListener('click', function () { $('waPins').focus(); });
    $('waKeys').addEventListener('pointerdown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
    $('waKeys').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      var k = b.getAttribute('data-k');
      if (k === 'C') pinClear(); else if (k === 'B') pinPop(); else pinPush(k);
    });
    $('waForm').addEventListener('submit', function (e) { e.preventDefault(); submitAuth(); });
    $('waLangs').addEventListener('click', function (e) { var b = e.target.closest('button[data-walang]'); if (b) setLangFromModal(b.getAttribute('data-walang')); });
    $('waDrawerClose').addEventListener('click', closeDrawer);
    drawerEl.addEventListener('click', function (e) { if (e.target === drawerEl) closeDrawer(); });
    $('waRankClose').addEventListener('click', closeRank);
    rankEl.addEventListener('click', function (e) { if (e.target === rankEl) closeRank(); });
    $('waRankTabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-rgame]'); if (!b) return;
      rankGame = b.getAttribute('data-rgame'); renderRank();
      flushPendingSaves();
    if (cloudUrl()) {
      var meId = sessionId();
      var pre = (meId && tokenFor(meId)) ? cloudBackfillScores(meId, rankGame) : Promise.resolve();
      pre.then(function () { return cloudScores(rankGame); }).then(function () { renderRank(); renderTexts(); });
    }
    });
    if (barEl) {
      $('waBarLog').addEventListener('click', openDrawer);
      $('waBarRank').addEventListener('click', function () { openRank(); });
      $('waBarAuth').addEventListener('click', function () { if (isLoggedIn()) logout(); else openLogin('login'); });
      $('waBarGmDev').addEventListener('click', function () { if (!isGm()) return; setDevMode(!isDevMode()); });
    }
    // 물리 키보드: 숫자 0-9, Backspace, Enter
    $('waNewIdOk').addEventListener('click', closeNewIdNotice);
    window.addEventListener('keydown', function (e) {
      if (newIdOpen()) {
        e.stopPropagation();
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeNewIdNotice(); }
        return;
      }
      if (!loginOpen()) {
        if (e.key === 'Escape') { if (drawerEl.classList.contains('open')) closeDrawer(); if (rankEl.classList.contains('open')) closeRank(); }
        return;
      }
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); return; } // 로그인 안내는 로그인 또는 비로그인 선택으로만 닫힘
      var tgt = e.target;
      var inId = tgt && tgt.id === 'waId';
      if (/^[0-9]$/.test(e.key) && !inId) { e.preventDefault(); pinPush(e.key); return; }
      if (e.key === 'Backspace') {
        if (inId && $('waId').value.length) return; // ID 글자 지우기는 허용
        e.preventDefault(); pinPop(); return;
      }
      if (e.key === 'Enter') { e.preventDefault(); submitAuth(); return; }
    }, true);
    // 언어 변경 감지
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('[data-lang]');
      if (b) setTimeout(renderAll, 0);
    }, true);
    window.addEventListener('storage', function (e) {
      if (!e || e.key === null || e.key === LANG_KEY || e.key === SESS_KEY || e.key === STORE_KEY) renderAll();
      if (!e || e.key === null || e.key === GM_DEV_KEY || e.key === SESS_KEY || e.key === STORE_KEY || (e.key && e.key.indexOf(GM_FLAG_PREFIX) === 0)) notifyDevChange(false);
    });
    try { new MutationObserver(function () { var l = detectLang(); if (l !== lang) renderAll(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}
    window.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'wawa-account-saved' && isHub) { renderAll(); toast(t().savedToast(gname(e.data.game))); }
    });
    window.addEventListener('pagehide', flushPendingSaves);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushPendingSaves(); });
  }

  function boot() {
    lang = detectLang();
    buildDom();
    renderAll();
    lastDevState = isDevMode();
    applyDevAttr();
    if (ssGet('wawa_reload_after_logout') === '1') { ssDel('wawa_reload_after_logout'); }
    if (!isLoggedIn() && !embedded) openLogin();
    if (isLoggedIn()) cloudMe();
    var pendingNew = ssGet(NEW_ID_SS);
    if (pendingNew && pendingNew === sessionId()) showNewIdNotice(pendingNew, null);
    else if (pendingNew) ssDel(NEW_ID_SS);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.WawaAccount = {
    isLoggedIn: isLoggedIn,
    currentId: sessionId,
    isGuest: function () { return !isLoggedIn(); },
    openLogin: openLogin,
    openLog: function () { openDrawer(); },
    openRanking: function (gameId) { openRank(gameId); },
    maskId: maskId,
    logout: logout,
    isGm: isGm,
    isDevMode: isDevMode,
    setDevMode: setDevMode,
    saveNow: flushPendingSaves,
    games: GAMES.map(function (g) { return g.id; })
  };
})();
