// The daily gift and the WhatsApp share button.
(function () {
  const GIFTS = [5, 8, 10, 12, 15, 20, 30], MOST = 100;   // day 1 to day 7, then round again
  const PRICE = 50;   // one extra life
  const SITE = 'https://nellai-rajan.github.io/';
  const WORDS = {
    english: { gift: '🎁 Daily gift', claim: 'Take {n} coins', day: 'Day {n}', tomorrow: 'Come back tomorrow for {n} coins',
      saved: 'Saved: 🪙{n}. 🪙50 buys 1 extra life on a locked level.', life: '❤️ 1 extra life · 🪙50 (you have {n})', share: '📤 Share on WhatsApp',
      brag: 'Hi! 😊 I am playing a super farming game and I have reached level {n}. You try it too!', invite: 'Hi! 😊 I am playing a super farming game. You try it too!' },
    tamil: { gift: '🎁 தினப் பரிசு', claim: '{n} காசு எடு', day: 'நாள் {n}', tomorrow: 'நாளை வாருங்கள், {n} காசு கிடைக்கும்',
      saved: 'சேமிப்பு: 🪙{n}. 🪙50 கொடுத்தால் பூட்டிய லெவலில் 1 கூடுதல் வாய்ப்பு.', life: '❤️ 1 கூடுதல் வாய்ப்பு · 🪙50 (உங்களிடம் {n})', share: '📤 WhatsApp-ல் பகிர்',
      brag: 'ஹாய்! 😊 ஒரு சூப்பர் விவசாய கேம் விளையாடுறேன், லெவல் {n} வந்துட்டேன். நீயும் ட்ரை பண்ணு!', invite: 'ஹாய்! 😊 ஒரு சூப்பர் விவசாய கேம் விளையாடுறேன். நீயும் ட்ரை பண்ணு!' },
    hindi: { gift: '🎁 रोज़ का तोहफ़ा', claim: '{n} सिक्के लें', day: 'दिन {n}', tomorrow: 'कल आइए, {n} सिक्के मिलेंगे',
      saved: 'जमा: 🪙{n}. 🪙50 से बंद लेवल पर 1 और मौका।', life: '❤️ 1 और मौका · 🪙50 (आपके पास {n})', share: '📤 WhatsApp पर भेजें',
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
    const today = dayName(new Date()), before = new Date();
    before.setDate(before.getDate() - 1);
    const open = !last.day || today > last.day;   // turning the clock back gives nothing
    const streak = !open ? last.streak : last.day === dayName(before) ? last.streak + 1 : 1;
    return { today, open, streak, coins: GIFTS[(streak - 1) % GIFTS.length], next: GIFTS[streak % GIFTS.length] };
  }

  // only the daily gift coins buy a life; coins left over from levels do not count
  window.lifeText = () => say('life', saved());
  window.canBuyLife = () => saved() >= PRICE;
  // opens the locked level with one try left; gift coins are spent first
  window.buyLife = function (P) {
    if (!P.lockLevel || saved() < PRICE) return false;
    set('giftCoins', saved() - PRICE);
    P.tries = P.tries || {};
    P.tries[P.lockLevel] = 1;
    P.lockLevel = 0;
    P.lockUntil = 0;
    return true;
  };

  // the life button sits on a line of its own under the other buttons
  const own = document.createElement('style');
  own.textContent = 'body #life{display:block;width:100%;max-width:340px;height:auto;margin:8px auto 0;padding:12px;border-radius:99px;font-size:15px}body #life[hidden]{display:none}body #life:disabled{opacity:.5}';
  document.head.appendChild(own);

  const sea = document.getElementById('sea');
  if (!sea) return;   // the rest is for the home page
  const box = document.createElement('div');
  box.id = 'extras';
  box.innerHTML = '<p id="giftLine"></p><button id="giftBtn" type="button"></button><p id="giftSaved"></p><a id="shareBtn" target="_blank" rel="noopener"></a>';
  const style = document.createElement('style');
  style.textContent = '#extras{max-width:340px;margin:12px auto;padding:10px;border-radius:16px;background:#fff;box-shadow:0 6px 18px #0b6e9933;text-align:center}'
    + '#extras p{margin:2px 0 6px;font-size:14px;color:#222}'
    + '#sea #giftBtn{margin:0 0 6px;padding:10px 24px;font-size:17px;font-weight:bold;border:0;border-radius:99px;background:linear-gradient(135deg,#ff9800,#e65100);color:#fff}'
    + '#shareBtn{display:inline-block;padding:10px 22px;border-radius:99px;background:#1f9e4d;color:#fff;font-weight:bold;text-decoration:none}';
  document.head.appendChild(style);
  sea.insertBefore(box, document.getElementById('water'));
  const $ = id => document.getElementById(id);

  function show() {
    const d = daily(), kept = saved();
    $('giftLine').textContent = say('gift') + ' · ' + say('day', (d.streak - 1) % GIFTS.length + 1);
    $('giftBtn').hidden = !d.open;
    $('giftBtn').textContent = say('claim', d.coins);
    $('giftSaved').textContent = [d.open ? '' : say('tomorrow', d.next), kept ? say('saved', kept) : ''].filter(Boolean).join(' · ');
    const passed = (Number(get('tapSpinReached')) || 1) - 1;
    const text = (passed > 0 ? say('brag', passed) : say('invite')) + '\n' + SITE;
    $('shareBtn').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    $('shareBtn').textContent = say('share');
  }
  $('giftBtn').onclick = () => {
    const d = daily();
    if (!d.open) return;
    set('dailyGift', JSON.stringify({ day: d.today, streak: d.streak }));
    set('giftCoins', Math.min(MOST, saved() + d.coins));
    show();
  };
  // redraw whenever the home page opens or the language changes
  new MutationObserver(show).observe(sea, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  show();
})();
