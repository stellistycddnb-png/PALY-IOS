'use strict';
/* КОЛ-ЦЕНТР: СМЕНА — слой совместимости с iPhone (PWA). MADE BY PESSIMIST */
(function () {
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const root = document.documentElement;
  if (isIOS) root.classList.add('ios');
  if (standalone) root.classList.add('standalone');

  /* --- Звук: на iPhone Web Audio молчит при включённом беззвучном режиме и после сворачивания --- */
  try {if (navigator.audioSession) navigator.audioSession.type = 'playback';} catch (e) {}
  let silent = null;
  function unmute() {
    if (silent || !isIOS || navigator.audioSession) return; /* на iOS 16.4+ хватает audioSession */
    try {
      /* 0.1 c тишины в WAV: переводит аудио-сессию Safari в режим «воспроизведение» (игнорирует переключатель «без звука») */
      const n = 4410, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => {for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));};
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      silent = new Audio(URL.createObjectURL(new Blob([b], {type: 'audio/wav'})));
      silent.loop = true; silent.setAttribute('playsinline', ''); silent.volume = 0.01;
      const p = silent.play(); if (p && p.catch) p.catch(() => {silent = null;});
    } catch (e) {silent = null;}
  }
  function wake() {
    try {unmute();} catch (e) {}
    try {if (typeof Snd !== 'undefined') Snd.resume();} catch (e) {}
  }
  ['touchend', 'pointerup', 'click'].forEach(ev => document.addEventListener(ev, wake, {capture: true, passive: true}));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      try {if (silent) silent.play().catch(() => {});} catch (e) {}
      try {if (typeof Snd !== 'undefined') Snd.resume();} catch (e) {}
    }
  });

  /* --- Без зума двойным тапом и щипком --- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));

  /* --- Сохранение не должно пропасть: просим постоянное хранилище и сохраняем при сворачивании --- */
  try {if (navigator.storage && navigator.storage.persist) navigator.storage.persist();} catch (e) {}
  const flush = () => {try {if (typeof save === 'function' && typeof S !== 'undefined' && S) save();} catch (e) {}};
  document.addEventListener('visibilitychange', () => {if (document.visibilityState === 'hidden') flush();});
  window.addEventListener('pagehide', flush);

  /* --- Service worker и обновление --- */
  window.iosReload = async function () {
    try {
      const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister()));
      for (const k of await caches.keys()) await caches.delete(k);
    } catch (e) {}
    location.reload();
  };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  /* --- Подсказка «Добавь на экран Домой» (один раз, только в Safari, не в установленном приложении) --- */
  function hint() {
    if (!isIOS || standalone) return;
    let seen = false; try {seen = localStorage.getItem('cc_a2hs') === '1';} catch (e) {}
    if (seen) return;
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:100000;background:#241848;border:2px solid #ff7adf;border-radius:16px;padding:12px 14px;color:#f2ecff;font:600 14px/1.35 -apple-system,sans-serif;box-shadow:0 0 30px rgba(255,122,223,.35);text-align:center';
    d.innerHTML = '📲 Чтобы играть на весь экран и без интернета:<br>нажмите <b>«Поделиться»</b> <span style="font-size:18px">⬆︎</span> → <b>«На экран Домой»</b><br><button id="a2hsok" style="margin-top:8px;padding:7px 18px;border-radius:10px;border:0;background:#ff7adf;color:#1a0f33;font:800 14px sans-serif">Понятно</button>';
    document.body.appendChild(d); setTimeout(() => d.remove(), 25000);
    d.querySelector('#a2hsok').onclick = () => {try {localStorage.setItem('cc_a2hs', '1');} catch (e) {} d.remove();};
  }
  /* показываем, только когда нет открытых окон и интро закончилось */
  let tries = 0;
  const poll = setInterval(() => {
    if (++tries > 40) return clearInterval(poll);
    const scr = document.getElementById('scr'), intro = document.getElementById('intro'), upd = document.getElementById('updpop');
    if ((scr && scr.children.length) || intro || upd || document.getElementById('title').classList.contains('hide')) return;
    clearInterval(poll); hint();
  }, 3000);
})();
