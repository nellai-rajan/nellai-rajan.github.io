// The daily gift and the WhatsApp share button.
(function () {
  const GIFT = 5, MOST = 100;   // 5 coins a day
  const PRICE = 50;   // one extra life
  const SITE = 'https://nellai-rajan.github.io/';
  const WORDS = {
    english: { lang: 'Language', lives: 'Life', book: '📖 Animal book', install: '📲 Add to home screen', gift: '🎁 Daily gift', claim: 'Take {n} coins', tomorrow: 'Come back tomorrow for {n} coins',
      saved: 'Saved: 🪙{n}. 🪙50 = 1 extra life when both tries are used.', back: '❤️ Back to level {l} · 🪙50 (you have {n})', life: '❤️ 1 extra life · 🪙50 (you have {n})', share: '📤 Share on WhatsApp',
      brag: 'Hi! 😊 I am playing a super farming game and I have reached level {n}. You try it too!', invite: 'Hi! 😊 I am playing a super farming game. You try it too!' },
    tamil: { lang: 'மொழி', lives: 'உயிர்', book: '📖 விலங்கு புத்தகம்', install: '📲 முகப்புத் திரையில் சேர்', gift: '🎁 தினப் பரிசு', claim: '{n} காசு எடு', tomorrow: 'நாளை வாருங்கள், {n} காசு கிடைக்கும்',
      saved: 'சேமிப்பு: 🪙{n}. 2 வாய்ப்பும் முடிந்தால், 🪙50 = 1 கூடுதல் வாய்ப்பு.', back: '❤️ லெவல் {l}-க்குத் திரும்பு · 🪙50 (உங்களிடம் {n})', life: '❤️ 1 கூடுதல் வாய்ப்பு · 🪙50 (உங்களிடம் {n})', share: '📤 WhatsApp-ல் பகிர்',
      brag: 'ஹாய்! 😊 ஒரு சூப்பர் விவசாய கேம் விளையாடுறேன், லெவல் {n} வந்துட்டேன். நீயும் ட்ரை பண்ணு!', invite: 'ஹாய்! 😊 ஒரு சூப்பர் விவசாய கேம் விளையாடுறேன். நீயும் ட்ரை பண்ணு!' },
    hindi: { lang: 'भाषा', lives: 'लाइफ़', book: '📖 जानवरों की किताब', install: '📲 होम स्क्रीन पर जोड़ें', gift: '🎁 रोज़ का तोहफ़ा', claim: '{n} सिक्के लें', tomorrow: 'कल आइए, {n} सिक्के मिलेंगे',
      saved: 'जमा: 🪙{n}. दोनों मौके खत्म हों तो 🪙50 = 1 और मौका।', back: '❤️ लेवल {l} पर लौटें · 🪙50 (आपके पास {n})', life: '❤️ 1 और मौका · 🪙50 (आपके पास {n})', share: '📤 WhatsApp पर भेजें',
      brag: 'हाय! 😊 मैं एक मज़ेदार खेती वाला गेम खेल रहा हूँ, लेवल {n} तक पहुँच गया। तुम भी ट्राई करो!', invite: 'हाय! 😊 मैं एक मज़ेदार खेती वाला गेम खेल रहा हूँ। तुम भी ट्राई करो!' }
  };
  const get = key => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };
  const words = () => WORDS[get('gameLanguage')] || WORDS.english;
  const say = (key, n) => words()[key].replace('{n}', n);
  const dayName = date => date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  const saved = () => Math.max(0, Math.min(MOST, Math.floor(Number(get('giftCoins')) || 0)));

  function daily() {
    let last = {};
    try { last = JSON.parse(get('dailyGift')) || {}; } catch (e) {}
    const today = dayName(new Date());
    return { today, open: !last.day || today > last.day };   // turning the clock back gives nothing
  }

  // how many lives the saved coins can buy, shown beside the score on every level
  window.livesText = () => '❤️ ' + Math.floor(saved() / PRICE);
  // the score tables have their own Life column; the basket page has no table, so its badge carries the word
  const showLives = () => {
    document.querySelectorAll('.livesHead').forEach(el => { el.textContent = words().lives; });
    document.querySelectorAll('.lives').forEach(el => { el.textContent = livesText(); });
    document.querySelectorAll('.lifeBadge').forEach(el => { el.textContent = words().lives + ': ' + livesText(); });
  };
  const hud = document.getElementById('hud');
  if (hud && !document.getElementById('rows')) {
    const badge = document.createElement('span');
    badge.className = 'lifeBadge';
    badge.style.marginLeft = '8px';
    document.getElementById('goal').after(badge);
  }
  showLives();
  new MutationObserver(showLives).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // only the daily gift coins buy a life; coins left over from levels do not count
  window.lifeText = () => say('life', saved());
  window.canBuyLife = () => saved() >= PRICE;
  // opens the locked level with one try left; gift coins are spent first
  window.buyLife = function (P) {
    if (!P.lockLevel || saved() < PRICE) return false;
    set('giftCoins', saved() - PRICE);
    showLives();
    P.tries = P.tries || {};
    P.tries[P.lockLevel] = 1;
    P.lockLevel = 0;
    P.lockUntil = 0;
    return true;
  };

  // Both tries used below level 51 sends the player back some levels. One life returns them there.
  const read = key => { try { return JSON.parse(get(key)) || null; } catch (e) { return null; } };
  window.noteFall = (level, game) => set('lifeBack', JSON.stringify({ level, game }));
  window.fallen = function () {
    const f = read('lifeBack');
    if (!f) return null;
    const sea = read('tapSpinLevels'), real = sea && (sea.hold || sea), stage = (real && real.stage) || 1;
    if (f.level <= 30) return stage < f.level ? f : null;
    const P = read('farmProgress');
    return stage > 30 && P && P.reached < f.level ? f : null;
  };
  window.backText = () => { const f = fallen(); return f ? words().back.replace('{l}', f.level).replace('{n}', saved()) : ''; };
  // puts the player back on that level with one try, and returns the level
  window.useLife = function () {
    const f = fallen();
    if (!f || saved() < PRICE) return 0;
    set('giftCoins', saved() - PRICE);
    if (f.level <= 30) set('tapSpinLevels', JSON.stringify(f.game));
    else {
      const P = read('farmProgress');
      P.reached = f.level;
      P.tries = P.tries || {};
      P.tries[f.level] = 1;
      set('farmProgress', JSON.stringify(P));
      set('farmPick', f.level);
      try { localStorage.removeItem('farmRound'); localStorage.removeItem('basketRound'); } catch (e) {}
    }
    try { localStorage.removeItem('lifeBack'); } catch (e) {}
    return f.level;
  };

  // the life button sits on a line of its own under the other buttons
  const own = document.createElement('style');
  own.textContent = 'body #life{display:block;width:100%;max-width:340px;height:auto;margin:8px auto 0;padding:12px;border-radius:99px;font-size:15px}body #life[hidden]{display:none}body #life:disabled{opacity:.5}';
  document.head.appendChild(own);

  // the game can be put on the home screen like an app, and then opens without the internet too
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  // inside a level the back button is named after the place, and the language is chosen on the home page only
  const PLACES = { english: ['🌳 Forest', '🌾 Paddy'], tamil: ['🌳 காடு', '🌾 வயல்'], hindi: ['🌳 जंगल', '🌾 खेत'] };
  const STALLS = { english: '🛒 Market', tamil: '🛒 சந்தை', hindi: '🛒 बाज़ार' };
  window.zoneName = level => level >= 136 ? STALLS[get('gameLanguage')] || STALLS.tamil
    : (PLACES[get('gameLanguage')] || PLACES.tamil)[level >= 76 ? 1 : 0];
  const inside = document.createElement('style');
  inside.textContent = '#bar>#changeLang{visibility:hidden}#bar span>#changeLang{display:none}';
  document.head.appendChild(inside);

  const sea = document.getElementById('sea');
  if (!sea) return;   // the rest is for the home page
  const box = document.createElement('div');
  box.id = 'extras';
  box.innerHTML = '<p id="giftLine"></p><button id="giftBtn" type="button"></button><p id="giftSaved"></p><button id="backBtn" type="button"></button><button id="installBtn" type="button" hidden></button>';
  const style = document.createElement('style');
  // one column: the language button, the gift box and the road share the same edges,
  // and every button in the box has the same width and height
  style.textContent = 'body #sea{max-width:380px}#sea>h2{margin:4px 0 10px}#sea>p[hidden]{display:none}'
    + '#seaBar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}'
    + '#sea #seaBar>*{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;box-sizing:border-box;width:100%;height:auto;min-height:68px;margin:0;padding:8px 4px;border:1px solid #cfe3ee;border-radius:16px;background:#fff;color:#0b6e99;font:600 12.5px/1.25 system-ui,sans-serif;text-align:center;text-decoration:none;box-shadow:0 2px 8px #0b6e9922}'
    + '#sea #seaBar #shareBtn{color:#137a3a}#seaBar svg{width:24px;height:24px}'
    + '#sea #seaBar>*:active{transform:scale(.96)}'
    + '#sea #water{box-sizing:border-box;width:100%}#sea #seaAgain{max-width:none;box-sizing:border-box}'
    + '#extras{display:flex;flex-direction:column;gap:10px;box-sizing:border-box;width:100%;margin:10px 0 14px;padding:14px;border-radius:18px;background:#fff;box-shadow:0 6px 18px #0b6e9933;text-align:center}'
    + '#extras p:empty{display:none}#extras p{margin:0;font-size:14px;line-height:1.4;color:#222}#extras #giftLine{font-size:16px;font-weight:bold}'
    + '#sea #extras button,#sea #extras a{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;height:auto;min-height:50px;margin:0;padding:8px 12px;border:2px solid transparent;border-radius:99px;font:bold 16px/1.25 system-ui,sans-serif;text-decoration:none;color:#fff;box-shadow:0 3px 8px #0003}'
    + '#sea #extras [hidden]{display:none}#sea #extras button:disabled{opacity:.5}'
    + '#sea #extras #giftBtn{background:linear-gradient(135deg,#ff9800,#e65100)}'
    + '#sea #extras #backBtn{background:#c62828}'
    + '#sea #extras #installBtn{background:#1565a8}';
  document.head.appendChild(style);
  sea.insertBefore(box, document.getElementById('water'));
  // under the title, one line of three: the animal book, WhatsApp and the language
  const ICONS = {
    book: '<path d="M12 6C10 4.5 7 4 3 4.5V18c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V4.5C17 4 14 4.5 12 6zM12 6v13.5"/>',
    share: '<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg><span></span>';
  const bar = document.createElement('nav'), oldLang = document.getElementById('seaLang');
  bar.id = 'seaBar';
  bar.innerHTML = '<a id="bookBtn" href="book.html">' + icon('book') + '</a><a id="shareBtn" target="_blank" rel="noopener">' + icon('share') + '</a><button id="langBtn" type="button">' + icon('globe') + '</button>';
  sea.insertBefore(bar, box);
  oldLang.parentNode.hidden = true;   // the home page still fills it in; the new button presses it
  bar.querySelector('#langBtn').onclick = () => oldLang.click();
  const $ = id => document.getElementById(id);

  function show() {
    const d = daily(), kept = saved();
    $('giftLine').textContent = say('gift') + ' · ' + words().lives + ': ' + livesText();
    $('giftBtn').hidden = !d.open;
    $('giftBtn').textContent = say('claim', GIFT);
    $('giftSaved').textContent = [d.open ? '' : say('tomorrow', GIFT), kept ? say('saved', kept) : ''].filter(Boolean).join(' · ');
    $('backBtn').hidden = !fallen();
    $('backBtn').textContent = backText();
    $('backBtn').disabled = kept < PRICE;
    const passed = (Number(get('tapSpinReached')) || 1) - 1;
    const text = (passed > 0 ? say('brag', passed) : say('invite')) + '\n' + SITE;
    $('shareBtn').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    $('shareBtn').querySelector('span').textContent = 'WhatsApp';
    $('shareBtn').setAttribute('aria-label', say('share'));
    $('bookBtn').querySelector('span').textContent = say('book').replace('📖 ', '');
    $('langBtn').querySelector('span').textContent = say('lang');
    $('installBtn').textContent = say('install');
  }
  $('giftBtn').onclick = () => {
    const d = daily();
    if (!d.open) return;
    set('dailyGift', JSON.stringify({ day: d.today }));
    set('giftCoins', Math.min(MOST, saved() + GIFT));
    show();
  };
  $('backBtn').onclick = () => {
    const level = useLife();
    if (!level) return;
    if (level <= 30) location.reload();
    else location.href = level === 43 || level === 44 ? 'games.html' : 'farm.html';
  };
  // the browser says when the game can be installed
  let offer = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; $('installBtn').hidden = false; });
  addEventListener('appinstalled', () => { $('installBtn').hidden = true; });
  $('installBtn').onclick = () => {
    if (!offer) return;
    offer.prompt();
    offer = null;
    $('installBtn').hidden = true;
  };
  // redraw whenever the home page opens or the language changes
  new MutationObserver(show).observe(sea, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  show();
})();
