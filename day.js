// A new day starts again from the first level of the set the player had reached (up to level 50).
// Every set before it stays open for practice.
(function () {
  try {
    const get = key => JSON.parse(localStorage.getItem(key));
    const put = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    const today = new Date().toDateString(), last = localStorage.getItem('lastDay');
    localStorage.setItem('lastDay', today);
    if (!last || last === today) return;
    const saved = get('tapSpinLevels'), real = saved && (saved.hold || saved);
    const P = get('farmProgress');
    // a level that was won just before a newer level was added
    const after = { 40: 41, 42: 43, 43: 44, 44: 45, 45: 46, 50: 51 };
    if (P && P.scores && after[P.reached] && P.scores[P.reached] !== undefined) {
      P.reached = after[P.reached];
      P.max = Math.max(P.max || 31, P.reached);
      put('farmProgress', P);
    }
    const stage = (real && real.stage) || 1;
    const now = stage <= 30 ? stage : (P && P.reached) || 31;
    if (now > 50) return;
    const start = Math.floor((now - 1) / 10) * 10 + 1;
    put('tapSpinReached', Math.max(Number(localStorage.getItem('tapSpinReached')) || 1, now));
    put('tapSpinLevels', { stage: Math.min(start, 31), scores: (real && real.scores) || [] });
    if (start >= 31) {
      const progress = P || { scores: {} };
      progress.max = Math.max(progress.max || 31, now);
      progress.reached = start;
      progress.tries = {};
      put('farmProgress', progress);
    }
    localStorage.removeItem('farmRound');
    localStorage.removeItem('basketRound');
  } catch (e) {}
})();
