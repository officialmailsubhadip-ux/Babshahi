(() => {
  'use strict';

  const STARTING_CASH = 15000;
  const GO_SALARY = 1500;
  const JAIL_FINE = 500;
  const CLUB_FEE = 500;
  const ROOM_PREFIX = 'babshahi-bn-room-';
  const SAVE_KEY = 'babshahi_save_v3';
  const LB_KEY = 'babshahi_lb_v3';

  const PLAYER_COLORS = ['#e53935', '#1565c0', '#1b8a49', '#ef8c00'];
  const PLAYER_BADGES = ['🚗', '💎', '👑', '🚀'];
  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBnNum = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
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
    { id: 4,  type: 'tax',     name: 'আয়কর',          state: '₹1,000 বা 10%',   img: 'tax', amount: 1000 },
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
    { id: 32, type: 'tax',     name: 'সম্পদ কর',        state: '₹1,000 দিন',      img: 'tax', amount: 1000 },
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
    matchTimer: document.getElementById('match-timer'),
    playerSetupList: document.getElementById('player-setup-list'),
    btnStartLocal: document.getElementById('btn-start-local'),
    btnResumeSave: document.getElementById('btn-resume-save'),
    btnShowTourLobby: document.getElementById('btn-show-tour-lobby'),
    btnLeaderboard: document.getElementById('btn-leaderboard'),

    onlineName: document.getElementById('online-name'),
    onlineTimer: document.getElementById('online-timer'),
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
    timerPill: document.getElementById('timer-pill'),
    onlineBadge: document.getElementById('online-badge'),
    btnTradeDesk: document.getElementById('btn-trade-desk'),
    btnMyProps: document.getElementById('btn-my-props'),
    btnOpenRules: document.getElementById('btn-open-rules'),
    btnVoiceGame: document.getElementById('btn-voice-game'),
    btnThemeGame: document.getElementById('btn-theme-game'),
    btnSoundGame: document.getElementById('btn-sound-game'),

    mobilePlayersStrip: document.getElementById('mobile-players-strip'),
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

    auctionModal: document.getElementById('auction-modal'),
    aucArt: document.getElementById('auc-art'),
    aucRibbon: document.getElementById('auc-ribbon'),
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
    propsList: document.getElementById('props-list'),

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
    btnWinnerHome: document.getElementById('btn-winner-home')
  };

  // --- থিম, শব্দ ও কণ্ঠ টগল ---
  let darkTheme = localStorage.getItem('babshahi_theme') === 'dark';
  function applyTheme() {
    document.body.classList.toggle('dark-theme', darkTheme);
    el.btnThemeLobby.textContent = darkTheme ? '☀️ লাইট' : '🌙 ডার্ক';
    el.btnThemeGame.textContent = darkTheme ? '☀️' : '🌙';
  }
  applyTheme();
  const toggleTheme = () => { darkTheme = !darkTheme; localStorage.setItem('babshahi_theme', darkTheme ? 'dark' : 'light'); applyTheme(); };
  el.btnThemeLobby.addEventListener('click', toggleTheme);
  el.btnThemeGame.addEventListener('click', toggleTheme);

  function updateAudioUI() {
    el.btnSoundLobby.textContent = sfx.enabled ? '🔊 শব্দ: চালু' : '🔇 শব্দ: বন্ধ';
    el.btnSoundGame.textContent = sfx.enabled ? '🔊' : '🔇';
    el.btnVoiceLobby.textContent = voiceEnabled ? '🗣️ কণ্ঠ: চালু' : '🔇 কণ্ঠ: বন্ধ';
    el.btnVoiceGame.textContent = voiceEnabled ? '🗣️' : '😶';
  }
  updateAudioUI();
  const toggleSound = () => { sfx.toggle(); updateAudioUI(); };
  const toggleVoice = () => {
    voiceEnabled = !voiceEnabled;
    localStorage.setItem('babshahi_voice', voiceEnabled ? 'on' : 'off');
    updateAudioUI();
    if (voiceEnabled) speakBn('বাংলা কণ্ঠ চালু করা হয়েছে');
  };
  el.btnSoundLobby.addEventListener('click', toggleSound);
  el.btnSoundGame.addEventListener('click', toggleSound);
  el.btnVoiceLobby.addEventListener('click', toggleVoice);
  el.btnVoiceGame.addEventListener('click', toggleVoice);

  // --- ৬-ধাপের অ্যানিমেটেড নিয়মাবলী ---
  const TOUR_COUNT = 6;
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
  let hostConn = null;
  let botTimer = null;
  let busy = false;
  let deferredPrompt = null;
  let game = null;
  let pendingCard = null;
  let toastTimer = null;
  let lastCash = {};
  let timerInterval = null;

  function calcNetWorth(pIdx) {
    const p = game.players[pIdx];
    let total = p.cash;
    Object.keys(game.props).forEach((tid) => {
      const pr = game.props[tid];
      if (pr.owner === pIdx) {
        const tile = TILES[Number(tid)];
        total += pr.mortgaged ? Math.floor(tile.price * 0.5) : tile.price;
        if (tile.houseCost && pr.houses > 0) total += pr.houses * Math.floor(tile.houseCost * 0.5);
      }
    });
    return total;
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
    el.timerPill.textContent = `⏱️ ${toBnNum(formatTimer(remSec))}`;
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

  function finishByTimer() {
    stopMatchTimer();
    if (!game || game.winner !== null) return;
    const alive = game.players.filter((p) => !p.bankrupt);
    if (alive.length === 0) return;
    alive.sort((a, b) => calcNetWorth(b.id) - calcNetWorth(a.id));
    const winner = alive[0];
    const nw = calcNetWorth(winner.id);
    game.winner = winner.id;
    game.winReason = `⏱️ সময় শেষ! সর্বোচ্চ মোট সম্পদ ₹${nw.toLocaleString('en-IN')}`;
    addLog(`⏱️ সময় শেষ! ${winner.name} মোট ₹${nw.toLocaleString('en-IN')} সম্পদ নিয়ে বিজয়ী!`);
    speakBn(`সময় শেষ! ${winner.name} বিজয়ী!`);
    sfx.win();
    haptic([80, 50, 120]);
    fireConfetti(140);
    recordLeaderboard(winner);
    clearLocalSave();
    syncAll();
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
    const n = Number(el.playerCount.value);
    const defaultNames = ['রাহুল', 'প্রিয়া', 'অমিত', 'সুমনা'];
    el.playerSetupList.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const row = document.createElement('div');
      row.className = 'p-setup-row';
      row.innerHTML = `
        <span class="p-pawn-pill" style="background:${PLAYER_COLORS[i]}">${PLAYER_BADGES[i]}</span>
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
    el.tabLocal.classList.add('active'); el.tabOnline.classList.remove('active');
    el.panelLocal.classList.remove('hidden'); el.panelOnline.classList.add('hidden');
  });
  el.tabOnline.addEventListener('click', () => {
    el.tabOnline.classList.add('active'); el.tabLocal.classList.remove('active');
    el.panelOnline.classList.remove('hidden'); el.panelLocal.classList.add('hidden');
  });

  // --- বোর্ড নির্মাণ (সব ৩৬টি ঘরেই আইকনিক SVG!) ---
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

      const bgArt = `<img class="tile-bg-art" src="${tileImgPath(tile)}" alt="" loading="lazy" />`;
      const stripHtml = tile.group
        ? `<div class="tile-strip" style="background:${GROUP_COLORS[tile.group].hex}" id="strip-${tile.id}"></div>`
        : '';
      const priceHtml = tile.price ? `<div class="tile-price">₹${tile.price.toLocaleString('en-IN')}</div>` : '';
      const ownerBarHtml = isBuyable(tile) ? `<div class="owner-bar" id="owner-${tile.id}"></div>` : '';

      cell.innerHTML = `
        ${bgArt}
        ${stripHtml}
        <div class="tile-body">
          <div class="tile-name">${tile.name}</div>
          <div class="tile-state">${tile.state}</div>
          ${priceHtml}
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
    setTimeout(() => div.remove(), 1450);
  }
  function showReactionBurst(emoji, senderName) {
    const bubble = document.createElement('div');
    bubble.className = 'flying-reaction';
    bubble.style.left = `${18 + Math.random() * 64}%`;
    bubble.innerHTML = `${emoji}<span class="reaction-tag">${senderName}</span>`;
    el.reactionLayer.appendChild(bubble);
    setTimeout(() => bubble.remove(), 2150);
  }
  function addLog(msg) {
    if (!game) return;
    game.logs.unshift(msg);
    if (game.logs.length > 36) game.logs.pop();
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

  function createGameState(playersConfig, timerMinutes = 0) {
    const props = {};
    TILES.forEach((t) => { if (isBuyable(t)) props[t.id] = { owner: null, houses: 0, mortgaged: false }; });
    lastCash = {};
    playersConfig.forEach((_, i) => (lastCash[i] = STARTING_CASH));
    const mins = Number(timerMinutes) || 0;
    return {
      players: playersConfig.map((p, i) => ({
        id: i, name: p.name, isBot: !!p.isBot,
        color: PLAYER_COLORS[i], badge: PLAYER_BADGES[i],
        cash: STARTING_CASH, pos: 0,
        inJail: false, jailTurns: 0, jailCards: 0, bankrupt: false,
        stats: { rentCollected: 0, rentPaid: 0, jailVisits: 0, propsBought: 0, maxCash: STARTING_CASH }
      })),
      props,
      turn: 0,
      phase: 'roll', // 'roll' | 'buy' | 'auction' | 'card' | 'trade' | 'end'
      dice: [1, 1],
      doubles: 0,
      clubPot: 0,
      pendingTileId: null,
      auction: null,
      pendingTrade: null,
      timerMinutes: mins,
      timerEndAt: mins > 0 ? Date.now() + mins * 60 * 1000 : null,
      winReason: '',
      winner: null,
      logs: [mins > 0 ? `দ্রুত ম্যাচ শুরু (${toBnNum(mins)} মিনিট)! সবাই ₹15,000 নিয়ে প্রস্তুত।` : 'খেলা শুরু হয়েছে! সবাই ₹15,000 নিয়ে প্রস্তুত।']
    };
  }

  function ownsFullGroup(pIdx, group) {
    if (!group) return false;
    return TILES.filter((t) => t.group === group).every((t) => game.props[t.id].owner === pIdx && !game.props[t.id].mortgaged);
  }
  function calcRent(tile, propState, diceSum) {
    if (!propState || propState.owner === null || propState.mortgaged) return 0;
    const owner = propState.owner;
    if (tile.type === 'city') {
      const h = propState.houses;
      let rent = tile.rents[h] || tile.rents[0];
      if (h === 0 && ownsFullGroup(owner, tile.group)) rent = Math.round(rent * 1.5);
      return rent;
    }
    if (tile.type === 'rail') {
      const cnt = TILES.filter((t) => t.type === 'rail' && game.props[t.id].owner === owner).length;
      return tile.rents[Math.min(cnt - 1, tile.rents.length - 1)] || 300;
    }
    if (tile.type === 'air') return tile.rents[0];
    if (tile.type === 'utility') {
      const cnt = TILES.filter((t) => t.type === 'utility' && game.props[t.id].owner === owner).length;
      return diceSum * (cnt >= 2 ? 120 : 60);
    }
    return 0;
  }

  function changeCash(pIdx, delta, notifyFloat = true) {
    const p = game.players[pIdx];
    p.cash += delta;
    if (!p.stats) p.stats = { rentCollected: 0, rentPaid: 0, jailVisits: 0, propsBought: 0, maxCash: STARTING_CASH };
    p.stats.maxCash = Math.max(p.stats.maxCash, p.cash);
    if (notifyFloat) showFloat(delta);
    if (p.cash < 0) checkBankrupt(pIdx);
  }

  function checkBankrupt(pIdx) {
    const p = game.players[pIdx];
    if (p.bankrupt || p.cash >= 0) return;
    const unmort = TILES.filter((t) => isBuyable(t) && game.props[t.id].owner === pIdx && !game.props[t.id].mortgaged);
    for (const t of unmort) {
      if (p.cash >= 0) break;
      const val = Math.floor(t.price * 0.5);
      game.props[t.id].mortgaged = true; game.props[t.id].houses = 0; p.cash += val;
      addLog(`${p.name} বাধ্য হয়ে ${t.name} বন্ধক দিয়ে ₹${val} তুললেন।`);
    }
    if (p.cash < 0) {
      p.bankrupt = true; p.cash = 0;
      Object.keys(game.props).forEach((tid) => {
        if (game.props[tid].owner === pIdx) {
          game.props[tid].owner = null; game.props[tid].houses = 0; game.props[tid].mortgaged = false;
        }
      });
      addLog(`💥 ${p.name} দেউলিয়া হয়ে বাদ পড়লেন!`);
      speakBn(`${p.name} দেউলিয়া হয়ে গেছেন!`);
      showToast(`${p.name} দেউলিয়া হয়েছেন!`);
      checkWinner();
    }
  }

  function checkWinner() {
    const alive = game.players.filter((p) => !p.bankrupt);
    if (alive.length === 1) {
      game.winner = alive[0].id;
      addLog(`🏆 ${alive[0].name} এই খেলার বিজয়ী!`);
      speakBn(`অভিনন্দন! ${alive[0].name} এই খেলার বিজয়ী!`);
      sfx.win();
      haptic([80, 50, 120]);
      fireConfetti(130);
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

    sfx.dice(); haptic(35);
    el.die1.classList.add('rolling'); el.die2.classList.add('rolling');
    await wait(520);
    el.die1.classList.remove('rolling'); el.die2.classList.remove('rolling');

    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const sum = d1 + d2;
    const isDouble = d1 === d2;
    game.dice = [d1, d2];
    addLog(`${p.name} ছক্কা চাললেন: ${d1} + ${d2} = ${sum}${isDouble ? ' (ডাবল!)' : ''}`);
    if (isDouble) speakBn(`ডাবল পড়েছে! ${p.name}`);

    if (p.inJail) {
      if (isDouble) {
        p.inJail = false; p.jailTurns = 0;
        addLog(`${p.name} ডাবল ফেলে জেল থেকে মুক্ত হলেন!`);
        showToast('ডাবল! জেল থেকে মুক্তি!');
      } else {
        p.jailTurns += 1;
        if (p.jailTurns >= 3) {
          p.inJail = false; p.jailTurns = 0;
          changeCash(p.id, -JAIL_FINE); game.clubPot += JAIL_FINE;
          addLog(`${p.name} ৩য় বারে ₹500 জরিমানা দিয়ে বেরোলেন।`);
        } else {
          addLog(`${p.name} এখনও জেলে (${p.jailTurns}/3)।`);
          game.doubles = 0; game.phase = 'end'; busy = false;
          syncAll(); maybeBotAct(); return;
        }
      }
    } else if (isDouble) {
      game.doubles += 1;
      if (game.doubles >= 3) {
        sendToJail(p.id, 'পরপর ৩ বার ডাবল পড়ায় সোজা জেলে!');
        game.doubles = 0; game.phase = 'end'; busy = false;
        syncAll(); maybeBotAct(); return;
      }
    } else {
      game.doubles = 0;
    }

    // লাইভ ধাপে ধাপে টোকেন হাঁটা (অনলাইনে বন্ধুর ফোনেও সিঙ্ক হবে!)
    for (let s = 0; s < sum; s++) {
      const prev = p.pos;
      p.pos = (p.pos + 1) % TILES.length;
      if (p.pos === 0 && prev !== 0) {
        changeCash(p.id, GO_SALARY);
        addLog(`${p.name} শুরু ঘর পার করে ₹1,500 পেলেন।`);
        showToast(`${p.name} পেলেন ₹1,500!`);
        sfx.buy();
      }
      sfx.step();
      syncAll(true);
      await wait(140);
    }

    await resolveTile(p.id, sum);
    busy = false;
    syncAll();
    maybeBotAct();
  }

  function sendToJail(pIdx, reason) {
    const p = game.players[pIdx];
    p.pos = 9; p.inJail = true; p.jailTurns = 0;
    p.stats.jailVisits += 1;
    game.doubles = 0;
    sfx.jail(); haptic([60, 40, 60]);
    speakBn(`${p.name} জেলে গেলেন!`);
    addLog(`🚨 ${p.name}: ${reason}`);
    showToast(`${p.name} জেলে গেলেন!`);
  }

  async function resolveTile(pIdx, diceSum) {
    const p = game.players[pIdx];
    const tile = TILES[p.pos];

    if (tile.type === 'go' || tile.type === 'jail') { game.phase = 'end'; return; }
    if (tile.type === 'gotojail') { sendToJail(pIdx, 'সোজা জেলে পাঠানো হলো!'); game.phase = 'end'; return; }
    if (tile.type === 'club') {
      if (game.clubPot > 0) {
        const win = game.clubPot; game.clubPot = 0;
        changeCash(pIdx, win); fireConfetti(60); sfx.win();
        addLog(`☕ ${p.name} ক্লাব পট থেকে ₹${win} জিতলেন!`);
        showToast(`ক্লাব পট জিতেছেন: ₹${win}!`);
      } else {
        changeCash(pIdx, -CLUB_FEE); game.clubPot += CLUB_FEE;
        addLog(`☕ ${p.name} ক্লাব ফি ₹500 পটে জমা দিলেন।`);
      }
      game.phase = 'end'; return;
    }
    if (tile.type === 'tax') {
      const amt = Math.max(200, tile.id === 4 ? Math.min(1000, Math.round(p.cash * 0.1)) : tile.amount);
      sfx.pay(); changeCash(pIdx, -amt); game.clubPot += amt;
      addLog(`🧾 ${p.name} ${tile.name} বাবদ ₹${amt} দিলেন।`);
      showToast(`${tile.name}: -₹${amt}`); game.phase = 'end'; return;
    }
    if (tile.type === 'chance' || tile.type === 'chest') {
      const deck = tile.type === 'chance' ? CHANCE_CARDS : CHEST_CARDS;
      const card = deck[Math.floor(Math.random() * deck.length)];
      pendingCard = { pIdx, card, kind: tile.type === 'chance' ? 'চান্স কার্ড' : 'কমিউনিটি চেস্ট' };
      game.phase = 'card';
      showCardModal(pendingCard); return;
    }
    if (isBuyable(tile)) {
      const st = game.props[tile.id];
      if (st.owner === null) {
        game.pendingTileId = tile.id; game.phase = 'buy';
        if (!p.isBot && (mode === 'local' || pIdx === myPeerIdx)) showBuyModal(tile);
        return;
      }
      if (st.owner === pIdx) { addLog(`${p.name} নিজের প্রপার্টি ${tile.name}-এ আছেন।`); game.phase = 'end'; return; }
      if (st.mortgaged) { addLog(`${tile.name} বন্ধক থাকায় ভাড়া নেই।`); game.phase = 'end'; return; }
      const rent = calcRent(tile, st, diceSum);
      const ownerP = game.players[st.owner];
      p.stats.rentPaid += rent;
      ownerP.stats.rentCollected += rent;
      sfx.pay(); haptic(40);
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
    speakBn(card.text);

    if (card.type === 'cash') { sfx.buy(); changeCash(pIdx, card.amount); if (card.amount >= 1500) fireConfetti(45); }
    else if (card.type === 'pay') { sfx.pay(); changeCash(pIdx, -card.amount); game.clubPot += card.amount; }
    else if (card.type === 'jailcard') { p.jailCards += 1; sfx.buy(); }
    else if (card.type === 'gotojail') { sendToJail(pIdx, card.text); }
    else if (card.type === 'winPot') {
      if (game.clubPot > 0) { changeCash(pIdx, game.clubPot); game.clubPot = 0; fireConfetti(60); sfx.win(); }
      else changeCash(pIdx, 500);
    } else if (card.type === 'collectAll') {
      let total = 0;
      game.players.forEach((other) => {
        if (other.id !== pIdx && !other.bankrupt) { changeCash(other.id, -card.amount, false); total += card.amount; }
      });
      changeCash(pIdx, total); sfx.buy();
    } else if (card.type === 'repairs') {
      let count = 0;
      Object.values(game.props).forEach((pr) => { if (pr.owner === pIdx) count += pr.houses; });
      const fee = count * card.perHouse;
      if (fee > 0) { sfx.pay(); changeCash(pIdx, -fee); game.clubPot += fee; }
    } else if (card.type === 'move') {
      if (card.collectGo && card.target < p.pos) { changeCash(pIdx, GO_SALARY); addLog(`${p.name} শুরু পার করে ₹1,500 পেলেন।`); }
      p.pos = card.target; game.phase = 'end';
      resolveTile(pIdx, game.dice[0] + game.dice[1]).then(() => { syncAll(); maybeBotAct(); });
      return;
    } else if (card.type === 'step') {
      p.pos = (p.pos + card.delta + TILES.length) % TILES.length; game.phase = 'end';
      resolveTile(pIdx, game.dice[0] + game.dice[1]).then(() => { syncAll(); maybeBotAct(); });
      return;
    }
    game.phase = 'end';
    syncAll(); maybeBotAct();
  }

  function hostBuyDecision(buy) {
    if (!game || game.phase !== 'buy' || game.pendingTileId === null) return;
    const tile = TILES[game.pendingTileId];
    const p = game.players[game.turn];
    el.buyModal.classList.add('hidden');
    game.pendingTileId = null;

    if (buy && p.cash >= tile.price) {
      game.props[tile.id].owner = p.id;
      p.stats.propsBought += 1;
      changeCash(p.id, -tile.price);
      sfx.buy(); haptic([25, 25, 35]);
      speakBn(`${p.name} ${tile.name} কিনে নিলেন!`);
      if (tile.group === 'royal') fireConfetti(55);
      addLog(`🏡 ${p.name} ₹${tile.price} দিয়ে ${tile.name} কিনে নিলেন!`);
      showToast(`${tile.name} কেনা হয়েছে!`);
      game.phase = 'end';
      syncAll(); maybeBotAct();
    } else {
      addLog(`🔨 ${p.name} ${tile.name} না কেনায় নিলাম শুরু হলো!`);
      startAuction(tile.id);
    }
  }

  // --- নিলাম (Auction) সিস্টেম ---
  function startAuction(tileId) {
    const aliveIds = game.players.filter((p) => !p.bankrupt).map((p) => p.id);
    if (aliveIds.length < 2) { game.phase = 'end'; syncAll(); maybeBotAct(); return; }
    game.auction = {
      tileId,
      bid: Math.max(100, Math.floor(TILES[tileId].price * 0.4)),
      leaderId: null,
      activeIds: aliveIds.slice(),
      idx: 0
    };
    game.phase = 'auction';
    syncAll();
    maybeAuctionBot();
  }

  function hostAuctionBid(pIdx, inc) {
    const a = game.auction;
    if (!a || game.phase !== 'auction') return;
    if (a.activeIds[a.idx] !== pIdx) return;
    const newBid = a.leaderId === null ? a.bid : a.bid + inc;
    const p = game.players[pIdx];
    if (p.cash < newBid) { showToast('পর্যাপ্ত টাকা নেই!'); return; }
    a.bid = newBid;
    a.leaderId = pIdx;
    sfx.step();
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
    game.auction = null;
    if (a.leaderId !== null) {
      const winner = game.players[a.leaderId];
      game.props[tile.id].owner = winner.id;
      winner.stats.propsBought += 1;
      changeCash(winner.id, -a.bid);
      sfx.buy();
      addLog(`🔨 নিলামে ₹${a.bid} দিয়ে ${tile.name} জিতলেন ${winner.name}!`);
      showToast(`নিলাম জিতেছেন ${winner.name}: ${tile.name}!`);
      speakBn(`নিলামে ${winner.name} ${tile.name} জিতলেন`);
    } else {
      addLog(`নিলামে কেউ ${tile.name} কেনেননি।`);
    }
    game.phase = 'end';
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
      const tile = TILES[game.auction.tileId];
      const maxWilling = Math.min(p.cash - 1000, Math.floor(tile.price * 1.1));
      const nextBid = game.auction.leaderId === null ? game.auction.bid : game.auction.bid + 100;
      if (nextBid <= maxWilling && Math.random() < 0.72) hostAuctionBid(p.id, 100);
      else hostAuctionPass(p.id);
    }, 650);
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
    if (!fromP || !toP || fromP.cash < trade.offerCash || toP.cash < trade.wantCash) {
      showToast('পর্যাপ্ত নগদ টাকা নেই!'); return;
    }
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
    sfx.buy();
    addLog(`🤝 ${game.players[trade.fromId].name} ও ${game.players[trade.toId].name}-এর মধ্যে ট্রেড সম্পন্ন হয়েছে!`);
    showToast('ট্রেড সম্পন্ন হয়েছে!');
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
    if (p.cash < JAIL_FINE) { showToast('পর্যাপ্ত টাকা নেই! প্রপার্টি বন্ধক দিন।'); return; }
    p.inJail = false; p.jailTurns = 0;
    changeCash(p.id, -JAIL_FINE); game.clubPot += JAIL_FINE;
    sfx.pay(); addLog(`₹500 জরিমানা দিয়ে ${p.name} মুক্ত হলেন।`); syncAll();
  }
  function hostJailCard() {
    if (!game || !game.players[game.turn].inJail) return;
    const p = game.players[game.turn];
    if (p.jailCards <= 0) return;
    p.jailCards -= 1; p.inJail = false; p.jailTurns = 0;
    sfx.buy(); addLog(`মুক্তির কার্ড ব্যবহার করে ${p.name} বেরোলেন।`); syncAll();
  }
  function hostBuildHouse(pIdx, tileId) {
    const tile = TILES[tileId], pr = game.props[tileId], p = game.players[pIdx];
    if (!tile || tile.type !== 'city' || pr.owner !== pIdx || pr.mortgaged) return;
    if (!ownsFullGroup(pIdx, tile.group)) { showToast('একই রঙের সব শহর থাকতে হবে!'); return; }
    if (pr.houses >= 4) return;
    if (p.cash < tile.houseCost) { showToast('পর্যাপ্ত টাকা নেই!'); return; }
    changeCash(pIdx, -tile.houseCost); pr.houses += 1;
    sfx.buy(); haptic(30); if (pr.houses === 4) fireConfetti(45);
    addLog(`🏗️ ${p.name} ${tile.name}-এ ${pr.houses === 4 ? 'হোটেল' : `${pr.houses} নম্বর বাড়ি`} তৈরি করলেন!`);
    syncAll(); renderPropsModal();
  }
  function hostToggleMortgage(pIdx, tileId) {
    const tile = TILES[tileId], pr = game.props[tileId], p = game.players[pIdx];
    if (!tile || pr.owner !== pIdx) return;
    if (!pr.mortgaged) {
      const amt = Math.floor(tile.price * 0.5);
      pr.mortgaged = true; pr.houses = 0; changeCash(pIdx, amt);
      addLog(`🏦 ${p.name} ${tile.name} বন্ধক দিয়ে ₹${amt} তুললেন।`);
    } else {
      const cost = Math.ceil(tile.price * 0.55);
      if (p.cash < cost) { showToast(`বন্ধক তুলতে ₹${cost} লাগবে!`); return; }
      pr.mortgaged = false; changeCash(pIdx, -cost);
      addLog(`✅ ${p.name} ₹${cost} দিয়ে ${tile.name} মুক্ত করলেন।`);
    }
    syncAll(); renderPropsModal();
  }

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
      } else if (game.phase === 'card') hostApplyCard();
      else if (game.phase === 'end') hostEndTurn();
    }, 850);
  }

  // --- মডাল ---
  function deedDetailsHTML(tile) {
    if (tile.type === 'city') {
      return `<div>দাম: <strong>₹${tile.price.toLocaleString('en-IN')}</strong> · মূল ভাড়া: <strong>₹${tile.rents[0]}</strong></div>
        <div>১ বাড়ি: ₹${tile.rents[1]} | ২ বাড়ি: ₹${tile.rents[2]}</div>
        <div>৩ বাড়ি: ₹${tile.rents[3]} | 🏨 হোটেল: <strong>₹${tile.rents[4]}</strong></div>
        <div>বাড়ি/হোটেল খরচ: <strong>₹${tile.houseCost}</strong></div>`;
    }
    if (tile.type === 'rail') return `<div>দাম: <strong>₹${tile.price}</strong></div><div>১ রেলওয়ে: ₹300 · ২ রেলওয়ে: ₹650</div>`;
    if (tile.type === 'air') return `<div>দাম: <strong>₹${tile.price}</strong></div><div>বিমানবন্দর ভাড়া: <strong>₹400</strong></div>`;
    if (tile.type === 'utility') return `<div>দাম: <strong>₹${tile.price}</strong></div><div>ভাড়া: ছক্কার যোগফল × ৬০ (দুটো থাকলে × ১২০)</div>`;
    return `<div>${tile.state}</div>`;
  }
  function showBuyModal(tile) {
    const color = tile.group ? GROUP_COLORS[tile.group].hex : '#7b1b22';
    el.buyArt.src = tileImgPath(tile);
    el.buyRibbon.style.borderBottomColor = color;
    el.buyHeader.textContent = tile.name; el.buyState.textContent = tile.state;
    el.btnBuyYes.disabled = game.players[game.turn].cash < tile.price;
    el.buyDetails.innerHTML = deedDetailsHTML(tile);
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
      extra = `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed #d5c197">মালিক: <strong>${pr.owner === null ? 'মালিকবিহীন' : `${game.players[pr.owner].name}${pr.mortgaged ? ' (বন্ধককৃত)' : ''}`}</strong></div>`;
    }
    el.inspectDetails.innerHTML = deedDetailsHTML(tile) + extra;
    el.inspectModal.classList.remove('hidden');
  }
  function showCardModal(pc) {
    el.cardBadge.textContent = pc.kind; el.cardEmoji.textContent = pc.card.emoji; el.cardText.textContent = pc.card.text;
    el.cardModal.classList.remove('hidden');
  }
  function renderPropsModal() {
    if (!game) return;
    const pIdx = mode === 'online' ? myPeerIdx : game.turn;
    const p = game.players[pIdx];
    el.propsOwnerLine.textContent = `${p.name} — নগদ: ₹${p.cash.toLocaleString('en-IN')}`;
    const owned = TILES.filter((t) => isBuyable(t) && game.props[t.id].owner === pIdx);
    el.propsList.innerHTML = owned.length === 0 ? '<div class="modal-sub" style="text-align:center">এখনো কোনো প্রপার্টি কেনা হয়নি।</div>' : '';
    owned.forEach((tile) => {
      const pr = game.props[tile.id];
      const color = tile.group ? GROUP_COLORS[tile.group].hex : '#5b3b29';
      const canBuild = tile.type === 'city' && ownsFullGroup(pIdx, tile.group) && !pr.mortgaged && pr.houses < 4;
      const hLabel = pr.houses === 4 ? '🏨 হোটেল' : (pr.houses > 0 ? '🏠'.repeat(pr.houses) : 'খালি জমি');
      const row = document.createElement('div');
      row.className = 'prop-row'; row.style.borderLeftColor = color;
      row.innerHTML = `
        <div class="prop-row-top">
          <img class="prop-thumb" src="${tileImgPath(tile)}" alt="${tile.name}" />
          <div><div class="prop-title">${tile.name} (${tile.state})</div><div class="prop-sub">${pr.mortgaged ? 'বন্ধককৃত' : hLabel} · দাম ₹${tile.price}</div></div>
        </div>
        <div class="prop-actions">
          ${tile.type === 'city' ? `<button class="btn btn-sm btn-gold" data-act="build" data-tid="${tile.id}" ${canBuild ? '' : 'disabled'}>${pr.houses === 3 ? 'হোটেল' : 'বাড়ি'} (₹${tile.houseCost})</button>` : ''}
          <button class="btn btn-sm btn-outline" data-act="mort" data-tid="${tile.id}">${pr.mortgaged ? `মুক্ত করুন (₹${Math.ceil(tile.price * 0.55)})` : `বন্ধক (+₹${Math.floor(tile.price * 0.5)})`}</button>
        </div>
      `;
      row.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
        const tid = Number(btn.dataset.tid), act = btn.dataset.act;
        if (mode === 'online' && role === 'guest') sendHost({ type: act, tileId: tid });
        else if (act === 'build') hostBuildHouse(pIdx, tid);
        else hostToggleMortgage(pIdx, tid);
      }));
      el.propsList.appendChild(row);
    });
  }

  // --- রেন্ডারিং ---
  function render() {
    if (!game) return;
    const cur = game.players[game.turn];
    const control = isMyControl();

    el.clubPot.textContent = `₹${game.clubPot.toLocaleString('en-IN')}`;
    el.turnBanner.textContent = `কার দান: ${cur.badge} ${cur.name}${cur.inJail ? ' (জেলে)' : ''}`;
    drawDie(el.die1, game.dice[0]); drawDie(el.die2, game.dice[1]);
    updateTimerPill();

    el.btnRoll.classList.toggle('hidden', game.phase !== 'roll' || game.winner !== null);
    el.btnRoll.disabled = !control || busy;
    el.btnEndTurn.classList.toggle('hidden', game.phase !== 'end' || game.winner !== null);
    el.btnEndTurn.disabled = !control;
    el.btnJailPay.classList.toggle('hidden', !(game.phase === 'roll' && cur.inJail && control));
    el.btnJailCard.classList.toggle('hidden', !(game.phase === 'roll' && cur.inJail && cur.jailCards > 0 && control));

    if (game.phase === 'end' && game.winner === null) { el.dockPrimary.textContent = 'দান শেষ করুন →'; el.dockPrimary.disabled = !control; }
    else if (game.phase === 'roll' && game.winner === null) { el.dockPrimary.textContent = cur.isBot ? `🤖 ${cur.name}…` : '🎲 ছক্কা চালো'; el.dockPrimary.disabled = !control || busy; }
    else { el.dockPrimary.textContent = 'অপেক্ষা করুন…'; el.dockPrimary.disabled = true; }
    el.mobileJailBar.classList.toggle('hidden', !(game.phase === 'roll' && cur.inJail && control));
    el.mJailCard.classList.toggle('hidden', cur.jailCards <= 0);

    // নিলাম মডাল
    if (game.phase === 'auction' && game.auction) {
      const a = game.auction, tile = TILES[a.tileId];
      const bidder = game.players[a.activeIds[a.idx]];
      const canBid = bidder && !bidder.isBot && (mode === 'local' || bidder.id === myPeerIdx);
      el.aucArt.src = tileImgPath(tile);
      el.aucRibbon.style.borderBottomColor = tile.group ? GROUP_COLORS[tile.group].hex : '#7b1b22';
      el.aucTileName.textContent = tile.name; el.aucTileState.textContent = tile.state;
      el.aucBidVal.textContent = `₹${a.bid.toLocaleString('en-IN')}`;
      el.aucLeader.textContent = a.leaderId === null ? 'এখনো কেউ দর দেননি' : `সর্বোচ্চ: ${game.players[a.leaderId].name}`;
      el.aucTurnLine.textContent = bidder ? `এখন দর দেবেন: ${bidder.name}` : '';
      document.querySelectorAll('.auc-inc').forEach((b) => { b.disabled = !canBid || bidder.cash < (a.leaderId === null ? a.bid : a.bid + Number(b.dataset.inc)); });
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

    TILES.forEach((tile) => {
      const cell = document.getElementById(`tile-${tile.id}`), slot = document.getElementById(`tokens-${tile.id}`);
      if (!cell || !slot) return;
      cell.classList.toggle('active-tile', cur.pos === tile.id && !cur.bankrupt);
      slot.innerHTML = '';
      if (isBuyable(tile)) {
        const pr = game.props[tile.id];
        cell.classList.toggle('mortgaged', pr.mortgaged);
        const ownerBar = document.getElementById(`owner-${tile.id}`);
        if (ownerBar) ownerBar.style.background = pr.owner !== null ? game.players[pr.owner].color : 'transparent';
        const strip = document.getElementById(`strip-${tile.id}`);
        if (strip) strip.innerHTML = pr.houses === 4 ? '<span class="house-pip">🏨</span>' : '<span class="house-pip">🏠</span>'.repeat(pr.houses);
      }
    });

    game.players.forEach((p) => {
      if (p.bankrupt) return;
      const slot = document.getElementById(`tokens-${p.pos}`);
      if (!slot) return;
      const tok = document.createElement('div');
      tok.className = `token ${p.id === game.turn && game.winner === null ? 'is-turn' : ''}`;
      tok.style.background = p.color;
      tok.innerHTML = `<span class="tok-icon">${p.badge}</span>`;
      slot.appendChild(tok);
    });
    // যে ঘরে ৩ বা ৪টি গুটি একসাথে আছে সেখানে একটু ছোট করে সাজানো
    document.querySelectorAll('.token-slot').forEach((slot) => {
      slot.classList.toggle('crowded', slot.children.length >= 3);
    });

    el.playersPanel.innerHTML = ''; el.mobilePlayersStrip.innerHTML = '';
    game.players.forEach((p) => {
      const ownedCount = Object.values(game.props).filter((pr) => pr.owner === p.id).length;
      const locName = TILES[p.pos]?.name || 'শুরু';
      const prev = lastCash[p.id] ?? p.cash;
      const flash = p.cash > prev ? 'flash-plus' : (p.cash < prev ? 'flash-minus' : '');
      lastCash[p.id] = p.cash;

      const card = document.createElement('div');
      card.className = `player-card ${p.id === game.turn && !p.bankrupt ? 'active' : ''} ${p.bankrupt ? 'bankrupt' : ''}`;
      card.innerHTML = `<div class="pc-top"><span class="p-pawn-pill" style="background:${p.color}">${p.badge}</span><span class="pc-name">${p.name} ${p.isBot ? '🤖' : ''}</span><span class="pc-cash ${flash}">₹${p.cash.toLocaleString('en-IN')}</span></div>
        <div class="pc-meta"><span class="pc-tag">📍 ${locName}</span><span class="pc-tag">শহর: ${ownedCount}</span>${p.inJail ? '<span class="pc-tag jail">জেলে</span>' : ''}${p.jailCards > 0 ? `<span class="pc-tag">🗝️ ${p.jailCards}</span>` : ''}</div>`;
      el.playersPanel.appendChild(card);

      const chip = document.createElement('div');
      chip.className = `mp-chip ${p.id === game.turn && !p.bankrupt ? 'active' : ''} ${p.bankrupt ? 'bankrupt' : ''}`;
      chip.innerHTML = `<div class="mp-top"><span class="p-pawn-pill" style="width:18px;height:18px;font-size:10px;background:${p.color}">${p.badge}</span><span>${p.name}${p.isBot ? '🤖' : ''}</span></div>
        <div class="mp-row2"><span class="mp-cash ${flash}">₹${p.cash.toLocaleString('en-IN')}</span><span class="mp-sub">শহর: ${ownedCount}</span></div>
        <div class="mp-loc">📍 ${locName}${p.inJail ? ' · জেলে' : ''}</div>`;
      el.mobilePlayersStrip.appendChild(chip);
    });

    el.newsLog.innerHTML = game.logs.slice(0, 14).map((l) => `<div class="news-item">• ${l}</div>`).join('');
    el.newsModalLog.innerHTML = game.logs.map((l) => `<div class="news-item">${l}</div>`).join('');

    if (game.winner !== null) {
      stopMatchTimer();
      const w = game.players[game.winner];
      el.winnerTitle.textContent = `${w.badge} ${w.name} বিজয়ী!`;
      el.winnerDesc.textContent = game.winReason || `মোট সম্পদ: ₹${calcNetWorth(w.id).toLocaleString('en-IN')} · নগদ: ₹${w.cash.toLocaleString('en-IN')}`;
      el.statsTableWrap.innerHTML = `
        <table class="stats-table">
          <thead><tr><th>খেলোয়াড়</th><th>মোট সম্পদ</th><th>নগদ</th><th>শহর</th><th>ভাড়া পেল</th></tr></thead>
          <tbody>${game.players.map((p) => `<tr><td>${p.badge} ${p.name}</td><td>₹${calcNetWorth(p.id).toLocaleString('en-IN')}</td><td>₹${p.cash.toLocaleString('en-IN')}</td><td>${p.stats?.propsBought || 0}</td><td>₹${p.stats?.rentCollected || 0}</td></tr>`).join('')}</tbody>
        </table>`;
      el.winnerModal.classList.remove('hidden');
    } else {
      el.winnerModal.classList.add('hidden');
    }
  }

  // --- অনলাইন মাল্টিপ্লেয়ার (PeerJS + AI বট + ইমোজি রিঅ্যাকশন) ---
  function cleanupPeer() {
    clearTimeout(botTimer);
    guestConns.forEach((g) => { try { g.conn.close(); } catch (_) {} });
    guestConns = []; onlineBots = [];
    if (hostConn) { try { hostConn.close(); } catch (_) {} hostConn = null; }
    if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
    roomCode = '';
  }
  function sendHost(msg) { if (hostConn && hostConn.open) { try { hostConn.send(msg); } catch (_) {} } }
  function broadcast(payload) { guestConns.forEach((g) => { if (g.conn.open) { try { g.conn.send(payload); } catch (_) {} } }); }
  function syncAll(quiet = false) {
    saveLocalGame();
    if (mode === 'online' && role === 'host') broadcast({ type: 'state', state: game, pendingCard, quiet });
    render();
  }
  const myOnlineName = () => (el.onlineName.value || '').trim().slice(0, 14) || 'প্লেয়ার';
  function showOnlineError(msg) { el.onlineStatus.textContent = msg; el.onlineStatus.classList.toggle('hidden', !msg); }
  function renderWaitingList() {
    const list = [{ name: myOnlineName(), isBot: false }, ...guestConns.map((g) => ({ name: g.name, isBot: false })), ...onlineBots];
    el.waitingPlayers.innerHTML = list.map((p, i) => `<div>${PLAYER_BADGES[i]}. ${p.name}${p.isBot ? ' 🤖' : ''}</div>`).join('');
    el.btnAddOnlineBot.disabled = list.length >= 4;
    el.btnStartOnline.disabled = list.length < 2;
  }

  el.btnAddOnlineBot.addEventListener('click', () => {
    const total = 1 + guestConns.length + onlineBots.length;
    if (total >= 4) return;
    const bNames = ['বট অমিত', 'বট প্রিয়া', 'বট সুমনা'];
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
      if (1 + guestConns.length + onlineBots.length >= 4) { conn.close(); return; }
      const entry = { conn, name: 'বন্ধু', idx: guestConns.length + 1 };
      guestConns.push(entry);
      conn.on('data', (msg) => {
        if (msg.type === 'hello') { entry.name = (msg.name || 'বন্ধু').slice(0, 14); conn.send({ type: 'welcome', idx: entry.idx }); renderWaitingList(); }
        else if (msg.type === 'react') { showReactionBurst(msg.emoji, entry.name); broadcast({ type: 'react', emoji: msg.emoji, name: entry.name }); }
        else if (game && msg.type === 'roll' && game.turn === entry.idx) hostRollDice();
        else if (game && msg.type === 'buy' && game.turn === entry.idx) hostBuyDecision(msg.buy);
        else if (game && msg.type === 'card' && game.turn === entry.idx) hostApplyCard();
        else if (game && msg.type === 'end' && game.turn === entry.idx) hostEndTurn();
        else if (game && msg.type === 'jailPay' && game.turn === entry.idx) hostJailPay();
        else if (game && msg.type === 'jailCard' && game.turn === entry.idx) hostJailCard();
        else if (game && msg.type === 'build') hostBuildHouse(entry.idx, msg.tileId);
        else if (game && msg.type === 'mort') hostToggleMortgage(entry.idx, msg.tileId);
        else if (game && msg.type === 'aucBid') hostAuctionBid(entry.idx, msg.inc);
        else if (game && msg.type === 'aucPass') hostAuctionPass(entry.idx);
        else if (game && msg.type === 'tradePropose') hostReceiveTrade(msg.trade);
        else if (game && msg.type === 'tradeAnswer' && game.pendingTrade && game.pendingTrade.toId === entry.idx) {
          if (msg.accept) executeTrade(game.pendingTrade);
          else { game.pendingTrade = null; addLog(`${entry.name} ট্রেড বাতিল করলেন।`); syncAll(); }
        }
      });
      conn.on('close', () => { guestConns = guestConns.filter((g) => g !== entry); renderWaitingList(); });
    });
    peer.on('error', () => { el.waitingModal.classList.add('hidden'); showOnlineError('রুম তৈরি করা যায়নি।'); cleanupPeer(); });
  });

  el.btnStartOnline.addEventListener('click', () => {
    const configs = [{ name: myOnlineName(), isBot: false }, ...guestConns.map((g) => ({ name: g.name, isBot: false })), ...onlineBots];
    const mins = Number(el.onlineTimer?.value || 0);
    el.waitingModal.classList.add('hidden');
    el.onlineBadge.textContent = `রুম ${roomCode}`; el.onlineBadge.classList.remove('hidden');
    showScreen('game');
    game = createGameState(configs, mins);
    startMatchTimer();
    syncAll();
    maybeBotAct();
  });

  el.btnJoinRoom.addEventListener('click', () => {
    const code = (el.roomCodeInput.value || '').replace(/\D/g, '').slice(0, 4);
    if (code.length !== 4) { showOnlineError('সঠিক ৪-অঙ্কের কোড দিন।'); return; }
    if (typeof Peer === 'undefined') { showOnlineError('ইন্টারনেট সংযোগ পরীক্ষা করুন।'); return; }
    cleanupPeer();
    mode = 'online'; role = 'guest'; roomCode = code;
    showOnlineError('রুমে সংযোগ করা হচ্ছে…');
    peer = new Peer();
    peer.on('open', () => {
      hostConn = peer.connect(ROOM_PREFIX + code, { reliable: true });
      hostConn.on('open', () => { showOnlineError(''); hostConn.send({ type: 'hello', name: myOnlineName() }); });
      hostConn.on('data', (msg) => {
        if (msg.type === 'welcome') {
          myPeerIdx = msg.idx; el.onlineBadge.textContent = `রুম ${code}`; el.onlineBadge.classList.remove('hidden');
          showOnlineError('যুক্ত হয়েছেন! হোস্ট খেলা শুরু করা পর্যন্ত অপেক্ষা করুন…');
        } else if (msg.type === 'react') {
          showReactionBurst(msg.emoji, msg.name);
        } else if (msg.type === 'state') {
          const hadTimer = !!game?.timerEndAt;
          game = msg.state; pendingCard = msg.pendingCard || null;
          showScreen('game');
          if (!hadTimer && game.timerEndAt) startMatchTimer();
          if (!msg.quiet) {
            if (game.phase === 'buy' && game.turn === myPeerIdx && game.pendingTileId !== null) showBuyModal(TILES[game.pendingTileId]);
            else el.buyModal.classList.add('hidden');
            if (game.phase === 'card' && game.turn === myPeerIdx && pendingCard) showCardModal(pendingCard);
            else el.cardModal.classList.add('hidden');
          }
          render();
        }
      });
      hostConn.on('close', () => { showToast('হোস্ট সংযোগ বিচ্ছিন্ন করেছেন।'); goHome(); });
    });
    peer.on('error', () => { showOnlineError('রুম পাওয়া যায়নি।'); cleanupPeer(); });
  });

  el.btnCopyCode.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(roomCode); el.btnCopyCode.textContent = 'কপি হয়েছে!'; }
    catch (_) { el.btnCopyCode.textContent = roomCode; }
  });
  el.btnCancelRoom.addEventListener('click', goHome);

  // --- রিঅ্যাকশন বাটন ---
  document.querySelectorAll('.react-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const emoji = btn.dataset.emoji;
      const myNm = game ? game.players[mode === 'online' ? myPeerIdx : game.turn].name : myOnlineName();
      showReactionBurst(emoji, myNm);
      haptic(20);
      if (mode === 'online') {
        if (role === 'host') broadcast({ type: 'react', emoji, name: myNm });
        else sendHost({ type: 'react', emoji });
      }
    });
  });

  function showScreen(name) {
    el.lobbyScreen.classList.toggle('active', name === 'lobby');
    el.gameScreen.classList.toggle('active', name === 'game');
  }
  function launchLocalMatch() {
    cleanupPeer(); clearLocalSave();
    mode = 'local'; role = 'host'; myPeerIdx = 0; el.onlineBadge.classList.add('hidden');
    const nameInputs = el.playerSetupList.querySelectorAll('.p-name-in');
    const typeInputs = el.playerSetupList.querySelectorAll('.p-type-in');
    const configs = [];
    for (let i = 0; i < nameInputs.length; i++) {
      configs.push({ name: (nameInputs[i].value || '').trim() || `প্লেয়ার ${i + 1}`, isBot: typeInputs[i].value === 'bot' });
    }
    const mins = Number(el.matchTimer?.value || 0);
    showScreen('game');
    game = createGameState(configs, mins);
    startMatchTimer();
    syncAll(); maybeBotAct();
  }
  el.btnStartLocal.addEventListener('click', () => (!localStorage.getItem('babshahi_tour_seen') ? openTour(launchLocalMatch) : launchLocalMatch()));
  el.btnResumeSave.addEventListener('click', () => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!saved || !saved.game) return;
      cleanupPeer(); mode = 'local'; role = 'host'; myPeerIdx = 0;
      game = saved.game; pendingCard = saved.pendingCard || null;
      if (saved.timerRemainingSec > 0) game.timerEndAt = Date.now() + saved.timerRemainingSec * 1000;
      showScreen('game'); startMatchTimer(); render(); maybeBotAct();
      showToast('আগের খেলা আবার শুরু হয়েছে!');
    } catch (_) { clearLocalSave(); }
  });

  function goHome() {
    stopMatchTimer();
    clearTimeout(botTimer); cleanupPeer();
    game = null; pendingCard = null;
    el.timerPill.classList.add('hidden');
    ['waitingModal', 'buyModal', 'auctionModal', 'tradeModal', 'tradeOfferModal', 'inspectModal', 'cardModal', 'propsModal', 'newsModal', 'lbModal', 'winnerModal'].forEach((k) => el[k].classList.add('hidden'));
    refreshResumeBtn();
    showScreen('lobby');
  }

  // --- বাটন ইভেন্ট ---
  el.btnHome.addEventListener('click', goHome);
  el.btnWinnerHome.addEventListener('click', goHome);
  el.btnPlayAgain.addEventListener('click', () => {
    el.winnerModal.classList.add('hidden');
    if (mode === 'local') launchLocalMatch();
    else if (role === 'host') {
      game = createGameState(game.players.map((p) => ({ name: p.name, isBot: p.isBot })), game.timerMinutes || 0);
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

  const openProps = () => { renderPropsModal(); el.propsModal.classList.remove('hidden'); };
  el.btnMyProps.addEventListener('click', openProps); el.dockProps.addEventListener('click', openProps);
  el.btnCloseProps.addEventListener('click', () => el.propsModal.classList.add('hidden'));
  el.dockNews.addEventListener('click', () => el.newsModal.classList.remove('hidden'));
  el.btnCloseNews.addEventListener('click', () => el.newsModal.classList.add('hidden'));
  el.btnCloseInspect.addEventListener('click', () => el.inspectModal.classList.add('hidden'));

  [el.inspectModal, el.propsModal, el.newsModal, el.tradeModal, el.lbModal].forEach((m) => {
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
