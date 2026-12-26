(() => {
  // Complete KO / EN / JA localized data for Wawa's Ice Fishing (Wawa Games Style v3)
  const I18N = {
    ko: {
      title: '와와의 얼음낚시',
      subtitle: '곰아저씨와 빙판 대소동!',
      continueBtn: '이어하기',
      newGameBtn: '처음부터',
      startBtn: '게임 시작',
      howToBtn: '조작법',
      settingsBtn: '설정',
      hubBtn: '🏠 허브로',
      resetConfirm: '저장 데이터를 초기화하고 처음부터 시작할까?',
      yes: '네, 새로 시작!',
      no: '취소',
      paused: '일시정지',
      resume: '계속하기',
      toTitle: '타이틀로',
      close: '닫기',
      skip: '건너뛰기 ⏭',
      next: '다음 ▶',
      bgmLabel: '2007 원본 BGM',
      sfxLabel: '효과음 (SFX)',
      on: '켜짐',
      off: '꺼짐',
      langLabel: '언어 (Language)',
      // Dock / HUD
      dockDrill: '구멍뚫기',
      dockShop: '구멍가게',
      dockQuest: '마을의뢰',
      dockDex: '도감',
      dockRegion: '지역이동',
      warmth: '체온',
      coldWarn: '으슬으슬 춥다! 간식을 먹자!',
      feverReady: '🔥 FEVER 대박 출현!!',
      feverCount: 'FEVER까지',
      holeLocked: '구멍 뚫기',
      holeEmpty: '찌 던지기',
      holeWait: '입질 대기...',
      holeBite: '물었다!!',
      tapHoleHint: '1·2·3번 구멍 터치 또는 숫자키!',
      // Drilling
      drillTitle: '얼음 구멍 뚫기',
      drillHint: '노란 구간에서 터치 / SPACE!',
      drillCrit: '쩍!! 완벽 타격!',
      drillGood: '짝! 잘 뚫린다!',
      drillMiss: '으악! 빗나갔다!',
      drillBroken: '공구가 무뎌졌다! 상점에서 수리하자!',
      drillDone: '구멍 완성! 낚시 시작!',
      drillCancel: '돌아가기',
      iceThick: '얼음 두께',
      durability: '내구도',
      power: '파워',
      // Fight
      fightTitle: '힘싸움!!',
      fightTap: '연타!! (터치 / SPACE / 5)',
      fightCalm: '잠깐 멈춰! 줄 끊어진다!',
      fightSkill: '✨ 진정 스킬',
      fightTension: '줄 장력',
      fightStamina: '물고기 체력',
      fightAngry: '💢 화났다!! 손 떼!',
      fightSnap: '팅!! 낚싯줄이 끊어졌다...',
      fightEscaped: '앗, 놓쳐 버렸다!!',
      // Catch Result
      catchGreat: '잘했어~!!',
      catchJackpot: '👑 대박 낚았다!!',
      catchShiny: '✨ 반짝이 희귀종!!',
      catchNew: 'NEW 도감 등록!',
      catchKeep: '💰 챙기기',
      catchRelease: '💚 놓아주기',
      catchSize: '크기',
      catchRankUp: '🎉 낚시 랭크 UP!',
      // Shop
      shopTitle: '곰아저씨 구멍가게',
      shopGreeting: '어서 와 와와! 포크로 뚫느라 고생 많았지? 좋은 장비 보고 가~',
      tabTools: '공구',
      tabRods: '낚싯대',
      tabLines: '낚싯줄',
      tabBaits: '미끼',
      tabFood: '음식·난방',
      buy: '구매',
      equip: '장착',
      equipped: '장착중',
      repair: '수리',
      fullDur: '튼튼함',
      useItem: '사용',
      owned: '보유',
      noGold: '골드가 부족해!',
      bought: '구매 완료!',
      repaired: '말끔하게 수리 완료!',
      ateWarm: '따끈따끈~ 체온 회복!',
      // Quests
      questTitle: '마을 주민 의뢰',
      questProgress: '진행도',
      questClaim: '🎁 보상 받기!',
      questDone: '완료!',
      questAllDone: '이 주민의 의뢰를 모두 마쳤어!',
      questReward: '보상',
      questToast: '마을 의뢰 달성! 보상을 받아가자!',
      // Dex & Regions
      dexTitle: '와와의 물고기 도감',
      dexCount: '수집률',
      dexMax: '최대',
      dexUnknown: '???',
      regionTitle: '얼음낚시 지역 이동',
      regionHere: '현재 위치',
      regionGo: '이동하기',
      regionUnlock: '해금',
      // How To Play
      howtoTitle: '와와의 얼음낚시 조작법',
      howtoLines: [
        '1. [구멍 뚫기] 포크부터 빙하 브레이커까지! 노란 구간에 맞춰 터치/SPACE!',
        '2. [3찌 멀티 낚시] 1·2·3번 구멍을 터치하거나 숫자키 1/2/3으로 찌를 던져!',
        '3. [연타 힘싸움] 물고기가 물면 터치/SPACE/5키 연타! 빨갛게 화나면 잠깐 멈춰!',
        '4. [놓아주기 +LP] 물고기를 놓아주면 LP가 올라 반짝이·대박 보스 확률 UP!',
        '5. [마을 의뢰] 곰아저씨·수달 할머니·여우 누나·펭귄 꼬마·너구리 대장장이 의뢰를 깨자!'
      ],
      prologue: [
        { npc: 'bear', text: '허허, 와와 왔구나! 올겨울 빙판 저수지가 꽁꽁 얼어서 손맛이 끝내준다구!' },
        { npc: 'bear', text: '장갑? 그런 건 사치야~ 일단 이 [포크]로 얼음 구멍부터 콕콕 뚫어 보자구! 크하하!' },
        { npc: 'bear', text: '구멍 3개까지 뚫고 찌를 던져 봐! 물고기들이 꽤 익살맞으니까 조심하라구~' }
      ],
      ranks: ['초보 멍멍이', '포크 뚫기꾼', '얼음 낚시꾼', '빙판 승부사', '저수지 강태공', '빙하 마스터', '전설의 와와']
    },
    en: {
      title: "Wawa's Ice Fishing",
      subtitle: 'Frozen Pond Chaos with Bear Uncle!',
      continueBtn: 'Continue',
      newGameBtn: 'New Game',
      startBtn: 'Start Game',
      howToBtn: 'How to Play',
      settingsBtn: 'Settings',
      hubBtn: '🏠 Hub',
      resetConfirm: 'Reset your saved progress and start fresh?',
      yes: 'Yes, New Game!',
      no: 'Cancel',
      paused: 'Paused',
      resume: 'Resume',
      toTitle: 'Title Screen',
      close: 'Close',
      skip: 'Skip ⏭',
      next: 'Next ▶',
      bgmLabel: '2007 Original BGM',
      sfxLabel: 'Sound FX (SFX)',
      on: 'ON',
      off: 'OFF',
      langLabel: 'Language',
      dockDrill: 'Drill Ice',
      dockShop: 'Bear Shop',
      dockQuest: 'Quests',
      dockDex: 'Fish Dex',
      dockRegion: 'Regions',
      warmth: 'Warmth',
      coldWarn: 'Brrr! Freezing! Eat a warm snack!',
      feverReady: '🔥 FEVER JACKPOT APPEARED!!',
      feverCount: 'To FEVER',
      holeLocked: 'Drill Hole',
      holeEmpty: 'Cast Line',
      holeWait: 'Waiting...',
      holeBite: 'BITE!!',
      tapHoleHint: 'Tap holes 1·2·3 or press keys 1 / 2 / 3!',
      drillTitle: 'Ice Hole Drilling',
      drillHint: 'Tap / SPACE inside the yellow zone!',
      drillCrit: 'CRACK!! Perfect Hit!',
      drillGood: 'Nice chip!',
      drillMiss: 'Oops! Missed!',
      drillBroken: 'Tool is dull! Repair it at Bear Shop!',
      drillDone: 'Hole Ready! Let’s Fish!',
      drillCancel: 'Back',
      iceThick: 'Ice Thickness',
      durability: 'Durability',
      power: 'Power',
      fightTitle: 'Tug-of-War!!',
      fightTap: 'MASH!! (Tap / SPACE / 5)',
      fightCalm: 'Ease off! Line is snapping!',
      fightSkill: '✨ Calm Skill',
      fightTension: 'Tension',
      fightStamina: 'Fish HP',
      fightAngry: '💢 ANGRY!! HOLD OFF!',
      fightSnap: 'SNAP!! The fishing line broke...',
      fightEscaped: 'Aww, it got away!!',
      catchGreat: 'Awesome Catch~!!',
      catchJackpot: '👑 JACKPOT CATCH!!',
      catchShiny: '✨ SHINY RARE!!',
      catchNew: 'NEW Dex Entry!',
      catchKeep: '💰 Keep & Sell',
      catchRelease: '💚 Release',
      catchSize: 'Size',
      catchRankUp: '🎉 Fishing Rank UP!',
      shopTitle: "Bear Uncle's General Store",
      shopGreeting: 'Welcome Wawa! Tired of poking ice with a fork? Grab some real gear!',
      tabTools: 'Tools',
      tabRods: 'Rods',
      tabLines: 'Lines',
      tabBaits: 'Baits',
      tabFood: 'Warmth',
      buy: 'Buy',
      equip: 'Equip',
      equipped: 'Equipped',
      repair: 'Repair',
      fullDur: 'Full',
      useItem: 'Use',
      owned: 'Owned',
      noGold: 'Not enough Gold!',
      bought: 'Purchased!',
      repaired: 'Good as new!',
      ateWarm: 'Toasty warm! Warmth restored!',
      questTitle: 'Village NPC Quests',
      questProgress: 'Progress',
      questClaim: '🎁 Claim Reward!',
      questDone: 'Done!',
      questAllDone: 'All quests completed for this villager!',
      questReward: 'Reward',
      questToast: 'Quest Complete! Claim your reward!',
      dexTitle: "Wawa's Fish Encyclopedia",
      dexCount: 'Collected',
      dexMax: 'Best',
      dexUnknown: '???',
      regionTitle: 'Ice Fishing Regions',
      regionHere: 'Current',
      regionGo: 'Travel',
      regionUnlock: 'Unlock',
      howtoTitle: 'How to Play',
      howtoLines: [
        '1. [Drill Ice] Start with a Fork! Tap/SPACE in the yellow bar to crack the ice!',
        '2. [3-Bobber Fishing] Tap holes 1·2·3 (or press 1/2/3) to cast & hook bites!',
        '3. [Tug-of-War] Mash Tap/SPACE/5! When the fish turns RED angry, pause briefly!',
        '4. [Release +LP] Releasing fish grants LP to boost Shiny & Jackpot Boss odds!',
        '5. [5 Villagers] Clear quests for Bear, Otter, Fox, Penguin & Raccoon!'
      ],
      prologue: [
        { npc: 'bear', text: "Hoho, welcome Wawa! The frozen pond's ice is thick and the fish are feisty today!" },
        { npc: 'bear', text: "Gloves? Nah! Start by poking through the ice with this trusty [Dinner Fork]! Bwahaha!" },
        { npc: 'bear', text: 'Drill up to 3 holes and drop your bobbers! Watch out—these fish have attitude!' }
      ],
      ranks: ['Puppy Angler', 'Fork Poker', 'Ice Fisher', 'Pond Rival', 'Ice Veteran', 'Glacier Master', 'Legend Wawa']
    },
    ja: {
      title: 'ワワの氷釣り',
      subtitle: 'クマおじさんと氷上の大騒動！',
      continueBtn: 'つづきから',
      newGameBtn: 'はじめから',
      startBtn: 'ゲームスタート',
      howToBtn: 'あそびかた',
      settingsBtn: '設定',
      hubBtn: '🏠 ハブへ',
      resetConfirm: 'セーブデータを消して最初から始めますか？',
      yes: 'はい、最初から！',
      no: 'キャンセル',
      paused: '一時停止',
      resume: 'つづける',
      toTitle: 'タイトルへ',
      close: '閉じる',
      skip: 'スキップ ⏭',
      next: 'つぎへ ▶',
      bgmLabel: '2007年オリジナルBGM',
      sfxLabel: '効果音 (SFX)',
      on: 'オン',
      off: 'オフ',
      langLabel: '言語 (Language)',
      dockDrill: '穴あけ',
      dockShop: 'クマ商店',
      dockQuest: '村の依頼',
      dockDex: '魚図鑑',
      dockRegion: 'エリア',
      warmth: '体温',
      coldWarn: 'ブルブル寒い！温かいものを食べよう！',
      feverReady: '🔥 FEVER 大当たり出現！！',
      feverCount: 'FEVERまで',
      holeLocked: '穴をあける',
      holeEmpty: 'ウキを投げる',
      holeWait: 'アタリ待ち...',
      holeBite: 'キタッ！！',
      tapHoleHint: '1・2・3番の穴をタップ、またはキー1/2/3！',
      drillTitle: '氷の穴あけ',
      drillHint: '黄色ゾーンでタップ / SPACE！',
      drillCrit: 'パキッ！！完璧ヒット！',
      drillGood: 'いい調子！',
      drillMiss: 'うわっ！空振り！',
      drillBroken: '道具がボロボロ！商店で修理しよう！',
      drillDone: '穴が完成！釣りスタート！',
      drillCancel: 'もどる',
      iceThick: '氷の厚さ',
      durability: '耐久度',
      power: 'パワー',
      fightTitle: '力くらべ！！',
      fightTap: '連打！！ (タップ / SPACE / 5)',
      fightCalm: 'ちょっと待って！糸が切れる！',
      fightSkill: '✨ クールスキル',
      fightTension: '糸の張力',
      fightStamina: '魚の体力',
      fightAngry: '💢 イカリ状態！！手を離せ！',
      fightSnap: 'ブチッ！！糸が切れてしまった…',
      fightEscaped: 'あっ、逃げられちゃった！！',
      catchGreat: 'やったね〜！！',
      catchJackpot: '👑 大当たりゲット！！',
      catchShiny: '✨ キラキラ希少種！！',
      catchNew: 'NEW 図鑑登録！',
      catchKeep: '💰 売る',
      catchRelease: '💚 逃がす',
      catchSize: 'サイズ',
      catchRankUp: '🎉 釣りランクUP！',
      shopTitle: 'クマおじさんのよろず屋',
      shopGreeting: 'いらっしゃいワワ！フォークで穴あけ大変だったろ？いい道具見ていきな〜',
      tabTools: '穴あけ道具',
      tabRods: '釣り竿',
      tabLines: '釣り糸',
      tabBaits: 'エサ',
      tabFood: '防寒・飯',
      buy: '購入',
      equip: '装備',
      equipped: '装備中',
      repair: '修理',
      fullDur: '満タン',
      useItem: '使う',
      owned: '所持',
      noGold: 'ゴールドが足りないよ！',
      bought: 'お買い上げありがとう！',
      repaired: 'ピカピカに修理完了！',
      ateWarm: 'ぽかぽか〜体温回復！',
      questTitle: '村人からの依頼',
      questProgress: '進行度',
      questClaim: '🎁 報酬をもらう！',
      questDone: '完了！',
      questAllDone: 'この村人の依頼はぜんぶクリアしたよ！',
      questReward: '報酬',
      questToast: '依頼達成！報酬を受け取ろう！',
      dexTitle: 'ワワの魚図鑑',
      dexCount: '収集率',
      dexMax: '最大',
      dexUnknown: '???',
      regionTitle: '氷釣りエリア移動',
      regionHere: '現在地',
      regionGo: '移動する',
      regionUnlock: '解放',
      howtoTitle: 'ワワの氷釣り あそびかた',
      howtoLines: [
        '1. [穴あけ] フォークからスタート！黄色ゾーンでタップ/SPACEして氷を割ろう！',
        '2. [3本ウキ釣り] 1・2・3番の穴をタップ(またはキー1/2/3)で同時釣り！',
        '3. [連打バトル] ヒットしたらタップ/SPACE/5連打！赤く怒ったら一瞬止めて！',
        '4. [逃がす+LP] 魚を逃がすとLPアップ！キラキラ魚や大当たりボスが出やすく！',
        '5. [5人の村人] クマ・カワウソ・キツネ・ペンギン・アライグマの依頼を達成！'
      ],
      prologue: [
        { npc: 'bear', text: 'ほっほっ、ワワよく来たな！今年の貯水池はカチコチで絶好の氷釣り日和だぞ！' },
        { npc: 'bear', text: '手袋？そんなもん無しだ！まずはこの【フォーク】で氷をコツコツ掘ってみな！ガハハ！' },
        { npc: 'bear', text: '穴は3つまであけられるぞ！ここの魚たちはクセが強いから気をつけな〜' }
      ],
      ranks: ['見習いワンコ', 'フォーク掘り師', '氷の釣り人', '氷上の勝負師', '貯水池の達人', '氷河マスター', '伝説のワワ']
    }
  };

  // 4 Unlockable Ice-Fishing Regions
  const REGIONS = [
    {
      id: 'reservoir', temp: -5, iceMm: 8, coldRate: 0.28, unlockCost: 0, bg: 'assets/bg_reservoir.webp',
      name: { ko: '빙판 저수지', en: 'Frozen Reservoir', ja: '氷の貯水池' },
      desc: { ko: '곰아저씨 가게 앞 아늑한 저수지', en: 'Cozy frozen pond by Bear Shop', ja: 'クマ商店前のほのぼの貯水池' }
    },
    {
      id: 'valley', temp: -10, iceMm: 12, coldRate: 0.45, unlockCost: 550, bg: 'assets/bg_valley.webp',
      name: { ko: '얼음 계곡', en: 'Frozen Valley', ja: '氷の渓谷' },
      desc: { ko: '고드름 폭포 아래 힘센 대물들!', en: 'Feisty valley fish under icicle falls!', ja: 'つらら滝の下に元気な大物！' }
    },
    {
      id: 'glacier', temp: -16, iceMm: 16, coldRate: 0.65, unlockCost: 1600, bg: 'assets/bg_glacier.webp',
      name: { ko: '깊은 빙하호', en: 'Glacier Lake', ja: '氷河の湖' },
      desc: { ko: '두꺼운 빙하 밑 괴짜 어종 천국', en: 'Thick glacier hiding goofy giants', ja: '厚い氷河の下に珍魚がいっぱい' }
    },
    {
      id: 'aurora', temp: -22, iceMm: 20, coldRate: 0.88, unlockCost: 3800, bg: 'assets/bg_aurora.webp',
      name: { ko: '오로라 빙하', en: 'Aurora Glacier', ja: 'オーロラ氷河' },
      desc: { ko: '전설과 대박이 잠든 극지 얼음판', en: 'Polar ice where legends & jackpots sleep', ja: '伝説と大当たりが眠る極地の氷原' }
    }
  ];

  // 7 Ice-Breaking Tools (NO GLOVES! Starts from FORK!)
  const TOOLS = [
    {
      id: 'fork', price: 0, power: 1.0, maxDur: 12, repairCost: 0, icon: 'assets/tools/fork.png',
      name: { ko: '포크', en: 'Dinner Fork', ja: 'フォーク' },
      desc: { ko: '식탁용 포크! 느리지만 수리 공짜!', en: 'A table fork! Slow, but free repair!', ja: '食卓用フォーク！遅いけど修理タダ！' }
    },
    {
      id: 'shovel', price: 160, power: 1.55, maxDur: 18, repairCost: 25, icon: 'assets/tools/shovel.png',
      name: { ko: '모종삽', en: 'Hand Shovel', ja: 'シャベル' },
      desc: { ko: '포크 탈출! 퍽퍽 파지는 파란 삽', en: 'Upgrade from fork! Sturdy blue spade', ja: 'フォーク卒業！ザクザク掘れるシャベル' }
    },
    {
      id: 'pickaxe', price: 420, power: 2.2, maxDur: 24, repairCost: 45, icon: 'assets/tools/pickaxe.png',
      name: { ko: '곡괭이', en: 'Pickaxe', ja: 'ツルハシ' },
      desc: { ko: '얼음을 쩍쩍 가르는 묵직한 곡괭이', en: 'Heavy iron pick that cracks thick ice', ja: '氷をガツンと割る鉄のツルハシ' }
    },
    {
      id: 'chisel', price: 900, power: 3.0, maxDur: 30, repairCost: 75, icon: 'assets/tools/chisel.png',
      name: { ko: '얼음끌', en: 'Ice Chisel', ja: '氷ノミ' },
      desc: { ko: '프로 낚시꾼의 날카로운 강철 얼음끌', en: 'Sharp pro steel ice chisel', ja: 'プロ仕様の鋭い鋼鉄氷ノミ' }
    },
    {
      id: 'auger', price: 1750, power: 4.0, maxDur: 38, repairCost: 110, icon: 'assets/tools/auger.png',
      name: { ko: '수동 얼음드릴', en: 'Hand Auger', ja: 'ハンドオーガー' },
      desc: { ko: '빙글빙글 시원하게 뚫는 나선형 오거', en: 'Spiral auger that bores smoothly', ja: 'グルグル爽快に掘れる螺旋オーガー' }
    },
    {
      id: 'drill', price: 3200, power: 5.2, maxDur: 48, repairCost: 165, icon: 'assets/tools/drill.png',
      name: { ko: '전동 드릴', en: 'Power Drill', ja: '電動ドリル' },
      desc: { ko: '너구리 대장장이 특제 무선 전동 드릴!', en: 'Raccoon Tinkerer cordless power drill!', ja: 'アライグマ特製コードレス電動ドリル！' }
    },
    {
      id: 'breaker', price: 6000, power: 7.0, maxDur: 65, repairCost: 240, icon: 'assets/tools/breaker.png',
      name: { ko: '빙하 브레이커', en: 'Glacier Breaker', ja: '氷河ブレイカー' },
      desc: { ko: '남극 빙하도 한 방에! 최강 얼음 분쇄기', en: 'Shatters polar glaciers in a flash!', ja: '極地の氷河も一撃！最強ブレイカー' }
    }
  ];

  // 5 Rods
  const RODS = [
    { id: 'rod0', price: 0, power: 1.0, name: { ko: '대나무 낚싯대', en: 'Bamboo Rod', ja: '竹の釣り竿' }, desc: { ko: '곰아저씨가 준 기본 낚싯대', en: 'Starter rod from Bear Uncle', ja: 'クマおじさんからもらった基本竿' } },
    { id: 'rod1', price: 220, power: 1.4, name: { ko: '카본 얼음대', en: 'Carbon Ice Rod', ja: 'カーボン氷竿' }, desc: { ko: '탄력이 좋아 연타 파워 +40%', en: 'Snappy flex, +40% reel power', ja: 'しなやかで連打パワー+40%' } },
    { id: 'rod2', price: 750, power: 1.9, name: { ko: '파워 릴 낚싯대', en: 'Power Reel Rod', ja: 'パワーリール竿' }, desc: { ko: '대물도 끄떡없는 강력 릴대', en: 'Heavy reel rod for big fighters', ja: '大物もへっちゃらな強力リール竿' } },
    { id: 'rod3', price: 2100, power: 2.5, name: { ko: '티타늄 프로대', en: 'Titanium Pro Rod', ja: 'チタンプロ竿' }, desc: { ko: '빙하호 대물 전용 최상급 낚싯대', en: 'Pro titanium rod for glacier giants', ja: '氷河の怪魚専用チタン竿' } },
    { id: 'rod4', price: 4800, power: 3.4, name: { ko: '황금 와와대', en: 'Golden Wawa Rod', ja: '黄金ワワロッド' }, desc: { ko: '전설의 손맛! 압도적 파워', en: 'Legendary golden rod of Wawa!', ja: '伝説の引き心地！圧倒的パワー' } }
  ];

  // 5 Lines
  const LINES = [
    { id: 'line0', price: 0, maxTension: 100, decay: 1.0, name: { ko: '무명실 낚싯줄', en: 'Cotton Line', ja: '木綿糸' }, desc: { ko: '조심조심 써야 하는 기본 줄', en: 'Basic line—watch the tension!', ja: '切れないよう注意の基本糸' } },
    { id: 'line1', price: 180, maxTension: 130, decay: 1.25, name: { ko: '나일론 2호줄', en: 'Nylon Line #2', ja: 'ナイロン2号糸' }, desc: { ko: '장력 내성 +30%, 안정적!', en: '+30% tension tolerance', ja: '張力耐性+30%で安定！' } },
    { id: 'line2', price: 620, maxTension: 165, decay: 1.5, name: { ko: '카본 합사줄', en: 'Braided Carbon', ja: 'カーボンPE糸' }, desc: { ko: '화난 물고기도 버티는 합사줄', en: 'Holds strong against angry thrashing', ja: '怒った魚にも耐えるPEライン' } },
    { id: 'line3', price: 1700, maxTension: 210, decay: 1.85, name: { ko: '빙하 와이어줄', en: 'Glacier Wire', ja: '氷河ワイヤー' }, desc: { ko: '상어 이빨도 못 끊는 초강력 줄', en: 'Even glacier sharks can’t snap it', ja: 'サメの歯でも切れない超強力糸' } },
    { id: 'line4', price: 4200, maxTension: 270, decay: 2.3, name: { ko: '산신령의 명주실', en: 'Spirit Silk Line', ja: '山神の絹糸' }, desc: { ko: '장력이 빠르게 식는 신비한 줄', en: 'Mystical silk that cools tension fast', ja: '張力が素早く冷める神秘の糸' } }
  ];

  // 6 Baits
  const BAITS = [
    { id: 'bait0', price: 0, pack: 10, biteBoost: 1.0, rareBoost: 1.0, name: { ko: '구더기 (무료)', en: 'Grub (Free)', ja: 'サシ虫 (無料)' }, desc: { ko: '곰아저씨가 공짜로 리필해 줘!', en: 'Free refill from Bear Uncle!', ja: 'クマおじさんが無料で補充！' } },
    { id: 'bait1', price: 40, pack: 10, biteBoost: 1.25, rareBoost: 1.15, name: { ko: '통통 지렁이', en: 'Plump Worm', ja: 'ぷりぷりミミズ' }, desc: { ko: '입질 속도 UP! 저수지 인기 미끼', en: 'Faster bites! Pond favorite', ja: 'アタリ速度UP！定番エサ' } },
    { id: 'bait2', price: 110, pack: 10, biteBoost: 1.4, rareBoost: 1.4, name: { ko: '떡밥 경단', en: 'Sweet Doughball', ja: '特製練りエサ' }, desc: { ko: '잉어·붕어가 환장하는 고소한 떡밥', en: 'Carp & bream go wild for it', ja: 'フナ・コイが大好きな香り' } },
    { id: 'bait3', price: 240, pack: 10, biteBoost: 1.55, rareBoost: 1.75, name: { ko: '얼음 크릴새우', en: 'Ice Krill', ja: '氷オキアミ' }, desc: { ko: '희귀 어종 출현율 대폭 UP!', en: 'Big boost to rare fish odds!', ja: 'レア魚の出現率アップ！' } },
    { id: 'bait4', price: 480, pack: 8, biteBoost: 1.7, rareBoost: 2.2, name: { ko: '반짝이 루어', en: 'Sparkle Lure', ja: 'キラキラ・ルアー' }, desc: { ko: '반짝이 희귀종·대형어 유인!', en: 'Attracts shiny & trophy fish!', ja: 'キラキラ種・大物を強力誘引！' } },
    { id: 'bait5', price: 950, pack: 6, biteBoost: 1.9, rareBoost: 3.0, name: { ko: '황금 대박 미끼', en: 'Golden Jackpot Bait', ja: '黄金大当たりエサ' }, desc: { ko: '대박 보스·전설 어종 확률 폭증!', en: 'Huge Jackpot & Legend odds!', ja: '大当たりボス・伝説魚が激増！' } }
  ];

  // 4 Warm Foods & Heaters
  const FOODS = [
    { id: 'food0', price: 45, warmth: 35, lp: 0, icon: '🍢', name: { ko: '따끈 어묵꼬치', en: 'Hot Fishcake', ja: 'アツアツおでん' }, desc: { ko: '체온 +35 회복! 짭조름해~', en: 'Restores +35 Warmth!', ja: '体温+35回復！ホカホカ〜' } },
    { id: 'food1', price: 90, warmth: 65, lp: 1, icon: '🐟', name: { ko: '와와 붕어빵', en: 'Wawa Bungeoppang', ja: 'ワワたい焼き' }, desc: { ko: '체온 +65 회복 + LP +1!', en: 'Warmth +65 & +1 LP!', ja: '体温+65回復＋LP+1！' } },
    { id: 'food2', price: 180, warmth: 100, lp: 3, icon: '🍲', name: { ko: '할머니 매운탕', en: "Grandma's Stew", ja: 'おばあちゃん鍋' }, desc: { ko: '체온 100% 풀회복 + LP +3!', en: 'Full 100% Warmth + 3 LP!', ja: '体温100%全回復＋LP+3！' } },
    { id: 'food3', price: 320, warmth: 100, lp: 0, heaterSec: 120, icon: '🔥', name: { ko: '미니 난로 (2분)', en: 'Mini Heater (2m)', ja: 'ミニストーブ(2分)' }, desc: { ko: '2분간 체온이 절대 안 떨어져!', en: 'Prevents cold drain for 2 min!', ja: '2分間、体温がまったく減らない！' } }
  ];

  // 23 Comical Species (20 Fish + 3 Jackpot Bosses!)
  const FISH = [
    // Region 0: Frozen Reservoir
    {
      id: 'smelt', region: 0, rarity: 'common', minCm: 8, maxCm: 16, gold: 28, hp: 55, anger: 0.14, img: 'assets/fish_v3/smelt.png',
      name: { ko: '빙어', en: 'Ice Smelt', ja: 'ワカサギ' },
      taunts: {
        ko: ['으아악! 나 작단 말이야!', '튀김은 싫어!!', '놔줘 멍멍아~'],
        en: ['Eeek! I am tiny!', 'No tempura please!!', 'Let go puppy~'],
        ja: ['ぎゃあっ！小さいのに！', '天ぷらはイヤだ！！', '放してワンコ〜']
      },
      react: { ko: '눈이 땡그란 빙어가 파닥거린다!', en: 'A wide-eyed smelt flops around!', ja: '目がまん丸のワカサギがピチピチ！' }
    },
    {
      id: 'minnow', region: 0, rarity: 'common', minCm: 10, maxCm: 20, gold: 38, hp: 65, anger: 0.18, img: 'assets/fish_v3/minnow.png',
      name: { ko: '피라미', en: 'Cheeky Minnow', ja: 'オイカワ' },
      taunts: {
        ko: ['헤헤 못 잡지롱~', '포크로 뚫었냐?!', '간지럽다 야!'],
        en: ['Hehe too slow~', 'Did you use a fork?!', 'That tickles!'],
        ja: ['へへっ遅いぞ〜', 'フォークで掘ったのか！？', 'くすぐったいぞ！']
      },
      react: { ko: '윙크하며 깝죽대던 피라미 검거!', en: 'Caught the winking show-off minnow!', ja: 'ウインクして煽ってたオイカワ確保！' }
    },
    {
      id: 'crucian', region: 0, rarity: 'common', minCm: 18, maxCm: 36, gold: 62, hp: 85, anger: 0.22, img: 'assets/fish_v3/crucian.png',
      name: { ko: '붕어', en: 'Bucktooth Carp', ja: 'フナ' },
      taunts: {
        ko: ['앞니 자랑 좀 할까!', '나 붕어빵 아니거든?!', '힘 좀 쓰네 멍멍이!'],
        en: ['Check my buck teeth!', 'I am NOT a pastry!', 'Whoa, strong pup!'],
        ja: ['出っ歯を見ろー！', 'たい焼きじゃないぞ！？', 'なかなかやるなワンコ！']
      },
      react: { ko: '앞니 두 개가 매력적인 통통 붕어!', en: 'Chubby crucian carp with goofy buck teeth!', ja: '前歯がチャームポイントのぽっちゃりフナ！' }
    },
    {
      id: 'loach', region: 0, rarity: 'uncommon', minCm: 14, maxCm: 28, gold: 80, hp: 95, anger: 0.25, img: 'assets/fish_v3/loach.png',
      name: { ko: '미꾸라지', en: 'Dizzy Loach', ja: 'ドジョウ' },
      taunts: {
        ko: ['미끌미끌 못 잡지~', '빙글빙글 어지럽다!', '추어탕은 사절이야!'],
        en: ['Too slippery for ya~', 'Whoa I am dizzy!', 'No soup for me!'],
        ja: ['ヌルヌル逃げるぞ〜', '目が回るぅ〜！', '鍋はごめんだ！']
      },
      react: { ko: '어지러워하면서도 엄청 미끄럽다!', en: 'Super slippery and hilariously dizzy!', ja: '目を回しながらも超ヌルヌル！' }
    },
    {
      id: 'catfish', region: 0, rarity: 'rare', minCm: 38, maxCm: 75, gold: 145, hp: 130, anger: 0.30, img: 'assets/fish_v3/catfish.png',
      name: { ko: '메기', en: 'Grumpy Catfish', ja: 'ナマズ' },
      taunts: {
        ko: ['낮잠 자는데 누가 깨웠냐!!', '수염 당기지 마라!', '이 줄 끊어진다~'],
        en: ['Who woke me up?!', 'Hands off the mustache!', 'Line’s gonna snap~'],
        ja: ['昼寝を邪魔するな！！', 'ヒゲ引っ張るな！', 'その糸切れるぞ〜']
      },
      react: { ko: '심술궂은 수염 메기가 투덜거린다!', en: 'The grumpy mustached catfish grumbles!', ja: '不機嫌ヒゲナマズがブツブツ文句！' }
    },

    // Region 1: Frozen Valley
    {
      id: 'carp', region: 1, rarity: 'common', minCm: 35, maxCm: 70, gold: 125, hp: 135, anger: 0.25, img: 'assets/fish_v3/carp.png',
      name: { ko: '잉어', en: 'Smug Carp', ja: 'コイ' },
      taunts: {
        ko: ['흥, 그 낚싯대로 날?', '내 비늘 좀 눈부시지?', '팔 안 아프냐?'],
        en: ['Hmph, with THAT rod?', 'Dazzled by my scales?', 'Arms tired yet?'],
        ja: ['ふん、その竿で俺を？', 'ウロコが眩しいだろ？', '腕疲れたか？']
      },
      react: { ko: '거만한 표정이 그대로 굳어 버렸다!', en: 'Still wearing that smug smirk!', ja: 'ドヤ顔のまま釣り上げられた！' }
    },
    {
      id: 'bass', region: 1, rarity: 'common', minCm: 28, maxCm: 58, gold: 155, hp: 155, anger: 0.32, img: 'assets/fish_v3/bass.png',
      name: { ko: '배스', en: 'Sassy Bass', ja: 'ブラックバス' },
      taunts: {
        ko: ['메롱~ 약 오르지?!', '더 세게 당겨 봐!', '에베베베~'],
        en: ['Bleh~ catch me if you can!', 'Pull harder, pup!', 'Nyah nyah~'],
        ja: ['あっかんべー！', 'もっと強く引けよ！', 'べーだべーだ〜']
      },
      react: { ko: '혀 내밀고 약 올리다 딱 걸렸다!', en: 'Caught right while sticking its tongue out!', ja: '舌を出して煽ってたら御用！' }
    },
    {
      id: 'trout', region: 1, rarity: 'uncommon', minCm: 30, maxCm: 62, gold: 195, hp: 170, anger: 0.28, img: 'assets/fish_v3/trout.png',
      name: { ko: '송어', en: 'Shocked Trout', ja: 'マス' },
      taunts: {
        ko: ['헐?! 진짜 물렸어?!', '잠깐만 타임!!', '회 뜨지 마아아!'],
        en: ['WAIT I got hooked?!', 'Time out! Time out!', 'No sashimi please!'],
        ja: ['えっ！？マジで釣られた！？', 'ちょっとタイム！！', 'お刺身は勘弁して！']
      },
      react: { ko: '충격에 입이 떡 벌어진 얼음 송어!', en: 'Jaw dropped in total disbelief!', ja: 'ショックで口あんぐりのマス！' }
    },
    {
      id: 'eel', region: 1, rarity: 'uncommon', minCm: 50, maxCm: 95, gold: 245, hp: 195, anger: 0.34, img: 'assets/fish_v3/eel.png',
      name: { ko: '장어', en: 'Sly Eel', ja: 'ウナギ' },
      taunts: {
        ko: ['스르륵 빠져나간다~', '보양식 생각하지 마!', '크크크 줄 꼬인다~'],
        en: ['Slipping right out~', 'Don’t think about grilling me!', 'Hehe tangled line~'],
        ja: ['スルッと抜けるぞ〜', '蒲焼きにする気か！？', 'ククク糸が絡むぞ〜']
      },
      react: { ko: '능글맞게 웃던 장어가 꼬리를 만다!', en: 'The sly eel curls up sheepishly!', ja: 'ニヤついてたウナギが観念した！' }
    },
    {
      id: 'mandarin', region: 1, rarity: 'rare', minCm: 35, maxCm: 68, gold: 320, hp: 225, anger: 0.38, img: 'assets/fish_v3/mandarin.png',
      name: { ko: '쏘가리', en: 'Fierce Mandarin', ja: 'コウライケツギョ' },
      taunts: {
        ko: ['계곡 대장한테 덤벼?!', '매운탕 감 아니거든!', '각오해라 강아지!'],
        en: ['Challenging the valley boss?!', 'I am NOT stew material!', 'Brace yourself!'],
        ja: ['渓谷のボスに挑むか！？', '鍋の具じゃないぞ！', '覚悟しろワンコ！']
      },
      react: { ko: '인상 팍 쓴 계곡 대장 쏘가리!', en: 'The fiercely scowling valley boss!', ja: '眉間にシワの渓谷ボス確保！' }
    },

    // Region 2: Glacier Lake
    {
      id: 'puffer', region: 2, rarity: 'common', minCm: 22, maxCm: 42, gold: 280, hp: 230, anger: 0.35, img: 'assets/fish_v3/puffer.png',
      name: { ko: '얼음복어', en: 'Ice Puffer', ja: 'コオリフグ' },
      taunts: {
        ko: ['빵빵하게 부푼다!!', '구멍에 껴서 안 나가!', '푸우우우욱!!'],
        en: ['Puffing up BIG!!', 'I am stuck in the hole!', 'PFFFT!!'],
        ja: ['パンパンに膨らむぞ！！', '穴にハマって出ない！', 'ぷぅぅぅ〜！！']
      },
      react: { ko: '볼이 터질 듯이 부푼 뚱뚱 복어!', en: 'Puffed up so round it barely fit!', ja: 'ほっぺが破裂しそうなまん丸フグ！' }
    },
    {
      id: 'snakehead', region: 2, rarity: 'common', minCm: 55, maxCm: 110, gold: 350, hp: 265, anger: 0.40, img: 'assets/fish_v3/snakehead.png',
      name: { ko: '가물치', en: 'Tough Snakehead', ja: 'ライギョ' },
      taunts: {
        ko: ['덤벼라 쪼꼬미야!', '이빨 맛 좀 볼래?!', '끈질긴 녀석이네!'],
        en: ['Bring it, shrimp!', 'Wanna test my bite?!', 'Persistent little pup!'],
        ja: ['かかってこいチビ！', '牙の味を見るか！？', 'しぶといヤツだな！']
      },
      react: { ko: '터프가이 가물치도 와와에겐 항복!', en: 'Even the tough-guy snakehead yields!', ja: 'タフガイのライギョもワワに降参！' }
    },
    {
      id: 'char', region: 2, rarity: 'uncommon', minCm: 40, maxCm: 80, gold: 430, hp: 295, anger: 0.36, img: 'assets/fish_v3/char.png',
      name: { ko: '곤들매기', en: 'Cool Arctic Char', ja: 'イワナ' },
      taunts: {
        ko: ['쿨하게 빠져주지~', '추위 따윈 안 타거든!', '꽤 치는데?'],
        en: ['Keeping it ice cool~', 'Cold never bothered me!', 'Not bad, pup!'],
        ja: ['クールにかわすぜ〜', '寒さなんか平気さ！', 'なかなかやるじゃん？']
      },
      react: { ko: '쿨한 척하던 곤들매기 겟!', en: 'Coolest char on the glacier!', ja: 'クールぶってたイワナをゲット！' }
    },
    {
      id: 'salmon', region: 2, rarity: 'rare', minCm: 65, maxCm: 125, gold: 560, hp: 340, anger: 0.42, img: 'assets/fish_v3/salmon.png',
      name: { ko: '킹연어', en: 'Macho King Salmon', ja: 'キングサーモン' },
      taunts: {
        ko: ['폭포도 거슬러 올랐다!!', '근육 맛 좀 봐라!', '으라차차차!!'],
        en: ['I swam up waterfalls!!', 'Feel these fins!', 'HUP! HUP!'],
        ja: ['滝も登り切ったんだぞ！！', '筋肉パワーを見ろ！', 'うぉぉぉっ！！']
      },
      react: { ko: '박력 넘치는 마초 킹연어 대성공!', en: 'Reeled in the macho King Salmon!', ja: '迫力満点のマッチョ・キングサーモン！' }
    },
    {
      id: 'sturgeon', region: 2, rarity: 'epic', minCm: 100, maxCm: 195, gold: 780, hp: 410, anger: 0.44, img: 'assets/fish_v3/sturgeon.png',
      name: { ko: '철갑상어', en: 'Goofy Sturgeon', ja: 'チョウザメ' },
      taunts: {
        ko: ['갑옷 입었는데 간지럽네~', '얼음판째로 끌고 간다!', '눈은 작아도 힘은 세!'],
        en: ['Armor makes it tickle~', 'Dragging the whole ice sheet!', 'Tiny eyes, huge power!'],
        ja: ['鎧があるから平気だ〜', '氷ごと引っ張るぞ！', '目は小さくても怪力！']
      },
      react: { ko: '갑옷 두른 덩치 철갑상어 격파!', en: 'Conquered the armored goofy sturgeon!', ja: '鎧をまとった巨体チョウザメ撃破！' }
    },

    // Region 3: Aurora Glacier
    {
      id: 'icebream', region: 3, rarity: 'common', minCm: 35, maxCm: 72, gold: 580, hp: 360, anger: 0.36, img: 'assets/fish_v3/icebream.png',
      name: { ko: '빙하돔', en: 'Crystal Bream', ja: 'ヒョウガダイ' },
      taunts: {
        ko: ['반짝반짝 눈부시지?!', '우와~ 바깥세상이다!', '예쁘게 찍어 줘!'],
        en: ['Sparkly, right?!', 'Ooh, the surface world!', 'Get my good side!'],
        ja: ['キラキラ眩しいでしょ！？', 'わぁ〜外の世界だ！', '可愛く撮ってね！']
      },
      react: { ko: '눈에 별이 반짝이는 수정 빙하돔!', en: 'Starry-eyed crystal glacier bream!', ja: '瞳に星が輝くヒョウガダイ！' }
    },
    {
      id: 'angler', region: 3, rarity: 'uncommon', minCm: 45, maxCm: 92, gold: 740, hp: 420, anger: 0.42, img: 'assets/fish_v3/angler.png',
      name: { ko: '심해아귀', en: 'Lantern Angler', ja: 'コオリアンコウ' },
      taunts: {
        ko: ['내 전등에 낚였지롱!', '끼히히히히!', '어두운 데가 좋은데!'],
        en: ['Fell for my lantern!', 'Kihihihi!', 'Hey, turn off the sun!'],
        ja: ['提灯に釣られたな！', 'キヒヒヒヒ！', '眩しいよ〜！']
      },
      react: { ko: '반짝이는 전등 달고 올라온 심해아귀!', en: 'Brought its own glowing nightlight!', ja: '光る提灯つきの珍魚アンコウ！' }
    },
    {
      id: 'aurora_salmon', region: 3, rarity: 'rare', minCm: 70, maxCm: 140, gold: 980, hp: 470, anger: 0.44, img: 'assets/fish_v3/aurora_salmon.png',
      name: { ko: '오로라연어', en: 'Aurora Salmon', ja: 'オーロラサーモン' },
      taunts: {
        ko: ['오로라 빛깔 감상해 봐~', '잡을 수 있으면 잡아 봐!', '황홀하지?!'],
        en: ['Behold my aurora glow~', 'Catch the northern lights!', 'Mesmerizing, huh?!'],
        ja: ['オーロラの輝きを見よ〜', '捕まえられるかな？', 'うっとりするでしょ！？']
      },
      react: { ko: '무지갯빛 오로라를 품은 환상의 연어!', en: 'Shimmering with northern lights!', ja: 'オーロラ色に輝く幻のサーモン！' }
    },
    {
      id: 'iceshark', region: 3, rarity: 'epic', minCm: 130, maxCm: 240, gold: 1350, hp: 540, anger: 0.48, img: 'assets/fish_v3/iceshark.png',
      name: { ko: '빙하상어', en: 'Derpy Ice Shark', ja: 'ヒョウガザメ' },
      taunts: {
        ko: ['크아앙! …근데 좀 춥다?', '이빨 닦고 왔어!', '구멍이 좁다구!!'],
        en: ['RAWR! …wait it’s chilly!', 'Freshly brushed teeth!', 'This hole is tiny!!'],
        ja: ['ガオー！…ってちょっと寒い？', '歯磨きしてきたぞ！', '穴が狭いよー！！']
      },
      react: { ko: '허당미 넘치는 빙하상어 한 방에 제압!', en: 'The derpiest shark in the Arctic!', ja: 'おとぼけ顔のヒョウガザメ撃破！' }
    },
    {
      id: 'king_whale', region: 3, rarity: 'epic', minCm: 180, maxCm: 320, gold: 1850, hp: 620, anger: 0.45, img: 'assets/fish_v3/king_whale.png',
      name: { ko: '빙산고래', en: 'Mini Iceberg Whale', ja: 'ヒョウザンクジラ' },
      taunts: {
        ko: ['푸우우~! 물대포 발사!', '나랑 같이 놀자!', '빙판이 출렁인다~'],
        en: ['PFFSH~! Water spout!', 'Let’s play together!', 'Rocking the ice sheet~'],
        ja: ['プシューッ！潮吹きだ！', 'いっしょに遊ぼうよ！', '氷が揺れるよ〜']
      },
      react: { ko: '물대포 뿜으며 웃는 아기 빙산고래!', en: 'A joyful mini whale spouting water!', ja: '潮を吹いて笑うキュートな氷山クジラ！' }
    },

    // 3 Jackpot Bosses (2007 Classic Spirit!)
    {
      id: 'boss_rabbit', region: -1, rarity: 'jackpot', minCm: 55, maxCm: 88, gold: 900, hp: 280, anger: 0.36, img: 'assets/fish_v3/boss_rabbit.png',
      name: { ko: '눈토끼 대박', en: 'Snow Rabbit Jackpot', ja: 'ユキウサギ大当たり' },
      taunts: {
        ko: ['깜짝이야!! 당근 내놔!!', '여기가 물속이 아니었어?!', '선글라스 벗겨진다!!'],
        en: ['WHOA!! Hands off my carrot!!', 'Wait this isn’t my burrow?!', 'My shades are slipping!!'],
        ja: ['うわっ！！ニンジン返せ！！', 'ここ巣穴じゃないのか！？', 'サングラスがズレる！！']
      },
      react: { ko: '얼음 구멍에서 선글라스 쓴 눈토끼가 튀어나왔다!!', en: 'A shades-wearing Snow Rabbit popped out of the ice hole!!', ja: '氷の穴からサングラスのユキウサギが飛び出した！！' }
    },
    {
      id: 'boss_turtle', region: -1, rarity: 'jackpot', minCm: 75, maxCm: 120, gold: 1650, hp: 380, anger: 0.40, img: 'assets/fish_v3/boss_turtle.png',
      name: { ko: '황금거북이 대박', en: 'Golden Turtle Jackpot', ja: '黄金ガメ大当たり' },
      taunts: {
        ko: ['보석 등껍질 긁지 마라!', '크하하 대박 터졌네!', '용왕님한테 이를 거다!'],
        en: ['Don’t scratch my jeweled shell!', 'Bwahaha JACKPOT!', 'Telling the Dragon King!'],
        ja: ['宝石の甲羅に傷つけるな！', 'ガハハ大当たりだぞ！', '竜宮城に言いつけるぞ！']
      },
      react: { ko: '보석 박힌 황금거북이!! 와와 부자 됐다!!', en: 'Jeweled Golden Turtle!! Wawa hit the jackpot!!', ja: '宝石びっしり黄金ガメ！！ワワ大金持ち！！' }
    },
    {
      id: 'boss_spirit', region: -1, rarity: 'jackpot', minCm: 120, maxCm: 180, gold: 2800, hp: 500, anger: 0.42, img: 'assets/fish_v3/boss_spirit.png',
      name: { ko: '빙판 산신령', en: 'Ice Mountain Spirit', ja: '氷の山神さま' },
      taunts: {
        ko: ['허허~ 이 녀석 힘 좋구나!', '금도끼냐 은포크냐?!', '내 수염이 낚였구먼!'],
        en: ['Hoho~ quite the pull, pup!', 'Gold axe or silver fork?!', 'You hooked my beard!'],
        ja: ['ほっほっ、元気なワンコじゃ！', '金の斧か銀のフォークか！？', 'ワシのヒゲが釣れたぞ！']
      },
      react: { ko: '구름 타고 나타난 빙판 산신령이 복을 내려줬다!!', en: 'The Ice Mountain Spirit blessed Wawa with fortune!!', ja: '雲に乗った氷の山神さまが福を授けてくれた！！' }
    }
  ];

  // 5 Distinct Wawa-Style Animal NPCs & Multi-Step Questlines (3 quests each = 15 quests!)
  const NPCS = [
    {
      id: 'bear', img: 'assets/npcs/bear.png', color: '#ff8a3d',
      name: { ko: '곰아저씨', en: 'Bear Uncle', ja: 'クマおじさん' },
      role: { ko: '구멍가게 주인 & 멘토', en: 'Shopkeeper & Mentor', ja: 'よろず屋店主＆師匠' },
      greet: {
        ko: '허허! 포크 손맛은 좀 어때? 열심히 낚으면 내가 두둑이 챙겨 줄게!',
        en: 'Hoho! How’s that fork treating ya? Reel ’em in for big rewards!',
        ja: 'ほっほっ！フォークの使い心地はどうだ？どんどん釣ってきな！'
      },
      quests: [
        {
          id: 'bear_1', type: 'totalCatch', target: 3, rewardGold: 150, rewardLp: 2,
          title: { ko: '첫 빙판 손맛!', en: 'First Ice Catches!', ja: 'はじめての氷釣り！' },
          desc: { ko: '물고기 아무거나 3마리 낚아 오기', en: 'Catch any 3 fish', ja: '魚をなんでも3匹釣る' }
        },
        {
          id: 'bear_2', type: 'totalCatch', target: 12, rewardGold: 420, rewardLp: 4,
          title: { ko: '저수지 단골 낚시꾼', en: 'Pond Regular', ja: '貯水池の常連' },
          desc: { ko: '누적 12마리 낚아 오기', en: 'Reach 12 total catches', ja: '累計12匹釣り上げる' }
        },
        {
          id: 'bear_3', type: 'totalCatch', target: 35, rewardGold: 1400, rewardLp: 10,
          title: { ko: '빙판의 전설 와와', en: 'Legend of the Ice', ja: '氷上の伝説ワワ' },
          desc: { ko: '누적 35마리 낚아 오기', en: 'Reach 35 total catches', ja: '累計35匹釣り上げる' }
        }
      ]
    },
    {
      id: 'otter', img: 'assets/npcs/otter.png', color: '#c44569',
      name: { ko: '수달 할머니', en: 'Grandma Otter', ja: 'カワウソおばあちゃん' },
      role: { ko: '매운탕 장인 어르신', en: 'Spicy Stew Elder', ja: '激ウマ鍋の名人' },
      greet: {
        ko: '아이고 우리 와와~ 싱싱한 생선 좀 잡아 오면 따끈한 매운탕 끓여 줄게!',
        en: 'Oh sweet Wawa~ bring fresh fish and Grandma will cook hot stew!',
        ja: 'まあワワちゃん〜新鮮なお魚をくれたらアツアツお鍋を作るよ！'
      },
      quests: [
        {
          id: 'otter_1', type: 'species', species: 'crucian', target: 2, rewardGold: 220, rewardLp: 3, rewardFood: 'food2',
          title: { ko: '붕어 매운탕 재료', en: 'Carp Stew Ingredients', ja: 'フナ鍋の材料' },
          desc: { ko: '붕어 2마리 낚아 오기 (보상: 할머니 매운탕!)', en: 'Catch 2 Bucktooth Carp (+Stew!)', ja: 'フナを2匹釣る（報酬：おばあちゃん鍋！）' }
        },
        {
          id: 'otter_2', type: 'species', species: 'catfish', target: 2, rewardGold: 480, rewardLp: 5, rewardFood: 'food2',
          title: { ko: '메기 특선 매운탕', en: 'Grumpy Catfish Stew', ja: '特製ナマズ鍋' },
          desc: { ko: '메기 2마리 낚아 오기', en: 'Catch 2 Grumpy Catfish', ja: 'ナマズを2匹釣る' }
        },
        {
          id: 'otter_3', type: 'releaseCount', target: 8, rewardGold: 950, rewardLp: 12,
          title: { ko: '자연과 나누는 마음', en: 'Kind Heart (+LP)', ja: '自然にやさしく' },
          desc: { ko: '물고기 8마리 놓아주기 (방생)', en: 'Release 8 fish for LP', ja: '魚を8匹逃がしてあげる' }
        }
      ]
    },
    {
      id: 'fox', img: 'assets/npcs/fox.png', color: '#9b5de5',
      name: { ko: '여우 누나', en: 'Foxy Sis', ja: 'キツネお姉さん' },
      role: { ko: '트렌디 수집가', en: 'Trendy Collector', ja: 'おしゃれコレクター' },
      greet: {
        ko: '어머 와와~ 반짝이거나 큼직한 물고기 보면 누나한테 제일 먼저 보여 줘♡',
        en: 'Ooh Wawa~ show big sis any big or sparkling fish first, okay? ♡',
        ja: 'あらワワくん♡ キラキラとか大きなお魚が釣れたら真っ先に見せてね♪'
      },
      quests: [
        {
          id: 'fox_1', type: 'maxCm', target: 45, rewardGold: 380, rewardLp: 3, unlockRegion: 1,
          title: { ko: '대물 인증샷!', en: 'Big Catch Trophy!', ja: '大物フォトジェニック！' },
          desc: { ko: '45cm 이상 물고기 낚기 (얼음 계곡 해금!)', en: 'Catch a 45cm+ fish (Unlocks Valley!)', ja: '45cm以上の魚を釣る（氷の渓谷解放！）' }
        },
        {
          id: 'fox_2', type: 'shinyCount', target: 2, rewardGold: 920, rewardLp: 8,
          title: { ko: '블링블링 반짝이 수집', en: 'Bling Shiny Hunter', ja: 'キラキラコレクション' },
          desc: { ko: '✨ 반짝이 물고기 2마리 낚기', en: 'Catch 2 ✨ Shiny fish', ja: '✨キラキラ魚を2匹釣る' }
        },
        {
          id: 'fox_3', type: 'dexCount', target: 14, rewardGold: 2200, rewardLp: 15,
          title: { ko: '패셔니스타 도감왕', en: 'Encyclopedia Diva', ja: 'おしゃれ図鑑マスター' },
          desc: { ko: '물고기 도감 14종 이상 등록', en: 'Register 14+ species in Dex', ja: '魚図鑑に14種以上登録する' }
        }
      ]
    },
    {
      id: 'penguin', img: 'assets/npcs/penguin.png', color: '#00bbf9',
      name: { ko: '펭귄 꼬마', en: 'Little Penguin', ja: 'ちびペンギン' },
      role: { ko: '열혈 빙판 꼬마', en: 'Hyped Ice Kid', ja: '熱血氷上キッズ' },
      greet: {
        ko: '와와 형아!! 나보다 구멍 빨리 뚫고 연속으로 잡을 수 있어?! 승부다!!',
        en: 'Wawa!! Bet you can’t drill holes & combo faster than me! Game on!!',
        ja: 'ワワにいちゃん！！ボクより速く穴あけ＆連続ヒットできる！？勝負だ！！'
      },
      quests: [
        {
          id: 'peng_1', type: 'holesDrilled', target: 3, rewardGold: 200, rewardLp: 2,
          title: { ko: '3구멍 뚫기 대결!', en: '3-Hole Drill Race!', ja: '3つ穴あけ競争！' },
          desc: { ko: '얼음 구멍 3개 뚫기', en: 'Drill 3 ice holes', ja: '氷の穴を3つあける' }
        },
        {
          id: 'peng_2', type: 'perfectDrills', target: 6, rewardGold: 520, rewardLp: 5,
          title: { ko: '노란 구간 명사수!', en: 'Yellow-Zone Ace!', ja: '黄色ゾーンの名人！' },
          desc: { ko: '구멍 뚫기 완벽 타격 6회 달성', en: 'Land 6 Perfect drill hits', ja: '穴あけ完璧ヒットを6回決める' }
        },
        {
          id: 'peng_3', type: 'maxCombo', target: 5, rewardGold: 1100, rewardLp: 8,
          title: { ko: '논스톱 5연속 대성공!', en: '5-Catch Streak!', ja: 'ノンストップ5連続ヒット！' },
          desc: { ko: '실패 없이 연속 5마리 낚기', en: 'Catch 5 fish in a row without failing', ja: '失敗なしで5匹連続釣り上げ' }
        }
      ]
    },
    {
      id: 'raccoon', img: 'assets/npcs/raccoon.png', color: '#f4a261',
      name: { ko: '너구리 대장장이', en: 'Raccoon Tinkerer', ja: 'アライグマ鍛冶屋' },
      role: { ko: '공구·장비 덕후', en: 'Tool & Gear Nut', ja: '道具＆メカマニア' },
      greet: {
        ko: '키킥! 언제까지 포크로 얼음을 긁을 거야? 내 명품 드릴이랑 대박 보스 사냥 가자고!',
        en: 'Heheh! Still scratching ice with a fork? Upgrade your gear & hunt bosses!',
        ja: 'キヒッ！いつまでフォークで掘る気だ？最強ドリルでボスを釣り上げようぜ！'
      },
      quests: [
        {
          id: 'rac_1', type: 'toolTier', target: 1, rewardGold: 260, rewardLp: 3,
          title: { ko: '포크 탈출 프로젝트!', en: 'Beyond the Fork!', ja: 'フォーク卒業計画！' },
          desc: { ko: '상점에서 [모종삽] 이상 공구 구매', en: 'Buy Shovel (tier 2+) at Shop', ja: '商店で【シャベル】以上を購入' }
        },
        {
          id: 'rac_2', type: 'toolTier', target: 3, rewardGold: 850, rewardLp: 6,
          title: { ko: '프로 얼음 분쇄기', en: 'Pro Ice Cracker', ja: 'プロの氷割り職人' },
          desc: { ko: '[얼음끌] 이상 공구 구매', en: 'Buy Ice Chisel (tier 4+) at Shop', ja: '【氷ノミ】以上の道具を購入' }
        },
        {
          id: 'rac_3', type: 'bossCount', target: 1, rewardGold: 1800, rewardLp: 15,
          title: { ko: '대박 보스 헌터!', en: 'Jackpot Boss Hunter!', ja: '大当たりボスハンター！' },
          desc: { ko: 'FEVER 대박 보스(눈토끼·황금거북이·산신령) 1마리 낚기', en: 'Catch 1 FEVER Jackpot Boss!', ja: 'FEVER大当たりボスを1匹釣り上げる！' }
        }
      ]
    }
  ];

  window.WAWA_DATA = { I18N, REGIONS, TOOLS, RODS, LINES, BAITS, FOODS, FISH, NPCS };
})();
