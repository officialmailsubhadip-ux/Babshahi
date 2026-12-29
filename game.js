(() => {
  'use strict';

  const STARTING_CASH = 15000;
  const GO_SALARY = 1500;
  const JAIL_FINE = 500;
  const CLUB_FEE = 500;
  const ROOM_PREFIX = 'babshahi-bn-room-';

  const PLAYER_COLORS = ['#c62828', '#1565c0', '#1e874a', '#d98a00'];
  const PLAYER_BADGES = ['১', '২', '৩', '৪'];

  // রঙের গ্রুপ ও রঙের কোড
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

  // ৩৬ ঘরের ক্লাসিক ভারতীয় "ব্যবসায়ী" বোর্ড (প্রতি পাশে ১০ ঘর কর্নারসহ)
  // rents: [base, 1 house, 2 houses, 3 houses, hotel]
  const TILES = [
    { id: 0,  type: 'go',      name: 'শুরু',           state: '₹1,500 নিন',     emoji: '🚩' },
    { id: 1,  type: 'city',    name: 'শিলিগুড়ি',       state: 'পশ্চিমবঙ্গ',       group: 'brown',  price: 1200, rents: [100, 350, 750, 1200, 1900], houseCost: 600 },
    { id: 2,  type: 'chest',   name: 'কমিউনিটি চেস্ট',  state: 'ভাগ্য কার্ড',      emoji: '🎁' },
    { id: 3,  type: 'city',    name: 'দার্জিলিং',       state: 'পশ্চিমবঙ্গ',       group: 'brown',  price: 1400, rents: [120, 420, 880, 1400, 2200], houseCost: 600 },
    { id: 4,  type: 'tax',     name: 'আয়কর',          state: '₹1,000 বা 10%',  emoji: '🧾', amount: 1000 },
    { id: 5,  type: 'rail',    name: 'ইস্টার্ন রেলওয়ে', state: 'রেলপথ',          emoji: '🚂', price: 2000, rents: [300, 650, 1200] },
    { id: 6,  type: 'city',    name: 'পাটনা',          state: 'বিহার',           group: 'sky',    price: 1600, rents: [140, 480, 960, 1600, 2500], houseCost: 700 },
    { id: 7,  type: 'chance',  name: 'চান্স',           state: 'সুযোগ কার্ড',     emoji: '❓' },
    { id: 8,  type: 'city',    name: 'ভুবনেশ্বর',       state: 'ওড়িশা',          group: 'sky',    price: 1700, rents: [150, 500, 1020, 1700, 2650], houseCost: 700 },
    { id: 9,  type: 'jail',    name: 'জেল',            state: 'শুধু দেখা / বন্দি', emoji: '⛓️' },

    { id: 10, type: 'city',    name: 'গুয়াহাটি',       state: 'আসাম',           group: 'sky',    price: 1800, rents: [160, 540, 1100, 1800, 2800], houseCost: 700 },
    { id: 11, type: 'city',    name: 'লখনউ',           state: 'উত্তরপ্রদেশ',      group: 'pink',   price: 2000, rents: [180, 600, 1250, 2000, 3100], houseCost: 850 },
    { id: 12, type: 'utility', name: 'বিদ্যুৎ বিভাগ',    state: 'ইউটিলিটি',        emoji: '⚡', price: 1500 },
    { id: 13, type: 'city',    name: 'ইন্দোর',          state: 'মধ্যপ্রদেশ',      group: 'pink',   price: 2100, rents: [190, 640, 1320, 2100, 3250], houseCost: 850 },
    { id: 14, type: 'city',    name: 'কোচি',           state: 'কেরালা',          group: 'pink',   price: 2200, rents: [200, 680, 1400, 2250, 3400], houseCost: 850 },
    { id: 15, type: 'air',     name: 'বিমানবন্দর',      state: 'এয়ার ইন্ডিয়া',    emoji: '✈️', price: 2400, rents: [400, 900, 1500] },
    { id: 16, type: 'chest',   name: 'কমিউনিটি চেস্ট',  state: 'ভাগ্য কার্ড',      emoji: '🎁' },
    { id: 17, type: 'city',    name: 'আগ্রা',           state: 'উত্তরপ্রদেশ',      group: 'orange', price: 2400, rents: [220, 750, 1500, 2400, 3600], houseCost: 1000 },
    { id: 18, type: 'club',    name: 'ক্লাব',           state: 'বিশ্রাম / ₹500',  emoji: '☕' },

    { id: 19, type: 'city',    name: 'বারাণসী',         state: 'উত্তরপ্রদেশ',      group: 'orange', price: 2500, rents: [240, 790, 1580, 2500, 3800], houseCost: 1000 },
    { id: 20, type: 'city',    name: 'জয়পুর',          state: 'রাজস্থান',        group: 'orange', price: 2600, rents: [260, 840, 1680, 2650, 4000], houseCost: 1000 },
    { id: 21, type: 'chance',  name: 'চান্স',           state: 'সুযোগ কার্ড',     emoji: '❓' },
    { id: 22, type: 'city',    name: 'চণ্ডীগড়',         state: 'পাঞ্জাব',         group: 'red',    price: 2800, rents: [280, 900, 1800, 2850, 4300], houseCost: 1200 },
    { id: 23, type: 'rail',    name: 'সাউদার্ন রেলওয়ে', state: 'রেলপথ',          emoji: '🚄', price: 2000, rents: [300, 650, 1200] },
    { id: 24, type: 'city',    name: 'সুরাট',           state: 'গুজরাট',          group: 'red',    price: 2900, rents: [300, 960, 1900, 3000, 4500], houseCost: 1200 },
    { id: 25, type: 'city',    name: 'আহমেদাবাদ',      state: 'গুজরাট',          group: 'red',    price: 3000, rents: [320, 1020, 2050, 3200, 4700], houseCost: 1200 },
    { id: 26, type: 'city',    name: 'পুনে',            state: 'মহারাষ্ট্র',       group: 'yellow', price: 3200, rents: [340, 1100, 2200, 3400, 5000], houseCost: 1400 },
    { id: 27, type: 'gotojail',name: 'জেলে যাও',        state: 'সোজা জেলে!',      emoji: '🚨' },

    { id: 28, type: 'city',    name: 'হায়দ্রাবাদ',      state: 'তেলেঙ্গানা',       group: 'yellow', price: 3400, rents: [360, 1180, 2350, 3600, 5300], houseCost: 1400 },
    { id: 29, type: 'utility', name: 'জল সরবরাহ',       state: 'ইউটিলিটি',        emoji: '💧', price: 1500 },
    { id: 30, type: 'city',    name: 'বেঙ্গালুরু',       state: 'কর্ণাটক',         group: 'green',  price: 3600, rents: [400, 1260, 2500, 3850, 5700], houseCost: 1600 },
    { id: 31, type: 'city',    name: 'চেন্নাই',          state: 'তামিলনাড়ু',       group: 'green',  price: 3800, rents: [420, 1340, 2650, 4100, 6000], houseCost: 1600 },
    { id: 32, type: 'tax',     name: 'সম্পদ কর',        state: '₹1,000 দিন',     emoji: '🏛️', amount: 1000 },
    { id: 33, type: 'city',    name: 'দিল্লি',           state: 'রাজধানী',         group: 'royal',  price: 4200, rents: [480, 1500, 2950, 4600, 6800], houseCost: 1800 },
    { id: 34, type: 'city',    name: 'মুম্বাই',          state: 'মহারাষ্ট্র',       group: 'royal',  price: 4500, rents: [520, 1650, 3200, 5000, 7400], houseCost: 1800 },
    { id: 35, type: 'city',    name: 'কলকাতা',          state: 'পশ্চিমবঙ্গ',       group: 'royal',  price: 4800, rents: [560, 1800, 3500, 5400, 8000], houseCost: 1800 }
  ];

  // ১৪টি চান্স কার্ড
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

  // ১৪টি কমিউনিটি চেস্ট কার্ড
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

  // ১০x১০ গ্রিডে ৩৬ ঘরের অবস্থান
  function tileGridCoord(id) {
    if (id >= 0 && id <= 9) return { row: 10, col: 10 - id };      // নিচের সারি (ডান থেকে বাম)
    if (id >= 10 && id <= 17) return { row: 19 - id, col: 1 };     // বাম কলাম (নিচ থেকে উপর)
    if (id >= 18 && id <= 27) return { row: 1, col: id - 17 };     // উপরের সারি (বাম থেকে ডান)
    return { row: id - 26, col: 10 };                              // ডান কলাম (উপর থেকে নিচ)
  }

  // --- সাউন্ড ইফেক্ট (Web Audio API) ---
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

  // --- DOM এলিমেন্ট ---
  const el = {
    lobbyScreen: document.getElementById('lobby-screen'),
    gameScreen: document.getElementById('game-screen'),
    tabLocal: document.getElementById('tab-local'),
    tabOnline: document.getElementById('tab-online'),
    panelLocal: document.getElementById('panel-local'),
    panelOnline: document.getElementById('panel-online'),
    playerCount: document.getElementById('player-count'),
    playerSetupList: document.getElementById('player-setup-list'),
    btnStartLocal: document.getElementById('btn-start-local'),

    onlineName: document.getElementById('online-name'),
    btnCreateRoom: document.getElementById('btn-create-room'),
    roomCodeInput: document.getElementById('room-code-input'),
    btnJoinRoom: document.getElementById('btn-join-room'),
    onlineStatus: document.getElementById('online-status'),

    waitingModal: document.getElementById('waiting-modal'),
    hostRoomCode: document.getElementById('host-room-code'),
    waitingPlayers: document.getElementById('waiting-players'),
    btnCopyCode: document.getElementById('btn-copy-code'),
    btnStartOnline: document.getElementById('btn-start-online'),
    btnCancelRoom: document.getElementById('btn-cancel-room'),

    btnOpenRulesLobby: document.getElementById('btn-open-rules-lobby'),
    btnSoundLobby: document.getElementById('btn-sound-lobby'),
    btnInstallApp: document.getElementById('btn-install-app'),

    btnHome: document.getElementById('btn-home'),
    onlineBadge: document.getElementById('online-badge'),
    btnMyProps: document.getElementById('btn-my-props'),
    btnOpenRules: document.getElementById('btn-open-rules'),
    btnSoundGame: document.getElementById('btn-sound-game'),

    board: document.getElementById('board'),
    floatLayer: document.getElementById('float-layer'),
    clubPot: document.getElementById('club-pot'),
    turnBanner: document.getElementById('turn-banner'),
    die1: document.getElementById('die-1'),
    die2: document.getElementById('die-2'),
    btnRoll: document.getElementById('btn-roll'),
    btnEndTurn: document.getElementById('btn-end-turn'),
    btnJailPay: document.getElementById('btn-jail-pay'),
    btnJailCard: document.getElementById('btn-jail-card'),
    newsLog: document.getElementById('news-log'),
    playersPanel: document.getElementById('players-panel'),

    toast: document.getElementById('toast'),
    buyModal: document.getElementById('buy-modal'),
    buyHeader: document.getElementById('buy-header'),
    buyState: document.getElementById('buy-state'),
    buyDetails: document.getElementById('buy-details'),
    btnBuyYes: document.getElementById('btn-buy-yes'),
    btnBuyNo: document.getElementById('btn-buy-no'),

    cardModal: document.getElementById('card-modal'),
    cardBadge: document.getElementById('card-badge'),
    cardEmoji: document.getElementById('card-emoji'),
    cardText: document.getElementById('card-text'),
    btnCardOk: document.getElementById('btn-card-ok'),

    propsModal: document.getElementById('props-modal'),
    btnCloseProps: document.getElementById('btn-close-props'),
    propsOwnerLine: document.getElementById('props-owner-line'),
    propsList: document.getElementById('props-list'),

    rulesModal: document.getElementById('rules-modal'),
    btnCloseRules: document.getElementById('btn-close-rules'),

    winnerModal: document.getElementById('winner-modal'),
    winnerTitle: document.getElementById('winner-title'),
    winnerDesc: document.getElementById('winner-desc'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnWinnerHome: document.getElementById('btn-winner-home')
  };

  // --- গ্লোবাল স্টেট ---
  let mode = 'local'; // 'local' | 'online'
  let role = 'host';  // 'host' | 'guest'
  let myPeerIdx = 0;
  let peer = null;
  let roomCode = '';
  let guestConns = []; // host holds array of {conn, name}
  let hostConn = null;
  let botTimer = null;
  let busy = false;
  let deferredPrompt = null;

  let game = null;
  let pendingCard = null;
  let toastTimer = null;

  // --- লবি প্লেয়ার সেটআপ ---
  function renderPlayerSetup() {
    const n = Number(el.playerCount.value);
    const defaultNames = ['রাহুল', 'প্রিয়া', 'অমিত', 'সুমনা'];
    el.playerSetupList.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const row = document.createElement('div');
      row.className = 'p-setup-row';
      row.innerHTML = `
        <span class="p-color-dot" style="background:${PLAYER_COLORS[i]}"></span>
        <input type="text" maxlength="14" value="${defaultNames[i]}" data-pidx="${i}" class="p-name-in" />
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

  el.tabLocal.addEventListener('click', () => {
    el.tabLocal.classList.add('active');
    el.tabOnline.classList.remove('active');
    el.panelLocal.classList.remove('hidden');
    el.panelOnline.classList.add('hidden');
  });
  el.tabOnline.addEventListener('click', () => {
    el.tabOnline.classList.add('active');
    el.tabLocal.classList.remove('active');
    el.panelOnline.classList.remove('hidden');
    el.panelLocal.classList.add('hidden');
  });

  function updateSoundUI() {
    el.btnSoundLobby.textContent = sfx.enabled ? '🔊 শব্দ: চালু' : '🔇 শব্দ: বন্ধ';
    el.btnSoundGame.textContent = sfx.enabled ? '🔊' : '🔇';
  }
  updateSoundUI();
  const toggleSound = () => { sfx.toggle(); updateSoundUI(); };
  el.btnSoundLobby.addEventListener('click', toggleSound);
  el.btnSoundGame.addEventListener('click', toggleSound);

  // --- বোর্ড নির্মাণ ---
  function buildBoardDOM() {
    const center = el.board.querySelector('.board-center');
    el.board.innerHTML = '';
    el.board.appendChild(center);

    TILES.forEach((tile) => {
      const pos = tileGridCoord(tile.id);
      const cell = document.createElement('div');
      const isCorner = ['go', 'jail', 'club', 'gotojail'].includes(tile.type);
      cell.className = `tile ${isCorner ? 'corner-tile' : ''}`;
      cell.id = `tile-${tile.id}`;
      cell.style.gridRow = pos.row;
      cell.style.gridColumn = pos.col;

      const stripHtml = tile.group
        ? `<div class="tile-strip" style="background:${GROUP_COLORS[tile.group].hex}" id="strip-${tile.id}"></div>`
        : '';
      const emojiHtml = tile.emoji ? `<div class="tile-emoji">${tile.emoji}</div>` : '';
      const priceHtml = tile.price ? `<div class="tile-price">₹${tile.price.toLocaleString('en-IN')}</div>` : '';
      const ownerBarHtml = isBuyable(tile) ? `<div class="owner-bar" id="owner-${tile.id}"></div>` : '';

      cell.innerHTML = `
        ${stripHtml}
        <div class="tile-body">
          ${emojiHtml}
          <div class="tile-name">${tile.name}</div>
          <div class="tile-state">${tile.state}</div>
          ${priceHtml}
        </div>
        ${ownerBarHtml}
        <div class="token-slot" id="tokens-${tile.id}"></div>
      `;

      cell.addEventListener('click', () => inspectTile(tile));
      el.board.appendChild(cell);
    });
  }
  buildBoardDOM();

  function isBuyable(tile) {
    return ['city', 'rail', 'air', 'utility'].includes(tile.type);
  }

  function showToast(msg, ms = 2600) {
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
    setTimeout(() => div.remove(), 1400);
  }

  function addLog(msg) {
    if (!game) return;
    game.logs.unshift(msg);
    if (game.logs.length > 28) game.logs.pop();
  }

  // --- ২টি ছক্কার অঙ্কন ---
  const DIE_PIPS = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9]
  };
  function drawDie(node, val) {
    node.innerHTML = '';
    const active = DIE_PIPS[val] || [5];
    for (let i = 1; i <= 9; i++) {
      const cell = document.createElement('span');
      if (active.includes(i)) cell.className = 'pip';
      node.appendChild(cell);
    }
  }
  drawDie(el.die1, 1);
  drawDie(el.die2, 1);

  // --- নতুন গেম স্টেট ---
  function createGameState(playersConfig) {
    const props = {};
    TILES.forEach((t) => {
      if (isBuyable(t)) props[t.id] = { owner: null, houses: 0, mortgaged: false };
    });
    return {
      players: playersConfig.map((p, i) => ({
        id: i,
        name: p.name,
        isBot: !!p.isBot,
        color: PLAYER_COLORS[i],
        badge: PLAYER_BADGES[i],
        cash: STARTING_CASH,
        pos: 0,
        inJail: false,
        jailTurns: 0,
        jailCards: 0,
        bankrupt: false
      })),
      props,
      turn: 0,
      phase: 'roll', // 'roll' | 'buy' | 'card' | 'end'
      dice: [1, 1],
      doubles: 0,
      clubPot: 0,
      pendingTileId: null,
      winner: null,
      logs: ['খেলা শুরু হয়েছে! সবাই ₹15,000 নিয়ে প্রস্তুত।']
    };
  }

  // --- প্রপার্টি ও ভাড়া হিসাব ---
  function ownsFullGroup(pIdx, group) {
    if (!group) return false;
    const groupTiles = TILES.filter((t) => t.group === group);
    return groupTiles.every((t) => game.props[t.id].owner === pIdx && !game.props[t.id].mortgaged);
  }

  function calcRent(tile, propState, diceSum) {
    if (!propState || propState.owner === null || propState.mortgaged) return 0;
    const owner = propState.owner;
    if (tile.type === 'city') {
      const h = propState.houses; // 0..3 বাড়ি, 4 হোটেল
      let rent = tile.rents[h] || tile.rents[0];
      if (h === 0 && ownsFullGroup(owner, tile.group)) rent = Math.round(rent * 1.5);
      return rent;
    }
    if (tile.type === 'rail') {
      const cnt = TILES.filter((t) => t.type === 'rail' && game.props[t.id].owner === owner).length;
      return tile.rents[Math.min(cnt - 1, tile.rents.length - 1)] || 300;
    }
    if (tile.type === 'air') {
      return tile.rents[0];
    }
    if (tile.type === 'utility') {
      const cnt = TILES.filter((t) => t.type === 'utility' && game.props[t.id].owner === owner).length;
      return diceSum * (cnt >= 2 ? 120 : 60);
    }
    return 0;
  }

  function changeCash(pIdx, delta, notifyFloat = true) {
    const p = game.players[pIdx];
    p.cash += delta;
    if (notifyFloat) showFloat(delta);
    if (p.cash < 0) checkBankrupt(pIdx);
  }

  function checkBankrupt(pIdx) {
    const p = game.players[pIdx];
    if (p.bankrupt || p.cash >= 0) return;

    // স্বয়ংক্রিয়ভাবে বন্ধক দিয়ে বাঁচানোর চেষ্টা (প্রথমে বটদের জন্য বা চরম অবস্থায়)
    const unmortgaged = TILES.filter((t) => isBuyable(t) && game.props[t.id].owner === pIdx && !game.props[t.id].mortgaged);
    for (const t of unmortgaged) {
      if (p.cash >= 0) break;
      const val = Math.floor(t.price * 0.5);
      game.props[t.id].mortgaged = true;
      game.props[t.id].houses = 0;
      p.cash += val;
      addLog(`${p.name} বাধ্য হয়ে ${t.name} বন্ধক দিয়ে ₹${val} তুললেন।`);
    }

    if (p.cash < 0) {
      p.bankrupt = true;
      p.cash = 0;
      Object.keys(game.props).forEach((tid) => {
        if (game.props[tid].owner === pIdx) {
          game.props[tid].owner = null;
          game.props[tid].houses = 0;
          game.props[tid].mortgaged = false;
        }
      });
      addLog(`💥 ${p.name} দেউলিয়া হয়ে খেলা থেকে বাদ পড়লেন!`);
      showToast(`${p.name} দেউলিয়া হয়েছেন!`);
      checkWinner();
    }
  }

  function checkWinner() {
    const alive = game.players.filter((p) => !p.bankrupt);
    if (alive.length === 1) {
      game.winner = alive[0].id;
      addLog(`🏆 ${alive[0].name} এই খেলার বিজয়ী!`);
      sfx.win();
      syncAll();
    }
  }

  // --- দান ও চাল নিয়ন্ত্রণ ---
  function isMyControl() {
    if (!game || game.winner !== null) return false;
    const cur = game.players[game.turn];
    if (cur.isBot) return false;
    if (mode === 'local') return true;
    return game.turn === myPeerIdx;
  }

  async function hostRollDice() {
    if (!game || game.winner !== null || game.phase !== 'roll' || busy) return;
    busy = true;
    const p = game.players[game.turn];

    sfx.dice();
    el.die1.classList.add('rolling');
    el.die2.classList.add('rolling');
    await wait(440);
    el.die1.classList.remove('rolling');
    el.die2.classList.remove('rolling');

    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const sum = d1 + d2;
    const isDouble = d1 === d2;
    game.dice = [d1, d2];
    addLog(`${p.name} ছক্কা চাললেন: ${d1} + ${d2} = ${sum}${isDouble ? ' (ডাবল!)' : ''}`);

    if (p.inJail) {
      if (isDouble) {
        p.inJail = false;
        p.jailTurns = 0;
        addLog(`${p.name} ডাবল ফেলে জেল থেকে মুক্ত হলেন!`);
        showToast('ডাবল! জেল থেকে মুক্তি!');
      } else {
        p.jailTurns += 1;
        if (p.jailTurns >= 3) {
          p.inJail = false;
          p.jailTurns = 0;
          changeCash(p.id, -JAIL_FINE);
          game.clubPot += JAIL_FINE;
          addLog(`${p.name} ৩য় বারে ₹500 জরিমানা দিয়ে জেল থেকে বেরোলেন।`);
        } else {
          addLog(`${p.name} এখনও জেলে আছেন (${p.jailTurns}/3)।`);
          showToast(`${p.name} এখনও জেলে আছেন!`);
          game.doubles = 0;
          game.phase = 'end';
          busy = false;
          syncAll();
          maybeBotAct();
          return;
        }
      }
    } else if (isDouble) {
      game.doubles += 1;
      if (game.doubles >= 3) {
        sendToJail(p.id, 'পরপর ৩ বার ডাবল পড়ায় সরাসরি জেলে গেলেন!');
        game.doubles = 0;
        game.phase = 'end';
        busy = false;
        syncAll();
        maybeBotAct();
        return;
      }
    } else {
      game.doubles = 0;
    }

    // ধাপে ধাপে টোকেন হাঁটানো
    for (let s = 0; s < sum; s++) {
      const prev = p.pos;
      p.pos = (p.pos + 1) % TILES.length;
      if (p.pos === 0 && prev !== 0) {
        changeCash(p.id, GO_SALARY);
        addLog(`${p.name} শুরু ঘর পার করে ₹1,500 বেতন পেলেন।`);
        showToast(`${p.name} পেলেন ₹1,500!`);
      }
      sfx.step();
      render();
      await wait(140);
    }

    await resolveTile(p.id, sum);
    busy = false;
    syncAll();
    maybeBotAct();
  }

  function sendToJail(pIdx, reason) {
    const p = game.players[pIdx];
    p.pos = 9;
    p.inJail = true;
    p.jailTurns = 0;
    game.doubles = 0;
    sfx.jail();
    addLog(`🚨 ${p.name}: ${reason}`);
    showToast(`${p.name} জেলে গেলেন!`);
  }

  async function resolveTile(pIdx, diceSum) {
    const p = game.players[pIdx];
    const tile = TILES[p.pos];

    if (tile.type === 'go') {
      game.phase = 'end';
      return;
    }

    if (tile.type === 'jail') {
      addLog(`${p.name} জেল ঘরের বাইরে দিয়ে যাচ্ছেন।`);
      game.phase = 'end';
      return;
    }

    if (tile.type === 'gotojail') {
      sendToJail(pIdx, 'সোজা জেলে পাঠানো হলো!');
      game.phase = 'end';
      return;
    }

    if (tile.type === 'club') {
      if (game.clubPot > 0) {
        const win = game.clubPot;
        game.clubPot = 0;
        changeCash(pIdx, win);
        addLog(`☕ ${p.name} ক্লাব পট থেকে ₹${win} জিতে নিলেন!`);
        showToast(`ক্লাব পট জিতেছেন: ₹${win}!`);
      } else {
        changeCash(pIdx, -CLUB_FEE);
        game.clubPot += CLUB_FEE;
        addLog(`☕ ${p.name} ক্লাব ফি ₹500 পটে জমা দিলেন।`);
      }
      game.phase = 'end';
      return;
    }

    if (tile.type === 'tax') {
      const amt = tile.id === 4 ? Math.min(1000, Math.round(p.cash * 0.1)) : tile.amount;
      const finalAmt = Math.max(200, amt);
      sfx.pay();
      changeCash(pIdx, -finalAmt);
      game.clubPot += finalAmt;
      addLog(`🧾 ${p.name} ${tile.name} বাবদ ₹${finalAmt} দিলেন।`);
      showToast(`${tile.name}: -₹${finalAmt}`);
      game.phase = 'end';
      return;
    }

    if (tile.type === 'chance' || tile.type === 'chest') {
      const deck = tile.type === 'chance' ? CHANCE_CARDS : CHEST_CARDS;
      const card = deck[Math.floor(Math.random() * deck.length)];
      pendingCard = { pIdx, card, kind: tile.type === 'chance' ? 'চান্স কার্ড' : 'কমিউনিটি চেস্ট' };
      game.phase = 'card';
      showCardModal(pendingCard);
      return;
    }

    if (isBuyable(tile)) {
      const st = game.props[tile.id];
      if (st.owner === null) {
        game.pendingTileId = tile.id;
        game.phase = 'buy';
        if (!p.isBot && (mode === 'local' || pIdx === myPeerIdx)) {
          showBuyModal(tile);
        }
        return;
      }
      if (st.owner === pIdx) {
        addLog(`${p.name} নিজের প্রপার্টি ${tile.name}-এ আছেন।`);
        game.phase = 'end';
        return;
      }
      if (st.mortgaged) {
        addLog(`${tile.name} বন্ধক থাকায় কোনো ভাড়া দিতে হয়নি।`);
        game.phase = 'end';
        return;
      }
      const rent = calcRent(tile, st, diceSum);
      const ownerP = game.players[st.owner];
      sfx.pay();
      changeCash(pIdx, -rent);
      if (!ownerP.bankrupt) changeCash(st.owner, rent, false);
      addLog(`💸 ${p.name} ভাড়া দিলেন ₹${rent} → ${ownerP.name} (${tile.name})।`);
      showToast(`${tile.name}-এর ভাড়া -₹${rent} (${ownerP.name})`);
      game.phase = 'end';
    }
  }

  function hostApplyCard() {
    if (!pendingCard || !game) return;
    const { pIdx, card } = pendingCard;
    const p = game.players[pIdx];
    pendingCard = null;
    el.cardModal.classList.add('hidden');
    addLog(`🎴 ${p.name}: "${card.text}"`);

    if (card.type === 'cash') {
      sfx.buy();
      changeCash(pIdx, card.amount);
    } else if (card.type === 'pay') {
      sfx.pay();
      changeCash(pIdx, -card.amount);
      game.clubPot += card.amount;
    } else if (card.type === 'jailcard') {
      p.jailCards += 1;
      sfx.buy();
    } else if (card.type === 'gotojail') {
      sendToJail(pIdx, card.text);
    } else if (card.type === 'winPot') {
      if (game.clubPot > 0) {
        changeCash(pIdx, game.clubPot);
        game.clubPot = 0;
        sfx.buy();
      } else {
        changeCash(pIdx, 500);
      }
    } else if (card.type === 'collectAll') {
      let total = 0;
      game.players.forEach((other) => {
        if (other.id !== pIdx && !other.bankrupt) {
          changeCash(other.id, -card.amount, false);
          total += card.amount;
        }
      });
      changeCash(pIdx, total);
      sfx.buy();
    } else if (card.type === 'repairs') {
      let count = 0;
      Object.values(game.props).forEach((pr) => {
        if (pr.owner === pIdx) count += pr.houses;
      });
      const fee = count * card.perHouse;
      if (fee > 0) {
        sfx.pay();
        changeCash(pIdx, -fee);
        game.clubPot += fee;
      }
    } else if (card.type === 'move') {
      if (card.collectGo && card.target < p.pos) {
        changeCash(pIdx, GO_SALARY);
        addLog(`${p.name} শুরু ঘর পার করে ₹1,500 পেলেন।`);
      }
      p.pos = card.target;
      game.phase = 'end';
      resolveTile(pIdx, game.dice[0] + game.dice[1]).then(() => {
        syncAll();
        maybeBotAct();
      });
      return;
    } else if (card.type === 'step') {
      p.pos = (p.pos + card.delta + TILES.length) % TILES.length;
      game.phase = 'end';
      resolveTile(pIdx, game.dice[0] + game.dice[1]).then(() => {
        syncAll();
        maybeBotAct();
      });
      return;
    }

    game.phase = 'end';
    syncAll();
    maybeBotAct();
  }

  function hostBuyDecision(buy) {
    if (!game || game.phase !== 'buy' || game.pendingTileId === null) return;
    const tile = TILES[game.pendingTileId];
    const p = game.players[game.turn];
    el.buyModal.classList.add('hidden');
    game.pendingTileId = null;

    if (buy && p.cash >= tile.price) {
      game.props[tile.id].owner = p.id;
      changeCash(p.id, -tile.price);
      sfx.buy();
      addLog(`🏡 ${p.name} ₹${tile.price} দিয়ে ${tile.name} কিনে নিলেন!`);
      showToast(`${tile.name} কেনা হয়েছে!`);
    } else {
      addLog(`${p.name} ${tile.name} কেনেননি।`);
    }
    game.phase = 'end';
    syncAll();
    maybeBotAct();
  }

  function hostEndTurn() {
    if (!game || game.winner !== null || game.phase !== 'end') return;
    const cur = game.players[game.turn];

    // ডাবল পড়লে ও জেলে না থাকলে অতিরিক্ত দান
    if (game.doubles > 0 && !cur.inJail && !cur.bankrupt) {
      game.phase = 'roll';
      addLog(`🎲 ডাবল! ${cur.name} আবার ছক্কা চালবেন।`);
      syncAll();
      maybeBotAct();
      return;
    }

    game.doubles = 0;
    let next = (game.turn + 1) % game.players.length;
    let safety = 0;
    while (game.players[next].bankrupt && safety < 5) {
      next = (next + 1) % game.players.length;
      safety++;
    }
    game.turn = next;
    game.phase = 'roll';
    addLog(`এখন ${game.players[next].name}-এর দান।`);
    syncAll();
    maybeBotAct();
  }

  function hostJailPay() {
    if (!game || !game.players[game.turn].inJail) return;
    const p = game.players[game.turn];
    if (p.cash < JAIL_FINE) {
      showToast('পর্যাপ্ত টাকা নেই! প্রপার্টি বন্ধক দিন।');
      return;
    }
    p.inJail = false;
    p.jailTurns = 0;
    changeCash(p.id, -JAIL_FINE);
    game.clubPot += JAIL_FINE;
    sfx.pay();
    addLog(`₹500 জরিমানা দিয়ে ${p.name} জেল থেকে মুক্ত হলেন।`);
    syncAll();
  }

  function hostJailCard() {
    if (!game || !game.players[game.turn].inJail) return;
    const p = game.players[game.turn];
    if (p.jailCards <= 0) return;
    p.jailCards -= 1;
    p.inJail = false;
    p.jailTurns = 0;
    sfx.buy();
    addLog(`মুক্তির কার্ড ব্যবহার করে ${p.name} জেল থেকে বেরোলেন।`);
    syncAll();
  }

  function hostBuildHouse(pIdx, tileId) {
    const tile = TILES[tileId];
    const pr = game.props[tileId];
    const p = game.players[pIdx];
    if (!tile || tile.type !== 'city' || pr.owner !== pIdx || pr.mortgaged) return;
    if (!ownsFullGroup(pIdx, tile.group)) {
      showToast('একই রঙের সব শহর মালিকানাধীন হতে হবে!');
      return;
    }
    if (pr.houses >= 4) return;
    if (p.cash < tile.houseCost) {
      showToast('বাড়ি/হোটেল বানানোর মতো টাকা নেই!');
      return;
    }
    changeCash(pIdx, -tile.houseCost);
    pr.houses += 1;
    sfx.buy();
    addLog(`🏗️ ${p.name} ${tile.name}-এ ${pr.houses === 4 ? 'হোটেল' : `${pr.houses} নম্বর বাড়ি`} তৈরি করলেন!`);
    syncAll();
    renderPropsModal();
  }

  function hostToggleMortgage(pIdx, tileId) {
    const tile = TILES[tileId];
    const pr = game.props[tileId];
    const p = game.players[pIdx];
    if (!tile || pr.owner !== pIdx) return;

    if (!pr.mortgaged) {
      const amt = Math.floor(tile.price * 0.5);
      pr.mortgaged = true;
      pr.houses = 0;
      changeCash(pIdx, amt);
      addLog(`🏦 ${p.name} ${tile.name} বন্ধক রেখে ₹${amt} তুললেন।`);
    } else {
      const cost = Math.ceil(tile.price * 0.55);
      if (p.cash < cost) {
        showToast(`বন্ধক তুলতে ₹${cost} লাগবে!`);
        return;
      }
      pr.mortgaged = false;
      changeCash(pIdx, -cost);
      addLog(`✅ ${p.name} ₹${cost} দিয়ে ${tile.name} বন্ধক মুক্ত করলেন।`);
    }
    syncAll();
    renderPropsModal();
  }

  // --- স্মার্ট AI বট ---
  function maybeBotAct() {
    clearTimeout(botTimer);
    if (!game || game.winner !== null || (mode === 'online' && role !== 'host')) return;
    const p = game.players[game.turn];
    if (!p.isBot || p.bankrupt) return;

    botTimer = setTimeout(() => {
      if (!game || game.winner !== null) return;
      if (game.phase === 'roll') {
        if (p.inJail && p.jailCards > 0) hostJailCard();
        else if (p.inJail && p.cash >= 2500) hostJailPay();
        hostRollDice();
      } else if (game.phase === 'buy') {
        const tile = TILES[game.pendingTileId];
        hostBuyDecision(tile && p.cash >= tile.price + 1200);
      } else if (game.phase === 'card') {
        hostApplyCard();
      } else if (game.phase === 'end') {
        hostEndTurn();
      }
    }, 900);
  }

  // --- মডাল ---
  function showBuyModal(tile) {
    const color = tile.group ? GROUP_COLORS[tile.group].hex : '#7b1b22';
    el.buyHeader.style.background = color;
    el.buyHeader.textContent = tile.name;
    el.buyState.style.background = color;
    el.buyState.textContent = tile.state;
    const p = game.players[game.turn];
    el.btnBuyYes.disabled = p.cash < tile.price;

    let extra = '';
    if (tile.type === 'city') {
      extra = `
        <div>মূল ভাড়া: <strong>₹${tile.rents[0]}</strong></div>
        <div>১ বাড়ি: ₹${tile.rents[1]} | ২ বাড়ি: ₹${tile.rents[2]}</div>
        <div>৩ বাড়ি: ₹${tile.rents[3]} | হোটেল: <strong>₹${tile.rents[4]}</strong></div>
        <div>বাড়ি/হোটেল খরচ: <strong>₹${tile.houseCost}</strong></div>
      `;
    } else if (tile.type === 'rail') {
      extra = `<div>১ রেলওয়ে ভাড়া: ₹300 | ২ রেলওয়ে ভাড়া: ₹650</div>`;
    } else if (tile.type === 'air') {
      extra = `<div>বিমানবন্দর ভাড়া: <strong>₹400</strong></div>`;
    } else {
      extra = `<div>ভাড়া: ছক্কার যোগফল × ৬০ (দুটো থাকলে × ১২০)</div>`;
    }
    el.buyDetails.innerHTML = `<div>দাম: <strong>₹${tile.price.toLocaleString('en-IN')}</strong></div>${extra}`;
    el.buyModal.classList.remove('hidden');
  }

  function showCardModal(pc) {
    el.cardBadge.textContent = pc.kind;
    el.cardEmoji.textContent = pc.card.emoji;
    el.cardText.textContent = pc.card.text;
    el.cardModal.classList.remove('hidden');
  }

  function inspectTile(tile) {
    if (!isBuyable(tile) || !game) return;
    const pr = game.props[tile.id];
    const ownerText = pr.owner === null ? 'মালিকবিহীন' : `মালিক: ${game.players[pr.owner].name}`;
    showToast(`${tile.name} (${tile.state}) · দাম ₹${tile.price} · ${ownerText}`, 3200);
  }

  function renderPropsModal() {
    if (!game) return;
    const pIdx = mode === 'online' ? myPeerIdx : game.turn;
    const p = game.players[pIdx];
    el.propsOwnerLine.textContent = `${p.name} — নগদ: ₹${p.cash.toLocaleString('en-IN')}`;
    const owned = TILES.filter((t) => isBuyable(t) && game.props[t.id].owner === pIdx);
    el.propsList.innerHTML = '';

    if (owned.length === 0) {
      el.propsList.innerHTML = '<div class="modal-sub" style="text-align:center">এখনো কোনো প্রপার্টি কেনা হয়নি।</div>';
      return;
    }

    owned.forEach((tile) => {
      const pr = game.props[tile.id];
      const color = tile.group ? GROUP_COLORS[tile.group].hex : '#5b3b29';
      const canBuild = tile.type === 'city' && ownsFullGroup(pIdx, tile.group) && !pr.mortgaged && pr.houses < 4;
      const hLabel = pr.houses === 4 ? '🏨 হোটেল' : (pr.houses > 0 ? `${'🏠'.repeat(pr.houses)}` : 'খালি জমি');

      const row = document.createElement('div');
      row.className = 'prop-row';
      row.style.borderLeftColor = color;
      row.innerHTML = `
        <div class="prop-row-top">
          <div>
            <div class="prop-title">${tile.name} (${tile.state})</div>
            <div class="prop-sub">${pr.mortgaged ? 'বন্ধককৃত' : hLabel} · দাম ₹${tile.price}</div>
          </div>
        </div>
        <div class="prop-actions">
          ${tile.type === 'city' ? `<button class="btn btn-sm btn-gold" data-act="build" data-tid="${tile.id}" ${canBuild ? '' : 'disabled'}>${pr.houses === 3 ? 'হোটেল বানান' : 'বাড়ি বানান'} (₹${tile.houseCost})</button>` : ''}
          <button class="btn btn-sm btn-outline" data-act="mort" data-tid="${tile.id}">${pr.mortgaged ? `বন্ধক তুলুন (₹${Math.ceil(tile.price * 0.55)})` : `বন্ধক দিন (+₹${Math.floor(tile.price * 0.5)})`}</button>
        </div>
      `;
      row.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tid = Number(btn.dataset.tid);
          const act = btn.dataset.act;
          if (mode === 'online' && role === 'guest') {
            sendHost({ type: act, tileId: tid });
          } else if (act === 'build') {
            hostBuildHouse(pIdx, tid);
          } else {
            hostToggleMortgage(pIdx, tid);
          }
        });
      });
      el.propsList.appendChild(row);
    });
  }

  // --- রেন্ডারিং ---
  function render() {
    if (!game) return;
    const cur = game.players[game.turn];
    const control = isMyControl();

    el.clubPot.textContent = `₹${game.clubPot.toLocaleString('en-IN')}`;
    el.turnBanner.textContent = `কার দান: ${cur.name}${cur.inJail ? ' (জেলে)' : ''}`;
    drawDie(el.die1, game.dice[0]);
    drawDie(el.die2, game.dice[1]);

    // বাটন দৃশ্যমানতা
    el.btnRoll.classList.toggle('hidden', game.phase !== 'roll' || game.winner !== null);
    el.btnRoll.disabled = !control || busy;
    el.btnEndTurn.classList.toggle('hidden', game.phase !== 'end' || game.winner !== null);
    el.btnEndTurn.disabled = !control;
    el.btnJailPay.classList.toggle('hidden', !(game.phase === 'roll' && cur.inJail && control));
    el.btnJailCard.classList.toggle('hidden', !(game.phase === 'roll' && cur.inJail && cur.jailCards > 0 && control));

    // বোর্ডের সব ঘর আপডেট
    TILES.forEach((tile) => {
      const cell = document.getElementById(`tile-${tile.id}`);
      const slot = document.getElementById(`tokens-${tile.id}`);
      if (!cell || !slot) return;
      cell.classList.toggle('active-tile', cur.pos === tile.id && !cur.bankrupt);
      slot.innerHTML = '';

      if (isBuyable(tile)) {
        const pr = game.props[tile.id];
        cell.classList.toggle('mortgaged', pr.mortgaged);
        const ownerBar = document.getElementById(`owner-${tile.id}`);
        if (ownerBar) ownerBar.style.background = pr.owner !== null ? game.players[pr.owner].color : 'transparent';
        const strip = document.getElementById(`strip-${tile.id}`);
        if (strip) {
          strip.innerHTML = pr.houses === 4
            ? '<span class="house-pip">🏨</span>'
            : '<span class="house-pip">🏠</span>'.repeat(pr.houses);
        }
      }
    });

    // টোকেন বসানো
    game.players.forEach((p) => {
      if (p.bankrupt) return;
      const slot = document.getElementById(`tokens-${p.pos}`);
      if (!slot) return;
      const tok = document.createElement('div');
      tok.className = 'token';
      tok.style.background = p.color;
      tok.textContent = p.badge;
      slot.appendChild(tok);
    });

    // প্লেয়ার কার্ড প্যানেল
    el.playersPanel.innerHTML = '';
    game.players.forEach((p) => {
      const ownedCount = Object.values(game.props).filter((pr) => pr.owner === p.id).length;
      const card = document.createElement('div');
      card.className = `player-card ${p.id === game.turn && !p.bankrupt ? 'active' : ''} ${p.bankrupt ? 'bankrupt' : ''}`;
      card.innerHTML = `
        <div class="pc-top">
          <span class="pc-dot" style="background:${p.color}"></span>
          <span class="pc-name">${p.name} ${p.isBot ? '🤖' : ''}</span>
          <span class="pc-cash">₹${p.cash.toLocaleString('en-IN')}</span>
        </div>
        <div class="pc-meta">
          <span class="pc-tag">প্রপার্টি: ${ownedCount}</span>
          ${p.inJail ? '<span class="pc-tag jail">জেলে</span>' : ''}
          ${p.jailCards > 0 ? `<span class="pc-tag">মুক্তির কার্ড: ${p.jailCards}</span>` : ''}
        </div>
      `;
      el.playersPanel.appendChild(card);
    });

    // খেলার খবর
    el.newsLog.innerHTML = game.logs.slice(0, 12).map((l) => `<div class="news-item">• ${l}</div>`).join('');

    // বিজয়ী মডাল
    if (game.winner !== null) {
      const w = game.players[game.winner];
      el.winnerTitle.textContent = `${w.name} বিজয়ী!`;
      el.winnerDesc.textContent = `মোট নগদ: ₹${w.cash.toLocaleString('en-IN')} — দুর্দান্ত ব্যবসা করেছেন!`;
      el.winnerModal.classList.remove('hidden');
    } else {
      el.winnerModal.classList.add('hidden');
    }
  }

  // --- অনলাইন মাল্টিপ্লেয়ার (PeerJS) ---
  function cleanupPeer() {
    clearTimeout(botTimer);
    guestConns.forEach((g) => { try { g.conn.close(); } catch (_) {} });
    guestConns = [];
    if (hostConn) { try { hostConn.close(); } catch (_) {} hostConn = null; }
    if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
    roomCode = '';
  }

  function sendHost(msg) {
    if (hostConn && hostConn.open) {
      try { hostConn.send(msg); } catch (_) {}
    }
  }

  function syncAll() {
    if (mode === 'online' && role === 'host') {
      guestConns.forEach((g) => {
        if (g.conn.open) {
          try { g.conn.send({ type: 'state', state: game, pendingCard }); } catch (_) {}
        }
      });
    }
    render();
  }

  function renderWaitingList() {
    const names = [myOnlineName(), ...guestConns.map((g) => g.name)];
    el.waitingPlayers.innerHTML = names.map((nm, i) => `<div>${PLAYER_BADGES[i]}. ${nm}</div>`).join('');
    el.btnStartOnline.disabled = names.length < 2;
  }

  const myOnlineName = () => (el.onlineName.value || '').trim().slice(0, 14) || 'প্লেয়ার';

  function showOnlineError(msg) {
    el.onlineStatus.textContent = msg;
    el.onlineStatus.classList.toggle('hidden', !msg);
  }

  el.btnCreateRoom.addEventListener('click', () => {
    if (typeof Peer === 'undefined') {
      showOnlineError('ইন্টারনেট সংযোগ পরীক্ষা করুন (PeerJS লোড হয়নি)।');
      return;
    }
    cleanupPeer();
    mode = 'online';
    role = 'host';
    myPeerIdx = 0;
    roomCode = String(Math.floor(1000 + Math.random() * 9000));
    el.hostRoomCode.textContent = roomCode;
    el.waitingModal.classList.remove('hidden');
    renderWaitingList();

    peer = new Peer(ROOM_PREFIX + roomCode);
    peer.on('connection', (conn) => {
      if (guestConns.length >= 3) { conn.close(); return; }
      const entry = { conn, name: 'বন্ধু', idx: guestConns.length + 1 };
      guestConns.push(entry);
      conn.on('data', (msg) => {
        if (msg.type === 'hello') {
          entry.name = (msg.name || 'বন্ধু').slice(0, 14);
          conn.send({ type: 'welcome', idx: entry.idx });
          renderWaitingList();
        } else if (game && msg.type === 'roll' && game.turn === entry.idx) hostRollDice();
        else if (game && msg.type === 'buy' && game.turn === entry.idx) hostBuyDecision(msg.buy);
        else if (game && msg.type === 'card' && game.turn === entry.idx) hostApplyCard();
        else if (game && msg.type === 'end' && game.turn === entry.idx) hostEndTurn();
        else if (game && msg.type === 'jailPay' && game.turn === entry.idx) hostJailPay();
        else if (game && msg.type === 'jailCard' && game.turn === entry.idx) hostJailCard();
        else if (game && msg.type === 'build') hostBuildHouse(entry.idx, msg.tileId);
        else if (game && msg.type === 'mort') hostToggleMortgage(entry.idx, msg.tileId);
      });
      conn.on('close', () => {
        guestConns = guestConns.filter((g) => g !== entry);
        renderWaitingList();
      });
    });
    peer.on('error', () => {
      el.waitingModal.classList.add('hidden');
      showOnlineError('রুম তৈরি করা যায়নি। আবার চেষ্টা করুন।');
      cleanupPeer();
    });
  });

  el.btnStartOnline.addEventListener('click', () => {
    const configs = [{ name: myOnlineName(), isBot: false }, ...guestConns.map((g) => ({ name: g.name, isBot: false }))];
    el.waitingModal.classList.add('hidden');
    el.onlineBadge.textContent = `রুম ${roomCode}`;
    el.onlineBadge.classList.remove('hidden');
    showScreen('game');
    game = createGameState(configs);
    syncAll();
  });

  el.btnJoinRoom.addEventListener('click', () => {
    const code = (el.roomCodeInput.value || '').replace(/\D/g, '').slice(0, 4);
    if (code.length !== 4) { showOnlineError('সঠিক ৪-অঙ্কের রুম কোড দিন।'); return; }
    if (typeof Peer === 'undefined') { showOnlineError('ইন্টারনেট সংযোগ পরীক্ষা করুন।'); return; }
    cleanupPeer();
    mode = 'online';
    role = 'guest';
    roomCode = code;
    showOnlineError('রুমে সংযোগ করা হচ্ছে…');

    peer = new Peer();
    peer.on('open', () => {
      hostConn = peer.connect(ROOM_PREFIX + code, { reliable: true });
      hostConn.on('open', () => {
        showOnlineError('');
        hostConn.send({ type: 'hello', name: myOnlineName() });
      });
      hostConn.on('data', (msg) => {
        if (msg.type === 'welcome') {
          myPeerIdx = msg.idx;
          el.onlineBadge.textContent = `রুম ${code}`;
          el.onlineBadge.classList.remove('hidden');
          showOnlineError('রুমে যুক্ত হয়েছেন! হোস্ট খেলা শুরু করা পর্যন্ত অপেক্ষা করুন…');
        } else if (msg.type === 'state') {
          game = msg.state;
          pendingCard = msg.pendingCard || null;
          showScreen('game');
          if (game.phase === 'buy' && game.turn === myPeerIdx && game.pendingTileId !== null) {
            showBuyModal(TILES[game.pendingTileId]);
          } else {
            el.buyModal.classList.add('hidden');
          }
          if (game.phase === 'card' && game.turn === myPeerIdx && pendingCard) {
            showCardModal(pendingCard);
          } else {
            el.cardModal.classList.add('hidden');
          }
          render();
        }
      });
      hostConn.on('close', () => {
        showToast('হোস্ট সংযোগ বিচ্ছিন্ন করেছেন।');
        goHome();
      });
    });
    peer.on('error', () => {
      showOnlineError('রুম পাওয়া যায়নি। কোডটি আবার চেক করুন।');
      cleanupPeer();
    });
  });

  el.btnCopyCode.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(roomCode); el.btnCopyCode.textContent = 'কপি হয়েছে!'; }
    catch (_) { el.btnCopyCode.textContent = roomCode; }
  });
  el.btnCancelRoom.addEventListener('click', goHome);

  // --- লোকাল শুরু ও স্ক্রিন পরিবর্তন ---
  function showScreen(name) {
    el.lobbyScreen.classList.toggle('active', name === 'lobby');
    el.gameScreen.classList.toggle('active', name === 'game');
  }

  function startLocalGame() {
    cleanupPeer();
    mode = 'local';
    role = 'host';
    myPeerIdx = 0;
    el.onlineBadge.classList.add('hidden');
    const nameInputs = el.playerSetupList.querySelectorAll('.p-name-in');
    const typeInputs = el.playerSetupList.querySelectorAll('.p-type-in');
    const configs = [];
    for (let i = 0; i < nameInputs.length; i++) {
      configs.push({
        name: (nameInputs[i].value || '').trim() || `প্লেয়ার ${PLAYER_BADGES[i]}`,
        isBot: typeInputs[i].value === 'bot'
      });
    }
    showScreen('game');
    game = createGameState(configs);
    syncAll();
    maybeBotAct();
  }

  function goHome() {
    clearTimeout(botTimer);
    cleanupPeer();
    game = null;
    pendingCard = null;
    ['waitingModal', 'buyModal', 'cardModal', 'propsModal', 'winnerModal'].forEach((k) => el[k].classList.add('hidden'));
    showScreen('lobby');
  }

  // --- বাটন ইভেন্ট ---
  el.btnStartLocal.addEventListener('click', startLocalGame);
  el.btnHome.addEventListener('click', goHome);
  el.btnWinnerHome.addEventListener('click', goHome);
  el.btnPlayAgain.addEventListener('click', () => {
    el.winnerModal.classList.add('hidden');
    if (mode === 'local') startLocalGame();
    else if (role === 'host') {
      game = createGameState(game.players.map((p) => ({ name: p.name, isBot: p.isBot })));
      syncAll();
    }
  });

  el.btnRoll.addEventListener('click', () => {
    if (mode === 'online' && role === 'guest') sendHost({ type: 'roll' });
    else hostRollDice();
  });
  el.btnEndTurn.addEventListener('click', () => {
    if (mode === 'online' && role === 'guest') sendHost({ type: 'end' });
    else hostEndTurn();
  });
  el.btnJailPay.addEventListener('click', () => {
    if (mode === 'online' && role === 'guest') sendHost({ type: 'jailPay' });
    else hostJailPay();
  });
  el.btnJailCard.addEventListener('click', () => {
    if (mode === 'online' && role === 'guest') sendHost({ type: 'jailCard' });
    else hostJailCard();
  });

  el.btnBuyYes.addEventListener('click', () => {
    if (mode === 'online' && role === 'guest') sendHost({ type: 'buy', buy: true });
    else hostBuyDecision(true);
  });
  el.btnBuyNo.addEventListener('click', () => {
    if (mode === 'online' && role === 'guest') sendHost({ type: 'buy', buy: false });
    else hostBuyDecision(false);
  });
  el.btnCardOk.addEventListener('click', () => {
    if (mode === 'online' && role === 'guest') sendHost({ type: 'card' });
    else hostApplyCard();
  });

  el.btnMyProps.addEventListener('click', () => { renderPropsModal(); el.propsModal.classList.remove('hidden'); });
  el.btnCloseProps.addEventListener('click', () => el.propsModal.classList.add('hidden'));
  el.btnOpenRules.addEventListener('click', () => el.rulesModal.classList.remove('hidden'));
  el.btnOpenRulesLobby.addEventListener('click', () => el.rulesModal.classList.remove('hidden'));
  el.btnCloseRules.addEventListener('click', () => el.rulesModal.classList.add('hidden'));

  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

  // --- PWA ইনস্টল ---
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    el.btnInstallApp.classList.remove('hidden');
  });
  el.btnInstallApp.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (_) {}
    deferredPrompt = null;
    el.btnInstallApp.classList.add('hidden');
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }
})();
