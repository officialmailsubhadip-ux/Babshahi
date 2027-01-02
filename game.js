(() => {
  'use strict';

  const STARTING_CASH = 15000;
  const GO_SALARY = 1500;
  const JAIL_FINE = 500;
  const CLUB_FEE = 500;
  const JAMAI_ADOR_BONUS = 500;
  const LOTTERY_BET = 500;
  const LOTTERY_WIN = 2500;
  const LOAN_AMOUNT = 3000;
  const LOAN_INTEREST = 300;
  const MISSION_REWARD = 3000;
  const QUICK_MODE_ROUNDS = 20;
  const BOT_CASH_RESERVE = 2000;
  const ROOM_PREFIX = 'babshahi-bn-room-';
  const SAVE_KEY = 'babshahi_save_v3';
  const LB_KEY = 'babshahi_lb_v3';

  const MISSIONS = [
    { id: 'wb_all', title: 'বাংলার সম্রাট', desc: 'শিলিগুড়ি, দার্জিলিং ও কলকাতা — এই ৩টি শহর কিনুন।' },
    { id: 'transport_trio', title: 'ভ্রমণ রাজা', desc: 'ইস্টার্ন রেলওয়ে, সাউদার্ন রেলওয়ে ও বিমানবন্দর কিনুন।' },
    { id: 'metro_trio', title: 'মেট্রো সম্রাট', desc: 'দিল্লি, মুম্বাই ও কলকাতা (রাজকীয় নীল গ্রুপ) দখল করুন।' },
    { id: 'up_heritage', title: 'উত্তরপ্রদেশ যাত্রা', desc: 'লখনউ, আগ্রা ও বারাণসী — এই ৩টি শহর কিনুন।' },
    { id: 'south_tour', title: 'দক্ষিণী এক্সপ্রেস', desc: 'কোচি, বেঙ্গালুরু ও চেন্নাই — এই ৩টি শহর কিনুন।' },
    { id: 'west_biz', title: 'পশ্চিম বাণিজ্য', desc: 'সুরাট, আহমেদাবাদ ও পুনে — এই ৩টি শহর কিনুন।' },
    { id: 'two_groups', title: 'মনোপলি মাস্টার', desc: 'যে কোনো ২টি সম্পূর্ণ রঙের গ্রুপ দখল করুন।' },
    { id: 'eight_props', title: 'জমিদার', desc: 'মোট ৮টি প্রপার্টি মালিকানাধীন করুন।' },
    { id: 'cash_rich', title: 'ধনকুবের', desc: 'হাতে একসাথে ₹20,000 নগদ টাকা জমা করুন।' }
  ];
  const ALL_MISSION_IDS = MISSIONS.map((m) => m.id);
  function missionTileIds(missionId) {
    if (missionId === 'wb_all') return [1, 3, 35];
    if (missionId === 'transport_trio') return [5, 23, 15];
    if (missionId === 'metro_trio') return [33, 34, 35];
    if (missionId === 'up_heritage') return [11, 17, 19];
    if (missionId === 'south_tour') return [14, 30, 31];
    if (missionId === 'west_biz') return [24, 25, 26];
    return [];
  }
  function missionRewardFromTileIds(tileIds) {
    if (!Array.isArray(tileIds) || tileIds.length === 0) return MISSION_REWARD;
    const sum = tileIds.reduce((acc, tid) => acc + (TILES[tid]?.price || 0), 0);
    return Math.max(MISSION_REWARD, Math.round(sum * 0.5));
  }
  function createClubMissionObj(missionId, roundNum = 1) {
    const def = MISSIONS.find((m) => m.id === missionId);
    if (!def) return null;
    const targetTileIds = missionTileIds(missionId);
    const isDynamic = targetTileIds.length === 0;
    return {
      id: def.id,
      title: def.title,
      desc: def.desc,
      targetTileIds,
      isDynamic,
      reward: isDynamic ? MISSION_REWARD : missionRewardFromTileIds(targetTileIds),
      createdRound: roundNum
    };
  }
  function shuffledMissionIds() {
    const pool = ALL_MISSION_IDS.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  }
  function refillClubMissions(g) {
    if (!g?.clubMissions) return [];
    const added = [];
    while (g.clubMissions.active.length < 2 && g.clubMissions.pool.length > 0) {
      const nextId = g.clubMissions.pool.shift();
      const obj = createClubMissionObj(nextId, g.round || 1);
      if (obj) { g.clubMissions.active.push(obj); added.push(obj); }
    }
    return added;
  }
  function initClubMissions(roundNum = 1) {
    const cm = { active: [], completed: [], pool: shuffledMissionIds() };
    const dummy = { clubMissions: cm, round: roundNum };
    refillClubMissions(dummy);
    return cm;
  }
  function teamLabel(team) {
    return team === 'A' ? 'দল ক' : (team === 'B' ? 'দল খ' : '');
  }

  const POWER_CARD_DEFS = {
    rentFree: { key: 'rentFree', icon: '🛡️', name: 'ভাড়া মাফ', desc: 'একবার যে কোনো ভাড়া সম্পূর্ণ মাফ করুন।' },
    reroll:   { key: 'reroll',   icon: '🔄', name: 'আবার ডাইস', desc: 'গুটি চলার আগে ছক্কা পুনরায় চালুন।' },
    cityLock: { key: 'cityLock', icon: '🔒', name: 'শহর লক',   desc: 'প্রতিপক্ষের ১টি শহর ২ রাউন্ড ভাড়ামুক্ত রাখুন।' }
  };
  function dealPowerCards() {
    const pool = ['rentFree', 'reroll', 'cityLock'];
    const copy = pool.slice();
    const out = [];
    for (let i = 0; i < 2; i++) {
      const idx = Math.floor(Math.random() * copy.length);
      out.push(copy.splice(idx, 1)[0]);
    }
    return out;
  }

  function defaultFeatures() {
    return {
      pujoOffer: true, bandh: true, jailFreeze: true, jamaiAdor: true,
      buyGift: true,
      powerCards: true, daradari: true, clubLottery: true,
      mahajonLoan: true, secretMission: true, teamMode: false,
      quickMode: false
    };
  }
  function readSetupMode(prefix) {
    const sel = document.getElementById(prefix === 'online' ? 'online-game-mode' : 'game-mode');
    const val = sel?.value || '15m';
    if (val === 'classic') return { timerMinutes: 0, quickMode: false };
    if (val === '20r') return { timerMinutes: 0, quickMode: true };
    return { timerMinutes: 15, quickMode: false };
  }
  function readSetupFeatures(prefix) {
    const modeInfo = readSetupMode(prefix);
    return {
      pujoOffer: Boolean(document.getElementById(`ft-${prefix}-pujo`)?.checked),
      bandh: Boolean(document.getElementById(`ft-${prefix}-bandh`)?.checked),
      jailFreeze: Boolean(document.getElementById(`ft-${prefix}-jailfreeze`)?.checked),
      jamaiAdor: Boolean(document.getElementById(`ft-${prefix}-jamai`)?.checked),
      buyGift: Boolean(document.getElementById(`ft-${prefix}-gift`)?.checked),
      powerCards: Boolean(document.getElementById(`ft-${prefix}-powercards`)?.checked),
      daradari: Boolean(document.getElementById(`ft-${prefix}-daradari`)?.checked),
      clubLottery: Boolean(document.getElementById(`ft-${prefix}-clublottery`)?.checked),
      mahajonLoan: Boolean(document.getElementById(`ft-${prefix}-loan`)?.checked),
      secretMission: Boolean(document.getElementById(`ft-${prefix}-mission`)?.checked),
      teamMode: Boolean(document.getElementById(`ft-${prefix}-team`)?.checked),
      quickMode: modeInfo.quickMode
    };
  }
  const PRESET_TOGGLE_KEYS = ['pujo', 'bandh', 'jailfreeze', 'jamai', 'gift', 'powercards', 'daradari', 'clublottery', 'loan', 'mission', 'team'];
  function applyPreset(prefix, preset) {
    const box = document.getElementById(`${prefix}-features`);
    const hint = document.getElementById(`${prefix}-preset-hint`);
    document.querySelectorAll(`.preset-btn[data-prefix="${prefix}"]`).forEach((btn) => {
      const active = btn.dataset.preset === preset;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (preset === 'classic') {
      PRESET_TOGGLE_KEYS.forEach((k) => { const cb = document.getElementById(`ft-${prefix}-${k}`); if (cb) cb.checked = false; });
      box?.classList.add('hidden');
      if (hint) hint.textContent = 'ক্লাসিক: সব নতুন নিয়ম বন্ধ (মূল খেলা)।';
    } else if (preset === 'masti') {
      PRESET_TOGGLE_KEYS.forEach((k) => { const cb = document.getElementById(`ft-${prefix}-${k}`); if (cb) cb.checked = (k !== 'team'); });
      box?.classList.add('hidden');
      if (hint) hint.textContent = 'টিম মোড ছাড়া সব নতুন নিয়ম চালু।';
    } else {
      box?.classList.remove('hidden');
      if (hint) hint.textContent = 'কাস্টম: নিচের তালিকা থেকে পছন্দমতো চালু/বন্ধ করুন।';
    }
    if (prefix === 'local') renderPlayerSetup();
    else if (el.waitingModal && !el.waitingModal.classList.contains('hidden')) renderWaitingList();
  }

  const PLAYER_COLORS = ['#C62828', '#1565C0', '#1B873F', '#D96B00'];
  const PLAYER_BADGES = ['১', '২', '৩', '৪'];
  const PAWN_SVGS = [
    './assets/ui/pawn-red.svg',
    './assets/ui/pawn-blue.svg',
    './assets/ui/pawn-green.svg',
    './assets/ui/pawn-orange.svg'
  ];
  const tileIconPath = (tile) => {
    if (tile.id === 32) return './assets/tiles/wealth-tax.svg';
    return `./assets/tiles/${tile.img || 'kolkata'}.svg`;
  };
  const tileSideClass = (id) => {
    if (id === 0 || id === 9 || id === 18 || id === 27) return 'side-corner';
    if (id >= 1 && id <= 8) return 'side-bottom';
    if (id >= 10 && id <= 17) return 'side-left';
    if (id >= 19 && id <= 26) return 'side-top';
    return 'side-right';
  };
  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBnNum = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
  const ALLOWED_EMOJIS = new Set(['😂', '🔥', '💸', '😱', '👑']);
  const ALLOWED_AUC_INCS = new Set([100, 250, 500]);
  const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatTimer = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const GROUP_COLORS = {
    brown:  { hex: '#7a4424', name: 'খয়েরি গ্রুপ' },
    sky:    { hex: '#2b9fd9', name: 'আকাশি গ্রুপ' },
    pink:   { hex: '#d93a84', name: 'গোলাপি গ্রুপ' },
    orange: { hex: '#ea7b1c', name: 'কমলা গ্রুপ' },
    red:    { hex: '#d92c2c', name: 'লাল গ্রুপ' },
    yellow: { hex: '#d9a90d', name: 'হলুদ গ্রুপ' },
    green:  { hex: '#1f9b53', name: 'সবুজ গ্রুপ' },
    royal:  { hex: '#2448b5', name: 'রাজকীয় নীল গ্রুপ' }
  };

  // ৩৬ ঘরের সম্পূর্ণ আইকনিক SVG-সহ ভারতীয় বোর্ড
  const TILES = [
    { id: 0,  type: 'go',      name: 'শুরু',           state: '₹1,500 নিন',      img: 'go' },
    { id: 1,  type: 'city',    name: 'শিলিগুড়ি',       state: 'পশ্চিমবঙ্গ',        group: 'brown',  img: 'siliguri',    price: 1200, rents: [100, 350, 750, 1200, 1900], houseCost: 600 },
    { id: 2,  type: 'chest',   name: 'কমিউনিটি চেস্ট',  state: 'ভাগ্য কার্ড',       img: 'chest' },
    { id: 3,  type: 'city',    name: 'দার্জিলিং',       state: 'পশ্চিমবঙ্গ',        group: 'brown',  img: 'darjeeling',  price: 1400, rents: [120, 420, 880, 1400, 2200], houseCost: 600 },
    { id: 4,  type: 'tax',     name: 'আয়কর',          state: 'সম্পদ অনুযায়ী কর', img: 'tax', baseTax: 250, perProp: 150, perHouse: 100 },
    { id: 5,  type: 'rail',    name: 'ইস্টার্ন রেলওয়ে', state: 'রেলপথ',           img: 'rail', price: 2000, rents: [300, 650, 1200] },
    { id: 6,  type: 'city',    name: 'পাটনা',          state: 'বিহার',            group: 'sky',    img: 'patna',       price: 1600, rents: [140, 480, 960, 1600, 2500], houseCost: 700 },
    { id: 7,  type: 'chance',  name: 'চান্স',           state: 'সুযোগ কার্ড',      img: 'chance' },
    { id: 8,  type: 'city',    name: 'ভুবনেশ্বর',       state: 'ওড়িশা',           group: 'sky',    img: 'bhubaneswar', price: 1700, rents: [150, 500, 1020, 1700, 2650], houseCost: 700 },
    { id: 9,  type: 'jail',    name: 'জেল',            state: 'শুধু দেখা / বন্দি', img: 'jail' },

    { id: 10, type: 'city',    name: 'গুয়াহাটি',       state: 'আসাম',            group: 'sky',    img: 'guwahati',    price: 1800, rents: [160, 540, 1100, 1800, 2800], houseCost: 700 },
    { id: 11, type: 'city',    name: 'লখনউ',           state: 'উত্তরপ্রদেশ',       group: 'pink',   img: 'lucknow',     price: 2000, rents: [180, 600, 1250, 2000, 3100], houseCost: 850 },
    { id: 12, type: 'utility', name: 'বিদ্যুৎ বিভাগ',    state: 'ইউটিলিটি',         img: 'utility', price: 1500 },
    { id: 13, type: 'city',    name: 'ইন্দোর',          state: 'মধ্যপ্রদেশ',       group: 'pink',   img: 'indore',      price: 2100, rents: [190, 640, 1320, 2100, 3250], houseCost: 850 },
    { id: 14, type: 'city',    name: 'কোচি',           state: 'কেরালা',           group: 'pink',   img: 'kochi',       price: 2200, rents: [200, 680, 1400, 2250, 3400], houseCost: 850 },
    { id: 15, type: 'air',     name: 'বিমানবন্দর',      state: 'এয়ার ইন্ডিয়া',     img: 'air', price: 2400, rents: [400, 900, 1500] },
    { id: 16, type: 'chest',   name: 'কমিউনিটি চেস্ট',  state: 'ভাগ্য কার্ড',       img: 'chest' },
    { id: 17, type: 'city',    name: 'আগ্রা',           state: 'উত্তরপ্রদেশ',       group: 'orange', img: 'agra',        price: 2400, rents: [220, 750, 1500, 2400, 3600], houseCost: 1000 },
    { id: 18, type: 'club',    name: 'ক্লাব',           state: 'বিশ্রাম / ₹500',   img: 'club' },

    { id: 19, type: 'city',    name: 'বারাণসী',         state: 'উত্তরপ্রদেশ',       group: 'orange', img: 'varanasi',    price: 2500, rents: [240, 790, 1580, 2500, 3800], houseCost: 1000 },
    { id: 20, type: 'city',    name: 'জয়পুর',          state: 'রাজস্থান',         group: 'orange', img: 'jaipur',      price: 2600, rents: [260, 840, 1680, 2650, 4000], houseCost: 1000 },
    { id: 21, type: 'chance',  name: 'চান্স',           state: 'সুযোগ কার্ড',      img: 'chance' },
    { id: 22, type: 'city',    name: 'চণ্ডীগড়',         state: 'পাঞ্জাব',          group: 'red',    img: 'chandigarh',  price: 2800, rents: [280, 900, 1800, 2850, 4300], houseCost: 1200 },
    { id: 23, type: 'rail',    name: 'সাউদার্ন রেলওয়ে', state: 'রেলপথ',           img: 'rail', price: 2000, rents: [300, 650, 1200] },
    { id: 24, type: 'city',    name: 'সুরাট',           state: 'গুজরাট',           group: 'red',    img: 'surat',       price: 2900, rents: [300, 960, 1900, 3000, 4500], houseCost: 1200 },
    { id: 25, type: 'city',    name: 'আহমেদাবাদ',      state: 'গুজরাট',           group: 'red',    img: 'ahmedabad',   price: 3000, rents: [320, 1020, 2050, 3200, 4700], houseCost: 1200 },
    { id: 26, type: 'city',    name: 'পুনে',            state: 'মহারাষ্ট্র',        group: 'yellow', img: 'pune',        price: 3200, rents: [340, 1100, 2200, 3400, 5000], houseCost: 1400 },
    { id: 27, type: 'gotojail',name: 'জেলে যাও',        state: 'সোজা জেলে!',       img: 'gotojail' },

    { id: 28, type: 'city',    name: 'হায়দ্রাবাদ',      state: 'তেলেঙ্গানা',        group: 'yellow', img: 'hyderabad',   price: 3400, rents: [360, 1180, 2350, 3600, 5300], houseCost: 1400 },
    { id: 29, type: 'utility', name: 'জল সরবরাহ',       state: 'ইউটিলিটি',         img: 'water', price: 1500 },
    { id: 30, type: 'city',    name: 'বেঙ্গালুরু',       state: 'কর্ণাটক',          group: 'green',  img: 'bengaluru',   price: 3600, rents: [400, 1260, 2500, 3850, 5700], houseCost: 1600 },
    { id: 31, type: 'city',    name: 'চেন্নাই',          state: 'তামিলনাড়ু',        group: 'green',  img: 'chennai',     price: 3800, rents: [420, 1340, 2650, 4100, 6000], houseCost: 1600 },
    { id: 32, type: 'tax',     name: 'সম্পদ কর',        state: 'সম্পদ অনুযায়ী কর', img: 'tax', baseTax: 300, perProp: 250, perHouse: 150 },
    { id: 33, type: 'city',    name: 'দিল্লি',           state: 'রাজধানী',          group: 'royal',  img: 'delhi',       price: 4200, rents: [480, 1500, 2950, 4600, 6800], houseCost: 1800 },
    { id: 34, type: 'city',    name: 'মুম্বাই',          state: 'মহারাষ্ট্র',        group: 'royal',  img: 'mumbai',      price: 4500, rents: [520, 1650, 3200, 5000, 7400], houseCost: 1800 },
    { id: 35, type: 'city',    name: 'কলকাতা',          state: 'পশ্চিমবঙ্গ',        group: 'royal',  img: 'kolkata',     price: 4800, rents: [560, 1800, 3500, 5400, 8000], houseCost: 1800 }
  ];

  const CHANCE_CARDS = [
    { emoji: '🎰', text: 'লটারিতে ₹2,000 জিতলেন!', type: 'cash', amount: 2000 },
    { emoji: '🚗', text: 'গাড়ি মেরামতের জন্য ₹500 দিন।', type: 'pay', amount: 500 },
    { emoji: '🌉', text: 'সোজা কলকাতায় চলে যান! শুরু পার হলে ₹1,500 পাবেন।', type: 'move', target: 35, collectGo: true },
    { emoji: '🏦', text: 'ব্যাংক থেকে ডিভিডেন্ড পেলেন ₹1,000।', type: 'cash', amount: 1000 },
    { emoji: '🗝️', text: 'জেল থেকে মুক্তির কার্ড পেলেন! প্রয়োজনে ব্যবহার করুন।', type: 'jailcard' },
    { emoji: '🚩', text: 'সোজা শুরু (GO) ঘরে চলে যান এবং ₹1,500 সংগ্রহ করুন।', type: 'move', target: 0, collectGo: true },
    { emoji: '🚔', text: 'ট্রাফিক আইন ভাঙার দায়ে সোজা জেলে যান!', type: 'gotojail' },
    { emoji: '✈️', text: 'জরুরি ব্যবসায়িক সফরে মুম্বাই চলে যান।', type: 'move', target: 34, collectGo: true },
    { emoji: '⚡', text: 'বকেয়া বিদ্যুৎ বিল ₹600 পরিশোধ করুন।', type: 'pay', amount: 600 },
    { emoji: '🏠', text: 'প্রতিটি বাড়ি ও হোটেলের মেরামত বাবদ ₹250 দিন।', type: 'repairs', perHouse: 250 },
    { emoji: '🎉', text: 'শেয়ার বাজারে দারুণ লাভ! ₹1,500 পেলেন।', type: 'cash', amount: 1500 },
    { emoji: '🚂', text: 'ইস্টার্ন রেলওয়েতে যান। শুরু পার হলে ₹1,500 পাবেন।', type: 'move', target: 5, collectGo: true },
    { emoji: '⬅️', text: '৩ ঘর পিছিয়ে যান।', type: 'step', delta: -3 },
    { emoji: '💼', text: 'নতুন চুক্তিতে লাভ! অন্য সব খেলোয়াড় আপনাকে ₹300 করে দেবে।', type: 'collectAll', amount: 300 }
  ];

  const CHEST_CARDS = [
    { emoji: '🎂', text: 'আপনার জন্মদিন! অন্য সব খেলোয়াড় ₹300 করে উপহার দেবে।', type: 'collectAll', amount: 300 },
    { emoji: '🏥', text: 'হাসপাতালের বিল বাবদ ₹700 দিন।', type: 'pay', amount: 700 },
    { emoji: '💰', text: 'পুরনো বিনিয়োগের সুদ পেলেন ₹1,200।', type: 'cash', amount: 1200 },
    { emoji: '🗝️', text: 'জেল থেকে মুক্তির কার্ড পেলেন! সংরক্ষণ করে রাখুন।', type: 'jailcard' },
    { emoji: '🎓', text: 'বৃত্তি পুরস্কার জিতলেন ₹1,500!', type: 'cash', amount: 1500 },
    { emoji: '🧾', text: 'স্কুল ও অফিস ফি বাবদ ₹500 পরিশোধ করুন।', type: 'pay', amount: 500 },
    { emoji: '🏔️', text: 'দার্জিলিং ভ্রমণে যান! শুরু পার হলে ₹1,500 পাবেন।', type: 'move', target: 3, collectGo: true },
    { emoji: '🤝', text: 'দাতব্য তহবিলে ₹400 দান করুন (ক্লাব পটে জমা হবে)।', type: 'pay', amount: 400 },
    { emoji: '🏛️', text: 'আয়কর রিফান্ড পেলেন ₹800।', type: 'cash', amount: 800 },
    { emoji: '🏆', text: 'শ্রেষ্ঠ ব্যবসায়ী পুরস্কার পেলেন ₹2,000!', type: 'cash', amount: 2000 },
    { emoji: '🚔', text: 'অডিটে ধরা পড়লেন — সোজা জেলে যান!', type: 'gotojail' },
    { emoji: '☕', text: 'ক্লাব ঘরের পুরো পটের টাকা আপনি জিতে নিলেন!', type: 'winPot' },
    { emoji: '🛠️', text: 'ব্যবসায়িক লাইসেন্স নবায়ন — ₹350 দিন।', type: 'pay', amount: 350 },
    { emoji: '🎁', text: 'উৎসবের বোনাস পেলেন ₹900!', type: 'cash', amount: 900 }
  ];

  const tileImgPath = (tile) => tile.img ? `./assets/cities/${tile.img}.svg` : './assets/cities/kolkata.svg';
  const isBuyable = (tile) => ['city', 'rail', 'air', 'utility'].includes(tile.type);

  function tileGridCoord(id) {
    if (id >= 0 && id <= 9) return { row: 10, col: 10 - id };
    if (id >= 10 && id <= 17) return { row: 19 - id, col: 1 };
    if (id >= 18 && id <= 27) return { row: 1, col: id - 17 };
    return { row: id - 26, col: 10 };
  }

  // --- সাউন্ড, বাংলা ভয়েস ও হ্যাপটিক ---
  const haptic = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (_) {} };

  let voiceEnabled = localStorage.getItem('babshahi_voice') !== 'off';
  function speakBn(text) {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices() || [];
      const bnVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('bn'));
      if (bnVoice) u.voice = bnVoice;
      u.lang = bnVoice ? bnVoice.lang : 'bn-IN';
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  class SoundFX {
    constructor() {
      this.enabled = localStorage.getItem('babshahi_sound') !== 'off';
      this.ctx = null;
    }
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    tone(freq, dur = 0.08, type = 'triangle', gain = 0.13, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gain, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    dice() { for (let i = 0; i < 4; i++) this.tone(240 + i * 75, 0.045, 'square', 0.05, i * 0.055); }
    step() { this.tone(360, 0.04, 'sine', 0.07, 0); }
    buy()  { this.tone(523, 0.08, 'triangle', 0.15, 0); this.tone(659, 0.12, 'triangle', 0.15, 0.07); }
    pay()  { this.tone(260, 0.12, 'sawtooth', 0.08, 0); this.tone(195, 0.16, 'sawtooth', 0.07, 0.09); }
    jail() { this.tone(180, 0.22, 'sawtooth', 0.1, 0); this.tone(140, 0.28, 'sawtooth', 0.09, 0.14); }
    win()  { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.16, i * 0.1)); }
    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem('babshahi_sound', this.enabled ? 'on' : 'off');
      return this.enabled;
    }
  }
  const sfx = new SoundFX();

  // --- কনফেটি ---
  const confettiCanvas = document.getElementById('confetti-canvas');
  const cctx = confettiCanvas.getContext('2d');
  let particles = [];
  let animRaf = null;
  function resizeConfetti() { confettiCanvas.width = window.innerWidth; confettiCanvas.height = window.innerHeight; }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function fireConfetti(count = 75) {
    const colors = ['#ffe18c', '#dca028', '#ff5d73', '#3ee491', '#45b3ff', '#ffffff'];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 140,
        y: window.innerHeight * 0.42,
        vx: (Math.random() - 0.5) * 13,
        vy: -Math.random() * 11 - 4,
        size: 5 + Math.random() * 6,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        life: 80 + Math.random() * 50
      });
    }
    if (!animRaf) stepConfetti();
  }
  function stepConfetti() {
    cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.32; p.rot += p.vrot; p.life -= 1;
      cctx.save(); cctx.translate(p.x, p.y); cctx.rotate((p.rot * Math.PI) / 180);
      cctx.fillStyle = p.color; cctx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
      cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6); cctx.restore();
      return p.life > 0 && p.y < confettiCanvas.height + 20;
    });
    animRaf = particles.length > 0 ? requestAnimationFrame(stepConfetti) : null;
  }

  // ভাসমান আলোর কণা
  const ambientLayer = document.getElementById('ambient-layer');
  if (window.innerWidth > 920 && ambientLayer) {
    for (let i = 0; i < 16; i++) {
      const dot = document.createElement('span');
      dot.className = 'dust-dot';
      const sz = 4 + Math.random() * 7;
      dot.style.width = `${sz}px`; dot.style.height = `${sz}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.bottom = `-${10 + Math.random() * 20}px`;
      dot.style.animationDuration = `${11 + Math.random() * 12}s`;
      dot.style.animationDelay = `${Math.random() * 10}s`;
      ambientLayer.appendChild(dot);
    }
  }

  // --- DOM ---
  const el = {
    lobbyScreen: document.getElementById('lobby-screen'),
    gameScreen: document.getElementById('game-screen'),
    reactionLayer: document.getElementById('reaction-layer'),
    tabLocal: document.getElementById('tab-local'),
    tabOnline: document.getElementById('tab-online'),
    panelLocal: document.getElementById('panel-local'),
    panelOnline: document.getElementById('panel-online'),
    playerCount: document.getElementById('player-count'),
    gameMode: document.getElementById('game-mode'),
    playerSetupList: document.getElementById('player-setup-list'),
    btnStartLocal: document.getElementById('btn-start-local'),
    btnResumeSave: document.getElementById('btn-resume-save'),
    btnShowTourLobby: document.getElementById('btn-show-tour-lobby'),
    btnLeaderboard: document.getElementById('btn-leaderboard'),

    onlineName: document.getElementById('online-name'),
    onlineGameMode: document.getElementById('online-game-mode'),
    btnCreateRoom: document.getElementById('btn-create-room'),
    roomCodeInput: document.getElementById('room-code-input'),
    btnJoinRoom: document.getElementById('btn-join-room'),
    onlineStatus: document.getElementById('online-status'),

    tourModal: document.getElementById('tour-modal'),
    tourStepLabel: document.getElementById('tour-step-label'),
    tourProgressFill: document.getElementById('tour-progress-fill'),
    tourViewport: document.getElementById('tour-viewport'),
    tourTrack: document.getElementById('tour-track'),
    tourDots: document.getElementById('tour-dots'),
    btnTourSkip: document.getElementById('btn-tour-skip'),
    btnTourPrev: document.getElementById('btn-tour-prev'),
    btnTourNext: document.getElementById('btn-tour-next'),

    waitingModal: document.getElementById('waiting-modal'),
    hostRoomCode: document.getElementById('host-room-code'),
    waitingPlayers: document.getElementById('waiting-players'),
    btnCopyCode: document.getElementById('btn-copy-code'),
    btnAddOnlineBot: document.getElementById('btn-add-online-bot'),
    btnStartOnline: document.getElementById('btn-start-online'),
    btnCancelRoom: document.getElementById('btn-cancel-room'),

    btnSoundLobby: document.getElementById('btn-sound-lobby'),
    btnVoiceLobby: document.getElementById('btn-voice-lobby'),
    btnThemeLobby: document.getElementById('btn-theme-lobby'),
    btnInstallApp: document.getElementById('btn-install-app'),

    btnHome: document.getElementById('btn-home'),
    roundPill: document.getElementById('round-pill'),
    timerPill: document.getElementById('timer-pill'),
    onlineBadge: document.getElementById('online-badge'),
    btnPowerCards: document.getElementById('btn-power-cards'),
    powerBadge: document.getElementById('power-badge'),
    btnExtraPanel: document.getElementById('btn-extra-panel'),
    btnTradeDesk: document.getElementById('btn-trade-desk'),
    btnMyProps: document.getElementById('btn-my-props'),
    btnOpenRules: document.getElementById('btn-open-rules'),
    btnTopMenu: document.getElementById('btn-top-menu'),
    topMenuBadge: document.getElementById('top-menu-badge'),
    topMenuPopover: document.getElementById('top-menu-popover'),
    voiceMenuLabel: document.getElementById('voice-menu-label'),
    themeMenuLabel: document.getElementById('theme-menu-label'),
    soundMenuLabel: document.getElementById('sound-menu-label'),
    btnVoiceGame: document.getElementById('btn-voice-game'),
    btnThemeGame: document.getElementById('btn-theme-game'),
    btnSoundGame: document.getElementById('btn-sound-game'),

    mobilePlayersStrip: document.getElementById('mobile-players-strip'),
    board: document.getElementById('board'),
    floatLayer: document.getElementById('float-layer'),
    clubPot: document.getElementById('club-pot'),
    eventBanners: document.getElementById('event-banners'),
    turnBanner: document.getElementById('turn-banner'),
    centerFeatureCard: document.getElementById('center-feature-card'),
    fcHeader: document.getElementById('fc-header'),
    fcArt: document.getElementById('fc-art'),
    fcPrice: document.getElementById('fc-price'),
    fcRent: document.getElementById('fc-rent'),
    btnReactToggle: document.getElementById('btn-react-toggle'),
    emojiTray: document.getElementById('emoji-tray'),
    dockPrimaryLabel: document.getElementById('dock-primary-label'),
    die1: document.getElementById('die-1'),
    die2: document.getElementById('die-2'),
    btnRoll: document.getElementById('btn-roll'),
    btnEndTurn: document.getElementById('btn-end-turn'),
    btnJailPay: document.getElementById('btn-jail-pay'),
    btnJailCard: document.getElementById('btn-jail-card'),
    newsLog: document.getElementById('news-log'),
    playersPanel: document.getElementById('players-panel'),

    dockProps: document.getElementById('dock-props'),
    dockTrade: document.getElementById('dock-trade'),
    dockPrimary: document.getElementById('dock-primary'),
    dockNews: document.getElementById('dock-news'),
    dockRules: document.getElementById('dock-rules'),
    mobileJailBar: document.getElementById('mobile-jail-bar'),
    mJailPay: document.getElementById('m-jail-pay'),
    mJailCard: document.getElementById('m-jail-card'),

    toast: document.getElementById('toast'),
    buyModal: document.getElementById('buy-modal'),
    buyArt: document.getElementById('buy-art'),
    buyRibbon: document.getElementById('buy-ribbon'),
    buyHeader: document.getElementById('buy-header'),
    buyState: document.getElementById('buy-state'),
    buyDetails: document.getElementById('buy-details'),
    btnBuyYes: document.getElementById('btn-buy-yes'),
    btnBuyNo: document.getElementById('btn-buy-no'),
    btnBuySell: document.getElementById('btn-buy-sell'),

    auctionModal: document.getElementById('auction-modal'),
    aucArt: document.getElementById('auc-art'),
    aucRibbon: document.getElementById('auc-ribbon'),
    aucContext: document.getElementById('auc-context'),
    aucTileName: document.getElementById('auc-tile-name'),
    aucTileState: document.getElementById('auc-tile-state'),
    aucBidVal: document.getElementById('auc-bid-val'),
    aucLeader: document.getElementById('auc-leader'),
    aucTurnLine: document.getElementById('auc-turn-line'),
    btnAucPass: document.getElementById('btn-auc-pass'),

    tradeModal: document.getElementById('trade-modal'),
    btnCloseTrade: document.getElementById('btn-close-trade'),
    tradeTarget: document.getElementById('trade-target'),
    tradeMyTitle: document.getElementById('trade-my-title'),
    tradeTheirTitle: document.getElementById('trade-their-title'),
    tradeMyProps: document.getElementById('trade-my-props'),
    tradeTheirProps: document.getElementById('trade-their-props'),
    tradeOfferCash: document.getElementById('trade-offer-cash'),
    tradeWantCash: document.getElementById('trade-want-cash'),
    btnSendTrade: document.getElementById('btn-send-trade'),

    tradeOfferModal: document.getElementById('trade-offer-modal'),
    tradeOfferBody: document.getElementById('trade-offer-body'),
    btnTradeAccept: document.getElementById('btn-trade-accept'),
    btnTradeReject: document.getElementById('btn-trade-reject'),

    inspectModal: document.getElementById('inspect-modal'),
    inspectArt: document.getElementById('inspect-art'),
    inspectRibbon: document.getElementById('inspect-ribbon'),
    inspectHeader: document.getElementById('inspect-header'),
    inspectState: document.getElementById('inspect-state'),
    inspectDetails: document.getElementById('inspect-details'),
    btnCloseInspect: document.getElementById('btn-close-inspect'),

    cardModal: document.getElementById('card-modal'),
    cardBadge: document.getElementById('card-badge'),
    cardEmoji: document.getElementById('card-emoji'),
    cardText: document.getElementById('card-text'),
    btnCardOk: document.getElementById('btn-card-ok'),

    propsModal: document.getElementById('props-modal'),
    btnCloseProps: document.getElementById('btn-close-props'),
    propsOwnerLine: document.getElementById('props-owner-line'),
    propsCountPill: document.getElementById('props-count-pill'),
    propsTabs: document.getElementById('props-tabs'),
    propsList: document.getElementById('props-list'),

    clubSellModal: document.getElementById('club-sell-modal'),
    clubSellDesc: document.getElementById('club-sell-desc'),
    clubSellList: document.getElementById('club-sell-list'),

    newsModal: document.getElementById('news-modal'),
    btnCloseNews: document.getElementById('btn-close-news'),
    newsModalLog: document.getElementById('news-modal-log'),

    lbModal: document.getElementById('leaderboard-modal'),
    btnCloseLb: document.getElementById('btn-close-lb'),
    lbList: document.getElementById('leaderboard-list'),

    winnerModal: document.getElementById('winner-modal'),
    winnerTitle: document.getElementById('winner-title'),
    winnerDesc: document.getElementById('winner-desc'),
    statsTableWrap: document.getElementById('stats-table-wrap'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnWinnerHome: document.getElementById('btn-winner-home'),

    premoveModal: document.getElementById('premove-modal'),
    premoveDesc: document.getElementById('premove-desc'),
    btnPremoveGo: document.getElementById('btn-premove-go'),
    btnPremoveReroll: document.getElementById('btn-premove-reroll'),

    rentModal: document.getElementById('rent-modal'),
    rentArt: document.getElementById('rent-art'),
    rentRibbon: document.getElementById('rent-ribbon'),
    rentHeader: document.getElementById('rent-header'),
    rentState: document.getElementById('rent-state'),
    rentSummary: document.getElementById('rent-summary'),
    rentDuelBox: document.getElementById('rent-duel-box'),
    btnRentPay: document.getElementById('btn-rent-pay'),
    btnRentBargain: document.getElementById('btn-rent-bargain'),
    btnRentWaive: document.getElementById('btn-rent-waive'),

    lotteryModal: document.getElementById('lottery-modal'),
    lotteryResult: document.getElementById('lottery-result'),
    btnLotteryPlay: document.getElementById('btn-lottery-play'),
    btnLotterySkip: document.getElementById('btn-lottery-skip'),
    btnLotterySell: document.getElementById('btn-lottery-sell'),

    powerModal: document.getElementById('power-modal'),
    btnClosePower: document.getElementById('btn-close-power'),
    powerOwnerLine: document.getElementById('power-owner-line'),
    powerList: document.getElementById('power-list'),
    lockPickerWrap: document.getElementById('lock-picker-wrap'),
    lockPickerList: document.getElementById('lock-picker-list'),

    bankModal: document.getElementById('bank-modal'),
    giftModal: document.getElementById('gift-modal'),
    giftTitle: document.getElementById('gift-title'),
    giftDesc: document.getElementById('gift-desc'),
    giftList: document.getElementById('gift-list'),
    btnGiftSell: document.getElementById('btn-gift-sell'),
    btnGiftSkip: document.getElementById('btn-gift-skip'),
    sellPickerModal: document.getElementById('sell-picker-modal'),
    btnCloseSellPicker: document.getElementById('btn-close-sell-picker'),
    sellPickerDesc: document.getElementById('sell-picker-desc'),
    sellPickerList: document.getElementById('sell-picker-list'),
    btnCloseBank: document.getElementById('btn-close-bank'),
    bankOwnerLine: document.getElementById('bank-owner-line'),
    loanSection: document.getElementById('loan-section'),
    loanStatus: document.getElementById('loan-status'),
    btnLoanBorrow: document.getElementById('btn-loan-borrow'),
    btnLoanRepay: document.getElementById('btn-loan-repay'),

    btnClubMissions: document.getElementById('btn-club-missions'),
    missionBadge: document.getElementById('mission-badge'),
    btnMenuMissions: document.getElementById('btn-menu-missions'),
    menuMissionCount: document.getElementById('menu-mission-count'),
    btnWhereAmI: document.getElementById('btn-where-am-i'),
    moveBanner: document.getElementById('move-banner'),
    missionsModal: document.getElementById('missions-modal'),
    btnCloseMissions: document.getElementById('btn-close-missions'),
    missionsList: document.getElementById('missions-list')
  };

  // --- থিম, শব্দ ও কণ্ঠ টগল ---
  let darkTheme = localStorage.getItem('babshahi_theme') === 'dark';
  function applyTheme() {
    document.body.classList.toggle('dark-theme', darkTheme);
    el.btnThemeLobby.textContent = darkTheme ? 'লাইট' : 'ডার্ক';
    if (el.themeMenuLabel) el.themeMenuLabel.textContent = darkTheme ? '☀️ থিম: লাইট মোড' : '🌙 থিম: ডার্ক মোড';
  }
  applyTheme();
  const toggleTheme = () => { darkTheme = !darkTheme; localStorage.setItem('babshahi_theme', darkTheme ? 'dark' : 'light'); applyTheme(); };
  el.btnThemeLobby.addEventListener('click', toggleTheme);
  el.btnThemeGame.addEventListener('click', toggleTheme);

  function updateAudioUI() {
    el.btnSoundLobby.textContent = sfx.enabled ? 'শব্দ: চালু' : 'শব্দ: বন্ধ';
    if (el.soundMenuLabel) el.soundMenuLabel.textContent = sfx.enabled ? '🔊 শব্দ: চালু' : '🔇 শব্দ: বন্ধ';
    el.btnVoiceLobby.textContent = voiceEnabled ? 'কণ্ঠ: চালু' : 'কণ্ঠ: বন্ধ';
    if (el.voiceMenuLabel) el.voiceMenuLabel.textContent = voiceEnabled ? '🗣️ বাংলা কণ্ঠ: চালু' : '🤐 বাংলা কণ্ঠ: বন্ধ';
  }
  updateAudioUI();
  const closeTopMenu = () => {
    el.topMenuPopover?.classList.add('hidden');
    el.btnTopMenu?.setAttribute('aria-expanded', 'false');
  };
  el.btnTopMenu?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !el.topMenuPopover.classList.contains('hidden');
    el.topMenuPopover.classList.toggle('hidden', isOpen);
    el.btnTopMenu.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
  });
  document.addEventListener('click', (e) => {
    if (el.topMenuPopover && !el.topMenuPopover.classList.contains('hidden') && !el.topMenuPopover.contains(e.target) && e.target !== el.btnTopMenu) {
      closeTopMenu();
    }
  });
  const toggleSound = () => { sfx.toggle(); updateAudioUI(); };
  const toggleVoice = () => {
    voiceEnabled = !voiceEnabled;
    localStorage.setItem('babshahi_voice', voiceEnabled ? 'on' : 'off');
    updateAudioUI();
    if (voiceEnabled) speakBn('বাংলা কণ্ঠ চালু করা হয়েছে');
  };
  el.btnSoundLobby.addEventListener('click', toggleSound);
  el.btnSoundGame.addEventListener('click', () => { toggleSound(); closeTopMenu(); });
  el.btnVoiceLobby.addEventListener('click', toggleVoice);
  el.btnVoiceGame.addEventListener('click', () => { toggleVoice(); closeTopMenu(); });

  // --- অ্যানিমেটেড নিয়মাবলী (ডাইনামিক স্লাইড সংখ্যা) ---
  const TOUR_COUNT = el.tourTrack.children.length;
  let tourIndex = 0, tourCallback = null, tourTouchX = null;
  for (let i = 0; i < TOUR_COUNT; i++) {
    const dot = document.createElement('button');
    dot.className = `tour-dot ${i === 0 ? 'active' : ''}`;
    dot.addEventListener('click', () => goTourSlide(i));
    el.tourDots.appendChild(dot);
  }
  function goTourSlide(i) {
    tourIndex = Math.max(0, Math.min(TOUR_COUNT - 1, i));
    el.tourTrack.style.transform = `translateX(-${tourIndex * 100}%)`;
    el.tourStepLabel.textContent = `ধাপ ${toBnNum(tourIndex + 1)} / ${toBnNum(TOUR_COUNT)}`;
    el.tourProgressFill.style.width = `${((tourIndex + 1) / TOUR_COUNT) * 100}%`;
    el.tourDots.querySelectorAll('.tour-dot').forEach((d, idx) => d.classList.toggle('active', idx === tourIndex));
    el.btnTourPrev.disabled = tourIndex === 0;
    el.btnTourNext.textContent = tourIndex === TOUR_COUNT - 1 ? 'খেলা শুরু করুন! 🎲' : 'পরের →';
  }
  function openTour(onDone) { tourCallback = typeof onDone === 'function' ? onDone : null; goTourSlide(0); el.tourModal.classList.remove('hidden'); }
  function closeTour(runDone) {
    localStorage.setItem('babshahi_tour_seen', '1');
    el.tourModal.classList.add('hidden');
    const cb = tourCallback; tourCallback = null;
    if (runDone && cb) cb();
  }
  el.btnTourPrev.addEventListener('click', () => goTourSlide(tourIndex - 1));
  el.btnTourNext.addEventListener('click', () => (tourIndex < TOUR_COUNT - 1 ? goTourSlide(tourIndex + 1) : closeTour(true)));
  el.btnTourSkip.addEventListener('click', () => closeTour(true));
  el.btnShowTourLobby.addEventListener('click', () => openTour(null));
  el.btnOpenRules.addEventListener('click', () => openTour(null));
  el.dockRules.addEventListener('click', () => openTour(null));
  el.tourViewport.addEventListener('touchstart', (e) => { tourTouchX = e.touches[0].clientX; }, { passive: true });
  el.tourViewport.addEventListener('touchend', (e) => {
    if (tourTouchX === null) return;
    const dx = e.changedTouches[0].clientX - tourTouchX;
    if (dx < -45 && tourIndex < TOUR_COUNT - 1) goTourSlide(tourIndex + 1);
    else if (dx > 45 && tourIndex > 0) goTourSlide(tourIndex - 1);
    tourTouchX = null;
  });

  // --- গ্লোবাল স্টেট ---
  let mode = 'local';
  let role = 'host';
  let myPeerIdx = 0;
  let peer = null;
  let roomCode = '';
  let guestConns = [];
  let onlineBots = [];
  let seatTokens = {};
  let hostEventSeq = 0;
  let hostStateSeq = 0;
  let lastSeenEventSeq = 0;
  let lastSeenStateSeq = 0;
  let myReconnectToken = '';
  let manualLeave = false;
  let reconnectTimer = null;
  const disconnectTimers = {};
  const trackedTimers = new Set();
  function trackTimeout(fn, ms) {
    const id = setTimeout(() => {
      trackedTimers.delete(id);
      fn();
    }, ms);
    trackedTimers.add(id);
    return id;
  }
  function clearTrackedTimers() {
    trackedTimers.forEach((id) => clearTimeout(id));
    trackedTimers.clear();
    Object.keys(disconnectTimers).forEach((k) => {
      clearTimeout(disconnectTimers[k]);
      delete disconnectTimers[k];
    });
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  let propsActiveTab = 'all';
  let expandedPropId = null;
  let propsScrolling = false;
  let propsRenderDeferred = false;
  let propsScrollTimer = null;
  let highlightedPlayerId = null;
  let spotlightTileId = null;
  let spotlightTimer = null;
  let moveBannerTimer = null;
  let tileRenderCache = {};
  let playerDeskCache = {};
  let playerMobCache = {};
  let diceSig = '';
  let newsSig = '';
  let evBannerSig = '';
  let fcSig = '';
  function resetRenderCaches() {
    tileRenderCache = {};
    playerDeskCache = {};
    playerMobCache = {};
    diceSig = '';
    newsSig = '';
    evBannerSig = '';
    fcSig = '';
  }
  let hostConn = null;
  let botTimer = null;
  let busy = false;
  let deferredPrompt = null;
  let game = null;
  let pendingCard = null;
  let toastTimer = null;
  let lastCash = {};
  let timerInterval = null;

  function normalizeGameState(g) {
    if (!g || typeof g !== 'object') return g;
    g.features = Object.assign({
      pujoOffer: false, bandh: false, jailFreeze: false, jamaiAdor: false,
      buyGift: false,
      powerCards: false, daradari: false, clubLottery: false,
      mahajonLoan: false, secretMission: false, teamMode: false,
      quickMode: false
    }, g.features || {});
    if (typeof g.round !== 'number' || g.round < 1) g.round = 1;
    if (!Array.isArray(g.turnsCompletedInRound)) g.turnsCompletedInRound = [];
    if (!g.pujoOffer || typeof g.pujoOffer.tileId !== 'number') g.pujoOffer = null;
    if (!g.bandh || typeof g.bandh.state !== 'string') g.bandh = null;
    if (!g.lockedCities || typeof g.lockedCities !== 'object') g.lockedCities = {};
    if (typeof g.startSalaryPaidThisTurn !== 'boolean') g.startSalaryPaidThisTurn = false;
    if (typeof g.bargainUsedThisTurn !== 'boolean') g.bargainUsedThisTurn = false;
    if (!g.pendingMove) g.pendingMove = null;
    if (g.phase === 'toto') g.phase = 'roll';
    if (!g.pendingGift || !Number.isInteger(g.pendingGift.pIdx) || g.pendingGift.pIdx < 0 || !Array.isArray(g.players) || g.pendingGift.pIdx >= g.players.length || !Number.isInteger(g.pendingGift.tileId) || g.pendingGift.tileId < 0 || g.pendingGift.tileId >= TILES.length) {
      g.pendingGift = null;
    }
    if (g.phase === 'gift' && !g.pendingGift) g.phase = 'end';
    if (g.props && typeof g.props === 'object') {
      Object.keys(g.props).forEach((tid) => {
        const pr = g.props[tid];
        if (!pr) return;
        const tile = TILES[Number(tid)];
        if (tile && isBuyable(tile)) {
          const maxCap = tile.type === 'city' ? 4 : 2;
          pr.houses = pr.mortgaged ? 0 : (Number.isFinite(pr.houses) ? Math.max(0, Math.min(maxCap, Math.floor(pr.houses))) : 0);
        }
        if (typeof pr.paidHouseCost !== 'number' || !Number.isFinite(pr.paidHouseCost) || pr.paidHouseCost < 0) {
          const unit = tile ? (tile.houseCost || Math.floor(tile.price * 0.2)) : 0;
          pr.paidHouseCost = pr.houses > 0 ? pr.houses * unit : 0;
        } else {
          pr.paidHouseCost = Math.floor(pr.paidHouseCost);
        }
      });
    }
    if (!g.pendingRent) g.pendingRent = null;
    if (!g.pendingLottery) g.pendingLottery = null;
    if (!Array.isArray(g.debtQueue)) g.debtQueue = [];
    g.debtQueue.forEach((d) => {
      if (d && d.settlement !== 'auction' && d.settlement !== 'clubSell') {
        d.settlement = (d.statsRent || (typeof d.reason === 'string' && d.reason.includes('ঋণ'))) ? 'auction' : 'clubSell';
      }
    });
    if (!g.pendingClubSell || !Number.isInteger(g.pendingClubSell.debtorId)) g.pendingClubSell = null;
    if (g.phase === 'clubSell' && (!g.pendingClubSell || g.debtQueue.length === 0)) {
      g.pendingClubSell = null;
      g.phase = g.debtQueue.length > 0 ? 'pausedDebt' : 'end';
    }
    if (!g.pendingJailRelease) g.pendingJailRelease = null;
    if (typeof g.pendingLoanInterest !== 'number') g.pendingLoanInterest = 0;
    if (g.phase === 'auction' && (!g.auction || !Array.isArray(g.auction.activeIds))) {
      g.auction = null;
      g.phase = g.debtQueue.length > 0 ? 'pausedDebt' : 'end';
    }
    if (typeof g.winningTeam !== 'string') g.winningTeam = null;
    if (typeof g.winReason !== 'string') g.winReason = '';
    if (!Array.isArray(g.logs)) g.logs = [];
    // ক্লাব মিশন (v5.5.0) — পুরনো v5.4.0 গোপন মিশন সেভও নিরাপদভাবে মাইগ্রেট হবে
    if (!g.clubMissions || typeof g.clubMissions !== 'object') {
      g.clubMissions = initClubMissions(g.round || 1);
    } else {
      const seen = new Set();
      const validIds = new Set(ALL_MISSION_IDS);
      g.clubMissions.completed = Array.isArray(g.clubMissions.completed)
        ? g.clubMissions.completed.filter((c) => c && validIds.has(c.id) && !seen.has(c.id) && seen.add(c.id))
        : [];
      g.clubMissions.active = Array.isArray(g.clubMissions.active)
        ? g.clubMissions.active.filter((a) => a && validIds.has(a.id) && !seen.has(a.id) && seen.add(a.id)).slice(0, 2)
        : [];
      g.clubMissions.pool = Array.isArray(g.clubMissions.pool)
        ? g.clubMissions.pool.filter((id) => validIds.has(id) && !seen.has(id) && seen.add(id))
        : [];
      ALL_MISSION_IDS.forEach((id) => { if (!seen.has(id)) g.clubMissions.pool.push(id); });
      if (g.features.secretMission && g.clubMissions.active.length < 2 && g.clubMissions.pool.length > 0) {
        refillClubMissions(g);
      }
    }
    if (Array.isArray(g.players)) {
      g.players.forEach((p, idx) => {
        p.color = PLAYER_COLORS[idx] || p.color;
        p.badge = PLAYER_BADGES[idx] || p.badge;
        if (typeof p.loan !== 'number') p.loan = 0;
        if (typeof p.taxExemptRounds !== 'number' || p.taxExemptRounds < 0) p.taxExemptRounds = 0;
        p.taxExemptFresh = Boolean(p.taxExemptFresh);
        if (!Array.isArray(p.powerCards)) p.powerCards = [];
        if (p.mission) delete p.mission;
        if (g.features.teamMode && !p.team) p.team = idx < 2 ? 'A' : 'B';
        if (!p.stats) p.stats = { rentCollected: 0, rentPaid: 0, jailVisits: 0, propsBought: 0, maxCash: p.cash || STARTING_CASH };
      });
    }
    return g;
  }

  function isTeammate(aId, bId, g = game) {
    if (!g?.features?.teamMode || aId === bId) return false;
    const pa = g.players[aId], pb = g.players[bId];
    return Boolean(pa && pb && pa.team && pa.team === pb.team);
  }
  function teamNetWorth(team, g = game) {
    return g.players.filter((p) => p.team === team && !p.bankrupt).reduce((sum, p) => sum + calcNetWorth(p.id), 0);
  }
  // ক্লাব মিশন (v5.5.0): সবার জন্য প্রকাশ্য, কোনো ছাড় বা অতিরিক্ত ১.৫× ভাড়া নেই
  function hasMissionDiscount() { return false; }
  function effectiveBuyPrice(_pIdx, tile) { return tile && isBuyable(tile) ? tile.price : 0; }
  function isMissionBoostTile() { return false; }
  function getClubMissionProgress(p, mission) {
    if (!p || !mission) return { cur: 0, total: 1, pct: 0, rewardEst: MISSION_REWARD };
    const fixed = missionTileIds(mission.id);
    if (fixed.length > 0) {
      const ownedCnt = fixed.filter((tid) => game.props[tid]?.owner === p.id).length;
      return { cur: ownedCnt, total: fixed.length, pct: Math.min(100, Math.round((ownedCnt / fixed.length) * 100)), rewardEst: missionRewardFromTileIds(fixed) };
    }
    if (mission.id === 'two_groups') {
      const fullGroups = Object.keys(GROUP_COLORS).filter((gr) => ownsFullGroup(p.id, gr));
      const cur = Math.min(2, fullGroups.length);
      const ids = fullGroups.slice(0, 2).flatMap((gr) => TILES.filter((t) => t.group === gr).map((t) => t.id));
      return { cur, total: 2, pct: Math.min(100, Math.round((cur / 2) * 100)), rewardEst: ids.length > 0 ? missionRewardFromTileIds(ids) : MISSION_REWARD };
    }
    if (mission.id === 'eight_props') {
      const owned = playerOwnedTiles(p.id).sort((a, b) => a.id - b.id);
      const cur = Math.min(8, owned.length);
      const ids = owned.slice(0, 8).map((t) => t.id);
      return { cur, total: 8, pct: Math.min(100, Math.round((cur / 8) * 100)), rewardEst: ids.length > 0 ? missionRewardFromTileIds(ids) : MISSION_REWARD };
    }
    if (mission.id === 'cash_rich') {
      const cur = Math.min(20000, Math.max(0, p.cash));
      return { cur, total: 20000, pct: Math.min(100, Math.round((cur / 20000) * 100)), rewardEst: MISSION_REWARD };
    }
    return { cur: 0, total: 1, pct: 0, rewardEst: MISSION_REWARD };
  }
  function isClubMissionComplete(p, mission) {
    if (!p || p.bankrupt || !mission) return false;
    const fixed = missionTileIds(mission.id);
    if (fixed.length > 0) return fixed.every((tid) => game.props[tid]?.owner === p.id);
    if (mission.id === 'two_groups') return Object.keys(GROUP_COLORS).filter((gr) => ownsFullGroup(p.id, gr)).length >= 2;
    if (mission.id === 'eight_props') return playerOwnedTiles(p.id).length >= 8;
    if (mission.id === 'cash_rich') return p.cash >= 20000;
    return false;
  }
  function computeClubMissionReward(p, mission) {
    const fixed = missionTileIds(mission.id);
    if (fixed.length > 0) return missionRewardFromTileIds(fixed);
    if (mission.id === 'two_groups') {
      const ids = Object.keys(GROUP_COLORS).filter((gr) => ownsFullGroup(p.id, gr)).slice(0, 2).flatMap((gr) => TILES.filter((t) => t.group === gr).map((t) => t.id));
      return missionRewardFromTileIds(ids);
    }
    if (mission.id === 'eight_props') {
      const ids = playerOwnedTiles(p.id).sort((a, b) => a.id - b.id).slice(0, 8).map((t) => t.id);
      return missionRewardFromTileIds(ids);
    }
    return MISSION_REWARD;
  }
  function checkClubMissions() {
    if (!game || !game.features?.secretMission || game.winner !== null || !game.clubMissions) return;
    if (mode === 'online' && role !== 'host') return;
    const cm = game.clubMissions;
    if (cm.active.length < 2 && cm.pool.length > 0) {
      const seeded = refillClubMissions(game);
      seeded.forEach((nm) => {
        const msg = `🎯 নতুন ক্লাব মিশন: “${nm.title}” — পুরস্কার ₹${nm.reward.toLocaleString('en-IN')}!`;
        addLog(msg);
        notifyToast(msg, 3200);
      });
    }
    const n = game.players.length;
    const order = Array.from({ length: n }, (_, i) => (game.turn + i) % n);
    // এক পাসে সর্বোচ্চ ১টি মিশন সম্পন্ন ও রিফিল (নতুন মিশন পরের চেকে যাচাই হবে)
    for (let mi = 0; mi < cm.active.length; mi++) {
      const mission = cm.active[mi];
      let winner = null;
      for (const pid of order) {
        const cand = game.players[pid];
        if (cand && !cand.bankrupt && isClubMissionComplete(cand, mission)) { winner = cand; break; }
      }
      if (!winner) continue;
      const reward = computeClubMissionReward(winner, mission);
      cm.active.splice(mi, 1);
      cm.completed.unshift({
        id: mission.id,
        title: mission.title,
        winnerId: winner.id,
        winnerName: winner.name,
        reward,
        round: game.round
      });
      changeCash(winner.id, reward, false);
      notifyConfetti(70); notifySfx('win');
      const winMsg = `🏆 ক্লাব মিশন সম্পন্ন! ${winner.name} “${mission.title}” জিতে ₹${reward.toLocaleString('en-IN')} পেলেন!`;
      addLog(winMsg);
      notifyToast(winMsg, 3800);
      notifyVoice(`${winner.name} ক্লাব মিশন ${mission.title} জিতে ${reward} টাকা পেলেন!`);
      const added = refillClubMissions(game);
      added.forEach((nm) => {
        const newMsg = `🎯 নতুন ক্লাব মিশন: “${nm.title}” — পুরস্কার ₹${nm.reward.toLocaleString('en-IN')}!`;
        addLog(newMsg);
        notifyToast(newMsg, 3500);
        notifyVoice(`নতুন ক্লাব মিশন ${nm.title}`);
      });
      break;
    }
  }

  function isCityLocked(tile, g = game) {
    return Boolean(g && g.features?.powerCards && g.lockedCities && g.lockedCities[tile.id] > 0);
  }
  function hasPowerCard(player, cardKey) {
    return Boolean(game?.features?.powerCards && player && Array.isArray(player.powerCards) && player.powerCards.includes(cardKey));
  }
  function consumePowerCard(player, cardKey) {
    if (!player || !Array.isArray(player.powerCards)) return false;
    const idx = player.powerCards.indexOf(cardKey);
    if (idx === -1) return false;
    player.powerCards.splice(idx, 1);
    return true;
  }

  function isTileBandh(tile, g = game) {
    return Boolean(g && g.features?.bandh && g.bandh && tile.type === 'city' && tile.state === g.bandh.state);
  }
  function isTilePujo(tile, g = game) {
    return Boolean(g && g.features?.pujoOffer && g.pujoOffer && g.pujoOffer.tileId === tile.id);
  }
  function isOwnerJailFrozen(propState, g = game) {
    return Boolean(g && g.features?.jailFreeze && propState && propState.owner !== null && g.players[propState.owner]?.inJail);
  }

  // মোট সম্পদ সূত্র: নগদ + প্রপার্টির দাম (বন্ধক হলে অর্ধেক) + বাড়ি/হোটেলের খরচ - ঋণ
  function calcNetWorth(pIdx) {
    const p = game.players[pIdx];
    let total = p.cash - (p.loan || 0);
    Object.keys(game.props).forEach((tid) => {
      const pr = game.props[tid];
      if (pr.owner === pIdx) {
        const tile = TILES[Number(tid)];
        total += pr.mortgaged ? Math.floor(tile.price * 0.5) : tile.price;
        if (tile && pr.houses > 0 && !pr.mortgaged) {
          const fallback = pr.houses * (tile.houseCost || Math.floor(tile.price * 0.2));
          total += typeof pr.paidHouseCost === 'number' ? pr.paidHouseCost : fallback;
        }
      }
    });
    return total;
  }

  function finishByNetWorth(reasonPrefix) {
    stopMatchTimer();
    if (!game || game.winner !== null) return;
    const alive = game.players.filter((p) => !p.bankrupt);
    if (alive.length === 0) return;

    if (game.features?.teamMode) {
      const nwA = teamNetWorth('A');
      const nwB = teamNetWorth('B');
      const winTeam = nwA >= nwB ? 'A' : 'B';
      const winNW = Math.max(nwA, nwB);
      const leader = game.players.find((p) => p.team === winTeam && !p.bankrupt) || alive[0];
      game.winningTeam = winTeam;
      game.winner = leader.id;
      game.winReason = `${reasonPrefix} ${teamLabel(winTeam)} বিজয়ী! (দল ক: ₹${nwA.toLocaleString('en-IN')} · দল খ: ₹${nwB.toLocaleString('en-IN')})`;
      addLog(`🏆 ${game.winReason}`);
      notifyVoice(`${reasonPrefix} ${teamLabel(winTeam)} বিজয়ী!`);
      notifySfx('win'); haptic([80, 50, 120]); notifyConfetti(140);
      recordLeaderboard(leader); clearLocalSave(); syncAll(); return;
    }

    alive.sort((a, b) => {
      const diff = calcNetWorth(b.id) - calcNetWorth(a.id);
      if (diff !== 0) return diff;
      if (b.cash !== a.cash) return b.cash - a.cash;
      const aProps = Object.values(game.props).filter((pr) => pr.owner === a.id).length;
      const bProps = Object.values(game.props).filter((pr) => pr.owner === b.id).length;
      return bProps - aProps;
    });
    const winner = alive[0];
    const nw = calcNetWorth(winner.id);
    game.winner = winner.id;
    game.winReason = `${reasonPrefix} সর্বোচ্চ মোট সম্পদ ₹${nw.toLocaleString('en-IN')}`;
    addLog(`${reasonPrefix} ${winner.name} মোট ₹${nw.toLocaleString('en-IN')} সম্পদ নিয়ে বিজয়ী!`);
    notifyVoice(`${reasonPrefix} ${winner.name} বিজয়ী!`);
    notifySfx('win');
    haptic([80, 50, 120]);
    notifyConfetti(140);
    recordLeaderboard(winner);
    clearLocalSave();
    syncAll();
  }

  function finishByTimer() {
    finishByNetWorth('⏱️ সময় শেষ!');
  }

  function onRoundEnd(completedRound) {
    // ২০ রাউন্ড দ্রুত ম্যাচ চেক
    if (game.features.quickMode && completedRound >= QUICK_MODE_ROUNDS) {
      finishByNetWorth(`⚡ ${toBnNum(QUICK_MODE_ROUNDS)} রাউন্ড শেষ!`);
      return true;
    }

    // চলমান পুজো অফার ও বন্ধ-এর মেয়াদ কমানো
    if (game.pujoOffer) {
      game.pujoOffer.roundsLeft -= 1;
      if (game.pujoOffer.roundsLeft <= 0) {
        const oldTile = TILES[game.pujoOffer.tileId];
        addLog(`🪔 ${oldTile?.name || 'শহর'}-এর পুজো অফার শেষ হয়েছে।`);
        game.pujoOffer = null;
      }
    }
    if (game.bandh) {
      game.bandh.roundsLeft -= 1;
      if (game.bandh.roundsLeft <= 0) {
        addLog(`✅ ${game.bandh.state} রাজ্যের বন্ধ উঠে গেছে।`);
        game.bandh = null;
      }
    }
    // শহর লক মেয়াদ কমানো (২ রাউন্ড)
    if (game.lockedCities) {
      Object.keys(game.lockedCities).forEach((tid) => {
        game.lockedCities[tid] -= 1;
        if (game.lockedCities[tid] <= 0) {
          addLog(`🔓 ${TILES[Number(tid)]?.name || 'শহর'} আনলক হয়েছে!`);
          delete game.lockedCities[tid];
        }
      });
    }
    // কর ছাড়ের মেয়াদ কমানো (৩ রাউন্ড — যে রাউন্ডে পাওয়া গেছে সেই রাউন্ড শেষে কমে না)
    game.players.forEach((p) => {
      if (p.taxExemptRounds > 0) {
        if (p.taxExemptFresh) {
          p.taxExemptFresh = false;
        } else {
          p.taxExemptRounds -= 1;
          if (p.taxExemptRounds === 0) addLog(`🧾 ${p.name}-এর কর ছাড়ের মেয়াদ শেষ হয়েছে।`);
        }
      }
    });

    // প্রতি ৫ রাউন্ডে ১টি র‍্যান্ডম শহরে ২ রাউন্ডের পুজো অফার (২× ভাড়া)
    if (game.features.pujoOffer && completedRound % 5 === 0) {
      const cities = TILES.filter((t) => t.type === 'city');
      const pick = cities[Math.floor(Math.random() * cities.length)];
      game.pujoOffer = { tileId: pick.id, roundsLeft: 2 };
      const msg = `🪔 পুজো অফার! আগামী ২ রাউন্ড ${pick.name} শহরে ২× ভাড়া!`;
      addLog(msg);
      notifyToast(msg, 3400);
      notifyVoice(`পুজো অফার! আগামী ২ রাউন্ড ${pick.name} শহরে দ্বিগুণ ভাড়া!`);
      notifySfx('buy');
    }

    // প্রতি ৭ রাউন্ডে ১টি র‍্যান্ডম রাজ্যে ১ রাউন্ডের বন্ধ (ভাড়া বন্ধ, পুজো অফারের ওপর প্রাধান্য)
    if (game.features.bandh && completedRound % 7 === 0) {
      const states = [...new Set(TILES.filter((t) => t.type === 'city').map((t) => t.state))];
      const st = states[Math.floor(Math.random() * states.length)];
      game.bandh = { state: st, roundsLeft: 1 };
      const pujoTile = game.pujoOffer ? TILES[game.pujoOffer.tileId] : null;
      const overrideNote = pujoTile && pujoTile.state === st ? ` (${pujoTile.name}-এর পুজো অফারও স্থগিত!)` : '';
      const msg = `🚫 বন্ধ! আগামী ১ রাউন্ড ${st} রাজ্যে কোনো ভাড়া নেওয়া হবে না!${overrideNote}`;
      addLog(msg);
      notifyToast(msg, 3600);
      notifyVoice(`বন্ধ ঘোষণা! আগামী ১ রাউন্ড ${st} রাজ্যে কোনো ভাড়া নেই!`);
      notifySfx('jail');
    }
    return false;
  }

  function markTurnFinishedAndAdvanceRound(finishedPlayerId) {
    if (!game || game.winner !== null) return false;
    if (!game.turnsCompletedInRound.includes(finishedPlayerId)) {
      game.turnsCompletedInRound.push(finishedPlayerId);
    }
    const aliveIds = game.players.filter((p) => !p.bankrupt).map((p) => p.id);
    if (aliveIds.length >= 2 && aliveIds.every((id) => game.turnsCompletedInRound.includes(id))) {
      const completedRound = game.round;
      game.round += 1;
      game.turnsCompletedInRound = [];
      return onRoundEnd(completedRound);
    }
    return false;
  }

  function stopMatchTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  function updateTimerPill() {
    if (!game || !game.timerEndAt || game.winner !== null) {
      el.timerPill.classList.add('hidden');
      return;
    }
    const remSec = Math.max(0, Math.ceil((game.timerEndAt - Date.now()) / 1000));
    el.timerPill.textContent = `${toBnNum(formatTimer(remSec))}`;
    el.timerPill.classList.toggle('urgent', remSec <= 60);
    el.timerPill.classList.remove('hidden');

    if (remSec <= 0 && (mode === 'local' || role === 'host')) {
      finishByTimer();
    }
  }

  function startMatchTimer() {
    stopMatchTimer();
    if (!game || !game.timerEndAt) {
      el.timerPill.classList.add('hidden');
      return;
    }
    updateTimerPill();
    timerInterval = setInterval(updateTimerPill, 1000);
  }

  // --- অটো-সেভ ও লিডারবোর্ড ---
  function saveLocalGame() {
    if (mode !== 'local' || !game || game.winner !== null) return;
    const timerRemainingSec = game.timerEndAt ? Math.max(1, Math.ceil((game.timerEndAt - Date.now()) / 1000)) : 0;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ game, pendingCard, timerRemainingSec })); } catch (_) {}
  }
  function clearLocalSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    refreshResumeBtn();
  }
  function refreshResumeBtn() {
    const has = !!localStorage.getItem(SAVE_KEY);
    el.btnResumeSave.classList.toggle('hidden', !has);
  }
  refreshResumeBtn();

  function recordLeaderboard(winnerPlayer) {
    try {
      const lb = JSON.parse(localStorage.getItem(LB_KEY) || '{}');
      const key = winnerPlayer.name;
      if (!lb[key]) lb[key] = { name: key, wins: 0, bestCash: 0, isBot: winnerPlayer.isBot };
      lb[key].wins += 1;
      lb[key].bestCash = Math.max(lb[key].bestCash, winnerPlayer.cash);
      localStorage.setItem(LB_KEY, JSON.stringify(lb));
    } catch (_) {}
  }
  function renderLeaderboard() {
    let lb = {};
    try { lb = JSON.parse(localStorage.getItem(LB_KEY) || '{}'); } catch (_) {}
    const rows = Object.values(lb).sort((a, b) => b.wins - a.wins || b.bestCash - a.bestCash);
    el.lbList.innerHTML = rows.length === 0
      ? '<div class="modal-sub" style="text-align:center">এখনো কোনো ম্যাচ শেষ হয়নি। প্রথম বিজয়ী হোন!</div>'
      : rows.map((r, i) => `
        <div class="prop-row" style="border-left-color:${i === 0 ? '#dca028' : '#7b1b22'}">
          <div class="prop-row-top">
            <div class="prop-title">${i === 0 ? '👑 ' : `${toBnNum(i + 1)}. `}${r.name} ${r.isBot ? '🤖' : ''}</div>
            <div class="prop-sub">জয়: <strong>${toBnNum(r.wins)}</strong> · সেরা নগদ: ₹${r.bestCash.toLocaleString('en-IN')}</div>
          </div>
        </div>
      `).join('');
  }
  el.btnLeaderboard.addEventListener('click', () => { renderLeaderboard(); el.lbModal.classList.remove('hidden'); });
  el.btnCloseLb.addEventListener('click', () => el.lbModal.classList.add('hidden'));

  // --- লবি প্লেয়ার সেটআপ ---
  function renderPlayerSetup() {
    const teamOn = Boolean(document.getElementById('ft-local-team')?.checked);
    if (teamOn && Number(el.playerCount.value) !== 4) el.playerCount.value = '4';
    const n = Number(el.playerCount.value);
    const defaultNames = ['suvodip', 'Tota pakhi', 'Soumi', 'Rahul'];
    el.playerSetupList.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const row = document.createElement('div');
      row.className = 'p-setup-row';
      const tBadge = teamOn ? `<span class="team-pill team-${i < 2 ? 'A' : 'B'}">${i < 2 ? 'দল ক' : 'দল খ'}</span>` : '';
      row.innerHTML = `
        <span class="p-pawn-pill" style="background:#fff"><img src="${PAWN_SVGS[i]}" style="width:16px;height:16px;display:block" alt="" /></span>
        <div style="display:flex;align-items:center;gap:4px"><input type="text" maxlength="14" value="${defaultNames[i]}" data-pidx="${i}" class="p-name-in" style="width:100%" />${tBadge}</div>
        <select data-pidx="${i}" class="p-type-in">
          <option value="human" ${i === 0 ? 'selected' : ''}>মানুষ</option>
          <option value="bot" ${i > 0 ? 'selected' : ''}>AI বট</option>
        </select>
      `;
      el.playerSetupList.appendChild(row);
    }
  }
  renderPlayerSetup();
  el.playerCount.addEventListener('change', renderPlayerSetup);
  document.getElementById('ft-local-team')?.addEventListener('change', renderPlayerSetup);
  document.getElementById('ft-online-team')?.addEventListener('change', () => {
    if (!el.waitingModal.classList.contains('hidden')) renderWaitingList();
  });
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.prefix, btn.dataset.preset));
  });

  el.tabLocal.addEventListener('click', () => {
    el.tabLocal.classList.add('active'); el.tabOnline.classList.remove('active');
    el.panelLocal.classList.remove('hidden'); el.panelOnline.classList.add('hidden');
  });
  el.tabOnline.addEventListener('click', () => {
    el.tabOnline.classList.add('active'); el.tabLocal.classList.remove('active');
    el.panelOnline.classList.remove('hidden'); el.panelLocal.classList.add('hidden');
  });

  // --- বোর্ড নির্মাণ (সব ৩৬টি ঘরেই মকআপ-স্টাইল SVG ও ইন-এজ কালার স্ট্রিপ!) ---
  function buildBoardDOM() {
    const center = el.board.querySelector('.board-center');
    el.board.innerHTML = '';
    el.board.appendChild(center);

    TILES.forEach((tile) => {
      const pos = tileGridCoord(tile.id);
      const cell = document.createElement('div');
      const isCorner = ['go', 'jail', 'club', 'gotojail'].includes(tile.type);
      cell.className = `tile ${isCorner ? 'corner-tile' : ''} ${tileSideClass(tile.id)}`;
      cell.id = `tile-${tile.id}`;
      cell.style.gridRow = pos.row;
      cell.style.gridColumn = pos.col;

      const stripHtml = tile.group
        ? `<div class="tile-strip" style="background:${GROUP_COLORS[tile.group].hex}" id="strip-${tile.id}"></div>`
        : '';
      const ownerBarHtml = isBuyable(tile) ? `<div class="owner-bar" id="owner-${tile.id}"></div>` : '';
      const nameCls = tile.name.includes(' ')
        ? 'tile-name tile-multi'
        : (tile.name.length >= 9 ? 'tile-name tile-long' : 'tile-name');

      cell.innerHTML = `
        ${stripHtml}
        <div class="tile-inner">
          <div class="${nameCls}">${tile.name}</div>
          <img class="tile-svg-icon" src="${tileIconPath(tile)}" alt="" loading="lazy" />
        </div>
        ${ownerBarHtml}
        <div class="token-slot" id="tokens-${tile.id}"></div>
      `;
      cell.addEventListener('click', () => openInspectSheet(tile));
      el.board.appendChild(cell);
    });
  }
  buildBoardDOM();

  function showToast(msg, ms = 2500) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), ms);
  }
  function showFloat(amount) {
    if (!amount) return;
    const div = document.createElement('div');
    div.className = `float-money ${amount > 0 ? 'plus' : 'minus'}`;
    div.textContent = `${amount > 0 ? '+' : '-'}₹${Math.abs(amount).toLocaleString('en-IN')}`;
    el.floatLayer.appendChild(div);
    trackTimeout(() => div.remove(), 1450);
  }
  function showReactionBurst(emoji, senderName) {
    const bubble = document.createElement('div');
    bubble.className = 'flying-reaction';
    bubble.style.left = `${18 + Math.random() * 64}%`;
    bubble.appendChild(document.createTextNode(ALLOWED_EMOJIS.has(emoji) ? emoji : '😂'));
    const tag = document.createElement('span');
    tag.className = 'reaction-tag';
    tag.textContent = String(senderName || '').slice(0, 14);
    bubble.appendChild(tag);
    el.reactionLayer.appendChild(bubble);
    trackTimeout(() => bubble.remove(), 2150);
  }
  function emitEvent(kind, payload, toPlayerId = null) {
    if (mode !== 'online' || role !== 'host') return;
    hostEventSeq += 1;
    const pkt = { type: 'event', seq: hostEventSeq, kind, payload };
    guestConns.forEach((g) => {
      if (g.conn.open && (toPlayerId === null || g.idx === toPlayerId)) {
        try { g.conn.send(pkt); } catch (_) {}
      }
    });
  }
  function triggerDiceRollVisual() {
    el.die1.classList.add('rolling');
    el.die2.classList.add('rolling');
    trackTimeout(() => {
      el.die1.classList.remove('rolling');
      el.die2.classList.remove('rolling');
    }, 520);
  }
  function notifyToast(msg, ms = 2500, toPlayerId = null) {
    if (mode !== 'online' || toPlayerId === null || toPlayerId === myPeerIdx) showToast(msg, ms);
    emitEvent('toast', { msg, ms }, toPlayerId);
  }
  function notifyFloat(amount, toPlayerId = null) {
    if (!amount) return;
    if (mode !== 'online' || toPlayerId === null || toPlayerId === myPeerIdx) showFloat(amount);
    emitEvent('float', { amount }, toPlayerId);
  }
  function notifySfx(name, toPlayerId = null) {
    if (mode !== 'online' || toPlayerId === null || toPlayerId === myPeerIdx) {
      if (typeof sfx[name] === 'function') sfx[name]();
    }
    emitEvent('sfx', { name }, toPlayerId);
  }
  function notifyVoice(text, toPlayerId = null) {
    if (mode !== 'online' || toPlayerId === null || toPlayerId === myPeerIdx) speakBn(text);
    emitEvent('voice', { text }, toPlayerId);
  }
  function notifyConfetti(count = 75) {
    fireConfetti(count);
    emitEvent('confetti', { count }, null);
  }
  function notifyDiceRoll() {
    triggerDiceRollVisual();
    emitEvent('diceRoll', {}, null);
  }
  function showMoveBanner(pIdx, pName, tileName, isWhere = false, subText = '', ms = 2600) {
    if (!el.moveBanner || !tileName) return;
    const isSelf = mode === 'online'
      ? pIdx === myPeerIdx
      : (isWhere || (game && game.players[pIdx] && !game.players[pIdx].isBot && pIdx === game.turn));
    el.moveBanner.innerHTML = '';
    const mainTxt = isWhere
      ? `📍 আমি এখন: ${tileName}`
      : (isSelf ? `তুমি ${tileName}-এ` : `${pName || 'খেলোয়াড়'} ${tileName}-এ`);
    el.moveBanner.appendChild(document.createTextNode(mainTxt));
    if (subText) {
      const sub = document.createElement('span');
      sub.className = 'move-banner-sub';
      sub.textContent = subText;
      el.moveBanner.appendChild(sub);
    }
    el.moveBanner.classList.toggle('is-where', isWhere);
    el.moveBanner.classList.remove('hidden');
    clearTimeout(moveBannerTimer);
    moveBannerTimer = trackTimeout(() => el.moveBanner?.classList.add('hidden'), ms);
  }
  function notifyMoveBanner(pIdx, tileName) {
    if (!game) return;
    const pName = game.players[pIdx]?.name || 'খেলোয়াড়';
    showMoveBanner(pIdx, pName, tileName, false, '', 2600);
    emitEvent('moveBanner', { pIdx, pName, tileName }, null);
  }
  function playEvent(kind, p = {}) {
    if (kind === 'toast' && p.msg) showToast(p.msg, p.ms || 2500);
    else if (kind === 'float' && p.amount) showFloat(p.amount);
    else if (kind === 'sfx' && p.name && typeof sfx[p.name] === 'function') sfx[p.name]();
    else if (kind === 'voice' && p.text) speakBn(p.text);
    else if (kind === 'confetti') fireConfetti(p.count || 75);
    else if (kind === 'diceRoll') triggerDiceRollVisual();
    else if (kind === 'emoji' && p.emoji) showReactionBurst(p.emoji, p.name || '');
    else if (kind === 'moveBanner' && p.tileName) showMoveBanner(p.pIdx, p.pName, p.tileName, false, '', 2600);
    else if (kind === 'log' && p.msg && game) {
      if (game.logs[0] !== p.msg) {
        game.logs.unshift(p.msg);
        if (game.logs.length > 36) game.logs.pop();
        renderLogsOnly();
      }
    }
  }
  function renderLogsOnly() {
    if (!game) return;
    const sig = `${game.logs.length}|${game.logs[0] || ''}`;
    if (sig === newsSig) return;
    newsSig = sig;
    el.newsLog.innerHTML = game.logs.slice(0, 14).map((l) => `<div class="news-item">• ${escHtml(l)}</div>`).join('');
    el.newsModalLog.innerHTML = game.logs.map((l) => `<div class="news-item">${escHtml(l)}</div>`).join('');
  }
  function addLog(msg) {
    if (!game) return;
    game.logs.unshift(msg);
    if (game.logs.length > 36) game.logs.pop();
    emitEvent('log', { msg }, null);
  }

  const DIE_PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  function drawDie(node, val) {
    node.innerHTML = '';
    const active = DIE_PIPS[val] || [5];
    for (let i = 1; i <= 9; i++) {
      const cell = document.createElement('span');
      if (active.includes(i)) cell.className = 'pip';
      node.appendChild(cell);
    }
  }
  drawDie(el.die1, 1); drawDie(el.die2, 1);

  function createGameState(playersConfig, timerMinutes = 0, features = null) {
    const props = {};
    TILES.forEach((t) => { if (isBuyable(t)) props[t.id] = { owner: null, houses: 0, paidHouseCost: 0, mortgaged: false }; });
    lastCash = {};
    playersConfig.forEach((_, i) => (lastCash[i] = STARTING_CASH));
    const mins = Number(timerMinutes) || 0;
    const feats = Object.assign(defaultFeatures(), features || {});
    if (feats.teamMode && playersConfig.length !== 4) feats.teamMode = false;
    const clubMissions = initClubMissions(1);
    const startTags = [];
    if (feats.teamMode) startTags.push('টিম মোড (২ বনাম ২)');
    if (feats.quickMode) startTags.push(`দ্রুত ম্যাচ (${toBnNum(QUICK_MODE_ROUNDS)} রাউন্ড)`);
    if (mins > 0) startTags.push(`${toBnNum(mins)} মিনিট টাইমার`);
    const initLogs = [startTags.length ? `${startTags.join(' · ')} শুরু! সবাই ₹15,000 নিয়ে প্রস্তুত।` : 'খেলা শুরু হয়েছে! সবাই ₹15,000 নিয়ে প্রস্তুত।'];
    if (feats.secretMission && clubMissions.active.length > 0) {
      initLogs.unshift(`🎯 ক্লাব মিশন চালু: ${clubMissions.active.map((m) => `“${m.title}” (₹${m.reward.toLocaleString('en-IN')})`).join(' · ')}`);
    }
    return {
      players: playersConfig.map((p, i) => ({
        id: i, name: p.name, isBot: !!p.isBot,
        color: PLAYER_COLORS[i], badge: PLAYER_BADGES[i],
        team: feats.teamMode ? (i < 2 ? 'A' : 'B') : null,
        cash: STARTING_CASH, pos: 0, loan: 0, taxExemptRounds: 0, taxExemptFresh: false,
        powerCards: feats.powerCards ? dealPowerCards() : [],
        inJail: false, jailTurns: 0, jailCards: 0, bankrupt: false,
        stats: { rentCollected: 0, rentPaid: 0, jailVisits: 0, propsBought: 0, maxCash: STARTING_CASH }
      })),
      props,
      features: feats,
      clubMissions,
      round: 1,
      turnsCompletedInRound: [],
      pujoOffer: null,
      bandh: null,
      lockedCities: {},
      startSalaryPaidThisTurn: false,
      bargainUsedThisTurn: false,
      turn: 0,
      phase: 'roll', // 'roll' | 'premove' | 'buy' | 'rent' | 'clubLottery' | 'auction' | 'clubSell' | 'card' | 'trade' | 'end'
      dice: [1, 1],
      doubles: 0,
      clubPot: 0,
      pendingTileId: null,
      pendingMove: null,
      pendingRent: null,
      pendingLottery: null,
      pendingGift: null,
      pendingClubSell: null,
      debtQueue: [],
      pendingJailRelease: null,
      pendingLoanInterest: 0,
      auction: null,
      pendingTrade: null,
      timerMinutes: mins,
      timerEndAt: mins > 0 ? Date.now() + mins * 60 * 1000 : null,
      winningTeam: null,
      winReason: '',
      winner: null,
      logs: initLogs
    };
  }

  function ownsFullGroup(pIdx, group) {
    if (!group) return false;
    return TILES.filter((t) => t.group === group).every((t) => game.props[t.id].owner === pIdx && !game.props[t.id].mortgaged);
  }
  function calcProgressiveTax(tile, pIdx) {
    const owned = TILES.filter((t) => isBuyable(t) && game.props[t.id].owner === pIdx);
    const propCount = owned.length;
    const houseCount = owned.reduce((sum, t) => sum + (t.type === 'city' ? (game.props[t.id].houses || 0) : 0), 0);
    const base = tile.baseTax ?? 250;
    const perProp = tile.perProp ?? 150;
    const perHouse = tile.perHouse ?? 100;
    const total = base + propCount * perProp + houseCount * perHouse;
    return { base, propCount, houseCount, perProp, perHouse, total };
  }

  function upgradeRentMultiplier(tile, level) {
    if (!tile || tile.type === 'city') return 1;
    if (level >= 2) return 2;
    if (level === 1) return 1.5;
    return 1;
  }

  function calcRent(tile, propState, diceSum) {
    if (!propState || propState.owner === null || propState.mortgaged) return 0;
    if (isOwnerJailFrozen(propState)) return 0;
    if (isTileBandh(tile)) return 0; // বন্ধ সবসময় পুজো অফারের ওপর প্রাধান্য পায়
    if (isCityLocked(tile)) return 0; // শহর লক থাকলে ভাড়া বন্ধ
    const owner = propState.owner;
    let rent = 0;
    if (tile.type === 'city') {
      const h = propState.houses;
      rent = tile.rents[h] || tile.rents[0];
      if (h === 0 && ownsFullGroup(owner, tile.group)) rent = Math.round(rent * 1.5);
    } else if (tile.type === 'rail') {
      const cnt = TILES.filter((t) => t.type === 'rail' && game.props[t.id].owner === owner).length;
      rent = tile.rents[Math.min(cnt - 1, tile.rents.length - 1)] || 300;
      rent = Math.round(rent * upgradeRentMultiplier(tile, propState.houses || 0));
    } else if (tile.type === 'air') {
      rent = Math.round(tile.rents[0] * upgradeRentMultiplier(tile, propState.houses || 0));
    } else if (tile.type === 'utility') {
      const cnt = TILES.filter((t) => t.type === 'utility' && game.props[t.id].owner === owner).length;
      rent = Math.round(diceSum * (cnt >= 2 ? 120 : 60) * upgradeRentMultiplier(tile, propState.houses || 0));
    }
    if (rent > 0 && isTilePujo(tile)) rent *= 2;
    return rent;
  }

  function changeCash(pIdx, delta, shouldFloat = true) {
    const p = game.players[pIdx];
    p.cash += delta;
    if (!p.stats) p.stats = { rentCollected: 0, rentPaid: 0, jailVisits: 0, propsBought: 0, maxCash: STARTING_CASH };
    p.stats.maxCash = Math.max(p.stats.maxCash, p.cash);
    if (shouldFloat) notifyFloat(delta);
    // কোনো প্রপার্টি কখনোই স্বয়ংক্রিয়ভাবে বন্ধক করা হবে না; বাধ্যতামূলক দেনা নিলাম বা ক্লাবে বিক্রির মাধ্যমে মেটানো হবে
  }

  function playerOwnedTiles(pIdx) {
    return TILES.filter((t) => isBuyable(t) && game.props[t.id].owner === pIdx);
  }
  function getPropPaidUpgradeCost(tile, pr) {
    if (!tile || !pr || pr.mortgaged) return 0;
    if (typeof pr.paidHouseCost === 'number' && Number.isFinite(pr.paidHouseCost) && pr.paidHouseCost >= 0) {
      return Math.floor(pr.paidHouseCost);
    }
    return pr.houses * (tile.houseCost || Math.floor(tile.price * 0.2));
  }
  function clubSellPayout(tile, pr) {
    if (!tile || !pr) return 0;
    if (pr.mortgaged) {
      return Math.max(0, tile.price - Math.floor(tile.price * 0.5));
    }
    return tile.price + getPropPaidUpgradeCost(tile, pr);
  }
  function pickCheapestTileForClubSell(pIdx) {
    const owned = playerOwnedTiles(pIdx);
    if (owned.length === 0) return null;
    owned.sort((a, b) => {
      const ca = a.price + getPropPaidUpgradeCost(a, game.props[a.id]);
      const cb = b.price + getPropPaidUpgradeCost(b, game.props[b.id]);
      return ca !== cb ? ca - cb : a.id - b.id;
    });
    return owned[0];
  }
  function executeClubDirectSale(tile, seller, pr) {
    const payout = clubSellPayout(tile, pr);
    const upCost = getPropPaidUpgradeCost(tile, pr);
    const note = pr.mortgaged
      ? `মূল ₹${tile.price} − বন্ধক ₹${Math.floor(tile.price * 0.5)}`
      : (upCost > 0 ? `মূল ₹${tile.price} + আপগ্রেড ₹${upCost}` : `পূর্ণ মূল দাম ₹${tile.price}`);
    changeCash(seller.id, payout, true);
    pr.owner = null;
    pr.houses = 0;
    pr.paidHouseCost = 0;
    pr.mortgaged = false;
    const msg = `🏛️ ক্লাব বিক্রি: ${seller.name} "${tile.name}" ক্লাবের কাছে বিক্রি করে ₹${payout.toLocaleString('en-IN')} পেলেন (${note}) — এখন মালিকবিহীন।`;
    addLog(msg);
    notifyToast(msg, 3400);
    notifyVoice(`${seller.name} ${tile.name} ক্লাবের কাছে বিক্রি করলেন`);
    notifySfx('buy');
    return payout;
  }
  function auctionStartPrice(tile, pr) {
    return Math.max(100, Math.floor(tile.price * (pr?.mortgaged ? 0.25 : 0.5)));
  }
  function applyDebtTransfer(d, paidAmount) {
    const debtor = game.players[d.debtorId];
    if (paidAmount > 0) {
      debtor.cash -= paidAmount;
      if (d.toPot) game.clubPot += paidAmount;
      else if (d.creditorId !== null && game.players[d.creditorId] && !game.players[d.creditorId].bankrupt) {
        changeCash(d.creditorId, paidAmount, false);
      }
      if (d.statsRent) {
        debtor.stats.rentPaid += paidAmount;
        if (d.creditorId !== null && game.players[d.creditorId]) game.players[d.creditorId].stats.rentCollected += paidAmount;
      }
    }
  }
  function advanceToNextAlivePlayer() {
    let next = (game.turn + 1) % game.players.length;
    let safety = 0;
    while (game.players[next].bankrupt && safety < 5) { next = (next + 1) % game.players.length; safety++; }
    game.turn = next;
    game.doubles = 0;
    game.startSalaryPaidThisTurn = false;
    game.bargainUsedThisTurn = false;
    game.phase = 'roll';
    addLog(`এখন ${game.players[next].name}-এর দান।`);
  }
  function settleClubBuyout(tile, seller, pr) {
    const clubPaid = Math.floor(tile.price * 0.4);
    changeCash(seller.id, clubPaid, true);
    pr.owner = null;
    pr.houses = 0;
    pr.paidHouseCost = 0;
    pr.mortgaged = false;
    const msg = `🏛️ ক্লাব নিলাম: কেউ দর না দেওয়ায় ক্লাব ₹${clubPaid} (৪০%) দিয়ে ${seller.name}-এর ${tile.name} কিনে নিয়েছে (এখন মালিকবিহীন)।`;
    addLog(msg);
    notifyToast(msg, 3200);
    notifyVoice(`কেউ দর না দেওয়ায় ক্লাব চল্লিশ শতাংশ দামে ${tile.name} কিনে নিয়েছে`);
  }
  function grantTaxExemption(player) {
    if (!player || player.bankrupt) return;
    player.taxExemptRounds = 3;
    player.taxExemptFresh = true;
  }
  function requireMandatoryPayment({ debtorId, creditorId = null, toPot = false, amount, reason, statsRent = false, tileId = null, resumePhase = 'end', settlement = 'clubSell', grantTaxExempt = false }) {
    const amt = Math.max(0, Math.floor(amount || 0));
    if (amt <= 0) {
      if (grantTaxExempt) grantTaxExemption(game.players[debtorId]);
      return true;
    }
    const debtor = game.players[debtorId];
    if (!debtor || debtor.bankrupt) return true;
    if (!Array.isArray(game.debtQueue)) game.debtQueue = [];
    if (debtor.cash >= amt && game.debtQueue.length === 0 && game.phase !== 'auction' && game.phase !== 'clubSell') {
      applyDebtTransfer({ debtorId, creditorId, toPot, statsRent }, amt);
      notifyFloat(-amt);
      if (grantTaxExempt) grantTaxExemption(debtor);
      return true;
    }
    game.debtQueue.push({ debtorId, creditorId, toPot, amount: amt, reason, statsRent, tileId, resumePhase, settlement, grantTaxExempt });
    return false;
  }
  function hostClubSell(pIdx, tileId) {
    if (!game || game.winner !== null || game.phase !== 'clubSell' || !game.pendingClubSell) return;
    if (game.pendingClubSell.debtorId !== pIdx) return;
    if (!Number.isInteger(tileId) || tileId < 0 || tileId >= TILES.length) return;
    const tile = TILES[tileId];
    const pr = game.props[tileId];
    const seller = game.players[pIdx];
    if (!tile || !isBuyable(tile) || !pr || pr.owner !== pIdx || !seller || seller.bankrupt) return;
    executeClubDirectSale(tile, seller, pr);
    game.pendingClubSell = null;
    game.phase = 'pausedDebt';
    processDebtQueue();
  }
  function processDebtQueue() {
    if (!game || game.winner !== null || game.phase === 'auction' || game.phase === 'clubSell') return false;
    if (!Array.isArray(game.debtQueue) || game.debtQueue.length === 0) return false;
    let lastResumePhase = 'end';
    while (game.debtQueue.length > 0) {
      const d = game.debtQueue[0];
      lastResumePhase = d.resumePhase || 'end';
      const debtor = game.players[d.debtorId];
      if (!debtor || debtor.bankrupt) { game.debtQueue.shift(); continue; }
      if (debtor.cash >= d.amount) {
        applyDebtTransfer(d, d.amount);
        notifyFloat(-d.amount);
        if (d.grantTaxExempt) {
          grantTaxExemption(debtor);
          addLog(`🧾 ${debtor.name} কর মিটিয়েছেন — আগামী ৩ রাউন্ড কর ছাড়!`);
        }
        addLog(`✅ ${debtor.name}-এর ${d.reason} বাবদ ₹${d.amount} দেনা মিটে গেছে!`);
        notifyToast(`${debtor.name}-এর দেনা ₹${d.amount} মিটেছে!`);
        game.debtQueue.shift();
        continue;
      }
      const owned = playerOwnedTiles(debtor.id);
      if (owned.length > 0) {
        ['buyModal', 'giftModal', 'propsModal', 'inspectModal', 'powerModal', 'bankModal', 'lotteryModal', 'rentModal', 'sellPickerModal'].forEach((k) => el[k]?.classList.add('hidden'));
        // কর, মেরামত ও অন্যান্য অ-ভাড়া/অ-ঋণ চার্জে কখনোই নিলাম/বন্ধক নয় — ক্লাবের কাছে সরাসরি বিক্রি!
        if (d.settlement !== 'auction') {
          if (debtor.isBot) {
            const cheapest = pickCheapestTileForClubSell(debtor.id);
            if (cheapest) {
              executeClubDirectSale(cheapest, debtor, game.props[cheapest.id]);
              continue;
            }
          } else {
            game.pendingClubSell = {
              debtorId: debtor.id,
              reason: d.reason,
              amountDue: d.amount,
              resumePhase: d.resumePhase || 'end'
            };
            game.phase = 'clubSell';
            const msg = `🏛️ ${debtor.name} "${d.reason}" বাবদ ₹${d.amount} দিতে পারছেন না — ক্লাবের কাছে ১টি প্রপার্টি বিক্রি করুন।`;
            addLog(msg);
            notifyToast(msg, 3600);
            notifyVoice(`${debtor.name} চার্জ মেটাতে ক্লাবের কাছে একটি প্রপার্টি বিক্রি করুন`);
            notifySfx('jail');
            syncAll();
            return true;
          }
        }
        // ভাড়া ও মহাজন ঋণের সুদ -> ক্লাব নিলাম!
        const pick = owned[Math.floor(Math.random() * owned.length)];
        const pr = game.props[pick.id];
        const otherAlive = game.players.filter((p) => !p.bankrupt && p.id !== debtor.id).map((p) => p.id);
        if (otherAlive.length === 0) {
          settleClubBuyout(pick, debtor, pr);
          continue;
        }
        const startBid = auctionStartPrice(pick, pr);
        game.auction = {
          kind: 'club',
          tileId: pick.id,
          sellerId: debtor.id,
          reason: d.reason,
          amountDue: d.amount,
          bid: startBid,
          leaderId: null,
          activeIds: otherAlive,
          idx: 0,
          resumePhase: d.resumePhase || 'end'
        };
        game.phase = 'auction';
        const mortTag = pr.mortgaged ? ' (বন্ধককৃত — ২৫% থেকে শুরু)' : '';
        const msg = `🏛️ ক্লাব নিলাম: ${debtor.name} "${d.reason}" বাবদ ₹${d.amount} দিতে পারছেন না — ক্লাব "${pick.name}" নিলামে তুলেছে${mortTag}!`;
        addLog(msg);
        notifyToast(msg, 3600);
        notifyVoice(`${debtor.name} দেনা দিতে না পারায় ক্লাব ${pick.name} নিলামে তুলেছে`);
        notifySfx('jail');
        syncAll();
        maybeAuctionBot();
        return true; // Game paused for auction
      }
      // কোনো প্রপার্টি বাকি নেই -> দেউলিয়া; হাতে যা নগদ আছে পাওনাদার পাবে
      const paid = Math.max(0, debtor.cash);
      if (paid > 0) applyDebtTransfer(d, paid);
      debtor.cash = 0;
      debtor.bankrupt = true;
      debtor.loan = 0;
      debtor.taxExemptRounds = 0;
      if (game.pendingGift && game.pendingGift.pIdx === debtor.id) game.pendingGift = null;
      if (game.pendingClubSell && game.pendingClubSell.debtorId === debtor.id) game.pendingClubSell = null;
      if (game.turn === debtor.id) game.pendingLoanInterest = 0;
      Object.keys(game.props).forEach((tid) => {
        if (game.props[tid].owner === debtor.id) {
          game.props[tid].owner = null; game.props[tid].houses = 0; game.props[tid].paidHouseCost = 0; game.props[tid].mortgaged = false;
        }
      });
      game.debtQueue.shift();
      const credName = d.toPot ? 'ক্লাব পট' : (d.creditorId !== null && game.players[d.creditorId] ? game.players[d.creditorId].name : 'ব্যাংক');
      const bMsg = `💥 ${debtor.name} দেউলিয়া! কোনো সম্পত্তি বাকি নেই — হাতে থাকা ₹${paid} ${credName} পেলেন (দাবি ছিল ₹${d.amount})।`;
      addLog(bMsg);
      notifyVoice(`${debtor.name} দেউলিয়া হয়ে গেছেন! হাতে থাকা ${paid} টাকা ${credName} পেয়েছেন`);
      notifyToast(bMsg, 3800);
      checkWinner();
      if (game.winner !== null) return true;
    }
    // সব দেনা মিটে গেছে — খেলা পুনরায় চালু
    if (game.winner !== null) return true;
    if (lastResumePhase === 'jailReleaseMove' && game.pendingJailRelease) {
      const jr = game.pendingJailRelease;
      game.pendingJailRelease = null;
      if (!game.players[jr.pIdx]?.bankrupt) {
        busy = true;
        commitMoveAfterRoll(jr.pIdx, jr.d1, jr.d2, true).then(() => { busy = false; syncAll(); maybeBotAct(); });
        return true;
      }
      advanceToNextAlivePlayer();
      syncAll(); maybeBotAct(); return true;
    }
    if (game.players[game.turn]?.bankrupt) {
      advanceToNextAlivePlayer();
    } else {
      game.phase = lastResumePhase === 'pausedDebt' ? 'end' : lastResumePhase;
    }
    syncAll(); maybeBotAct();
    return false;
  }
  function checkBankrupt() {
    processDebtQueue();
  }

  function checkWinner() {
    const alive = game.players.filter((p) => !p.bankrupt);
    if (game.features?.teamMode) {
      const teamsAlive = [...new Set(alive.map((p) => p.team))];
      if (teamsAlive.length === 1) {
        const winTeam = teamsAlive[0];
        game.winningTeam = winTeam;
        game.winner = alive[0].id;
        game.winReason = `🛡️ প্রতিপক্ষ দল দেউলিয়া! ${teamLabel(winTeam)} বিজয়ী!`;
        addLog(`🏆 ${game.winReason}`);
        notifyVoice(`অভিনন্দন! ${teamLabel(winTeam)} এই খেলার বিজয়ী!`);
        notifySfx('win'); haptic([80, 50, 120]); notifyConfetti(140);
        recordLeaderboard(alive[0]); clearLocalSave(); syncAll();
      }
      return;
    }
    if (alive.length === 1) {
      game.winner = alive[0].id;
      addLog(`🏆 ${alive[0].name} এই খেলার বিজয়ী!`);
      notifyVoice(`অভিনন্দন! ${alive[0].name} এই খেলার বিজয়ী!`);
      notifySfx('win');
      haptic([80, 50, 120]);
      notifyConfetti(130);
      recordLeaderboard(alive[0]);
      clearLocalSave();
      syncAll();
    }
  }

  function isMyControl() {
    if (!game || game.winner !== null) return false;
    const cur = game.players[game.turn];
    if (cur.isBot) return false;
    return mode === 'local' || game.turn === myPeerIdx;
  }

  // --- ছক্কা ও চাল ---
  async function hostRollDice() {
    if (!game || game.winner !== null || game.phase !== 'roll' || busy) return;
    busy = true;
    const p = game.players[game.turn];

    notifySfx('dice'); haptic(35);
    notifyDiceRoll();
    await wait(520);

    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const sum = d1 + d2;
    const isDouble = d1 === d2;
    game.dice = [d1, d2];
    addLog(`${p.name} ছক্কা চাললেন: ${d1} + ${d2} = ${sum}${isDouble ? ' (ডাবল!)' : ''}`);
    if (isDouble) notifyVoice(`ডাবল পড়েছে! ${p.name}`);

    if (p.inJail) {
      if (isDouble) {
        p.inJail = false; p.jailTurns = 0;
        addLog(`${p.name} ডাবল ফেলে জেল থেকে মুক্ত হলেন!`);
        notifyToast('ডাবল! জেল থেকে মুক্তি!');
      } else {
        p.jailTurns += 1;
        if (p.jailTurns >= 3) {
          p.inJail = false; p.jailTurns = 0;
          const paidNow = requireMandatoryPayment({
            debtorId: p.id, toPot: true, amount: JAIL_FINE,
            reason: 'জেলের জরিমানা (৩য় বার)', resumePhase: 'jailReleaseMove',
            settlement: 'clubSell'
          });
          if (!paidNow) {
            game.pendingJailRelease = { pIdx: p.id, d1, d2 };
            busy = false;
            processDebtQueue();
            return;
          }
          addLog(`${p.name} ৩য় বারে ₹500 জরিমানা দিয়ে বেরোলেন।`);
        } else {
          addLog(`${p.name} এখনও জেলে (${p.jailTurns}/3)।`);
          game.doubles = 0; game.phase = 'end'; busy = false;
          syncAll(); maybeBotAct(); return;
        }
      }
      await commitMoveAfterRoll(p.id, d1, d2, true);
      return;
    }

    // যদি "আবার ডাইস" পাওয়ার কার্ড থাকে তবে চলার আগে রিরোলের সুযোগ দিন
    if (hasPowerCard(p, 'reroll')) {
      game.pendingMove = { pIdx: p.id, d1, d2, fromJailEscape: false };
      game.phase = 'premove';
      busy = false;
      syncAll();
      maybeBotAct();
      return;
    }

    await commitMoveAfterRoll(p.id, d1, d2, false);
  }

  async function hostRerollWithCard() {
    if (!game || game.phase !== 'premove' || !game.pendingMove || busy) return;
    const pm = game.pendingMove;
    const p = game.players[pm.pIdx];
    if (!consumePowerCard(p, 'reroll')) return;
    busy = true;
    game.pendingMove = null;
    notifySfx('dice'); haptic(35);
    notifyDiceRoll();
    await wait(520);
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    game.dice = [d1, d2];
    addLog(`🔄 ${p.name} "আবার ডাইস" কার্ড ব্যবহার করলেন: ${d1} + ${d2} = ${d1 + d2}${d1 === d2 ? ' (ডাবল!)' : ''}`);
    notifyVoice(`${p.name} আবার ছক্কা চাললেন`);
    await commitMoveAfterRoll(p.id, d1, d2, false);
  }

  async function hostProceedMove() {
    if (!game || game.phase !== 'premove' || !game.pendingMove || busy) return;
    const pm = game.pendingMove;
    game.pendingMove = null;
    busy = true;
    await commitMoveAfterRoll(pm.pIdx, pm.d1, pm.d2, pm.fromJailEscape);
  }

  async function commitMoveAfterRoll(pIdx, d1, d2, fromJailEscape) {
    const p = game.players[pIdx];
    const sum = d1 + d2;
    const isDouble = d1 === d2;

    if (!fromJailEscape) {
      if (isDouble) {
        game.doubles += 1;
        if (game.doubles >= 3) {
          sendToJail(p.id, 'পরপর ৩ বার ডাবল পড়ায় সোজা জেলে!');
          game.doubles = 0; game.phase = 'end'; busy = false;
          syncAll(); maybeBotAct(); return;
        }
      } else {
        game.doubles = 0;
      }
    }

    for (let s = 0; s < sum; s++) {
      const prev = p.pos;
      p.pos = (p.pos + 1) % TILES.length;
      if (p.pos === 0 && prev !== 0 && !game.startSalaryPaidThisTurn) {
        game.startSalaryPaidThisTurn = true;
        changeCash(p.id, GO_SALARY);
        addLog(`${p.name} শুরু ঘর পার করে ₹1,500 পেলেন।`);
        notifyToast(`${p.name} পেলেন ₹1,500!`);
        chargeLoanInterestIfNeeded(p.id);
        notifySfx('buy');
      }
      notifySfx('step');
      syncAll(true);
      await wait(140);
    }

    notifyMoveBanner(p.id, TILES[p.pos]?.name || '');
    await resolveTile(p.id, sum);
    // শুরু পার হওয়ার সময় ঋণের সুদ বাকি থাকলে এখানে ক্লাব নিলাম সহ নিষ্পত্তি করুন
    if (game.pendingLoanInterest > 0) {
      const lAmt = game.pendingLoanInterest;
      game.pendingLoanInterest = 0;
      requireMandatoryPayment({
        debtorId: p.id, creditorId: null, toPot: false, amount: lAmt,
        reason: 'মহাজন ঋণের সুদ', resumePhase: (game.phase === 'auction' || game.phase === 'clubSell') ? 'end' : game.phase,
        settlement: 'auction'
      });
    }
    busy = false;
    if (game.debtQueue && game.debtQueue.length > 0 && game.phase !== 'auction' && game.phase !== 'clubSell') {
      processDebtQueue();
      return;
    }
    syncAll();
    maybeBotAct();
  }

  function sendToJail(pIdx, reason) {
    const p = game.players[pIdx];
    p.pos = 9; p.inJail = true; p.jailTurns = 0;
    p.stats.jailVisits += 1;
    game.doubles = 0;
    notifySfx('jail'); haptic([60, 40, 60]);
    notifyVoice(`${p.name} জেলে গেলেন!`);
    addLog(`🚨 ${p.name}: ${reason}`);
    notifyToast(`${p.name} জেলে গেলেন!`);
  }

  async function resolveTile(pIdx, diceSum) {
    const p = game.players[pIdx];
    const tile = TILES[p.pos];

    if (tile.type === 'go' || tile.type === 'jail') { game.phase = 'end'; return; }
    if (tile.type === 'gotojail') { sendToJail(pIdx, 'সোজা জেলে পাঠানো হলো!'); game.phase = 'end'; return; }
    if (tile.type === 'club') {
      if (game.clubPot > 0) {
        const win = game.clubPot; game.clubPot = 0;
        changeCash(pIdx, win); notifyConfetti(60); notifySfx('win');
        addLog(`☕ ${p.name} ক্লাব পট থেকে ₹${win} জিতলেন!`);
        notifyToast(`ক্লাব পট জিতেছেন: ₹${win}!`);
      } else {
        const paidClub = requireMandatoryPayment({
          debtorId: pIdx, toPot: true, amount: CLUB_FEE,
          reason: 'ক্লাব ফি', resumePhase: 'end', settlement: 'clubSell'
        });
        if (!paidClub) return;
        addLog(`☕ ${p.name} ক্লাব ফি ₹500 পটে জমা দিলেন।`);
      }
      if (game.features?.clubLottery && (p.cash >= LOTTERY_BET || playerOwnedTiles(pIdx).length > 0)) {
        game.pendingLottery = { pIdx, played: false, resultText: '' };
        game.phase = 'clubLottery';
        return;
      }
      game.phase = 'end'; return;
    }
    if (tile.type === 'tax') {
      if (p.taxExemptRounds > 0) {
        const msg = `🧾 ${p.name}-এর কর ছাড় চলছে (আরো ${toBnNum(p.taxExemptRounds)} রা.) — ${tile.name} মওকুফ!`;
        addLog(msg);
        notifyToast(msg, 3000);
        notifyVoice(`${p.name}-এর কর ছাড় থাকায় কর দিতে হলো না`);
        game.phase = 'end'; return;
      }
      const tx = calcProgressiveTax(tile, pIdx);
      notifySfx('pay');
      const detail = `মূল ₹${tx.base}${tx.propCount ? ` + ${toBnNum(tx.propCount)} প্রপার্টি × ₹${tx.perProp}` : ''}${tx.houseCount ? ` + ${toBnNum(tx.houseCount)} বাড়ি/হোটেল × ₹${tx.perHouse}` : ''}`;
      const paidTax = requireMandatoryPayment({
        debtorId: pIdx, toPot: true, amount: tx.total,
        reason: `${tile.name} (${detail})`, tileId: tile.id, resumePhase: 'end',
        settlement: 'clubSell', grantTaxExempt: true
      });
      if (!paidTax) return;
      addLog(`🧾 ${p.name} ${tile.name} দিলেন ₹${tx.total} (${detail}) — আগামী ৩ রাউন্ড কর ছাড়!`);
      notifyToast(`${tile.name}: -₹${tx.total} (৩ রাউন্ড কর ছাড়!)`);
      notifyVoice(`${p.name} ${tile.name} বাবদ ${tx.total} টাকা দিলেন`);
      game.phase = 'end'; return;
    }
    if (tile.type === 'chance' || tile.type === 'chest') {
      const deck = tile.type === 'chance' ? CHANCE_CARDS : CHEST_CARDS;
      const card = deck[Math.floor(Math.random() * deck.length)];
      pendingCard = { pIdx, card, kind: tile.type === 'chance' ? 'চান্স কার্ড' : 'কমিউনিটি চেস্ট' };
      game.phase = 'card';
      if (mode !== 'online' || pIdx === myPeerIdx) showCardModal(pendingCard);
      return;
    }
    if (isBuyable(tile)) {
      const st = game.props[tile.id];
      if (st.owner === null) {
        game.pendingTileId = tile.id; game.phase = 'buy';
        if (!p.isBot && (mode === 'local' || pIdx === myPeerIdx)) showBuyModal(tile);
        return;
      }
      if (st.owner === pIdx) {
        if (game.features?.jamaiAdor && tile.type === 'city' && !st.mortgaged) {
          changeCash(pIdx, JAMAI_ADOR_BONUS);
          notifySfx('buy'); notifyConfetti(32);
          addLog(`🎉 জামাই আদর! নিজের শহর ${tile.name}-এ আসায় ${p.name} ₹${JAMAI_ADOR_BONUS} উপহার পেলেন!`);
          notifyToast(`🎉 জামাই আদর! +₹${JAMAI_ADOR_BONUS} উপহার!`);
          notifyVoice(`জামাই আদর! ${p.name} নিজের শহরে আসায় পাঁচশো টাকা উপহার পেলেন!`);
        } else {
          addLog(`${p.name} নিজের প্রপার্টি ${tile.name}-এ আছেন।`);
        }
        if (isBuyable(tile) && !st.mortgaged && maybeStartGiftPhase(pIdx, 'home', tile.id)) return;
        game.phase = 'end'; return;
      }
      if (st.mortgaged) { addLog(`${tile.name} বন্ধক থাকায় ভাড়া নেই।`); game.phase = 'end'; return; }
      const ownerP = game.players[st.owner];
      if (isTeammate(pIdx, st.owner)) {
        addLog(`🛡️ ${ownerP.name} একই দলের সঙ্গী (${teamLabel(p.team)}) — ${tile.name}-এ কোনো ভাড়া নেই!`);
        notifyToast(`সঙ্গীর শহর — ভাড়া ₹0!`);
        game.phase = 'end'; return;
      }
      if (isOwnerJailFrozen(st)) {
        addLog(`⛓️ ${ownerP.name} জেলে থাকায় ${tile.name}-এর ভাড়া বন্ধ!`);
        notifyToast(`${ownerP.name} জেলে — কোনো ভাড়া নেই!`);
        notifyVoice(`${ownerP.name} জেলে থাকায় কোনো ভাড়া নেই`);
        game.phase = 'end'; return;
      }
      if (isTileBandh(tile)) {
        const hadPujo = isTilePujo(tile);
        const msg = `🚫 ${tile.state} রাজ্যে বন্ধ চলছে — ${tile.name}-এ কোনো ভাড়া নেই!${hadPujo ? ' (পুজো অফার স্থগিত)' : ''}`;
        addLog(msg);
        notifyToast(msg, 3000);
        notifyVoice(`${tile.state} রাজ্যে বন্ধ — কোনো ভাড়া নেই`);
        game.phase = 'end'; return;
      }
      if (isCityLocked(tile)) {
        addLog(`🔒 ${tile.name} লক থাকায় কোনো ভাড়া দিতে হয়নি!`);
        notifyToast(`🔒 ${tile.name} লক — ভাড়া ₹0!`);
        game.phase = 'end'; return;
      }
      const rent = calcRent(tile, st, diceSum);
      const canBargain = game.features?.daradari && !game.bargainUsedThisTurn;
      const canWaive = hasPowerCard(p, 'rentFree');
      if (canBargain || canWaive) {
        game.pendingRent = {
          payerId: pIdx, ownerId: st.owner, tileId: tile.id,
          baseRent: rent, finalRent: rent, bargained: false,
          duelText: '', pujoApplied: isTilePujo(tile)
        };
        game.phase = 'rent';
        return;
      }
      executeRentPayment(pIdx, st.owner, tile, rent, isTilePujo(tile));
      game.phase = 'end';
    }
  }

  function executeRentPayment(payerId, ownerId, tile, rent, pujoApplied = false) {
    const p = game.players[payerId];
    const ownerP = game.players[ownerId];
    const tagStr = pujoApplied ? ' (🪔 পুজো ২×)' : '';
    notifySfx('pay'); haptic(40);
    const paidNow = requireMandatoryPayment({
      debtorId: payerId, creditorId: ownerId, amount: rent,
      reason: `${tile.name}-এর ভাড়া (${ownerP.name})${tagStr}`,
      statsRent: true, tileId: tile.id, resumePhase: 'end',
      settlement: 'auction'
    });
    if (!paidNow) return false;
    addLog(`💸 ${p.name} ভাড়া দিলেন ₹${rent}${tagStr} → ${ownerP.name} (${tile.name})।`);
    notifyToast(`${tile.name}-এর ভাড়া -₹${rent}${tagStr} (${ownerP.name})`);
    return true;
  }

  function hostRentBargain(pIdx) {
    const pr = game?.pendingRent;
    if (!pr || game.phase !== 'rent' || pr.payerId !== pIdx || pr.bargained || game.bargainUsedThisTurn) return;
    pr.bargained = true;
    game.bargainUsedThisTurn = true;
    const dPayer = 1 + Math.floor(Math.random() * 6);
    const dOwner = 1 + Math.floor(Math.random() * 6);
    const pName = game.players[pIdx].name;
    const oName = game.players[pr.ownerId].name;
    let outcome;
    if (dPayer > dOwner) {
      pr.finalRent = Math.round(pr.baseRent * 0.5);
      outcome = `জিতেছেন! ভাড়া অর্ধেক → ₹${pr.finalRent}`;
      notifySfx('buy');
    } else if (dPayer < dOwner) {
      pr.finalRent = Math.round(pr.baseRent * 1.5);
      outcome = `হেরে গেছেন! ভাড়া দেড়গুণ → ₹${pr.finalRent}`;
      notifySfx('pay');
    } else {
      pr.finalRent = pr.baseRent;
      outcome = `ড্র! স্বাভাবিক ভাড়া → ₹${pr.finalRent}`;
    }
    pr.duelText = `🎲 ${pName}: ${toBnNum(dPayer)} বনাম ${oName}: ${toBnNum(dOwner)} — ${outcome}`;
    addLog(`🤝 দরাদরি: ${pr.duelText}`);
    notifyVoice(`দরাদরিতে ${outcome}`);
    syncAll();
    maybeBotAct();
  }

  function hostRentWaive(pIdx) {
    const pr = game?.pendingRent;
    if (!pr || game.phase !== 'rent' || pr.payerId !== pIdx) return;
    const p = game.players[pIdx];
    if (!consumePowerCard(p, 'rentFree')) return;
    const tile = TILES[pr.tileId];
    game.pendingRent = null;
    notifySfx('buy'); notifyConfetti(28);
    addLog(`🛡️ ${p.name} "ভাড়া মাফ" কার্ড ব্যবহার করে ${tile.name}-এর ₹${pr.finalRent} ভাড়া এড়িয়ে গেলেন!`);
    notifyToast('🛡️ ভাড়া সম্পূর্ণ মাফ!');
    notifyVoice(`${p.name} ভাড়া মাফ কার্ড ব্যবহার করলেন`);
    game.phase = 'end';
    syncAll(); maybeBotAct();
  }

  function hostRentPay(pIdx) {
    const pr = game?.pendingRent;
    if (!pr || game.phase !== 'rent' || pr.payerId !== pIdx) return;
    const tile = TILES[pr.tileId];
    game.pendingRent = null;
    executeRentPayment(pr.payerId, pr.ownerId, tile, pr.finalRent, pr.pujoApplied, pr.missionBoostApplied);
    if (game.debtQueue && game.debtQueue.length > 0) { processDebtQueue(); return; }
    game.phase = 'end';
    syncAll(); maybeBotAct();
  }

  function hostLotteryPlay(pIdx) {
    const pl = game?.pendingLottery;
    if (!pl || game.phase !== 'clubLottery' || pl.pIdx !== pIdx || pl.played) return;
    const p = game.players[pIdx];
    if (p.cash < LOTTERY_BET) { notifyToast('পর্যাপ্ত টাকা নেই!', 2500, pIdx); return; }
    changeCash(p.id, -LOTTERY_BET);
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    game.dice = [d1, d2];
    pl.played = true;
    if (d1 === d2) {
      changeCash(p.id, LOTTERY_WIN);
      notifyConfetti(70); notifySfx('win');
      pl.resultText = `🎲 ${toBnNum(d1)} ও ${toBnNum(d2)} (ডাবল!) — 🎉 আপনি জিতেছেন ₹${LOTTERY_WIN}!`;
      addLog(`🎰 ক্লাব লটারি: ${p.name} ডাবল (${d1},${d2}) ফেলে ₹${LOTTERY_WIN} জিতলেন!`);
      notifyVoice(`অভিনন্দন! ${p.name} ক্লাব লটারিতে আড়াই হাজার টাকা জিতলেন!`);
    } else {
      game.clubPot += LOTTERY_BET;
      notifySfx('pay');
      pl.resultText = `🎲 ${toBnNum(d1)} ও ${toBnNum(d2)} — ডাবল হয়নি! ₹${LOTTERY_BET} ক্লাব পটে গেল।`;
      addLog(`🎰 ক্লাব লটারি: ${p.name} হেরে গেলেন (${d1},${d2}); ₹${LOTTERY_BET} ক্লাব পটে জমা।`);
    }
    syncAll();
    maybeBotAct();
  }

  function hostLotteryClose(pIdx) {
    const pl = game?.pendingLottery;
    if (!pl || game.phase !== 'clubLottery' || pl.pIdx !== pIdx) return;
    game.pendingLottery = null;
    game.phase = 'end';
    syncAll(); maybeBotAct();
  }

  function hostUseCityLock(pIdx, tileId) {
    if (!Number.isInteger(tileId) || tileId < 0 || tileId >= TILES.length) return;
    const p = game.players[pIdx];
    const tile = TILES[tileId];
    if (!tile || tile.type !== 'city') return;
    const pr = game.props[tileId];
    if (pr.owner === null || pr.owner === pIdx || isCityLocked(tile)) return;
    if (!consumePowerCard(p, 'cityLock')) return;
    if (!game.lockedCities) game.lockedCities = {};
    game.lockedCities[tileId] = 2;
    notifySfx('jail');
    addLog(`🔒 ${p.name} "শহর লক" কার্ড দিয়ে ${tile.name} আগামী ২ রাউন্ডের জন্য লক করলেন!`);
    notifyToast(`🔒 ${tile.name} ২ রাউন্ড লক!`);
    notifyVoice(`${p.name} ${tile.name} শহর লক করলেন`);
    if (mode !== 'online' || pIdx === myPeerIdx) el.powerModal.classList.add('hidden');
    syncAll();
  }

  function chargeLoanInterestIfNeeded(pIdx) {
    const p = game.players[pIdx];
    if (!game.features?.mahajonLoan || !p || p.loan <= 0) return;
    if (p.cash >= LOAN_INTEREST && (!game.debtQueue || game.debtQueue.length === 0)) {
      changeCash(pIdx, -LOAN_INTEREST, false);
      addLog(`🏦 মহাজন ঋণের সুদ বাবদ ${p.name} দিলেন ₹${LOAN_INTEREST}।`);
      notifyToast(`ঋণের সুদ -₹${LOAN_INTEREST}`);
    } else {
      game.pendingLoanInterest = (game.pendingLoanInterest || 0) + LOAN_INTEREST;
      addLog(`🏦 ${p.name}-এর ₹${LOAN_INTEREST} ঋণের সুদ বকেয়া হয়েছে (ক্লাব নিলামে আদায় হবে)।`);
    }
  }
  function hostBorrowLoan(pIdx) {
    const p = game.players[pIdx];
    if (!game.features?.mahajonLoan || !p || p.bankrupt || p.loan > 0) return;
    p.loan = LOAN_AMOUNT;
    changeCash(pIdx, LOAN_AMOUNT);
    notifySfx('buy');
    addLog(`🏦 ${p.name} মহাজনের কাছ থেকে ₹${LOAN_AMOUNT} ঋণ নিলেন (শুরু পার হলে ₹${LOAN_INTEREST} সুদ)।`);
    notifyToast(`₹${LOAN_AMOUNT} ঋণ পাওয়া গেছে!`);
    notifyVoice(`${p.name} মহাজন থেকে তিন হাজার টাকা ঋণ নিলেন`);
    syncAll();
  }
  function hostRepayLoan(pIdx) {
    const p = game.players[pIdx];
    if (!game.features?.mahajonLoan || !p || p.loan <= 0 || p.cash < LOAN_AMOUNT) {
      notifyToast(`ঋণ শোধ করতে ₹${LOAN_AMOUNT} লাগবে!`, 2500, pIdx); return;
    }
    p.loan = 0;
    changeCash(pIdx, -LOAN_AMOUNT);
    notifySfx('pay');
    addLog(`✅ ${p.name} ₹${LOAN_AMOUNT} দিয়ে মহাজন ঋণ পুরো শোধ করলেন!`);
    notifyToast('মহাজন ঋণ শোধ হয়েছে!');
    notifyVoice(`${p.name} মহাজন ঋণ শোধ করলেন`);
    syncAll();
  }

  function hostApplyCard() {
    if (!pendingCard || !game) return;
    const { pIdx, card } = pendingCard;
    const p = game.players[pIdx];
    pendingCard = null;
    el.cardModal.classList.add('hidden');
    addLog(`🎴 ${p.name}: "${card.text}"`);
    notifyToast(`🎴 ${p.name}: ${card.text}`, 3200);
    notifyVoice(card.text);

    if (card.type === 'cash') { notifySfx('buy'); changeCash(pIdx, card.amount); if (card.amount >= 1500) notifyConfetti(45); }
    else if (card.type === 'pay') {
      notifySfx('pay');
      if (!requireMandatoryPayment({ debtorId: pIdx, toPot: true, amount: card.amount, reason: 'কার্ড ফি', resumePhase: 'end', settlement: 'clubSell' })) {
        processDebtQueue(); return;
      }
    }
    else if (card.type === 'jailcard') { p.jailCards += 1; notifySfx('buy'); }
    else if (card.type === 'gotojail') { sendToJail(pIdx, card.text); }
    else if (card.type === 'winPot') {
      if (game.clubPot > 0) { changeCash(pIdx, game.clubPot); game.clubPot = 0; notifyConfetti(60); notifySfx('win'); }
      else changeCash(pIdx, 500);
    } else if (card.type === 'collectAll') {
      let queuedAny = false;
      game.players.forEach((other) => {
        if (other.id !== pIdx && !other.bankrupt) {
          const paidNow = requireMandatoryPayment({
            debtorId: other.id, creditorId: pIdx, amount: card.amount,
            reason: `কার্ড ফি (${p.name})`, resumePhase: 'end', settlement: 'clubSell'
          });
          if (!paidNow) queuedAny = true;
        }
      });
      notifySfx('buy');
      if (queuedAny) { processDebtQueue(); return; }
    } else if (card.type === 'repairs') {
      let count = 0;
      Object.keys(game.props).forEach((tid) => {
        const pr = game.props[tid];
        if (pr.owner === pIdx && TILES[Number(tid)]?.type === 'city') count += pr.houses;
      });
      const rawFee = count * card.perHouse;
      const fee = Math.min(rawFee, 1500);
      if (rawFee > 1500) addLog(`🛠️ মেরামত ফি সর্বোচ্চ সীমা ₹1,500 রাখা হলো (হিসাব ছিল ₹${rawFee})।`);
      if (fee > 0) {
        notifySfx('pay');
        if (!requireMandatoryPayment({ debtorId: pIdx, toPot: true, amount: fee, reason: 'বাড়ি/হোটেল মেরামত ফি (সর্বোচ্চ ₹1,500)', resumePhase: 'end', settlement: 'clubSell' })) {
          processDebtQueue(); return;
        }
      }
    } else if (card.type === 'move') {
      if (card.collectGo && card.target < p.pos && !game.startSalaryPaidThisTurn) {
        game.startSalaryPaidThisTurn = true;
        changeCash(pIdx, GO_SALARY); addLog(`${p.name} শুরু পার করে ₹1,500 পেলেন।`);
        chargeLoanInterestIfNeeded(pIdx);
      }
      p.pos = card.target; game.phase = 'end';
      notifyMoveBanner(pIdx, TILES[p.pos]?.name || '');
      resolveTile(pIdx, game.dice[0] + game.dice[1]).then(() => {
        if (game.pendingLoanInterest > 0) {
          const lAmt = game.pendingLoanInterest; game.pendingLoanInterest = 0;
          requireMandatoryPayment({ debtorId: pIdx, creditorId: null, toPot: false, amount: lAmt, reason: 'মহাজন ঋণের সুদ', resumePhase: (game.phase === 'auction' || game.phase === 'clubSell') ? 'end' : game.phase, settlement: 'auction' });
        }
        if (game.debtQueue && game.debtQueue.length > 0 && game.phase !== 'auction' && game.phase !== 'clubSell') { processDebtQueue(); return; }
        syncAll(); maybeBotAct();
      });
      return;
    } else if (card.type === 'step') {
      p.pos = (p.pos + card.delta + TILES.length) % TILES.length; game.phase = 'end';
      notifyMoveBanner(pIdx, TILES[p.pos]?.name || '');
      resolveTile(pIdx, game.dice[0] + game.dice[1]).then(() => {
        if (game.debtQueue && game.debtQueue.length > 0 && game.phase !== 'auction' && game.phase !== 'clubSell') { processDebtQueue(); return; }
        syncAll(); maybeBotAct();
      });
      return;
    }
    game.phase = 'end';
    syncAll(); maybeBotAct();
  }

  // --- কেনার উপহার ও ঘরে ফেরা (শহর: ৫০% বাড়ি খরচ · রেল/বিমানবন্দর/বিদ্যুৎ/জল: দামের ২০%) ---
  function getGiftUpgradeCost(tile) {
    if (!tile) return 0;
    if (tile.type === 'city') return Math.floor((tile.houseCost || 0) * 0.5);
    return Math.floor((tile.price || 0) * 0.2);
  }
  function getMaxGiftLevel(pIdx, tile) {
    if (!tile || tile.type !== 'city') return 2;
    return ownsFullGroup(pIdx, tile.group) ? 4 : 2;
  }
  function propLevelLabel(tile, lvl) {
    if (tile && tile.type !== 'city') {
      if (lvl >= 2) return '★★ স্তর ২ (২× ভাড়া)';
      if (lvl === 1) return '★ স্তর ১ (১.৫× ভাড়া)';
      return 'সাধারণ স্তর';
    }
    if (lvl >= 4) return '🏨 হোটেল';
    if (lvl > 0) return `${toBnNum(lvl)} বাড়ি (${'🏠'.repeat(lvl)})`;
    return 'খালি জমি';
  }
  function estimateLevelRent(tile, ownerId, lvl) {
    if (!tile) return 0;
    if (tile.type === 'city') {
      let r = tile.rents[lvl] || tile.rents[0];
      if (lvl === 0 && ownerId !== null && ownsFullGroup(ownerId, tile.group)) r = Math.round(r * 1.5);
      return r;
    }
    const mult = upgradeRentMultiplier(tile, lvl);
    if (tile.type === 'rail') {
      const cnt = ownerId !== null ? (TILES.filter((t) => t.type === 'rail' && game.props[t.id].owner === ownerId).length || 1) : 1;
      return Math.round((tile.rents[Math.min(cnt - 1, tile.rents.length - 1)] || 300) * mult);
    }
    if (tile.type === 'air') return Math.round((tile.rents[0] || 400) * mult);
    if (tile.type === 'utility') {
      const cnt = ownerId !== null ? (TILES.filter((t) => t.type === 'utility' && game.props[t.id].owner === ownerId).length || 1) : 1;
      return Math.round(7 * (cnt >= 2 ? 120 : 60) * mult);
    }
    return 0;
  }
  function rentUpgradePreview(tile, ownerId, lvl) {
    if (tile.type === 'utility') {
      const cnt = TILES.filter((t) => t.type === 'utility' && game.props[t.id].owner === ownerId).length || 1;
      const baseM = cnt >= 2 ? 120 : 60;
      const curM = Math.round(baseM * upgradeRentMultiplier(tile, lvl));
      const nextM = Math.round(baseM * upgradeRentMultiplier(tile, lvl + 1));
      return `ভাড়া: ছক্কা×${toBnNum(curM)} → <strong>ছক্কা×${toBnNum(nextM)}</strong>`;
    }
    if (tile.type === 'city' && lvl >= 4) return `ভাড়া: ₹${tile.rents[4]}`;
    if (tile.type !== 'city' && lvl >= 2) return `ভাড়া: ₹${estimateLevelRent(tile, ownerId, 2)}`;
    return `ভাড়া: ₹${estimateLevelRent(tile, ownerId, lvl)} → <strong>₹${estimateLevelRent(tile, ownerId, lvl + 1)}</strong>`;
  }
  function getGiftCandidates(pIdx, source, focusTileId) {
    if (source === 'home') {
      const tile = TILES[focusTileId];
      if (!tile || !isBuyable(tile)) return [];
      const pr = game.props[tile.id];
      if (!pr || pr.owner !== pIdx || pr.mortgaged) return [];
      return [tile];
    }
    const owned = TILES.filter((t) => {
      if (!isBuyable(t)) return false;
      const pr = game.props[t.id];
      const hardMax = t.type === 'city' ? 4 : 2;
      return pr.owner === pIdx && !pr.mortgaged && pr.houses < hardMax;
    });
    owned.sort((a, b) => (a.id === focusTileId ? -1 : b.id === focusTileId ? 1 : a.id - b.id));
    return owned;
  }
  function maybeStartGiftPhase(pIdx, source, tileId) {
    if (!game?.features?.buyGift) return false;
    const focusTile = TILES[tileId];
    if (!focusTile || !isBuyable(focusTile)) return false;
    const p = game.players[pIdx];
    if (!p || p.bankrupt) return false;
    const candidates = getGiftCandidates(pIdx, source, tileId);
    const upgradeable = candidates.filter((t) => game.props[t.id].houses < getMaxGiftLevel(pIdx, t));
    if (upgradeable.length === 0) return false;
    if (!p.isBot && !upgradeable.some((t) => p.cash >= getGiftUpgradeCost(t))) {
      showToast(source === 'home' ? 'ঘরে ফেরার আপগ্রেডের মতো পর্যাপ্ত টাকা নেই।' : 'কেনার উপহারের জন্য পর্যাপ্ত টাকা নেই।');
      return false;
    }
    el.propsModal?.classList.add('hidden');
    el.inspectModal?.classList.add('hidden');
    el.powerModal?.classList.add('hidden');
    el.bankModal?.classList.add('hidden');
    el.buyModal?.classList.add('hidden');
    el.auctionModal?.classList.add('hidden');
    game.pendingGift = { pIdx, source, tileId };
    game.phase = 'gift';
    return true;
  }
  function hostGiftUpgrade(pIdx, tileId) {
    if (!game || game.phase !== 'gift' || !game.pendingGift || game.pendingGift.pIdx !== pIdx) return;
    const pg = game.pendingGift;
    if (pg.source === 'home' && tileId !== pg.tileId) return;
    const tile = TILES[tileId];
    const pr = game.props[tileId];
    const p = game.players[pIdx];
    if (!tile || !isBuyable(tile) || !pr || pr.owner !== pIdx || pr.mortgaged) return;
    const maxLvl = getMaxGiftLevel(pIdx, tile);
    if (pr.houses >= maxLvl) {
      if (tile.type !== 'city') showToast('এই প্রপার্টিতে সর্বোচ্চ ২ স্তর আপগ্রেড হয়ে গেছে!');
      else showToast(maxLvl === 2 ? 'পুরো গ্রুপ ছাড়া সর্বোচ্চ ২টি বাড়ি বানানো যাবে!' : 'সর্বোচ্চ হোটেল তৈরি হয়ে গেছে!');
      return;
    }
    const cost = getGiftUpgradeCost(tile);
    if (p.cash < cost) { showToast(`আরো ₹${cost - p.cash} টাকা লাগবে!`); return; }
    const unitFallback = tile.houseCost || cost;
    const prevCost = typeof pr.paidHouseCost === 'number' ? pr.paidHouseCost : pr.houses * unitFallback;
    changeCash(pIdx, -cost);
    pr.houses += 1;
    pr.paidHouseCost = prevCost + cost;
    game.pendingGift = null;
    game.phase = 'end';
    sfx.buy(); haptic(30); if (tile.type === 'city' && pr.houses === 4) notifyConfetti(45);
    const label = pg.source === 'home' ? '🏡 ঘরে ফেরা' : '🎁 কেনার উপহার';
    const lvlTxt = tile.type === 'city'
      ? (pr.houses === 4 ? 'হোটেল' : `${toBnNum(pr.houses)} নম্বর বাড়ি`)
      : `স্তর ${toBnNum(pr.houses)} (${pr.houses >= 2 ? '২×' : '১.৫×'} ভাড়া)`;
    addLog(`${label}: ${p.name} ₹${cost} খরচে ${tile.name} → ${lvlTxt} আপগ্রেড করলেন!`);
    notifyToast(`${label}: ${tile.name} → ${lvlTxt} (-₹${cost})`);
    notifyVoice(`${p.name} ${tile.name} আপগ্রেড করলেন`);
    syncAll(); maybeBotAct();
  }
  function hostGiftSkip(pIdx) {
    if (!game || game.phase !== 'gift' || !game.pendingGift || game.pendingGift.pIdx !== pIdx) return;
    const pg = game.pendingGift;
    const p = game.players[pIdx];
    game.pendingGift = null;
    game.phase = 'end';
    addLog(`${pg.source === 'home' ? '🏡 ঘরে ফেরা' : '🎁 কেনার উপহার'}: ${p.name} এখন আপগ্রেড বাদ দিলেন।`);
    syncAll(); maybeBotAct();
  }

  function hostBuyDecision(buy) {
    if (!game || game.phase !== 'buy' || game.pendingTileId === null) return;
    const tile = TILES[game.pendingTileId];
    const p = game.players[game.turn];
    el.buyModal.classList.add('hidden');
    game.pendingTileId = null;

    const buyPrice = tile.price;
    if (buy && p.cash >= buyPrice) {
      game.props[tile.id].owner = p.id;
      p.stats.propsBought += 1;
      changeCash(p.id, -buyPrice);
      notifySfx('buy'); haptic([25, 25, 35]);
      notifyVoice(`${p.name} ${tile.name} কিনে নিলেন!`);
      if (tile.group === 'royal') notifyConfetti(55);
      addLog(`🏡 ${p.name} ₹${buyPrice} দিয়ে ${tile.name} কিনে নিলেন!`);
      notifyToast(`${tile.name} কেনা হয়েছে!`);
      if (!maybeStartGiftPhase(p.id, 'buy', tile.id)) game.phase = 'end';
      syncAll(); maybeBotAct();
    } else {
      addLog(`🔨 ${p.name} ${tile.name} না কেনায় নিলাম শুরু হলো!`);
      startAuction(tile.id);
    }
  }

  // --- নিলাম (Unowned / Club Forced Debt Auction / Voluntary Sell Auction) ---
  function startAuction(tileId) {
    const aliveIds = game.players.filter((p) => !p.bankrupt).map((p) => p.id);
    if (aliveIds.length < 2) { game.phase = 'end'; syncAll(); maybeBotAct(); return; }
    game.auction = {
      kind: 'unowned',
      tileId,
      sellerId: null,
      reason: 'মালিকবিহীন প্রপার্টি নিলাম',
      amountDue: 0,
      bid: Math.max(100, Math.floor(TILES[tileId].price * 0.4)),
      leaderId: null,
      activeIds: aliveIds.slice(),
      idx: 0,
      resumePhase: 'end'
    };
    game.phase = 'auction';
    syncAll();
    maybeAuctionBot();
  }

  function hostStartVoluntaryAuction(pIdx, tileId) {
    if (!game || game.winner !== null || game.phase === 'auction' || (game.debtQueue && game.debtQueue.length > 0)) return;
    if (!Number.isInteger(tileId) || tileId < 0 || tileId >= TILES.length) return;
    const tile = TILES[tileId];
    const pr = game.props[tileId];
    const seller = game.players[pIdx];
    if (!tile || !isBuyable(tile) || !pr || pr.owner !== pIdx || !seller || seller.bankrupt) return;
    const resumePhase = game.phase;
    const otherAlive = game.players.filter((p) => !p.bankrupt && p.id !== pIdx).map((p) => p.id);
    el.sellPickerModal?.classList.add('hidden');
    el.propsModal?.classList.add('hidden');
    el.buyModal?.classList.add('hidden');
    el.giftModal?.classList.add('hidden');
    el.lotteryModal?.classList.add('hidden');
    if (otherAlive.length === 0) {
      settleClubBuyout(tile, seller, pr);
      syncAll(); maybeBotAct(); return;
    }
    const startBid = auctionStartPrice(tile, pr);
    game.auction = {
      kind: 'voluntary',
      tileId,
      sellerId: pIdx,
      reason: 'স্বেচ্ছায় টাকা তোলার জন্য নিলাম',
      amountDue: 0,
      bid: startBid,
      leaderId: null,
      activeIds: otherAlive,
      idx: 0,
      resumePhase
    };
    game.phase = 'auction';
    addLog(`🔨 স্বেচ্ছা নিলাম: ${seller.name} টাকা তোলার জন্য "${tile.name}" নিলামে তুলেছেন (শুরু ₹${startBid})।`);
    notifyToast(`${seller.name} "${tile.name}" নিলামে তুলেছেন!`);
    syncAll();
    maybeAuctionBot();
  }

  function hostAuctionBid(pIdx, inc) {
    const a = game.auction;
    if (!a || game.phase !== 'auction') return;
    if (a.sellerId !== null && pIdx === a.sellerId) return; // দেনাদার/বিক্রেতা দর দিতে পারবেন না
    if (a.activeIds[a.idx] !== pIdx) return;
    if (a.leaderId !== null && (!Number.isInteger(inc) || !ALLOWED_AUC_INCS.has(inc))) return;
    const newBid = a.leaderId === null ? a.bid : a.bid + inc;
    const p = game.players[pIdx];
    if (!p || p.cash < newBid) { notifyToast('পর্যাপ্ত টাকা নেই!', 2500, pIdx); return; }
    a.bid = newBid;
    a.leaderId = pIdx;
    notifySfx('step');
    addLog(`🔨 নিলামে ${p.name} দর দিলেন ₹${newBid}`);
    advanceAuctionTurn();
  }

  function hostAuctionPass(pIdx) {
    const a = game.auction;
    if (!a || game.phase !== 'auction') return;
    if (a.activeIds[a.idx] !== pIdx) return;
    a.activeIds.splice(a.idx, 1);
    if (a.idx >= a.activeIds.length) a.idx = 0;

    if (a.activeIds.length === 0 || (a.activeIds.length === 1 && a.leaderId !== null && a.activeIds[0] === a.leaderId)) {
      finishAuction();
      return;
    }
    syncAll();
    maybeAuctionBot();
  }

  function advanceAuctionTurn() {
    const a = game.auction;
    if (a.activeIds.length <= 1) { finishAuction(); return; }
    a.idx = (a.idx + 1) % a.activeIds.length;
    syncAll();
    maybeAuctionBot();
  }

  function finishAuction() {
    const a = game.auction;
    const tile = TILES[a.tileId];
    const pr = game.props[tile.id];
    const kind = a.kind || 'unowned';
    game.auction = null;

    if (kind === 'club' || kind === 'voluntary') {
      const seller = game.players[a.sellerId];
      if (a.leaderId !== null) {
        const winner = game.players[a.leaderId];
        winner.cash -= a.bid; // validateBid already confirmed winner.cash >= a.bid
        seller.cash += a.bid;
        notifyFloat(a.bid);
        pr.owner = winner.id;
        pr.houses = 0;
        pr.paidHouseCost = 0;
        // বন্ধককৃত সম্পত্তি বিক্রি হলেও বন্ধক অবস্থায় থাকে!
        winner.stats.propsBought += 1;
        notifySfx('buy');
        const label = kind === 'club' ? '🏛️ ক্লাব নিলাম' : '🔨 স্বেচ্ছা নিলাম';
        const mortNote = pr.mortgaged ? ' (বন্ধক বহাল)' : '';
        addLog(`${label}: ${winner.name} ₹${a.bid} দিয়ে ${seller.name}-এর ${tile.name} জিতলেন${mortNote}!`);
        notifyToast(`${winner.name} ₹${a.bid}-এ ${tile.name} কিনলেন!`);
        notifyVoice(`নিলামে ${winner.name} ${tile.name} জিতলেন`);
      } else {
        settleClubBuyout(tile, seller, pr);
      }

      if (kind === 'club') {
        game.phase = 'pausedDebt';
        processDebtQueue();
        return;
      }

      // স্বেচ্ছা নিলাম শেষে আগের স্ক্রিনে ফেরা
      if (a.resumePhase === 'gift' && game.pendingGift) {
        if (game.pendingGift.source === 'home' && game.pendingGift.tileId === tile.id) {
          game.pendingGift = null;
          game.phase = 'end';
        } else {
          const left = getGiftCandidates(game.pendingGift.pIdx, game.pendingGift.source, game.pendingGift.tileId)
            .filter((t) => game.props[t.id].houses < getMaxGiftLevel(game.pendingGift.pIdx, t));
          if (left.length === 0) { game.pendingGift = null; game.phase = 'end'; }
          else game.phase = 'gift';
        }
      } else {
        game.phase = a.resumePhase || 'end';
      }
      syncAll();
      maybeBotAct();
      return;
    }

    // মালিকবিহীন প্রপার্টির সাধারণ নিলাম
    if (a.leaderId !== null) {
      const winner = game.players[a.leaderId];
      pr.owner = winner.id;
      pr.houses = 0;
      pr.paidHouseCost = 0;
      winner.stats.propsBought += 1;
      winner.cash -= a.bid;
      notifyFloat(-a.bid);
      notifySfx('buy');
      addLog(`🔨 নিলামে ₹${a.bid} দিয়ে ${tile.name} জিতলেন ${winner.name}!`);
      notifyToast(`নিলাম জিতেছেন ${winner.name}: ${tile.name}!`);
      notifyVoice(`নিলামে ${winner.name} ${tile.name} জিতলেন`);
      if (!maybeStartGiftPhase(winner.id, 'auction', tile.id)) game.phase = 'end';
    } else {
      addLog(`নিলামে কেউ ${tile.name} কেনেননি।`);
      game.phase = 'end';
    }
    syncAll();
    maybeBotAct();
  }

  function maybeAuctionBot() {
    clearTimeout(botTimer);
    if (!game || game.phase !== 'auction' || !game.auction) return;
    if (mode === 'online' && role !== 'host') return;
    const a = game.auction;
    const bidderId = a.activeIds[a.idx];
    const p = game.players[bidderId];
    if (!p || !p.isBot) return;
    botTimer = setTimeout(() => {
      if (!game || game.phase !== 'auction' || !game.auction) return;
      const curA = game.auction;
      const tile = TILES[curA.tileId];
      const pr = game.props[tile.id];
      const valFactor = pr?.mortgaged ? 0.6 : (curA.kind === 'club' ? 1.05 : 1.1);
      const maxWilling = Math.min(p.cash - BOT_CASH_RESERVE, Math.floor(tile.price * valFactor));
      const nextBid = curA.leaderId === null ? curA.bid : curA.bid + 100;
      if (nextBid <= maxWilling && Math.random() < 0.78) hostAuctionBid(p.id, 100);
      else hostAuctionPass(p.id);
    }, 650);
  }

  function openSellPickerModal(pIdx) {
    if (!game || game.winner !== null || game.phase === 'auction') return;
    const p = game.players[pIdx];
    const owned = playerOwnedTiles(pIdx);
    el.sellPickerDesc.textContent = owned.length === 0
      ? 'বিক্রি করার মতো কোনো প্রপার্টি নেই।'
      : `${p.name}, কোন প্রপার্টি নিলামে তুলবেন? (কেউ না নিলে ক্লাব ৪০% দামে কিনে নেবে)`;
    el.sellPickerList.innerHTML = '';
    owned.forEach((t) => {
      const pr = game.props[t.id];
      const startP = auctionStartPrice(t, pr);
      const clubP = Math.floor(t.price * 0.4);
      const row = document.createElement('div');
      row.className = 'prop-row';
      row.style.borderLeftColor = GROUP_COLORS[t.group]?.hex || '#7b1b22';
      row.innerHTML = `
        <div class="prop-row-top">
          <img class="prop-thumb" src="${tileImgPath(t)}" alt="${t.name}" />
          <div>
            <div class="prop-title">${t.name}${pr.mortgaged ? ' (বন্ধককৃত)' : ''}</div>
            <div class="prop-sub">শুরু: ₹${startP} (${pr.mortgaged ? '২৫%' : '৫০%'}) · ক্লাব: ₹${clubP}</div>
          </div>
        </div>
        <button class="btn btn-sm btn-danger-soft" type="button">🔨 নিলামে বিক্রি করুন</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        if (mode === 'online' && role === 'guest') { el.sellPickerModal.classList.add('hidden'); sendHost({ type: 'voluntaryAuction', tileId: t.id }); }
        else hostStartVoluntaryAuction(pIdx, t.id);
      });
      el.sellPickerList.appendChild(row);
    });
    el.sellPickerModal.classList.remove('hidden');
  }

  // --- ট্রেড / বিনিময় সিস্টেম ---
  function openTradeModal() {
    if (!game || game.winner !== null) return;
    const meIdx = mode === 'online' ? myPeerIdx : game.turn;
    const others = game.players.filter((p) => p.id !== meIdx && !p.bankrupt);
    if (others.length === 0) { showToast('ট্রেড করার মতো অন্য খেলোয়াড় নেই।'); return; }
    el.tradeTarget.innerHTML = others.map((o) => `<option value="${o.id}">${o.name}${o.isBot ? ' 🤖' : ''} (₹${o.cash})</option>`).join('');
    el.tradeOfferCash.value = '0'; el.tradeWantCash.value = '0';
    populateTradeProps();
    el.tradeModal.classList.remove('hidden');
  }
  function populateTradeProps() {
    const meIdx = mode === 'online' ? myPeerIdx : game.turn;
    const themIdx = Number(el.tradeTarget.value);
    el.tradeMyTitle.textContent = `${game.players[meIdx].name} দেবেন`;
    el.tradeTheirTitle.textContent = `${game.players[themIdx].name} দেবেন`;
    const makeList = (pid, cls) => {
      const owned = TILES.filter((t) => isBuyable(t) && game.props[t.id].owner === pid && game.props[t.id].houses === 0);
      return owned.length === 0
        ? '<div class="prop-sub">কোনো প্রপার্টি নেই</div>'
        : owned.map((t) => `<label class="trade-check"><input type="checkbox" class="${cls}" value="${t.id}" /> ${t.name} (₹${t.price})</label>`).join('');
    };
    el.tradeMyProps.innerHTML = makeList(meIdx, 't-offer-cb');
    el.tradeTheirProps.innerHTML = makeList(themIdx, 't-want-cb');
  }
  el.tradeTarget.addEventListener('change', populateTradeProps);

  function hostReceiveTrade(trade) {
    const fromP = game.players[trade.fromId];
    const toP = game.players[trade.toId];
    if (!Number.isFinite(trade.offerCash) || !Number.isFinite(trade.wantCash) || trade.offerCash < 0 || trade.wantCash < 0) {
      showToast('অবৈধ টাকার পরিমাণ!'); return;
    }
    trade.offerCash = Math.floor(trade.offerCash);
    trade.wantCash = Math.floor(trade.wantCash);
    if (!fromP || !toP || fromP.cash < trade.offerCash || toP.cash < trade.wantCash) {
      showToast('পর্যাপ্ত নগদ টাকা নেই!'); return;
    }
    const isBadTile = (tid, expectOwner) => !Number.isInteger(tid) || tid < 0 || tid >= TILES.length || !isBuyable(TILES[tid]) || !game.props[tid] || game.props[tid].owner !== expectOwner || game.props[tid].houses > 0;
    const badOffer = (trade.offerProps || []).some((tid) => isBadTile(tid, trade.fromId));
    const badWant = (trade.wantProps || []).some((tid) => isBadTile(tid, trade.toId));
    if (badOffer || badWant) { showToast('আপগ্রেড করা বা অবৈধ প্রপার্টি ট্রেড করা যাবে না!'); return; }
    if (toP.isBot) {
      // বটের ন্যায্য মূল্যের হিসাব
      const valProps = (arr) => arr.reduce((s, id) => s + TILES[id].price, 0);
      const give = valProps(trade.wantProps) + trade.wantCash;
      const get = valProps(trade.offerProps) + trade.offerCash;
      if (get >= give * 0.95 && (give > 0 || get > 0)) {
        executeTrade(trade);
        showToast(`${toP.name} (AI) ট্রেড মেনে নিয়েছেন!`);
      } else {
        addLog(`${toP.name} ট্রেড প্রস্তাব প্রত্যাখ্যান করলেন।`);
        showToast(`${toP.name} (AI) ট্রেড বাতিল করেছেন।`);
        syncAll();
      }
      return;
    }
    game.pendingTrade = trade;
    syncAll();
  }

  function executeTrade(trade) {
    trade.offerProps.forEach((tid) => { game.props[tid].owner = trade.toId; });
    trade.wantProps.forEach((tid) => { game.props[tid].owner = trade.fromId; });
    if (trade.offerCash > 0) { changeCash(trade.fromId, -trade.offerCash, false); changeCash(trade.toId, trade.offerCash, false); }
    if (trade.wantCash > 0) { changeCash(trade.toId, -trade.wantCash, false); changeCash(trade.fromId, trade.wantCash, false); }
    notifySfx('buy');
    addLog(`🤝 ${game.players[trade.fromId].name} ও ${game.players[trade.toId].name}-এর মধ্যে ট্রেড সম্পন্ন হয়েছে!`);
    notifyToast('ট্রেড সম্পন্ন হয়েছে!');
    game.pendingTrade = null;
    syncAll();
  }

  function hostEndTurn() {
    if (!game || game.winner !== null || game.phase !== 'end') return;
    const cur = game.players[game.turn];
    if (game.doubles > 0 && !cur.inJail && !cur.bankrupt) {
      game.phase = 'roll'; addLog(`🎲 ডাবল! ${cur.name} আবার ছক্কা চালবেন।`); syncAll(); maybeBotAct(); return;
    }
    game.doubles = 0;
    game.startSalaryPaidThisTurn = false;
    game.bargainUsedThisTurn = false;
    const endedGame = markTurnFinishedAndAdvanceRound(cur.id);
    if (endedGame || game.winner !== null) return;
    let next = (game.turn + 1) % game.players.length;
    let safety = 0;
    while (game.players[next].bankrupt && safety < 5) { next = (next + 1) % game.players.length; safety++; }
    game.turn = next; game.phase = 'roll';
    addLog(`এখন ${game.players[next].name}-এর দান।`);
    syncAll(); maybeBotAct();
  }
  function hostJailPay() {
    if (!game || !game.players[game.turn].inJail) return;
    const p = game.players[game.turn];
    if (p.cash < JAIL_FINE) { notifyToast('পর্যাপ্ত টাকা নেই! প্রপার্টি বন্ধক দিন।', 2500, p.id); return; }
    p.inJail = false; p.jailTurns = 0;
    changeCash(p.id, -JAIL_FINE); game.clubPot += JAIL_FINE;
    notifySfx('pay'); addLog(`₹500 জরিমানা দিয়ে ${p.name} মুক্ত হলেন।`); syncAll();
  }
  function hostJailCard() {
    if (!game || !game.players[game.turn].inJail) return;
    const p = game.players[game.turn];
    if (p.jailCards <= 0) return;
    p.jailCards -= 1; p.inJail = false; p.jailTurns = 0;
    notifySfx('buy'); addLog(`মুক্তির কার্ড ব্যবহার করে ${p.name} বেরোলেন।`); syncAll();
  }
  function hostBuildHouse(pIdx, tileId) {
    if (!Number.isInteger(tileId) || tileId < 0 || tileId >= TILES.length) return;
    const tile = TILES[tileId], pr = game.props[tileId], p = game.players[pIdx];
    if (!tile || tile.type !== 'city' || !pr || pr.owner !== pIdx || pr.mortgaged) return;
    if (!ownsFullGroup(pIdx, tile.group)) { notifyToast('একই রঙের সব শহর থাকতে হবে!', 2500, pIdx); return; }
    if (pr.houses >= 4) return;
    if (p.cash < tile.houseCost) { notifyToast('পর্যাপ্ত টাকা নেই!', 2500, pIdx); return; }
    const prevCost = typeof pr.paidHouseCost === 'number' ? pr.paidHouseCost : pr.houses * tile.houseCost;
    changeCash(pIdx, -tile.houseCost); pr.houses += 1; pr.paidHouseCost = prevCost + tile.houseCost;
    notifySfx('buy'); haptic(30); if (pr.houses === 4) notifyConfetti(45);
    addLog(`🏗️ ${p.name} ${tile.name}-এ ${pr.houses === 4 ? 'হোটেল' : `${pr.houses} নম্বর বাড়ি`} তৈরি করলেন!`);
    syncAll(); if (mode !== 'online' || pIdx === myPeerIdx) renderPropsModal();
  }
  function hostToggleMortgage(pIdx, tileId) {
    if (!Number.isInteger(tileId) || tileId < 0 || tileId >= TILES.length) return;
    const tile = TILES[tileId], pr = game.props[tileId], p = game.players[pIdx];
    if (!tile || !pr || pr.owner !== pIdx) return;
    if (!pr.mortgaged) {
      const amt = Math.floor(tile.price * 0.5);
      pr.mortgaged = true; pr.houses = 0; pr.paidHouseCost = 0; changeCash(pIdx, amt);
      addLog(`🏦 ${p.name} ${tile.name} বন্ধক দিয়ে ₹${amt} তুললেন।`);
    } else {
      const cost = Math.ceil(tile.price * 0.55);
      if (p.cash < cost) { notifyToast(`বন্ধক তুলতে ₹${cost} লাগবে!`, 2500, pIdx); return; }
      pr.mortgaged = false; changeCash(pIdx, -cost);
      addLog(`✅ ${p.name} ₹${cost} দিয়ে ${tile.name} মুক্ত করলেন।`);
    }
    syncAll(); if (mode !== 'online' || pIdx === myPeerIdx) renderPropsModal();
  }

  function maybeBotAct() {
    clearTimeout(botTimer);
    if (!game || game.winner !== null || (mode === 'online' && role !== 'host')) return;
    // কেনার উপহার (বিশেষ করে নিলামে জিতলে winner != game.turn হতে পারে!)
    if (game.phase === 'gift' && game.pendingGift) {
      const gPlayer = game.players[game.pendingGift.pIdx];
      if (!gPlayer || !gPlayer.isBot || gPlayer.bankrupt) return;
      botTimer = setTimeout(() => {
        if (!game || game.phase !== 'gift' || !game.pendingGift) return;
        const pg = game.pendingGift;
        const bp = game.players[pg.pIdx];
        const choices = getGiftCandidates(pg.pIdx, pg.source, pg.tileId)
          .filter((t) => game.props[t.id].houses < getMaxGiftLevel(pg.pIdx, t) && (bp.cash - getGiftUpgradeCost(t)) >= BOT_CASH_RESERVE);
        if (choices.length > 0) {
          choices.sort((a, b) => {
            const hA = game.props[a.id].houses;
            const hB = game.props[b.id].houses;
            const gainA = (estimateLevelRent(a, pg.pIdx, hA + 1) - estimateLevelRent(a, pg.pIdx, hA)) / Math.max(1, getGiftUpgradeCost(a));
            const gainB = (estimateLevelRent(b, pg.pIdx, hB + 1) - estimateLevelRent(b, pg.pIdx, hB)) / Math.max(1, getGiftUpgradeCost(b));
            return gainB - gainA;
          });
          hostGiftUpgrade(pg.pIdx, choices[0].id);
        } else {
          hostGiftSkip(pg.pIdx);
        }
      }, 750);
      return;
    }
    const p = game.players[game.turn];
    if (!p.isBot || p.bankrupt) return;
    botTimer = setTimeout(() => {
      if (!game || game.winner !== null) return;
      if (game.phase === 'roll') {
        if (game.features?.mahajonLoan && p.loan === 0 && p.cash < 1500) hostBorrowLoan(p.id);
        else if (game.features?.mahajonLoan && p.loan > 0 && p.cash - LOAN_AMOUNT >= BOT_CASH_RESERVE) hostRepayLoan(p.id);
        if (p.inJail && p.jailCards > 0) hostJailCard();
        else if (p.inJail && p.cash - JAIL_FINE >= BOT_CASH_RESERVE) hostJailPay();
        // বট প্রতিপক্ষের (দলের সঙ্গী নয়!) সবচেয়ে দামি শহরে শহর লক ব্যবহার করবে
        if (hasPowerCard(p, 'cityLock')) {
          const targets = TILES.filter((t) => t.type === 'city' && game.props[t.id].owner !== null && game.props[t.id].owner !== p.id && !isTeammate(p.id, game.props[t.id].owner) && !isCityLocked(t));
          if (targets.length > 0) {
            targets.sort((a, b) => calcRent(b, game.props[b.id], 7) - calcRent(a, game.props[a.id], 7));
            if (calcRent(targets[0], game.props[targets[0].id], 7) >= 400) hostUseCityLock(p.id, targets[0].id);
          }
        }
        hostRollDice();
      } else if (game.phase === 'premove' && game.pendingMove) {
        const dest = (p.pos + game.pendingMove.d1 + game.pendingMove.d2) % TILES.length;
        const t = TILES[dest];
        const badRent = isBuyable(t) && game.props[t.id].owner !== null && game.props[t.id].owner !== p.id && calcRent(t, game.props[t.id], game.pendingMove.d1 + game.pendingMove.d2) >= 500;
        if (t.type === 'gotojail' || badRent) hostRerollWithCard();
        else hostProceedMove();
      } else if (game.phase === 'rent' && game.pendingRent) {
        const pr = game.pendingRent;
        if (hasPowerCard(p, 'rentFree') && (pr.finalRent >= 600 || p.cash - pr.finalRent < BOT_CASH_RESERVE)) hostRentWaive(p.id);
        else if (game.features?.daradari && !pr.bargained && !game.bargainUsedThisTurn && pr.finalRent >= 500) hostRentBargain(p.id);
        else hostRentPay(p.id);
      } else if (game.phase === 'clubLottery' && game.pendingLottery) {
        if (!game.pendingLottery.played && p.cash - LOTTERY_BET >= BOT_CASH_RESERVE && p.cash >= 5000 && Math.random() < 0.45) hostLotteryPlay(p.id);
        else hostLotteryClose(p.id);
      } else if (game.phase === 'buy') {
        const tile = TILES[game.pendingTileId];
        hostBuyDecision(tile && p.cash - effectiveBuyPrice(p.id, tile) >= BOT_CASH_RESERVE);
      } else if (game.phase === 'card') hostApplyCard();
      else if (game.phase === 'end') hostEndTurn();
    }, 850);
  }

  // --- মডাল ---
  function rentTableHTML(tile, currentHouses = -1, compact = false) {
    let rows = '';
    let subNote = '';
    if (tile.type === 'city') {
      const labels = ['খালি জমি', '১ বাড়ি 🏠', '২ বাড়ি 🏠🏠', '৩ বাড়ি 🏠🏠🏠', 'হোটেল 🏨'];
      rows = labels.map((lbl, idx) => `<tr class="${currentHouses === idx ? 'current-lvl' : ''}"><td>${lbl}</td><td>₹${tile.rents[idx].toLocaleString('en-IN')}</td></tr>`).join('');
      subNote = `বাড়ি: ₹${tile.houseCost}`;
    } else if (tile.type === 'rail') {
      subNote = `আপগ্রেড: ₹${Math.floor(tile.price * 0.2)}/স্তর`;
      rows = `
        <tr class="${currentHouses === 0 ? 'current-lvl' : ''}"><td>সাধারণ (১টি / ২টি)</td><td>₹300 / ₹650</td></tr>
        <tr class="${currentHouses === 1 ? 'current-lvl' : ''}"><td>★ স্তর ১ (১.৫×)</td><td>₹450 / ₹975</td></tr>
        <tr class="${currentHouses === 2 ? 'current-lvl' : ''}"><td>★★ স্তর ২ (২×)</td><td>₹600 / ₹1,300</td></tr>`;
    } else if (tile.type === 'air') {
      subNote = `আপগ্রেড: ₹${Math.floor(tile.price * 0.2)}/স্তর`;
      rows = `
        <tr class="${currentHouses === 0 ? 'current-lvl' : ''}"><td>সাধারণ</td><td>₹400</td></tr>
        <tr class="${currentHouses === 1 ? 'current-lvl' : ''}"><td>★ স্তর ১ (১.৫×)</td><td>₹600</td></tr>
        <tr class="${currentHouses === 2 ? 'current-lvl' : ''}"><td>★★ স্তর ২ (২×)</td><td>₹800</td></tr>`;
    } else if (tile.type === 'utility') {
      subNote = `আপগ্রেড: ₹${Math.floor(tile.price * 0.2)}/স্তর`;
      rows = `
        <tr class="${currentHouses === 0 ? 'current-lvl' : ''}"><td>সাধারণ (১টি / ২টি)</td><td>ছক্কা × ৬০ / ১২০</td></tr>
        <tr class="${currentHouses === 1 ? 'current-lvl' : ''}"><td>★ স্তর ১ (১.৫×)</td><td>ছক্কা × ৯০ / ১৮০</td></tr>
        <tr class="${currentHouses === 2 ? 'current-lvl' : ''}"><td>★★ স্তর ২ (২×)</td><td>ছক্কা × ১২০ / ২৪০</td></tr>`;
    } else {
      return '';
    }
    const wrapCls = compact ? 'prop-rent-mini' : '';
    return `<div class="${wrapCls}">
      <div class="rent-table-title"><span>অন্যরা এলে ভাড়া দেবে</span><small style="opacity:0.82">${subNote}</small></div>
      <table class="rent-table">
        <thead><tr><th>স্তর</th><th>ভাড়া</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }
  function getBuildDisabledReason(pIdx, tile, pr) {
    if (!tile || tile.type !== 'city') return '';
    if (pr.mortgaged) return 'বন্ধক থাকায় বাড়ি বানানো যাবে না';
    if (pr.houses >= 4) return 'সর্বোচ্চ হোটেল তৈরি হয়ে গেছে';
    if (!ownsFullGroup(pIdx, tile.group)) {
      const siblings = TILES.filter((t) => t.group === tile.group && t.id !== tile.id);
      const missing = siblings.filter((t) => game.props[t.id].owner !== pIdx).map((t) => t.name);
      if (missing.length > 0) return `বাড়ি বানাতে ${missing.join(' ও ')}ও কিনতে হবে`;
      const mortSibs = siblings.filter((t) => game.props[t.id].owner === pIdx && game.props[t.id].mortgaged).map((t) => t.name);
      if (mortSibs.length > 0) return `বাড়ি বানাতে ${mortSibs.join(' ও ')} বন্ধক থেকে মুক্ত করতে হবে`;
    }
    const p = game.players[pIdx];
    if (p && p.cash < tile.houseCost) return `বাড়ি বানাতে আরো ₹${(tile.houseCost - p.cash).toLocaleString('en-IN')} টাকা লাগবে`;
    return '';
  }
  function deedDetailsHTML(tile) {
    if (isBuyable(tile)) {
      return `<div style="margin-bottom:4px">দাম: <strong>₹${tile.price.toLocaleString('en-IN')}</strong></div>${rentTableHTML(tile)}`;
    }
    if (tile.type === 'tax') {
      return `<div><strong>সম্পদ অনুযায়ী কর (প্রপার্টি বেশি হলে কর বেশি):</strong></div>
        <div>মূল কর: ₹${tile.baseTax}</div>
        <div>প্রতি প্রপার্টি: +₹${tile.perProp}</div>
        <div>প্রতি বাড়ি/হোটেল: +₹${tile.perHouse}</div>`;
    }
    return `<div>${tile.state}</div>`;
  }
  function showBuyModal(tile) {
    const color = tile.group ? GROUP_COLORS[tile.group].hex : '#7b1b22';
    const buyerIdx = mode === 'online' ? myPeerIdx : game.turn;
    el.buyArt.src = tileImgPath(tile);
    el.buyRibbon.style.borderBottomColor = color;
    el.buyHeader.textContent = tile.name; el.buyState.textContent = tile.state;
    el.btnBuyYes.disabled = game.players[buyerIdx].cash < tile.price;
    el.btnBuyYes.textContent = 'কিনে নিন';
    el.buyDetails.innerHTML = `<div style="margin-bottom:4px">দাম: <strong>₹${tile.price.toLocaleString('en-IN')}</strong></div>${rentTableHTML(tile)}`;
    el.buyModal.classList.remove('hidden');
  }
  function openInspectSheet(tile) {
    if (!game) return;
    const color = tile.group ? GROUP_COLORS[tile.group].hex : '#7b1b22';
    el.inspectArt.src = tileImgPath(tile);
    el.inspectRibbon.style.borderBottomColor = color;
    el.inspectHeader.textContent = tile.name; el.inspectState.textContent = tile.state;
    let extra = '';
    if (isBuyable(tile)) {
      const pr = game.props[tile.id];
      const statuses = [];
      if (isTileBandh(tile)) statuses.push('<strong style="color:#c62828">🚫 বন্ধ (ভাড়া ₹0)</strong>');
      else if (isCityLocked(tile)) statuses.push(`<strong style="color:#37474f">🔒 লক (${toBnNum(game.lockedCities[tile.id])} রা. ভাড়া ₹0)</strong>`);
      else if (isTilePujo(tile)) statuses.push('<strong style="color:#d96200">🪔 পুজো অফার (২× ভাড়া)</strong>');
      if (isOwnerJailFrozen(pr)) statuses.push('<strong>⛓️ মালিক জেলে — ভাড়া বন্ধ</strong>');
      extra = `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed #d5c197">মালিক: <strong>${pr.owner === null ? 'মালিকবিহীন' : `${game.players[pr.owner].name}${pr.mortgaged ? ' (বন্ধককৃত)' : ''}`}</strong>${statuses.length ? `<div style="margin-top:3px">${statuses.join(' · ')}</div>` : ''}</div>`;
    }
    el.inspectDetails.innerHTML = deedDetailsHTML(tile) + extra;
    el.inspectModal.classList.remove('hidden');
  }
  function showCardModal(pc) {
    el.cardBadge.textContent = pc.kind; el.cardEmoji.textContent = pc.card.emoji; el.cardText.textContent = pc.card.text;
    el.cardModal.classList.remove('hidden');
  }
  function currentRentBadgeText(tile, pr) {
    if (pr.mortgaged) return '₹0';
    if (isTileBandh(tile) || isCityLocked(tile) || isOwnerJailFrozen(pr)) return '₹0';
    const mult = isTilePujo(tile) ? 2 : 1;
    if (tile.type === 'utility') {
      const cnt = TILES.filter((t) => t.type === 'utility' && game.props[t.id].owner === pr.owner).length || 1;
      const baseM = Math.round((cnt >= 2 ? 120 : 60) * upgradeRentMultiplier(tile, pr.houses || 0) * mult);
      return `×${toBnNum(baseM)}`;
    }
    const r = Math.round(estimateLevelRent(tile, pr.owner, pr.houses || 0) * mult);
    return `₹${r.toLocaleString('en-IN')}`;
  }
  function renderPropAccordionHTML(tile, pr, pIdx) {
    const color = tile.group ? GROUP_COLORS[tile.group].hex : '#5b3b29';
    const reason = tile.type === 'city' ? getBuildDisabledReason(pIdx, tile, pr) : '';
    const canBuild = tile.type === 'city' && !reason;
    const isOpen = expandedPropId === tile.id;
    const lvlShort = pr.mortgaged
      ? 'বন্ধককৃত'
      : (tile.type === 'city'
          ? (pr.houses >= 4 ? '🏨 হোটেল' : (pr.houses > 0 ? `${toBnNum(pr.houses)} বাড়ি` : 'খালি জমি'))
          : (pr.houses >= 2 ? '★★ স্তর ২' : (pr.houses === 1 ? '★ স্তর ১' : 'সাধারণ')));
    const upTag = canBuild ? '<span class="up-dot">আপগ্রেড</span>' : '';
    const bodyHtml = isOpen
      ? `<div class="prop-acc-body">
          ${rentTableHTML(tile, pr.mortgaged ? -1 : pr.houses, true)}
          <div class="prop-actions">
            ${tile.type === 'city' ? `<div class="build-col"><button class="btn btn-sm btn-gold" data-act="build" data-tid="${tile.id}" ${canBuild ? '' : 'disabled'}>${pr.houses === 3 ? 'হোটেল' : 'বাড়ি'} (₹${tile.houseCost})</button>${reason ? `<div class="build-reason">${reason}</div>` : ''}</div>` : ''}
            <button class="btn btn-sm btn-outline" data-act="mort" data-tid="${tile.id}">${pr.mortgaged ? `মুক্ত করুন (₹${Math.ceil(tile.price * 0.55)})` : `বন্ধক (+₹${Math.floor(tile.price * 0.5)})`}</button>
            ${game.phase !== 'auction' && game.phase !== 'clubSell' && (!game.debtQueue || game.debtQueue.length === 0) ? `<button class="btn btn-sm btn-danger-soft" data-act="sell" data-tid="${tile.id}">নিলামে বিক্রি</button>` : ''}
          </div>
        </div>`
      : '';
    return `<div class="prop-acc${canBuild ? ' can-upgrade' : ''}${pr.mortgaged ? ' is-mort' : ''}${isOpen ? ' open' : ''}" style="border-left-color:${color}" data-tid="${tile.id}">
      <button class="prop-acc-head" type="button" data-acc-tid="${tile.id}" aria-expanded="${isOpen ? 'true' : 'false'}">
        <img class="prop-acc-icon" src="${tileIconPath(tile)}" alt="" loading="lazy" />
        <div class="prop-acc-main">
          <div class="prop-acc-name">${tile.name}</div>
          <div class="prop-acc-meta"><span>${lvlShort}${tile.type === 'city' ? ` · ${tile.state}` : ''}</span>${upTag}</div>
        </div>
        <div class="prop-acc-rent">${currentRentBadgeText(tile, pr)}</div>
        <span class="prop-acc-chev" aria-hidden="true">▾</span>
      </button>
      ${bodyHtml}
    </div>`;
  }
  function renderPropsModal(force = false) {
    if (!game) return;
    if (!force && propsScrolling) { propsRenderDeferred = true; return; }
    propsRenderDeferred = false;
    const prevScroll = el.propsList.scrollTop;
    const pIdx = mode === 'online' ? myPeerIdx : game.turn;
    const p = game.players[pIdx];
    const allOwned = playerOwnedTiles(pIdx);
    const filtered = allOwned.filter((t) => {
      const pr = game.props[t.id];
      if (propsActiveTab === 'city') return t.type === 'city';
      if (propsActiveTab === 'other') return t.type !== 'city';
      if (propsActiveTab === 'mort') return Boolean(pr.mortgaged);
      return true;
    });
    if (expandedPropId !== null && !filtered.some((t) => t.id === expandedPropId)) expandedPropId = null;

    el.propsOwnerLine.textContent = `${p.name} — নগদ: ₹${toBnNum(p.cash.toLocaleString('en-IN'))}`;
    if (el.propsCountPill) el.propsCountPill.textContent = `${toBnNum(filtered.length)}টি`;

    if (filtered.length === 0) {
      const emptyMsg = propsActiveTab === 'mort'
        ? 'কোনো প্রপার্টি বন্ধক নেই।'
        : (propsActiveTab === 'other' ? 'কোনো রেল/বিমান/ইউটিলিটি কেনা হয়নি।' : (propsActiveTab === 'city' ? 'কোনো শহর কেনা হয়নি।' : 'এখনো কোনো প্রপার্টি কেনা হয়নি।'));
      el.propsList.innerHTML = `<div class="modal-sub" style="text-align:center;padding:18px 8px">${emptyMsg}</div>`;
      return;
    }

    const upgradeable = [];
    const citiesByState = new Map();
    const others = [];
    filtered.forEach((tile) => {
      const pr = game.props[tile.id];
      if (tile.type === 'city' && !getBuildDisabledReason(pIdx, tile, pr)) {
        upgradeable.push(tile);
      } else if (tile.type === 'city') {
        const list = citiesByState.get(tile.state) || [];
        list.push(tile);
        citiesByState.set(tile.state, list);
      } else {
        others.push(tile);
      }
    });

    const parts = [];
    if (upgradeable.length > 0) {
      parts.push(`<div class="state-group-head"><span>⭐ আপগ্রেড করা যাবে</span><span>${toBnNum(upgradeable.length)}টি</span></div>`);
      upgradeable.forEach((t) => parts.push(renderPropAccordionHTML(t, game.props[t.id], pIdx)));
    }
    const sortedStates = [...citiesByState.keys()].sort((a, b) => a.localeCompare(b, 'bn'));
    sortedStates.forEach((st) => {
      const list = citiesByState.get(st);
      parts.push(`<div class="state-group-head"><span>📍 ${st}</span><span>${toBnNum(list.length)}টি</span></div>`);
      list.forEach((t) => parts.push(renderPropAccordionHTML(t, game.props[t.id], pIdx)));
    });
    if (others.length > 0) {
      parts.push(`<div class="state-group-head"><span>🚉 রেল / বিমান / ইউটিলিটি</span><span>${toBnNum(others.length)}টি</span></div>`);
      others.forEach((t) => parts.push(renderPropAccordionHTML(t, game.props[t.id], pIdx)));
    }

    el.propsList.innerHTML = parts.join('');
    el.propsList.scrollTop = prevScroll;
  }
  function renderClubSellModal() {
    if (!game || game.phase !== 'clubSell' || !game.pendingClubSell) {
      el.clubSellModal?.classList.add('hidden');
      return;
    }
    const cs = game.pendingClubSell;
    const seller = game.players[cs.debtorId];
    if (!seller || seller.isBot || (mode === 'online' && cs.debtorId !== myPeerIdx)) {
      el.clubSellModal?.classList.add('hidden');
      return;
    }
    const owned = playerOwnedTiles(cs.debtorId);
    const shortfall = Math.max(0, cs.amountDue - seller.cash);
    el.clubSellDesc.textContent = `${seller.name}, "${cs.reason}" বাবদ ₹${cs.amountDue.toLocaleString('en-IN')} দিতে আরো ₹${shortfall.toLocaleString('en-IN')} লাগবে (হাতে নগদ ₹${seller.cash.toLocaleString('en-IN')})।`;
    el.clubSellList.innerHTML = owned.map((t) => {
      const pr = game.props[t.id];
      const payout = clubSellPayout(t, pr);
      const upCost = getPropPaidUpgradeCost(t, pr);
      const note = pr.mortgaged
        ? `বন্ধককৃত: মূল ₹${t.price} − বন্ধক ₹${Math.floor(t.price * 0.5)}`
        : (upCost > 0 ? `মূল ₹${t.price} + আপগ্রেড ₹${upCost}` : `পূর্ণ মূল দাম ₹${t.price}`);
      return `<div class="prop-row" style="border-left-color:${GROUP_COLORS[t.group]?.hex || '#7b1b22'}">
        <div class="prop-row-top">
          <img class="prop-thumb" src="${tileImgPath(t)}" alt="${t.name}" />
          <div>
            <div class="prop-title">${t.name}${pr.mortgaged ? ' (বন্ধককৃত)' : ''}</div>
            <div class="prop-sub">${note} → পাবেন <strong>₹${payout.toLocaleString('en-IN')}</strong></div>
          </div>
        </div>
        <button class="btn btn-sm btn-gold" type="button" data-cs-tid="${t.id}">🏛️ ক্লাবে বিক্রি (+₹${payout.toLocaleString('en-IN')})</button>
      </div>`;
    }).join('');
    el.clubSellModal?.classList.remove('hidden');
  }

  // --- রেন্ডারিং ---
  function render() {
    if (!game) return;
    const cur = game.players[game.turn];
    const control = isMyControl();

    el.clubPot.textContent = `₹${toBnNum(game.clubPot.toLocaleString('en-IN'))}`;
    el.roundPill.textContent = game.features?.quickMode
      ? `রা. ${toBnNum(game.round)}/${toBnNum(QUICK_MODE_ROUNDS)}`
      : `রা. ${toBnNum(game.round)}`;
    el.roundPill.classList.remove('hidden');

    // সেন্টার ফিচার্ড প্রপার্টি পোস্টকার্ড (ডিফ ক্যাশ সহ!)
    const fTile = cur.pos === 0 ? TILES[35] : TILES[cur.pos];
    if (fTile && el.fcHeader) {
      const fPr = isBuyable(fTile) ? game.props[fTile.id] : null;
      const fRent = isBuyable(fTile)
        ? Math.round(
            (fTile.type === 'utility'
              ? 7 * (fPr.owner !== null && TILES.filter((t) => t.type === 'utility' && game.props[t.id].owner === fPr.owner).length >= 2 ? 120 : 60) * upgradeRentMultiplier(fTile, fPr.houses || 0)
              : estimateLevelRent(fTile, fPr.owner, fPr.houses || 0))
            * (isMissionBoostTile(fTile, fPr) ? 1.5 : 1)
          )
        : 0;
      const nextFcSig = `${fTile.id}|${fPr?.owner ?? -1}|${fPr?.houses ?? 0}|${fRent}`;
      if (nextFcSig !== fcSig) {
        fcSig = nextFcSig;
        el.fcHeader.textContent = fTile.name;
        el.fcHeader.style.background = fTile.group
          ? `linear-gradient(180deg, ${GROUP_COLORS[fTile.group].hex}, ${GROUP_COLORS[fTile.group].hex}dd)`
          : 'linear-gradient(180deg, #b8332e, #851d1a)';
        el.fcArt.src = tileImgPath(fTile);
        if (isBuyable(fTile)) {
          el.fcPrice.textContent = `মূল্য: ₹${toBnNum(fTile.price.toLocaleString('en-IN'))}`;
          el.fcRent.textContent = `ভাড়া: ₹${toBnNum(fRent.toLocaleString('en-IN'))}`;
        } else {
          el.fcPrice.textContent = fTile.state;
          el.fcRent.textContent = '';
        }
      }
    }

    const evChips = [];
    if (game.features?.pujoOffer && game.pujoOffer) {
      const pt = TILES[game.pujoOffer.tileId];
      evChips.push(`<span class="ev-banner pujo">🪔 পুজো ২×: ${pt?.name || ''} (${toBnNum(game.pujoOffer.roundsLeft)} রা.)</span>`);
    }
    if (game.features?.bandh && game.bandh) {
      evChips.push(`<span class="ev-banner bandh">🚫 বন্ধ: ${game.bandh.state} (${toBnNum(game.bandh.roundsLeft)} রা.)</span>`);
    }
    const nextEvSig = evChips.join('|');
    if (nextEvSig !== evBannerSig) { evBannerSig = nextEvSig; el.eventBanners.innerHTML = evChips.join(''); }

    el.turnBanner.textContent = `কার দান: ${cur.name}${cur.inJail ? ' (জেলে)' : ''}`;
    const nextDiceSig = `${game.dice[0]}:${game.dice[1]}`;
    if (nextDiceSig !== diceSig) { diceSig = nextDiceSig; drawDie(el.die1, game.dice[0]); drawDie(el.die2, game.dice[1]); }
    updateTimerPill();

    el.btnRoll.classList.toggle('hidden', game.phase !== 'roll' || game.winner !== null);
    el.btnRoll.disabled = !control || busy;
    el.btnEndTurn.classList.toggle('hidden', game.phase !== 'end' || game.winner !== null);
    el.btnEndTurn.disabled = !control;
    el.btnJailPay.classList.toggle('hidden', !(game.phase === 'roll' && cur.inJail && control));
    el.btnJailCard.classList.toggle('hidden', !(game.phase === 'roll' && cur.inJail && cur.jailCards > 0 && control));

    const setDockLabel = (txt) => {
      if (el.dockPrimaryLabel) el.dockPrimaryLabel.textContent = txt;
      else el.dockPrimary.textContent = txt;
    };
    if (game.phase === 'end' && game.winner === null) { setDockLabel('দান শেষ'); el.dockPrimary.disabled = !control; }
    else if (game.phase === 'roll' && game.winner === null) { setDockLabel(cur.isBot ? `${cur.name}…` : 'ছক্কা চালো'); el.dockPrimary.disabled = !control || busy; }
    else { setDockLabel('অপেক্ষা…'); el.dockPrimary.disabled = true; }
    el.mobileJailBar.classList.toggle('hidden', !(game.phase === 'roll' && cur.inJail && control));
    el.mJailCard.classList.toggle('hidden', cur.jailCards <= 0);

    el.btnPowerCards.classList.toggle('hidden', !game.features?.powerCards);
    el.btnExtraPanel.classList.toggle('hidden', !game.features?.mahajonLoan);
    const activeMissionCount = game.features?.secretMission ? (game.clubMissions?.active?.length || 0) : 0;
    el.btnClubMissions?.classList.toggle('hidden', !game.features?.secretMission);
    el.btnMenuMissions?.classList.toggle('hidden', !game.features?.secretMission);
    if (el.missionBadge) {
      el.missionBadge.textContent = toBnNum(activeMissionCount);
      el.missionBadge.classList.toggle('hidden', activeMissionCount === 0);
    }
    if (el.menuMissionCount) el.menuMissionCount.textContent = toBnNum(activeMissionCount);
    const myCardHolder = game.players[mode === 'online' ? myPeerIdx : game.turn];
    const pCardCount = (myCardHolder?.powerCards || []).length;
    el.powerBadge.textContent = toBnNum(pCardCount);
    if (el.topMenuBadge) {
      el.topMenuBadge.textContent = toBnNum(pCardCount);
      el.topMenuBadge.classList.toggle('hidden', !game.features?.powerCards || pCardCount === 0);
    }

    // কেনার মডাল (স্বেচ্ছা নিলাম শেষে ফিরে এলে বা রিজিউমে স্বয়ংক্রিয়ভাবে দেখায়)
    if (game.phase === 'buy' && game.pendingTileId !== null && !cur.isBot && (mode === 'local' || game.turn === myPeerIdx)) {
      const bTile = TILES[game.pendingTileId];
      if (bTile) {
        showBuyModal(bTile);
        el.btnBuySell?.classList.toggle('hidden', !(cur.cash < effectiveBuyPrice(cur.id, bTile) && playerOwnedTiles(cur.id).length > 0));
      }
    } else el.buyModal.classList.add('hidden');

    // কার্ড মডাল (শুধু সংশ্লিষ্ট খেলোয়াড়কে)
    if (game.phase === 'card' && pendingCard && (mode === 'local' || pendingCard.pIdx === myPeerIdx) && !game.players[pendingCard.pIdx]?.isBot) {
      showCardModal(pendingCard);
    } else if (game.phase !== 'card') {
      el.cardModal.classList.add('hidden');
    }

    // ক্লাবে সরাসরি বিক্রি মডাল (কর / মেরামত / অন্যান্য চার্জ)
    renderClubSellModal();

    // কেনার উপহার / ঘরে ফেরা আপগ্রেড শিট
    if (game.phase === 'gift' && game.pendingGift && (mode === 'local' || game.pendingGift.pIdx === myPeerIdx) && !game.players[game.pendingGift.pIdx]?.isBot) {
      const pg = game.pendingGift;
      const gp = game.players[pg.pIdx];
      const focusTile = TILES[pg.tileId];
      el.giftTitle.textContent = pg.source === 'home' ? '🏡 ঘরে ফেরা!' : '🎁 কেনার উপহার!';
      el.giftDesc.textContent = pg.source === 'home'
        ? `${gp.name}, নিজের ${focusTile.type === 'city' ? 'শহর' : 'প্রপার্টি'} ${focusTile.name}-এ আসায় ১ স্তর আপগ্রেড করতে পারেন! (নগদ: ₹${gp.cash.toLocaleString('en-IN')})`
        : `${gp.name}, ${focusTile.name} কেনার উপহার! যে কোনো ১টি প্রপার্টি ১ স্তর আপগ্রেড করুন। (নগদ: ₹${gp.cash.toLocaleString('en-IN')})`;
      const candidates = getGiftCandidates(pg.pIdx, pg.source, pg.tileId);
      el.giftList.innerHTML = '';
      candidates.forEach((t) => {
        const pr = game.props[t.id];
        const maxLvl = getMaxGiftLevel(pg.pIdx, t);
        const cost = getGiftUpgradeCost(t);
        let reason = '';
        if (pr.houses >= maxLvl) {
          reason = t.type !== 'city'
            ? 'সর্বোচ্চ ২ স্তর আপগ্রেড হয়ে গেছে'
            : (maxLvl === 2 ? '৩য় বাড়ি ও হোটেলের জন্য পুরো রঙের গ্রুপ লাগবে' : 'সর্বোচ্চ হোটেল তৈরি হয়ে গেছে');
        } else if (gp.cash < cost) {
          reason = `আরো ₹${(cost - gp.cash).toLocaleString('en-IN')} টাকা লাগবে`;
        }
        const tag = t.id === pg.tileId
          ? (pg.source === 'home' ? '<span class="gift-tag home-tag">ঘরে ফেরা</span>' : '<span class="gift-tag">নতুন কেনা</span>')
          : '';
        const rentLine = rentUpgradePreview(t, pg.pIdx, pr.houses);
        const btnCostHtml = t.type === 'city'
          ? `<span class="gift-cost-strike">₹${t.houseCost}</span>₹${cost}`
          : `₹${cost} · ২০%`;
        const row = document.createElement('div');
        row.className = 'prop-row';
        row.style.borderLeftColor = GROUP_COLORS[t.group]?.hex || '#7b1b22';
        row.innerHTML = `
          <div class="prop-row-top">
            <img class="prop-thumb" src="${tileImgPath(t)}" alt="${t.name}" />
            <div>
              <div class="prop-title">${t.name}${tag}</div>
              <div class="prop-sub">${propLevelLabel(t, pr.houses)} · ${rentLine}</div>
            </div>
          </div>
          <div class="build-col">
            <button class="btn btn-sm btn-gold" data-gtid="${t.id}" ${reason ? 'disabled' : ''}>+১ আপগ্রেড (${btnCostHtml})</button>
            ${reason ? `<div class="build-reason">${reason}</div>` : ''}
          </div>`;
        const btn = row.querySelector('button');
        btn.addEventListener('click', () => {
          if (mode === 'online' && role === 'guest') sendHost({ type: 'giftUpgrade', tileId: t.id });
          else hostGiftUpgrade(pg.pIdx, t.id);
        });
        el.giftList.appendChild(row);
      });
      const anyShort = candidates.some((t) => game.props[t.id].houses < getMaxGiftLevel(pg.pIdx, t) && gp.cash < getGiftUpgradeCost(t));
      el.btnGiftSell?.classList.toggle('hidden', !(anyShort && playerOwnedTiles(pg.pIdx).length > 0));
      el.giftModal.classList.remove('hidden');
    } else el.giftModal.classList.add('hidden');

    // প্রাক-চলন (আবার ডাইস) মডাল
    if (game.phase === 'premove' && game.pendingMove && (mode === 'local' || game.pendingMove.pIdx === myPeerIdx) && !cur.isBot) {
      const pm = game.pendingMove;
      const destTile = TILES[(cur.pos + pm.d1 + pm.d2) % TILES.length];
      el.premoveDesc.textContent = `${cur.name} ছক্কায় ${toBnNum(pm.d1)} + ${toBnNum(pm.d2)} = ${toBnNum(pm.d1 + pm.d2)} পেয়েছেন (গন্তব্য: ${destTile.name})। এগোবেন নাকি "আবার ডাইস" কার্ড ব্যবহার করবেন?`;
      el.premoveModal.classList.remove('hidden');
    } else el.premoveModal.classList.add('hidden');

    // ভাড়া / দরাদরি / ভাড়া মাফ মডাল
    if (game.phase === 'rent' && game.pendingRent && (mode === 'local' || game.pendingRent.payerId === myPeerIdx) && !cur.isBot) {
      const pr = game.pendingRent, tile = TILES[pr.tileId], ownerP = game.players[pr.ownerId], payerP = game.players[pr.payerId];
      el.rentArt.src = tileImgPath(tile);
      el.rentRibbon.style.borderBottomColor = tile.group ? GROUP_COLORS[tile.group].hex : '#7b1b22';
      el.rentHeader.textContent = tile.name;
      el.rentState.textContent = `${tile.state} · মালিক: ${ownerP.name}`;
      el.rentSummary.innerHTML = `<div>ভাড়া: <strong style="font-size:1.15rem;color:#c62828">₹${pr.finalRent.toLocaleString('en-IN')}</strong>${pr.pujoApplied ? ' (🪔 পুজো ২×)' : ''}</div>`;
      el.rentDuelBox.classList.toggle('hidden', !pr.duelText);
      el.rentDuelBox.textContent = pr.duelText;
      el.btnRentPay.textContent = `💸 ভাড়া দিন (₹${pr.finalRent})`;
      el.btnRentBargain.classList.toggle('hidden', !(game.features?.daradari && !pr.bargained && !game.bargainUsedThisTurn));
      el.btnRentWaive.classList.toggle('hidden', !hasPowerCard(payerP, 'rentFree'));
      el.rentModal.classList.remove('hidden');
    } else el.rentModal.classList.add('hidden');

    // ক্লাব লটারি মডাল
    if (game.phase === 'clubLottery' && game.pendingLottery && (mode === 'local' || game.pendingLottery.pIdx === myPeerIdx) && !cur.isBot) {
      const pl = game.pendingLottery;
      el.lotteryResult.classList.toggle('hidden', !pl.resultText);
      el.lotteryResult.textContent = pl.resultText;
      el.btnLotteryPlay.classList.toggle('hidden', pl.played);
      el.btnLotteryPlay.disabled = cur.cash < LOTTERY_BET;
      el.btnLotterySell?.classList.toggle('hidden', !(!pl.played && cur.cash < LOTTERY_BET && playerOwnedTiles(cur.id).length > 0));
      el.btnLotterySkip.textContent = pl.played ? 'ঠিক আছে' : 'না, বাদ দিন';
      el.lotteryModal.classList.remove('hidden');
    } else el.lotteryModal.classList.add('hidden');

    // নিলাম মডাল (সাধারণ / ক্লাব নিলাম / স্বেচ্ছা নিলাম)
    if (game.phase === 'auction' && game.auction) {
      const a = game.auction, tile = TILES[a.tileId];
      const bidder = game.players[a.activeIds[a.idx]];
      const canBid = bidder && !bidder.isBot && (mode === 'local' || bidder.id === myPeerIdx);
      const pr = game.props[tile.id];
      el.aucArt.src = tileImgPath(tile);
      el.aucRibbon.style.borderBottomColor = tile.group ? GROUP_COLORS[tile.group].hex : '#7b1b22';
      document.querySelector('.auc-btns')?.classList.toggle('single-bid', a.leaderId === null);
      el.aucTileName.textContent = a.kind === 'club' ? `ক্লাব নিলাম: ${tile.name}` : (a.kind === 'voluntary' ? `স্বেচ্ছা নিলাম: ${tile.name}` : `নিলাম: ${tile.name}`);
      el.aucTileState.textContent = tile.state;
      if (el.aucContext) {
        if (a.kind === 'club') {
          const seller = game.players[a.sellerId];
          el.aucContext.classList.remove('hidden', 'voluntary');
          el.aucContext.innerHTML = `<div>🏛️ <strong>${seller?.name || ''}</strong>-এর প্রপার্টি বিক্রি হচ্ছে</div><div>কারণ: <strong>${a.reason}</strong> · বাকি দেনা: <strong>₹${a.amountDue.toLocaleString('en-IN')}</strong></div><div>${pr?.mortgaged ? 'বন্ধককৃত (২৫% থেকে শুরু, বন্ধক বহাল থাকবে) · ' : 'শুরু ৫০% · '}দেনাদার দর দিতে পারবেন না</div>`;
        } else if (a.kind === 'voluntary') {
          const seller = game.players[a.sellerId];
          el.aucContext.classList.remove('hidden');
          el.aucContext.classList.add('voluntary');
          el.aucContext.innerHTML = `<div>🔨 <strong>${seller?.name || ''}</strong> টাকা তোলার জন্য নিলাম দিয়েছেন</div><div>কেউ দর না দিলে ক্লাব <strong>₹${Math.floor(tile.price * 0.4)} (৪০%)</strong> দামে কিনে নেবে।</div>`;
        } else {
          el.aucContext.classList.add('hidden');
        }
      }
      el.aucBidVal.textContent = `₹${a.bid.toLocaleString('en-IN')}`;
      el.aucLeader.textContent = a.leaderId === null ? `শুরু দর ₹${a.bid} — এখনো কেউ দর দেননি` : `সর্বোচ্চ: ${game.players[a.leaderId].name}`;
      el.aucTurnLine.textContent = bidder ? `এখন দর দেবেন: ${bidder.name}` : '';
      document.querySelectorAll('.auc-inc').forEach((b, i) => {
        const inc = Number(b.dataset.inc);
        const needed = a.leaderId === null ? a.bid : a.bid + inc;
        if (a.leaderId === null) {
          b.classList.toggle('hidden', i > 0);
          b.textContent = `দর দিন ₹${a.bid}`;
        } else {
          b.classList.remove('hidden');
          b.textContent = `+₹${inc}`;
        }
        b.disabled = !canBid || bidder.cash < needed;
      });
      el.btnAucPass.disabled = !canBid;
      el.auctionModal.classList.remove('hidden');
    } else {
      el.auctionModal.classList.add('hidden');
    }

    // আগত ট্রেড অফার
    const tr = game.pendingTrade;
    if (tr && (mode === 'local' || tr.toId === myPeerIdx)) {
      const fp = game.players[tr.fromId];
      el.tradeOfferBody.innerHTML = `
        <div><strong>${fp.name}</strong> প্রস্তাব দিয়েছেন:</div>
        <div style="margin-top:6px">আপনি পাবেন: <strong>${[...tr.offerProps.map((id) => TILES[id].name), tr.offerCash ? `₹${tr.offerCash}` : ''].filter(Boolean).join(', ') || 'কিছুই না'}</strong></div>
        <div>আপনি দেবেন: <strong>${[...tr.wantProps.map((id) => TILES[id].name), tr.wantCash ? `₹${tr.wantCash}` : ''].filter(Boolean).join(', ') || 'কিছুই না'}</strong></div>`;
      el.tradeOfferModal.classList.remove('hidden');
    } else {
      el.tradeOfferModal.classList.add('hidden');
    }

    // ডিফ ক্যাশিং: শুধু পরিবর্তিত টাইল, প্লেয়ার কার্ড ও লগ পুনরায় আপডেট হবে
    if (highlightedPlayerId !== null && (!game.players[highlightedPlayerId] || game.players[highlightedPlayerId].bankrupt)) {
      highlightedPlayerId = null;
    }
    const hlId = (highlightedPlayerId !== null && game.players[highlightedPlayerId]) ? highlightedPlayerId : null;
    const hlColor = hlId !== null ? game.players[hlId].color : '';
    el.board.classList.toggle('hl-mode', hlId !== null);
    const tokensByTile = {};
    game.players.forEach((p) => {
      if (p.bankrupt) return;
      (tokensByTile[p.pos] || (tokensByTile[p.pos] = [])).push(`${p.id}:${p.id === game.turn && game.winner === null ? 1 : 0}:${p.id === hlId ? 1 : 0}`);
    });

    TILES.forEach((tile) => {
      const pr = isBuyable(tile) ? game.props[tile.id] : null;
      const isAct = cur.pos === tile.id && !cur.bankrupt;
      const isSpot = spotlightTileId === tile.id;
      const hasHlTok = hlId !== null && game.players[hlId] && !game.players[hlId].bankrupt && game.players[hlId].pos === tile.id;
      const isHlOwn = hlId !== null && Boolean(pr && pr.owner === hlId);
      const isTileHl = isHlOwn || hasHlTok;
      const isTileDim = hlId !== null && !isTileHl && !isSpot;
      const bandhOn = isTileBandh(tile);
      const lockedOn = isCityLocked(tile);
      const pujoOn = isTilePujo(tile) && !bandhOn && !lockedOn;
      const jFrozen = pr ? isOwnerJailFrozen(pr) : false;
      const tokArr = tokensByTile[tile.id] || [];
      const tokSig = tokArr.join(',');
      const sig = `${isAct?1:0}|${isSpot?1:0}|${isTileHl?1:0}|${isTileDim?1:0}|${hlColor}|${bandhOn?1:0}|${lockedOn?1:0}|${pujoOn?1:0}|${jFrozen?1:0}|${pr ? `${pr.owner}:${pr.mortgaged?1:0}:${pr.houses}` : 'n'}|${tokSig}`;
      if (tileRenderCache[tile.id] === sig) return;
      tileRenderCache[tile.id] = sig;

      const cell = document.getElementById(`tile-${tile.id}`), slot = document.getElementById(`tokens-${tile.id}`);
      if (!cell || !slot) return;
      cell.classList.toggle('active-tile', isAct);
      cell.classList.toggle('loc-spotlight', isSpot);
      cell.classList.toggle('tile-hl', isTileHl);
      cell.classList.toggle('tile-dim', isTileDim);
      if (isTileHl && hlColor) cell.style.setProperty('--hl-color', hlColor);
      else cell.style.removeProperty('--hl-color');
      cell.classList.toggle('bandh-active', bandhOn);
      cell.classList.toggle('city-locked', lockedOn);
      cell.classList.toggle('pujo-active', pujoOn);
      cell.querySelectorAll('.tile-status-badge, .owner-badge, .owner-tint, .prop-lvl-badge').forEach((b) => b.remove());
      cell.classList.remove('owned-tile');
      cell.style.removeProperty('--owner-color');

      if (pr) {
        cell.classList.toggle('mortgaged', pr.mortgaged);
        cell.classList.toggle('jail-frozen', jFrozen);
        const ownerBar = document.getElementById(`owner-${tile.id}`);
        if (pr.owner !== null) {
          const ownerP = game.players[pr.owner];
          cell.classList.add('owned-tile');
          cell.style.setProperty('--owner-color', ownerP.color);
          const tint = document.createElement('span');
          tint.className = 'owner-tint';
          cell.insertBefore(tint, cell.firstChild);
          const ob = document.createElement('span');
          ob.className = 'owner-badge';
          ob.title = ownerP.name;
          ob.textContent = toBnNum(ownerP.id + 1);
          cell.appendChild(ob);
          if (ownerBar) ownerBar.style.background = ownerP.color;
        } else if (ownerBar) {
          ownerBar.style.background = 'transparent';
        }
        const strip = document.getElementById(`strip-${tile.id}`);
        if (strip) {
          strip.classList.toggle('has-houses', pr.houses > 0);
          strip.innerHTML = pr.houses === 4 ? '<span class="house-pip">🏨</span>' : '<span class="house-pip">🏠</span>'.repeat(pr.houses);
        } else if (tile.type !== 'city' && pr.houses > 0 && !pr.mortgaged) {
          const lv = document.createElement('span');
          lv.className = `prop-lvl-badge lvl-${pr.houses}`;
          lv.textContent = pr.houses >= 2 ? '★★' : '★';
          lv.title = `স্তর ${toBnNum(pr.houses)} (${pr.houses >= 2 ? '২×' : '১.৫×'} ভাড়া)`;
          cell.appendChild(lv);
        }
        cell.classList.toggle('has-houses', tile.type === 'city' && pr.houses > 0);
      }
      if (bandhOn) {
        const b = document.createElement('span'); b.className = 'tile-status-badge bandh'; b.textContent = '🚫বন্ধ'; cell.appendChild(b);
      } else if (lockedOn) {
        const b = document.createElement('span'); b.className = 'tile-status-badge lock'; b.textContent = '🔒লক'; cell.appendChild(b);
      } else if (pujoOn) {
        const b = document.createElement('span'); b.className = 'tile-status-badge pujo'; b.textContent = '🪔২×'; cell.appendChild(b);
      } else if (jFrozen) {
        const b = document.createElement('span'); b.className = 'tile-status-badge jfreeze'; b.textContent = '⛓️'; cell.appendChild(b);
      }

      slot.innerHTML = '';
      tokArr.forEach((entry) => {
        const [pidStr, isTurnStr, isHlStr] = entry.split(':');
        const pid = Number(pidStr);
        const pl = game.players[pid];
        if (!pl) return;
        const tok = document.createElement('div');
        tok.className = `token ${isTurnStr === '1' ? 'is-turn' : ''} ${isHlStr === '1' ? 'tok-hl' : ''}`;
        tok.style.setProperty('--tok-color', pl.color);
        tok.title = pl.name;
        const pinNum = document.createElement('span');
        pinNum.className = 'pin-num';
        pinNum.textContent = toBnNum(pid + 1);
        tok.appendChild(pinNum);
        slot.appendChild(tok);
      });
      slot.classList.toggle('crowded', tokArr.length >= 3);
    });

    const ownedCounts = {};
    Object.values(game.props).forEach((pr) => { if (pr.owner !== null) ownedCounts[pr.owner] = (ownedCounts[pr.owner] || 0) + 1; });

    game.players.forEach((p) => {
      const ownedCount = ownedCounts[p.id] || 0;
      const locName = TILES[p.pos]?.name || 'শুরু';
      const prev = lastCash[p.id] ?? p.cash;
      const flash = p.cash > prev ? 'flash-plus' : (p.cash < prev ? 'flash-minus' : '');
      lastCash[p.id] = p.cash;
      const isAct = p.id === game.turn && !p.bankrupt;
      const isHl = hlId === p.id;
      const exempt = p.taxExemptRounds || 0;

      const dSig = `${p.name}|${p.cash}|${ownedCount}|${locName}|${isAct?1:0}|${isHl?1:0}|${p.bankrupt?1:0}|${p.loan||0}|${exempt}|${p.inJail?1:0}|${p.jailCards||0}|${p.team||''}|${flash}`;
      if (playerDeskCache[p.id] !== dSig) {
        playerDeskCache[p.id] = dSig;
        let card = document.getElementById(`pdesk-${p.id}`);
        if (!card) { card = document.createElement('div'); card.id = `pdesk-${p.id}`; el.playersPanel.appendChild(card); }
        card.dataset.pid = String(p.id);
        card.style.setProperty('--p-color', p.color);
        card.className = `player-card ${isAct ? 'active' : ''} ${isHl ? 'is-highlighted' : ''} ${p.bankrupt ? 'bankrupt' : ''}`;
        const tTag = game.features?.teamMode && p.team ? `<span class="team-pill team-${p.team}">${teamLabel(p.team)}</span>` : '';
        const loanTag = game.features?.mahajonLoan && p.loan > 0 ? `<span class="pc-tag loan">ঋণ ₹${p.loan}</span>` : '';
        const exTag = exempt > 0 ? `<span class="pc-tag exempt">কর ছাড়: ${toBnNum(exempt)} রা.</span>` : '';
        card.innerHTML = `<div class="pc-top"><span class="p-pawn-pill" style="background:${p.color};color:#fff;font-weight:800">${toBnNum(p.id + 1)}</span><span class="pc-name">${escHtml(p.name)}${tTag}</span><span class="pc-cash ${flash}">₹${toBnNum(p.cash.toLocaleString('en-IN'))}</span></div>
          <div class="pc-meta"><span class="pc-tag">${locName}</span><span class="pc-tag">শহর: ${toBnNum(ownedCount)}</span>${loanTag}${exTag}${p.inJail ? '<span class="pc-tag jail">জেলে</span>' : ''}${p.jailCards > 0 ? `<span class="pc-tag">মুক্তি: ${toBnNum(p.jailCards)}</span>` : ''}</div>`;
      }

      const mSig = `${p.name}|${p.cash}|${ownedCount}|${isAct?1:0}|${isHl?1:0}|${p.bankrupt?1:0}|${p.inJail?1:0}|${exempt}|${p.team||''}|${flash}`;
      if (playerMobCache[p.id] !== mSig) {
        playerMobCache[p.id] = mSig;
        let chip = document.getElementById(`pmob-${p.id}`);
        if (!chip) { chip = document.createElement('div'); chip.id = `pmob-${p.id}`; el.mobilePlayersStrip.appendChild(chip); }
        chip.dataset.pid = String(p.id);
        chip.setAttribute('role', 'button');
        chip.setAttribute('aria-pressed', isHl ? 'true' : 'false');
        chip.className = `r-pcard pc-${p.id} ${isAct ? 'active' : ''} ${isHl ? 'is-highlighted' : ''} ${p.bankrupt ? 'bankrupt' : ''}`;
        const crownHtml = isAct
          ? `<img src="./assets/ui/crown.svg" class="r-crown-top" alt="" /><span class="r-crown-corner"><img src="./assets/ui/crown.svg" alt="" /></span>`
          : '';
        const hlPillHtml = isHl && !isAct ? `<span class="r-hl-pill">হাইলাইট</span>` : '';
        const turnPillHtml = isAct ? `<span class="r-turn-pill">চলতি দান</span>` : '';
        const subMini = p.inJail ? '<div class="r-meta-mini">জেলে</div>' : (exempt > 0 ? `<div class="r-meta-mini">কর ছাড় ${toBnNum(exempt)}</div>` : (game.features?.teamMode && p.team ? `<div class="r-meta-mini">${teamLabel(p.team)}</div>` : `<div class="r-meta-mini">${toBnNum(ownedCount)} ঘর</div>`));
        chip.innerHTML = `
          ${crownHtml}${hlPillHtml}
          <div class="r-medallion"><img src="${PAWN_SVGS[p.id]}" alt="${escHtml(p.name)}" /></div>
          <div class="r-pname">${toBnNum(p.id + 1)}. ${escHtml(p.name)}</div>
          <div class="r-pcash ${flash}">₹${toBnNum(p.cash.toLocaleString('en-IN'))}</div>
          ${subMini}
          ${turnPillHtml}
        `;
      }
    });

    // প্রপার্টি বা ক্লাব মিশন শিট খোলা থাকলে আপডেট করুন
    if (el.propsModal && !el.propsModal.classList.contains('hidden')) renderPropsModal(false);
    if (el.missionsModal && !el.missionsModal.classList.contains('hidden')) renderClubMissionsModal();

    renderLogsOnly();

    if (game.winner !== null) {
      stopMatchTimer();
      const w = game.players[game.winner];
      el.winnerTitle.textContent = game.winningTeam ? `${teamLabel(game.winningTeam)} বিজয়ী!` : `${w.name} বিজয়ী!`;
      el.winnerDesc.textContent = game.winReason || `মোট সম্পদ: ₹${calcNetWorth(w.id).toLocaleString('en-IN')} · নগদ: ₹${w.cash.toLocaleString('en-IN')}`;
      el.statsTableWrap.innerHTML = `
        <table class="stats-table">
          <thead><tr><th>খেলোয়াড়</th><th>মোট সম্পদ</th><th>নগদ</th><th>ঋণ</th><th>ভাড়া পেল</th></tr></thead>
          <tbody>${game.players.map((p) => `<tr><td><img src="${PAWN_SVGS[p.id] || PAWN_SVGS[0]}" style="width:14px;height:14px;vertical-align:middle;margin-right:3px" alt="" />${p.name}${game.features?.teamMode && p.team ? ` (${teamLabel(p.team)})` : ''}</td><td>₹${calcNetWorth(p.id).toLocaleString('en-IN')}</td><td>₹${p.cash.toLocaleString('en-IN')}</td><td>₹${p.loan || 0}</td><td>₹${p.stats?.rentCollected || 0}</td></tr>`).join('')}</tbody>
        </table>`;
      el.winnerModal.classList.remove('hidden');
    } else {
      el.winnerModal.classList.add('hidden');
    }
  }

  // --- অনলাইন মাল্টিপ্লেয়ার (PeerJS + AI বট + ইমোজি রিঅ্যাকশন) ---
  function redactStateForGuest(g, guestIdx) {
    if (!g) return g;
    return Object.assign({}, g, {
      players: g.players.map((p) => {
        if (p.id === guestIdx) return p;
        return Object.assign({}, p, {
          powerCards: [],
          powerCardCount: Array.isArray(p.powerCards) ? p.powerCards.length : 0
        });
      })
    });
  }
  function cleanupPeer() {
    clearTimeout(botTimer);
    Object.keys(disconnectTimers).forEach((k) => { clearTimeout(disconnectTimers[k]); delete disconnectTimers[k]; });
    clearTimeout(reconnectTimer); reconnectTimer = null;
    guestConns.forEach((g) => { try { g.conn.close(); } catch (_) {} });
    guestConns = []; onlineBots = []; seatTokens = {};
    hostEventSeq = 0; hostStateSeq = 0;
    lastSeenEventSeq = 0; lastSeenStateSeq = 0;
    if (hostConn) { try { hostConn.close(); } catch (_) {} hostConn = null; }
    if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
    roomCode = '';
  }
  function sendHost(msg) { if (hostConn && hostConn.open) { try { hostConn.send(msg); } catch (_) {} } }
  function broadcast(payload) { guestConns.forEach((g) => { if (g.conn.open) { try { g.conn.send(payload); } catch (_) {} } }); }
  function sendStateToGuest(g, quiet = false) {
    if (!g || !g.conn || !g.conn.open || !game) return;
    try {
      g.conn.send({
        type: 'state',
        stateSeq: hostStateSeq,
        state: redactStateForGuest(game, g.idx),
        pendingCard: (pendingCard && pendingCard.pIdx === g.idx) ? pendingCard : null,
        quiet
      });
    } catch (_) {}
  }
  function syncAll(quiet = false) {
    if (!quiet) checkClubMissions();
    saveLocalGame();
    if (mode === 'online' && role === 'host') {
      hostStateSeq += 1;
      guestConns.forEach((g) => sendStateToGuest(g, quiet));
    }
    render();
  }
  function makeSeatToken() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID().replace(/-/g, '');
    }
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const buf = new Uint8Array(16);
      window.crypto.getRandomValues(buf);
      return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return `${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
  }
  function saveGuestToken(code, tok) {
    myReconnectToken = tok || '';
    try { if (tok) sessionStorage.setItem(`babshahi_tok_${code}`, tok); } catch (_) {}
  }
  function loadGuestToken(code) {
    try { return sessionStorage.getItem(`babshahi_tok_${code}`) || ''; } catch (_) { return ''; }
  }
  function handleSeatDisconnectCleanup(idx) {
    if (!game || game.winner !== null) return;
    const activeEntry = guestConns.find((g) => g.idx === idx && g.conn && g.conn.open);
    if (activeEntry) return; // reconnected within grace window!
    if (game.phase === 'gift' && game.pendingGift && game.pendingGift.pIdx === idx) {
      hostGiftSkip(idx);
    }
    if (game.phase === 'clubSell' && game.pendingClubSell && game.pendingClubSell.debtorId === idx) {
      const cheapest = pickCheapestTileForClubSell(idx);
      if (cheapest) hostClubSell(idx, cheapest.id);
    }
    if (game.phase === 'auction' && game.auction && game.auction.activeIds.includes(idx)) {
      if (game.auction.activeIds[game.auction.idx] === idx) {
        hostAuctionPass(idx);
      } else {
        const rm = game.auction.activeIds.indexOf(idx);
        game.auction.activeIds.splice(rm, 1);
        if (rm < game.auction.idx) game.auction.idx = Math.max(0, game.auction.idx - 1);
        if (game.auction.activeIds.length === 0 || (game.auction.activeIds.length === 1 && game.auction.leaderId !== null && game.auction.activeIds[0] === game.auction.leaderId)) {
          finishAuction();
        } else syncAll();
      }
    }
  }
  const myOnlineName = () => (el.onlineName.value || '').trim().slice(0, 14) || 'প্লেয়ার';
  function showOnlineError(msg) { el.onlineStatus.textContent = msg; el.onlineStatus.classList.toggle('hidden', !msg); }
  function arrangeTeamConfigs(configs) {
    const out = configs.slice(0, 4);
    const botPool = ['suvodip', 'Tota pakhi', 'Soumi', 'Rahul'];
    let bIdx = 0;
    const makeBot = () => ({ name: botPool[bIdx++ % botPool.length], isBot: true });
    if (out.length === 2) {
      // ২ জন হলে প্রত্যেকের সাথে ১ জন করে AI বট সঙ্গী (দল ক: [P1, Bot1], দল খ: [P2, Bot2])
      return [out[0], makeBot(), out[1], makeBot()];
    }
    while (out.length < 4) out.push(makeBot());
    return out;
  }

  function renderWaitingList() {
    const teamOn = Boolean(document.getElementById('ft-online-team')?.checked);
    const raw = [{ name: myOnlineName(), isBot: false }, ...guestConns.map((g) => ({ name: g.name, isBot: false })), ...onlineBots];
    const displayList = teamOn && raw.length >= 2 ? arrangeTeamConfigs(raw) : raw;
    el.waitingPlayers.innerHTML = displayList.map((p, i) => `<div>${toBnNum(i + 1)}. <img src="${PAWN_SVGS[i] || PAWN_SVGS[0]}" style="width:14px;height:14px;vertical-align:middle;margin-right:3px" alt="" />${p.name}${p.isBot ? ' (বট)' : ''}${teamOn ? ` <span class="team-pill team-${i < 2 ? 'A' : 'B'}">${i < 2 ? 'দল ক' : 'দল খ'}</span>` : ''}</div>`).join('')
      + (teamOn && raw.length === 2 ? '<div class="modal-sub" style="color:#1b5e20;margin:4px 0 0">✅ ২ জনের প্রত্যেকের সাথে ১ জন করে AI বট সঙ্গী যোগ হয়েছে!</div>' : '')
      + (teamOn && raw.length === 3 ? '<div class="modal-sub" style="color:#1b5e20;margin:4px 0 0">✅ দল সমান করতে ১ জন AI বট যোগ হয়েছে!</div>' : '');
    el.btnAddOnlineBot.disabled = raw.length >= 4;
    el.btnStartOnline.disabled = raw.length < 2;
  }

  el.btnAddOnlineBot.addEventListener('click', () => {
    const total = 1 + guestConns.length + onlineBots.length;
    if (total >= 4) return;
    const bNames = ['suvodip', 'Tota pakhi', 'Soumi', 'Rahul'];
    onlineBots.push({ name: bNames[onlineBots.length] || `বট ${total}`, isBot: true });
    renderWaitingList();
  });

  el.btnCreateRoom.addEventListener('click', () => {
    if (typeof Peer === 'undefined') { showOnlineError('ইন্টারনেট সংযোগ পরীক্ষা করুন।'); return; }
    cleanupPeer();
    mode = 'online'; role = 'host'; myPeerIdx = 0;
    roomCode = String(Math.floor(1000 + Math.random() * 9000));
    el.hostRoomCode.textContent = roomCode;
    el.waitingModal.classList.remove('hidden');
    renderWaitingList();

    peer = new Peer(ROOM_PREFIX + roomCode);
    peer.on('connection', (conn) => {
      let entry = null;
      conn.on('data', (msg) => {
        if (!msg || typeof msg !== 'object') return;
        try { if (JSON.stringify(msg).length > 2048) return; } catch (_) { return; }
        if (msg.type === 'reconnect' && typeof msg.token === 'string' && seatTokens[msg.token]) {
          const seat = seatTokens[msg.token];
          if (seat.conn && seat.conn !== conn) { try { seat.conn.close(); } catch (_) {} }
          seat.conn = conn;
          if (msg.name) seat.name = String(msg.name).slice(0, 14);
          entry = seat;
          if (disconnectTimers[seat.idx]) { clearTimeout(disconnectTimers[seat.idx]); delete disconnectTimers[seat.idx]; }
          if (!guestConns.includes(seat)) guestConns.push(seat);
          try { conn.send({ type: 'welcome', idx: seat.idx, token: seat.token, lastEventSeq: hostEventSeq, reconnected: true }); } catch (_) {}
          if (game) sendStateToGuest(seat, false);
          renderWaitingList();
          return;
        }
        if (msg.type === 'hello') {
          if (entry) { entry.name = (msg.name || 'বন্ধু').slice(0, 14); renderWaitingList(); return; }
          if (game || 1 + guestConns.length + onlineBots.length >= 4) { try { conn.close(); } catch (_) {} return; }
          const usedIdx = new Set(guestConns.map((g) => g.idx));
          let nextIdx = 1; while (usedIdx.has(nextIdx)) nextIdx++;
          const token = makeSeatToken();
          entry = { conn, name: (msg.name || 'বন্ধু').slice(0, 14), idx: nextIdx, token };
          guestConns.push(entry);
          seatTokens[token] = entry;
          try { conn.send({ type: 'welcome', idx: entry.idx, token, lastEventSeq: hostEventSeq, reconnected: false }); } catch (_) {}
          renderWaitingList();
          return;
        }
        if (!entry) return;
        if (msg.type === 'react') {
          const safeEmoji = ALLOWED_EMOJIS.has(msg.emoji) ? msg.emoji : '😂';
          showReactionBurst(safeEmoji, entry.name);
          emitEvent('emoji', { emoji: safeEmoji, name: entry.name, senderId: entry.idx }, null);
        }
        else if (game && msg.type === 'roll' && game.turn === entry.idx) hostRollDice();
        else if (game && msg.type === 'buy' && game.turn === entry.idx) hostBuyDecision(msg.buy);
        else if (game && msg.type === 'card' && pendingCard && pendingCard.pIdx === entry.idx) hostApplyCard();
        else if (game && msg.type === 'end' && game.turn === entry.idx) hostEndTurn();
        else if (game && msg.type === 'jailPay' && game.turn === entry.idx) hostJailPay();
        else if (game && msg.type === 'jailCard' && game.turn === entry.idx) hostJailCard();
        else if (game && msg.type === 'build') hostBuildHouse(entry.idx, msg.tileId);
        else if (game && msg.type === 'mort') hostToggleMortgage(entry.idx, msg.tileId);
        else if (game && msg.type === 'aucBid') hostAuctionBid(entry.idx, msg.inc);
        else if (game && msg.type === 'aucPass') hostAuctionPass(entry.idx);
        else if (game && msg.type === 'voluntaryAuction') hostStartVoluntaryAuction(entry.idx, msg.tileId);
        else if (game && msg.type === 'clubSell' && game.phase === 'clubSell' && game.pendingClubSell && game.pendingClubSell.debtorId === entry.idx && Number.isInteger(msg.tileId) && msg.tileId >= 0 && msg.tileId < TILES.length) hostClubSell(entry.idx, msg.tileId);
        else if (game && msg.type === 'premoveGo' && game.turn === entry.idx) hostProceedMove();
        else if (game && msg.type === 'premoveReroll' && game.turn === entry.idx) hostRerollWithCard();
        else if (game && msg.type === 'rentBargain' && game.pendingRent && game.pendingRent.payerId === entry.idx) hostRentBargain(entry.idx);
        else if (game && msg.type === 'rentWaive' && game.pendingRent && game.pendingRent.payerId === entry.idx) hostRentWaive(entry.idx);
        else if (game && msg.type === 'rentPay' && game.pendingRent && game.pendingRent.payerId === entry.idx) hostRentPay(entry.idx);
        else if (game && msg.type === 'lotteryPlay' && game.pendingLottery && game.pendingLottery.pIdx === entry.idx) hostLotteryPlay(entry.idx);
        else if (game && msg.type === 'lotteryClose' && game.pendingLottery && game.pendingLottery.pIdx === entry.idx) hostLotteryClose(entry.idx);
        else if (game && msg.type === 'cityLock') hostUseCityLock(entry.idx, msg.tileId);
        else if (game && msg.type === 'loanBorrow') hostBorrowLoan(entry.idx);
        else if (game && msg.type === 'loanRepay') hostRepayLoan(entry.idx);
        else if (game && msg.type === 'giftUpgrade' && game.phase === 'gift' && game.pendingGift && game.pendingGift.pIdx === entry.idx && Number.isInteger(msg.tileId) && msg.tileId >= 0 && msg.tileId < TILES.length) hostGiftUpgrade(entry.idx, msg.tileId);
        else if (game && msg.type === 'giftSkip' && game.phase === 'gift' && game.pendingGift && game.pendingGift.pIdx === entry.idx) hostGiftSkip(entry.idx);
        else if (game && msg.type === 'tradePropose' && msg.trade && msg.trade.fromId === entry.idx) hostReceiveTrade(msg.trade);
        else if (game && msg.type === 'tradeAnswer' && game.pendingTrade && game.pendingTrade.toId === entry.idx) {
          if (msg.accept) executeTrade(game.pendingTrade);
          else { game.pendingTrade = null; addLog(`${entry.name} ট্রেড বাতিল করলেন।`); syncAll(); }
        }
      });
      conn.on('close', () => {
        if (!entry || entry.conn !== conn) return;
        guestConns = guestConns.filter((g) => g !== entry);
        if (!game) {
          if (entry.token) delete seatTokens[entry.token];
          renderWaitingList();
        } else {
          // ৫ সেকেন্ড সময় দিয়ে পুনরায় সংযোগের অপেক্ষা; না ফিরলে অটো-স্কিপ/পাস/ক্লাবে বিক্রি
          const dropIdx = entry.idx;
          clearTimeout(disconnectTimers[dropIdx]);
          disconnectTimers[dropIdx] = trackTimeout(() => {
            delete disconnectTimers[dropIdx];
            handleSeatDisconnectCleanup(dropIdx);
          }, 5000);
        }
      });
    });
    peer.on('error', () => { el.waitingModal.classList.add('hidden'); showOnlineError('রুম তৈরি করা যায়নি।'); cleanupPeer(); });
  });

  el.btnStartOnline.addEventListener('click', () => {
    let raw = [
      { name: myOnlineName(), isBot: false, connRef: null },
      ...guestConns.map((g) => ({ name: g.name, isBot: false, connRef: g })),
      ...onlineBots.map((b) => ({ name: b.name, isBot: true, connRef: null }))
    ];
    const mins = readSetupMode('online').timerMinutes;
    const feats = readSetupFeatures('online');
    const paired = feats.teamMode ? arrangeTeamConfigs(raw) : raw;
    hostEventSeq = 0; hostStateSeq = 0;
    paired.forEach((item, newIdx) => {
      if (item.connRef) {
        item.connRef.idx = newIdx;
        try { item.connRef.conn.send({ type: 'welcome', idx: newIdx, token: item.connRef.token, lastEventSeq: hostEventSeq, reconnected: false }); } catch (_) {}
      }
    });
    const configs = paired.map((p) => ({ name: p.name, isBot: p.isBot }));
    el.waitingModal.classList.add('hidden');
    el.onlineBadge.textContent = `রুম ${roomCode}`; el.onlineBadge.classList.remove('hidden');
    resetRenderCaches();
    showScreen('game');
    game = createGameState(configs, mins, feats);
    startMatchTimer();
    syncAll();
    maybeBotAct();
  });

  function connectAsGuest(code, isRetry = false) {
    if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
    hostConn = null;
    mode = 'online'; role = 'guest'; roomCode = code;
    const savedTok = loadGuestToken(code);
    showOnlineError(isRetry ? 'পুনরায় সংযোগ করা হচ্ছে…' : 'রুমে সংযোগ করা হচ্ছে…');
    peer = new Peer();
    peer.on('open', () => {
      hostConn = peer.connect(ROOM_PREFIX + code, { reliable: true });
      hostConn.on('open', () => {
        showOnlineError('');
        if (savedTok && isRetry) hostConn.send({ type: 'reconnect', token: savedTok, name: myOnlineName() });
        else if (savedTok && game && game.winner === null) hostConn.send({ type: 'reconnect', token: savedTok, name: myOnlineName() });
        else hostConn.send({ type: 'hello', name: myOnlineName() });
      });
      hostConn.on('data', (msg) => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'welcome') {
          myPeerIdx = msg.idx;
          if (msg.token) saveGuestToken(code, msg.token);
          if (typeof msg.lastEventSeq === 'number') lastSeenEventSeq = msg.lastEventSeq;
          lastSeenStateSeq = 0;
          el.onlineBadge.textContent = `রুম ${code}`; el.onlineBadge.classList.remove('hidden');
          if (msg.reconnected) {
            showToast('পুনরায় যুক্ত হয়েছেন!');
          } else {
            showOnlineError('যুক্ত হয়েছেন! হোস্ট খেলা শুরু করা পর্যন্ত অপেক্ষা করুন…');
          }
        } else if (msg.type === 'event') {
          if (typeof msg.seq !== 'number' || msg.seq <= lastSeenEventSeq) return;
          lastSeenEventSeq = msg.seq;
          if (msg.kind === 'emoji' && msg.payload?.senderId === myPeerIdx) return;
          playEvent(msg.kind, msg.payload || {});
        } else if (msg.type === 'react') {
          showReactionBurst(msg.emoji, msg.name);
        } else if (msg.type === 'state') {
          if (typeof msg.stateSeq === 'number' && msg.stateSeq < lastSeenStateSeq) return;
          if (typeof msg.stateSeq === 'number') lastSeenStateSeq = msg.stateSeq;
          const hadTimer = !!game?.timerEndAt;
          game = normalizeGameState(msg.state);
          pendingCard = msg.pendingCard || null;
          showScreen('game');
          if (!hadTimer && game.timerEndAt) startMatchTimer();
          if (!msg.quiet) {
            if (game.phase === 'buy' && game.turn === myPeerIdx && game.pendingTileId !== null) showBuyModal(TILES[game.pendingTileId]);
            else el.buyModal.classList.add('hidden');
            if (game.phase === 'card' && pendingCard && pendingCard.pIdx === myPeerIdx) showCardModal(pendingCard);
            else el.cardModal.classList.add('hidden');
          }
          render();
        }
      });
      hostConn.on('close', () => {
        if (manualLeave) return;
        if (game && game.winner === null && loadGuestToken(code)) {
          showToast('সংযোগ বিচ্ছিন্ন! পুনরায় যুক্ত হওয়ার চেষ্টা হচ্ছে…');
          clearTimeout(reconnectTimer);
          reconnectTimer = trackTimeout(() => connectAsGuest(code, true), 1500);
        } else {
          showToast('হোস্ট সংযোগ বিচ্ছিন্ন করেছেন।'); goHome();
        }
      });
    });
    peer.on('error', () => {
      if (!isRetry) { showOnlineError('রুম পাওয়া যায়নি।'); cleanupPeer(); }
      else { showToast('পুনরায় যুক্ত হওয়া যায়নি।'); goHome(); }
    });
  }
  el.btnJoinRoom.addEventListener('click', () => {
    const code = (el.roomCodeInput.value || '').replace(/\D/g, '').slice(0, 4);
    if (code.length !== 4) { showOnlineError('সঠিক ৪-অঙ্কের কোড দিন।'); return; }
    if (typeof Peer === 'undefined') { showOnlineError('ইন্টারনেট সংযোগ পরীক্ষা করুন।'); return; }
    manualLeave = false;
    cleanupPeer();
    connectAsGuest(code, false);
  });

  el.btnCopyCode.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(roomCode); el.btnCopyCode.textContent = 'কপি হয়েছে!'; }
    catch (_) { el.btnCopyCode.textContent = roomCode; }
  });
  el.btnCancelRoom.addEventListener('click', goHome);

  // --- রিঅ্যাকশন টগল ও বাটন ---
  el.btnReactToggle?.addEventListener('click', () => {
    el.emojiTray?.classList.toggle('hidden-tray');
  });
  el.centerFeatureCard?.addEventListener('click', () => {
    if (!game) return;
    const cur = game.players[game.turn];
    const fTile = cur.pos === 0 ? TILES[35] : TILES[cur.pos];
    if (fTile) openInspectSheet(fTile);
  });
  document.querySelectorAll('.react-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      el.emojiTray?.classList.add('hidden-tray');
      const emoji = btn.dataset.emoji;
      const myNm = game ? game.players[mode === 'online' ? myPeerIdx : game.turn].name : myOnlineName();
      showReactionBurst(emoji, myNm);
      haptic(20);
      if (mode === 'online') {
        if (role === 'host') emitEvent('emoji', { emoji, name: myNm, senderId: myPeerIdx }, null);
        else sendHost({ type: 'react', emoji });
      }
    });
  });

  function showScreen(name) {
    el.lobbyScreen.classList.toggle('active', name === 'lobby');
    el.gameScreen.classList.toggle('active', name === 'game');
  }
  function launchLocalMatch() {
    manualLeave = false;
    highlightedPlayerId = null; spotlightTileId = null;
    cleanupPeer(); clearLocalSave(); resetRenderCaches();
    mode = 'local'; role = 'host'; myPeerIdx = 0; el.onlineBadge.classList.add('hidden');
    const nameInputs = el.playerSetupList.querySelectorAll('.p-name-in');
    const typeInputs = el.playerSetupList.querySelectorAll('.p-type-in');
    const configs = [];
    for (let i = 0; i < nameInputs.length; i++) {
      configs.push({ name: (nameInputs[i].value || '').trim() || `প্লেয়ার ${i + 1}`, isBot: typeInputs[i].value === 'bot' });
    }
    const mins = readSetupMode('local').timerMinutes;
    const feats = readSetupFeatures('local');
    const finalConfigs = feats.teamMode ? arrangeTeamConfigs(configs) : configs;
    el.playersPanel.innerHTML = ''; el.mobilePlayersStrip.innerHTML = '';
    showScreen('game');
    game = createGameState(finalConfigs, mins, feats);
    startMatchTimer();
    syncAll(); maybeBotAct();
  }
  el.btnStartLocal.addEventListener('click', () => (!localStorage.getItem('babshahi_tour_seen') ? openTour(launchLocalMatch) : launchLocalMatch()));
  el.btnResumeSave.addEventListener('click', () => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!saved || !saved.game) return;
      manualLeave = false;
      highlightedPlayerId = null; spotlightTileId = null;
      cleanupPeer(); resetRenderCaches(); mode = 'local'; role = 'host'; myPeerIdx = 0;
      game = normalizeGameState(saved.game); pendingCard = saved.pendingCard || null;
      if (saved.timerRemainingSec > 0) game.timerEndAt = Date.now() + saved.timerRemainingSec * 1000;
      el.playersPanel.innerHTML = ''; el.mobilePlayersStrip.innerHTML = '';
      saveLocalGame();
      showScreen('game'); startMatchTimer(); render();
      if (game.phase === 'auction') maybeAuctionBot();
      else if (game.debtQueue && game.debtQueue.length > 0 && game.phase !== 'clubSell') processDebtQueue();
      else maybeBotAct();
      showToast('আগের খেলা আবার শুরু হয়েছে!');
    } catch (_) { clearLocalSave(); }
  });

  function goHome() {
    manualLeave = true;
    stopMatchTimer();
    clearTrackedTimers();
    clearTimeout(botTimer); cleanupPeer();
    if (animRaf) { cancelAnimationFrame(animRaf); animRaf = null; }
    particles = [];
    if (cctx && confettiCanvas) cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    if (el.floatLayer) el.floatLayer.innerHTML = '';
    if (el.reactionLayer) el.reactionLayer.innerHTML = '';
    resetRenderCaches();
    propsActiveTab = 'all'; expandedPropId = null; propsScrolling = false; propsRenderDeferred = false;
    highlightedPlayerId = null; spotlightTileId = null;
    clearTimeout(spotlightTimer); spotlightTimer = null;
    clearTimeout(moveBannerTimer); moveBannerTimer = null;
    clearTimeout(propsScrollTimer); propsScrollTimer = null;
    el.moveBanner?.classList.add('hidden');
    if (el.playersPanel) el.playersPanel.innerHTML = '';
    if (el.mobilePlayersStrip) el.mobilePlayersStrip.innerHTML = '';
    game = null; pendingCard = null;
    el.roundPill.classList.add('hidden');
    el.timerPill.classList.add('hidden');
    ['waitingModal', 'buyModal', 'premoveModal', 'rentModal', 'lotteryModal', 'powerModal', 'bankModal', 'missionsModal', 'giftModal', 'sellPickerModal', 'clubSellModal', 'auctionModal', 'tradeModal', 'tradeOfferModal', 'inspectModal', 'cardModal', 'propsModal', 'newsModal', 'lbModal', 'winnerModal'].forEach((k) => el[k]?.classList.add('hidden'));
    closeTopMenu();
    refreshResumeBtn();
    showScreen('lobby');
  }

  // --- বাটন ইভেন্ট ---
  el.btnHome.addEventListener('click', goHome);
  el.btnWinnerHome.addEventListener('click', goHome);
  el.btnPlayAgain.addEventListener('click', () => {
    el.winnerModal.classList.add('hidden');
    resetRenderCaches();
    el.playersPanel.innerHTML = ''; el.mobilePlayersStrip.innerHTML = '';
    if (mode === 'local') launchLocalMatch();
    else if (role === 'host') {
      hostEventSeq = 0; hostStateSeq = 0;
      game = createGameState(game.players.map((p) => ({ name: p.name, isBot: p.isBot })), game.timerMinutes || 0, game.features || defaultFeatures());
      startMatchTimer(); syncAll(); maybeBotAct();
    }
  });

  const doRoll = () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'roll' }) : hostRollDice());
  const doEnd = () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'end' }) : hostEndTurn());
  const doJailPay = () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'jailPay' }) : hostJailPay());
  const doJailCard = () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'jailCard' }) : hostJailCard());

  el.btnRoll.addEventListener('click', doRoll);
  el.btnEndTurn.addEventListener('click', doEnd);
  el.dockPrimary.addEventListener('click', () => { if (!game) return; if (game.phase === 'roll') doRoll(); else if (game.phase === 'end') doEnd(); });
  el.btnJailPay.addEventListener('click', doJailPay); el.mJailPay.addEventListener('click', doJailPay);
  el.btnJailCard.addEventListener('click', doJailCard); el.mJailCard.addEventListener('click', doJailCard);

  el.btnBuyYes.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'buy', buy: true }) : hostBuyDecision(true)));
  el.btnBuyNo.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'buy', buy: false }) : hostBuyDecision(false)));
  el.btnBuySell?.addEventListener('click', () => openSellPickerModal(mode === 'online' ? myPeerIdx : game.turn));
  el.btnLotterySell?.addEventListener('click', () => openSellPickerModal(mode === 'online' ? myPeerIdx : game.turn));
  el.btnGiftSell?.addEventListener('click', () => openSellPickerModal(mode === 'online' ? myPeerIdx : game?.pendingGift?.pIdx ?? game.turn));
  el.btnCloseSellPicker?.addEventListener('click', () => el.sellPickerModal.classList.add('hidden'));
  el.btnCardOk.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'card' }) : hostApplyCard()));

  document.querySelectorAll('.auc-inc').forEach((btn) => btn.addEventListener('click', () => {
    const inc = Number(btn.dataset.inc);
    if (mode === 'online' && role === 'guest') sendHost({ type: 'aucBid', inc });
    else if (game?.auction) hostAuctionBid(game.auction.activeIds[game.auction.idx], inc);
  }));
  el.btnAucPass.addEventListener('click', () => {
    if (mode === 'online' && role === 'guest') sendHost({ type: 'aucPass' });
    else if (game?.auction) hostAuctionPass(game.auction.activeIds[game.auction.idx]);
  });

  el.btnTradeDesk.addEventListener('click', openTradeModal);
  el.dockTrade.addEventListener('click', openTradeModal);
  el.btnCloseTrade.addEventListener('click', () => el.tradeModal.classList.add('hidden'));
  el.btnSendTrade.addEventListener('click', () => {
    const fromId = mode === 'online' ? myPeerIdx : game.turn;
    const toId = Number(el.tradeTarget.value);
    const offerProps = [...el.tradeMyProps.querySelectorAll('.t-offer-cb:checked')].map((c) => Number(c.value));
    const wantProps = [...el.tradeTheirProps.querySelectorAll('.t-want-cb:checked')].map((c) => Number(c.value));
    const offerCash = Math.max(0, Number(el.tradeOfferCash.value) || 0);
    const wantCash = Math.max(0, Number(el.tradeWantCash.value) || 0);
    if (offerProps.length === 0 && wantProps.length === 0 && offerCash === 0 && wantCash === 0) { showToast('অন্তত একটি শহর বা টাকা নির্বাচন করুন।'); return; }
    const trade = { fromId, toId, offerProps, wantProps, offerCash, wantCash };
    el.tradeModal.classList.add('hidden');
    if (mode === 'online' && role === 'guest') sendHost({ type: 'tradePropose', trade });
    else hostReceiveTrade(trade);
  });
  el.btnTradeAccept.addEventListener('click', () => {
    if (!game?.pendingTrade) return;
    if (mode === 'online' && role === 'guest') sendHost({ type: 'tradeAnswer', accept: true });
    else executeTrade(game.pendingTrade);
  });
  el.btnTradeReject.addEventListener('click', () => {
    if (!game?.pendingTrade) return;
    if (mode === 'online' && role === 'guest') sendHost({ type: 'tradeAnswer', accept: false });
    else { addLog('ট্রেড প্রস্তাব বাতিল করা হয়েছে।'); game.pendingTrade = null; syncAll(); }
  });

  el.btnPremoveGo.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'premoveGo' }) : hostProceedMove()));
  el.btnPremoveReroll.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'premoveReroll' }) : hostRerollWithCard()));
  el.btnRentBargain.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'rentBargain' }) : hostRentBargain(game.pendingRent.payerId)));
  el.btnRentWaive.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'rentWaive' }) : hostRentWaive(game.pendingRent.payerId)));
  el.btnRentPay.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'rentPay' }) : hostRentPay(game.pendingRent.payerId)));
  el.btnLotteryPlay.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'lotteryPlay' }) : hostLotteryPlay(game.pendingLottery.pIdx)));
  el.btnLotterySkip.addEventListener('click', () => (mode === 'online' && role === 'guest' ? sendHost({ type: 'lotteryClose' }) : hostLotteryClose(game.pendingLottery.pIdx)));

  function renderPowerModal() {
    if (!game) return;
    const pIdx = mode === 'online' ? myPeerIdx : game.turn;
    const p = game.players[pIdx];
    el.powerOwnerLine.textContent = `${p.name}-এর পাওয়ার কার্ড:`;
    el.lockPickerWrap.classList.add('hidden');
    const cards = p.powerCards || [];
    el.powerList.innerHTML = cards.length === 0
      ? '<div class="modal-sub" style="text-align:center">আপনার কোনো পাওয়ার কার্ড বাকি নেই।</div>'
      : cards.map((k) => {
          const d = POWER_CARD_DEFS[k];
          const isLock = k === 'cityLock';
          const canUseLock = isLock && pIdx === game.turn && game.winner === null;
          return `<div class="power-card-row">
            <div><div class="prop-title">${d.icon} ${d.name}</div><div class="prop-sub">${d.desc}</div></div>
            ${canUseLock ? '<button class="btn btn-sm btn-maroon btn-open-lock" type="button">লক করুন</button>' : ''}
          </div>`;
        }).join('');
    el.powerList.querySelectorAll('.btn-open-lock').forEach((btn) => btn.addEventListener('click', () => {
      const targets = TILES.filter((t) => t.type === 'city' && game.props[t.id].owner !== null && game.props[t.id].owner !== pIdx && !isTeammate(pIdx, game.props[t.id].owner) && !isCityLocked(t));
      el.lockPickerList.innerHTML = targets.length === 0
        ? '<div class="prop-sub">লক করার মতো প্রতিপক্ষের কোনো শহর নেই।</div>'
        : targets.map((t) => `<button class="btn btn-sm btn-outline btn-pick-lock" data-tid="${t.id}" type="button">🔒 ${t.name} (${game.players[game.props[t.id].owner].name})</button>`).join('');
      el.lockPickerWrap.classList.remove('hidden');
      el.lockPickerList.querySelectorAll('.btn-pick-lock').forEach((b) => b.addEventListener('click', () => {
        const tid = Number(b.dataset.tid);
        if (mode === 'online' && role === 'guest') sendHost({ type: 'cityLock', tileId: tid });
        else hostUseCityLock(pIdx, tid);
      }));
    }));
  }
  el.btnPowerCards.addEventListener('click', () => { closeTopMenu(); renderPowerModal(); el.powerModal.classList.remove('hidden'); });
  el.btnClosePower.addEventListener('click', () => el.powerModal.classList.add('hidden'));
  el.btnGiftSkip.addEventListener('click', () => {
    if (!game?.pendingGift) return;
    if (mode === 'online' && role === 'guest') sendHost({ type: 'giftSkip' });
    else hostGiftSkip(game.pendingGift.pIdx);
  });

  function renderClubMissionsModal() {
    if (!game || !el.missionsList) return;
    const cm = game.clubMissions || { active: [], completed: [], pool: [] };
    const parts = [];
    if (cm.active.length === 0) {
      parts.push('<div class="cm-empty-pool">সব ক্লাব মিশন শেষ! আর কোনো নতুন মিশন আসবে না।</div>');
    } else {
      cm.active.forEach((m) => {
        const playersHtml = game.players.filter((p) => !p.bankrupt).map((p) => {
          const prog = getClubMissionProgress(p, m);
          const frac = m.id === 'cash_rich'
            ? `${toBnNum(Math.round(prog.cur / 1000))}k/${toBnNum(20)}k`
            : `${toBnNum(prog.cur)}/${toBnNum(prog.total)}`;
          return `<div class="cm-p-row">
            <span class="cm-dot" style="background:${p.color}">${toBnNum(p.id + 1)}</span>
            <span class="cm-p-name">${escHtml(p.name)}</span>
            <div class="cm-p-bar"><div class="cm-p-fill" style="background:${p.color};transform:scaleX(${(prog.pct / 100).toFixed(3)})"></div></div>
            <span class="cm-p-frac">${frac}</span>
          </div>`;
        }).join('');
        const rwLabel = m.isDynamic && m.id !== 'cash_rich'
          ? `পুরস্কার: ৫০% (≥₹৩,০০০)`
          : `পুরস্কার: ₹${toBnNum((m.reward || MISSION_REWARD).toLocaleString('en-IN'))}`;
        parts.push(`<div class="club-m-card">
          <div class="cm-head">
            <div class="cm-title">🎯 ${escHtml(m.title)}</div>
            <span class="cm-reward">${rwLabel}</span>
          </div>
          <div class="cm-desc">${escHtml(m.desc)}</div>
          <div class="cm-players">${playersHtml}</div>
        </div>`);
      });
    }
    if (cm.pool.length === 0 && cm.active.length > 0) {
      parts.push('<div class="cm-empty-pool">রিজার্ভের সব মিশন চালু হয়ে গেছে — এগুলো শেষ হলেই সব মিশন সম্পন্ন!</div>');
    } else if (cm.pool.length > 0) {
      parts.push(`<div class="state-group-head"><span>⏳ পরবর্তী মিশন বাকি</span><span>${toBnNum(cm.pool.length)}টি</span></div>`);
    }
    if (cm.completed.length > 0) {
      parts.push(`<div class="state-group-head"><span>🏆 সম্পন্ন মিশন</span><span>${toBnNum(cm.completed.length)}টি</span></div>`);
      cm.completed.forEach((c) => {
        parts.push(`<div class="cm-done-row">
          <span>✅ <strong>${escHtml(c.title)}</strong> — ${escHtml(c.winnerName)} (রা. ${toBnNum(c.round)})</span>
          <strong>₹${toBnNum(c.reward.toLocaleString('en-IN'))}</strong>
        </div>`);
      });
    }
    el.missionsList.innerHTML = parts.join('');
  }
  const openClubMissions = () => {
    if (!game) return;
    closeTopMenu();
    renderClubMissionsModal();
    el.missionsModal?.classList.remove('hidden');
  };
  el.btnClubMissions?.addEventListener('click', openClubMissions);
  el.btnMenuMissions?.addEventListener('click', openClubMissions);
  el.btnCloseMissions?.addEventListener('click', () => el.missionsModal?.classList.add('hidden'));

  // প্লেয়ার কার্ডে ট্যাপ করে টোকেন ও সব প্রপার্টি হাইলাইট (আবার ট্যাপে বন্ধ)
  const handlePlayerCardTap = (e) => {
    if (!game) return;
    const card = e.target.closest('[data-pid]');
    if (!card) return;
    const pid = Number(card.dataset.pid);
    if (!Number.isInteger(pid) || pid < 0 || pid >= game.players.length) return;
    if (game.players[pid].bankrupt) { showToast('এই খেলোয়াড় দেউলিয়া হয়ে গেছেন।', 1800); return; }
    highlightedPlayerId = highlightedPlayerId === pid ? null : pid;
    render();
  };
  el.mobilePlayersStrip?.addEventListener('click', handlePlayerCardTap);
  el.playersPanel?.addEventListener('click', handlePlayerCardTap);

  // "আমি কোথায়" বাটন
  el.btnWhereAmI?.addEventListener('click', () => {
    if (!game) return;
    const myIdx = mode === 'online' ? myPeerIdx : game.turn;
    const me = game.players[myIdx];
    if (!me) return;
    const tile = TILES[me.pos];
    if (!tile) return;
    highlightedPlayerId = myIdx;
    spotlightTileId = tile.id;
    clearTimeout(spotlightTimer);
    spotlightTimer = trackTimeout(() => { spotlightTileId = null; if (game) render(); }, 3200);
    let sub = tile.state || '';
    if (isBuyable(tile)) {
      const pr = game.props[tile.id];
      sub = pr.owner === null ? 'মালিকবিহীন' : (pr.owner === myIdx ? 'আপনার প্রপার্টি' : `মালিক: ${game.players[pr.owner]?.name || ''}`);
    }
    showMoveBanner(myIdx, me.name, tile.name, true, sub, 3200);
    render();
  });
  el.moveBanner?.addEventListener('click', () => el.moveBanner.classList.add('hidden'));

  function renderBankModal() {
    if (!game) return;
    const pIdx = mode === 'online' ? myPeerIdx : game.turn;
    const p = game.players[pIdx];
    el.bankOwnerLine.textContent = `${p.name} — নগদ: ₹${p.cash.toLocaleString('en-IN')}`;
    el.loanSection.classList.toggle('hidden', !game.features?.mahajonLoan);
    if (game.features?.mahajonLoan) {
      el.loanStatus.textContent = p.loan > 0
        ? `চলমান ঋণ: ₹${p.loan} (প্রতিবার শুরু পার হলে ₹${LOAN_INTEREST} সুদ)`
        : `কোনো ঋণ নেই। চাইলে ₹${LOAN_AMOUNT} ঋণ নিতে পারেন।`;
      el.btnLoanBorrow.disabled = p.loan > 0 || pIdx !== game.turn || game.winner !== null;
      el.btnLoanRepay.disabled = p.loan <= 0 || p.cash < LOAN_AMOUNT || pIdx !== game.turn || game.winner !== null;
    }
  }
  el.btnExtraPanel.addEventListener('click', () => { closeTopMenu(); renderBankModal(); el.bankModal.classList.remove('hidden'); });
  el.btnCloseBank.addEventListener('click', () => el.bankModal.classList.add('hidden'));
  el.btnLoanBorrow.addEventListener('click', () => {
    const pIdx = mode === 'online' ? myPeerIdx : game.turn;
    if (mode === 'online' && role === 'guest') sendHost({ type: 'loanBorrow' });
    else hostBorrowLoan(pIdx);
    renderBankModal();
  });
  el.btnLoanRepay.addEventListener('click', () => {
    const pIdx = mode === 'online' ? myPeerIdx : game.turn;
    if (mode === 'online' && role === 'guest') sendHost({ type: 'loanRepay' });
    else hostRepayLoan(pIdx);
    renderBankModal();
  });

  // প্রপার্টি শিট ট্যাব, একক অ্যাকর্ডিয়ন ইভেন্ট ডেলিগেশন ও স্ক্রল গার্ড
  el.propsTabs?.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('.props-tab');
    if (!tabBtn) return;
    propsActiveTab = tabBtn.dataset.tab || 'all';
    el.propsTabs.querySelectorAll('.props-tab').forEach((b) => {
      const act = b.dataset.tab === propsActiveTab;
      b.classList.toggle('active', act);
      b.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    el.propsList.scrollTop = 0;
    renderPropsModal(true);
  });
  el.propsList?.addEventListener('scroll', () => {
    propsScrolling = true;
    clearTimeout(propsScrollTimer);
    propsScrollTimer = trackTimeout(() => {
      propsScrolling = false;
      propsScrollTimer = null;
      if (propsRenderDeferred && !el.propsModal.classList.contains('hidden')) renderPropsModal(true);
    }, 180);
  }, { passive: true });
  el.propsList?.addEventListener('click', (e) => {
    if (!game) return;
    const actBtn = e.target.closest('button[data-act]');
    if (actBtn) {
      const pIdx = mode === 'online' ? myPeerIdx : game.turn;
      const tid = Number(actBtn.dataset.tid);
      const act = actBtn.dataset.act;
      if (mode === 'online' && role === 'guest') {
        sendHost({ type: act === 'sell' ? 'voluntaryAuction' : act, tileId: tid });
      } else if (act === 'build') hostBuildHouse(pIdx, tid);
      else if (act === 'sell') hostStartVoluntaryAuction(pIdx, tid);
      else hostToggleMortgage(pIdx, tid);
      return;
    }
    const accBtn = e.target.closest('button[data-acc-tid]');
    if (accBtn) {
      const tid = Number(accBtn.dataset.accTid);
      expandedPropId = expandedPropId === tid ? null : tid;
      renderPropsModal(true);
    }
  });
  el.clubSellList?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cs-tid]');
    if (!btn || !game || game.phase !== 'clubSell' || !game.pendingClubSell) return;
    const tid = Number(btn.dataset.csTid);
    const pIdx = mode === 'online' ? myPeerIdx : game.pendingClubSell.debtorId;
    if (mode === 'online' && role === 'guest') sendHost({ type: 'clubSell', tileId: tid });
    else hostClubSell(pIdx, tid);
  });

  const openProps = () => { renderPropsModal(true); el.propsModal.classList.remove('hidden'); };
  el.btnMyProps.addEventListener('click', openProps); el.dockProps.addEventListener('click', openProps);
  el.btnCloseProps.addEventListener('click', () => el.propsModal.classList.add('hidden'));
  el.dockNews.addEventListener('click', () => el.newsModal.classList.remove('hidden'));
  el.btnCloseNews.addEventListener('click', () => el.newsModal.classList.add('hidden'));
  el.btnCloseInspect.addEventListener('click', () => el.inspectModal.classList.add('hidden'));

  [el.inspectModal, el.propsModal, el.missionsModal, el.newsModal, el.tradeModal, el.lbModal, el.powerModal, el.bankModal, el.sellPickerModal].forEach((m) => {
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.add('hidden'); });
  });

  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; el.btnInstallApp.classList.remove('hidden'); });
  el.btnInstallApp.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (_) {}
    deferredPrompt = null; el.btnInstallApp.classList.add('hidden');
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }
})();
