/* VECTOR BASTION - houdt gevechten vloeiend op een trager scherm. Laden als laatste van de tekenlagen.
   Haalt het toestel een paar seconden lang geen 46 beelden per seconde, dan tekent het veld met iets minder pixels (nooit minder dan 1,3 per punt). Blijft het precies 30 beelden, dan geeft het scherm zelf niet meer en komt de scherpte terug.
   Geldt tot het spel opnieuw opent; er wordt niets bewaard. Een gewoon scherm met 1 pixel per punt verandert nooit. */
(() => {
  const K = LKUI.smooth = { steps: [1.6, 1.3], slow: 1000 / 46, n: 100, skip: 25, bad: 30, cap: 1000 / 30, near: 1.3 };
  let last = 0, sum = 0, n = 0, skip = K.skip, at = -1, before = 0, prev = 0, done = false;
  const start = () => { sum = n = 0; skip = K.skip; };
  const set = (view, v) => { LKUI.res = v; view.resize(); start(); };
  K.step = (view, ms) => {
    if (done || !view.w) return; if (!(ms > 0) || ms > 250) { start(); return; } if (skip > 0) { skip--; return; }
    sum += ms; if (++n < K.n) return; const avg = sum / n; start();
    /* precies even traag met minder pixels: het scherm zelf geeft niet meer beelden, zoals in een spaarstand */
    if (before) { const same = Math.abs(avg - K.cap) < K.near && Math.abs(before - K.cap) < K.near; before = 0; if (same) { done = true; set(view, prev); return; } }
    if (avg <= K.slow) return; let i = Math.max(at + 1, avg > K.bad ? K.steps.length - 1 : 0); while (i < K.steps.length && K.steps[i] > view.d - .15) i++; if (i >= K.steps.length) { done = true; return; }
    before = avg; prev = LKUI.res || 0; at = i; set(view, K.steps[i]);
  };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, ...a) => { const t = performance.now(); if (!document.hidden) K.step(view, last ? t - last : 0); last = t; f(view, ...a); }; }
})();
