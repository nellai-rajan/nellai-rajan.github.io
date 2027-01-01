// The daily gift and the WhatsApp share button.
(function () {
  const GIFT = 5, MOST = 100;   // 5 coins a day
  const PRICE = 50;   // one extra life
  const SITE = 'https://nellai-rajan.github.io/';
  const WORDS = {
    english: { lives: 'Life', book: '📖 Animal book', install: '📲 Add to home screen', gift: '🎁 Daily gift', claim: 'Take {n} coins', tomorrow: 'Come back tomorrow for {n} coins',
      saved: 'Saved: 🪙{n}. 🪙50 = 1 extra life when both tries are used.', back: '❤️ Back to level {l} · 🪙50 (you have {n})', life: '❤️ 1 extra life · 🪙50 (you have {n})', share: '📤 Share on WhatsApp',
      brag: 'Hi! 😊 I am playing a super farming game and I have reached level {n}. You try it too!', invite: 'Hi! 😊 I am playing a super farming game. You try it too!' },
    tamil: { lives: 'உயிர்', book: '📖 விலங்கு புத்தகம்', install: '📲 முகப்புத் திரையில் சேர்', gift: '🎁 தினப் பரிசு', claim: '{n} காசு எடு', tomorrow: 'நாளை வாருங்கள், {n} காசு கிடைக்கும்',
      saved: 'சேமிப்பு: 🪙{n}. 2 வாய்ப்பும் முடிந்தால், 🪙50 = 1 கூடுதல் வாய்ப்பு.', back: '❤️ லெவல் {l}-க்குத் திரும்பு · 🪙50 (உங்களிடம் {n})', life: '❤️ 1 கூடுதல் வாய்ப்பு · 🪙50 (உங்களிடம் {n})', share: '📤 WhatsApp-ல் பகிர்',
      brag: 'ஹாய்! 😊 ஒரு சூப்பர் விவசாய கேம் விளையாடுறேன், லெவல் {n} வந்துட்டேன். நீயும் ட்ரை பண்ணு!', invite: 'ஹாய்! 😊 ஒரு சூப்பர் விவசாய கேம் விளையாடுறேன். நீயும் ட்ரை பண்ணு!' },
    hindi: { lives: 'लाइफ़', book: '📖 जानवरों की किताब', install: '📲 होम स्क्रीन पर जोड़ें', gift: '🎁 रोज़ का तोहफ़ा', claim: '{n} सिक्के लें', tomorrow: 'कल आइए, {n} सिक्के मिलेंगे',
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

  const sea = document.getElementById('sea');
  if (!sea) return;   // the rest is for the home page
  const box = document.createElement('div');
  box.id = 'extras';
  box.innerHTML = '<p id="giftLine"></p><button id="giftBtn" type="button"></button><p id="giftSaved"></p><button id="backBtn" type="button"></button><a id="shareBtn" target="_blank" rel="noopener"></a><button id="installBtn" type="button" hidden></button><a id="bookBtn" href="book.html"></a>';
  const style = document.createElement('style');
  style.textContent = '#extras{max-width:340px;margin:12px auto;padding:10px;border-radius:16px;background:#fff;box-shadow:0 6px 18px #0b6e9933;text-align:center}'
    + '#extras p{margin:2px 0 6px;font-size:14px;color:#222}'
    + '#sea #giftBtn{margin:0 0 6px;padding:10px 24px;font-size:17px;font-weight:bold;border:0;border-radius:99px;background:linear-gradient(135deg,#ff9800,#e65100);color:#fff}'
    + '#sea #backBtn{display:block;width:100%;margin:0 0 8px;padding:10px;font-size:15px;font-weight:bold;border:0;border-radius:99px;background:#c62828;color:#fff}#sea #backBtn[hidden]{display:none}#sea #backBtn:disabled{opacity:.5}'
    + '#sea #installBtn{display:block;width:100%;margin:8px 0 0;padding:10px;font-size:15px;font-weight:bold;border:0;border-radius:99px;background:#1565a8;color:#fff}#sea #installBtn[hidden]{display:none}'
    + '#bookBtn{display:block;margin:8px 0 0;font-size:15px;font-weight:bold;color:#1565a8}'
    + '#shareBtn{display:inline-block;padding:10px 22px;border-radius:99px;background:#1f9e4d;color:#fff;font-weight:bold;text-decoration:none}';
  document.head.appendChild(style);
  sea.insertBefore(box, document.getElementById('water'));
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
    $('shareBtn').textContent = say('share');
    $('bookBtn').textContent = say('book');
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
