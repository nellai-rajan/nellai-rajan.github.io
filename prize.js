// The prize for finishing the last level: a champion badge and a certificate with the player's name.
(function () {
  const LAST = 150, SITE = 'nellai-rajan.github.io';
  const WORDS = {
    english: { badge: '🏆 Farming Champion', ask: 'Write your name for your certificate', share: '📤 Share certificate', save: '⬇️ Save picture',
      head: 'CERTIFICATE', given: 'This is proudly given to', done: 'for finishing all 150 levels', game: 'Tap and Spin', nameless: 'Champion' },
    tamil: { badge: '🏆 விவசாய சாம்பியன்', ask: 'சான்றிதழுக்கு உங்கள் பெயரை எழுதுங்கள்', share: '📤 சான்றிதழைப் பகிர்', save: '⬇️ படத்தைச் சேமி',
      head: 'சான்றிதழ்', given: 'பெருமையுடன் வழங்கப்படுகிறது', done: '150 லெவலும் முடித்ததற்காக', game: 'Tap and Spin', nameless: 'சாம்பியன்' },
    hindi: { badge: '🏆 खेती चैंपियन', ask: 'प्रमाणपत्र के लिए अपना नाम लिखें', share: '📤 प्रमाणपत्र भेजें', save: '⬇️ तस्वीर सेव करें',
      head: 'प्रमाणपत्र', given: 'गर्व के साथ प्रदान किया जाता है', done: 'सभी 150 लेवल पूरे करने के लिए', game: 'Tap and Spin', nameless: 'चैंपियन' }
  };
  const get = key => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };
  const words = () => WORDS[get('gameLanguage')] || WORDS.english;
  const finished = () => {
    try { return JSON.parse(get('farmProgress')).scores[LAST] !== undefined; } catch (e) { return false; }
  };
  const sea = document.getElementById('sea');
  if (!sea) return;

  const style = document.createElement('style');
  style.textContent = '#prize{box-sizing:border-box;width:100%;margin:10px 0 0;padding:14px;border-radius:18px;border:2px solid #ffb300;background:#fff8e1;text-align:center;box-shadow:0 6px 18px #ff8f0033}'
    + '#prize[hidden]{display:none}#prize h3{margin:0 0 8px;font-size:18px;color:#8d4b00}#prize p{margin:0 0 8px;font-size:14px;color:#222}'
    + '#prize input{box-sizing:border-box;width:100%;padding:10px;border:1px solid #d7a85c;border-radius:12px;font-size:16px;text-align:center;background:#fff;color:#222}'
    + '#prize canvas{display:block;width:100%;height:auto;margin:10px 0;border-radius:10px}'
    + '#sea #prize button{display:block;box-sizing:border-box;width:100%;height:auto;min-height:48px;margin:8px 0 0;padding:8px;border:0;border-radius:99px;font:bold 16px/1.25 system-ui,sans-serif;color:#fff;background:#2e7d32}'
    + '#sea #prize button[hidden]{display:none}#sea #prize #prizeSave{background:#1565a8}';
  document.head.appendChild(style);
  const card = document.createElement('section');
  card.id = 'prize';
  card.hidden = true;
  card.innerHTML = '<h3></h3><p></p><input type="text" maxlength="24" autocomplete="name"><canvas width="1080" height="1350"></canvas>'
    + '<button type="button" id="prizeShare"></button><button type="button" id="prizeSave"></button>';
  sea.insertBefore(card, document.getElementById('extras') || document.getElementById('water'));
  const input = card.querySelector('input'), canvas = card.querySelector('canvas');
  const shareButton = card.querySelector('#prizeShare'), saveButton = card.querySelector('#prizeSave');
  let picture = null, turn = 0;

  // the day the certificate was first earned
  function earned() {
    if (!get('prizeDate')) {
      const d = new Date();
      set('prizeDate', String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear());
    }
    return get('prizeDate') || '';
  }
  function draw() {
    const g = canvas.getContext('2d'), w = words();
    const text = (value, y, size, color, bold) => {
      do { g.font = (bold ? 'bold ' : '') + size + 'px system-ui, sans-serif'; size -= 2; } while (g.measureText(value).width > 900 && size > 20);
      g.fillStyle = color; g.textAlign = 'center'; g.fillText(value, 540, y);
    };
    const back = g.createLinearGradient(0, 0, 0, 1350);
    back.addColorStop(0, '#fffdf3'); back.addColorStop(1, '#ffefc2');
    g.fillStyle = back; g.fillRect(0, 0, 1080, 1350);
    g.strokeStyle = '#b8860b'; g.lineWidth = 22; g.strokeRect(34, 34, 1012, 1282);
    g.lineWidth = 4; g.strokeRect(68, 68, 944, 1214);
    text('🌊 🌳 🌾 🛒', 180, 70, '#000');
    text(w.head, 320, 92, '#8d4b00', true);
    text('🏆', 540, 170, '#000');
    text(w.given, 650, 40, '#444');
    text(input.value.trim() || w.nameless, 770, 88, '#1b5e20', true);
    g.fillStyle = '#b8860b'; g.fillRect(240, 810, 600, 4);
    text(w.done, 900, 44, '#222');
    text(w.badge, 990, 58, '#c2560c', true);
    text('⭐ ⭐ ⭐', 1085, 66, '#000');
    text(w.game + ' · ' + SITE, 1190, 36, '#555');
    text(earned(), 1245, 32, '#777');
    // the file is made ahead of the tap, because sharing has to start inside the tap itself
    picture = null;
    const mine = ++turn;
    canvas.toBlob(blob => { if (blob && mine === turn) picture = new File([blob], 'certificate.png', { type: 'image/png' }); }, 'image/png');
  }
  function show() {
    card.hidden = !finished();
    if (card.hidden) return;
    const w = words();
    card.querySelector('h3').textContent = w.badge + (input.value.trim() ? ' · ' + input.value.trim() : '');
    card.querySelector('p').textContent = w.ask;
    input.setAttribute('aria-label', w.ask);
    shareButton.textContent = w.share;
    saveButton.textContent = w.save;
    let can = false;
    try { can = !!navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch (e) {}
    shareButton.hidden = !can;
    draw();
  }
  input.value = get('playerName') || '';
  input.oninput = () => { set('playerName', input.value.trim()); show(); };
  shareButton.onclick = () => {
    if (picture) navigator.share({ files: [picture], text: words().badge + ' https://' + SITE + '/' }).catch(() => {});
  };
  saveButton.onclick = () => {
    if (!picture) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(picture); a.download = picture.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  new MutationObserver(show).observe(sea, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  show();
})();
