// First-time tour: a few short slides that explain the app.
// Shows on the first visit until the person taps Skip or finishes it; the "?" button in the top bar opens it again.
(function () {
  const KEY = 'cvp-tour-done';
  const invited = new URLSearchParams(location.search).has('room');

  const slides = [
    { art: '💞', title: invited ? 'You\'re invited 💌' : 'Watch together, even far apart',
      text: (invited ? 'Your partner sent you this link, and you\'re joining their room right now. ' : '') +
        'Couple Player plays the same movie, song or YouTube video on both your phones at the same moment. Pause on one, and it pauses on both.' },
    { art: '🔗', title: 'Make a room, send the invite',
      text: 'Tap <b>Create a room</b>, then send the invite on WhatsApp. Your partner taps the link and joins. They can also type the 6-letter room code.' },
    { art: '🎬', title: 'Pick what to play',
      list: [
        ['▶', 'YouTube', 'Easiest. Nothing to download.'],
        ['🎬', 'Video', 'A movie or series file you both have.'],
        ['🎵', 'Music', 'Songs, with a spinning record and hearts.'],
        ['🌐', 'Links', 'A video link from another site.'],
      ] },
    { art: '📂', title: 'Your files stay with you',
      text: 'For movies and songs, each of you picks <b>your own copy</b> of the same file. Nothing is uploaded. Only play, pause and seek travel between your phones.' },
    { art: '💬', title: 'Chat, hearts and status',
      text: 'Chat with the 💬 bubble at the bottom right. Send hearts in Music. The banner at the top always shows what your partner is doing.' },
  ];

  const css = `
  #tour { position:fixed; inset:0; z-index:100; display:flex; align-items:center; justify-content:center; padding:16px;
    background:var(--scrim, rgba(0,0,0,.6)); backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px); animation:tourFade .2s ease-out; }
  @keyframes tourFade { from { opacity:0; } }
  #tour .t-card { position:relative; width:100%; max-width:420px; background:var(--card-solid, #16161f); color:var(--fg); border:1px solid var(--line2);
    border-radius:24px; padding:22px 20px 18px; box-shadow:0 20px 50px rgba(0,0,0,.35); text-align:center; touch-action:pan-y; }
  #tour .t-skip { position:absolute; top:10px; right:10px; background:transparent; color:var(--muted); box-shadow:none; min-height:0; padding:8px 12px; font-size:.9rem; font-weight:600; }
  #tour .t-art { width:96px; height:96px; margin:14px auto 14px; border-radius:30px; background:var(--grad); display:grid; place-items:center; font-size:3rem;
    box-shadow:0 10px 30px var(--glow, rgba(255,92,138,.3)); animation:tourPop .3s ease-out; }
  @keyframes tourPop { from { transform:scale(.85); opacity:0; } }
  #tour h2 { margin:0 0 8px; font-size:1.35rem; line-height:1.2; letter-spacing:-.01em; }
  #tour .t-text { color:var(--muted); margin:0; line-height:1.55; font-size:.98rem; min-height:4.6em; }
  #tour .t-text b { color:var(--fg); }
  #tour .t-list { list-style:none; margin:0; padding:0; text-align:left; display:grid; gap:8px; }
  #tour .t-list li { display:flex; gap:10px; align-items:center; background:var(--soft, rgba(255,255,255,.05)); border:1px solid var(--line); border-radius:14px; padding:8px 12px; }
  #tour .t-list .i { font-size:1.3rem; width:28px; text-align:center; flex:none; }
  #tour .t-list b { display:block; font-size:.95rem; }
  #tour .t-list span { color:var(--muted); font-size:.85rem; }
  #tour .t-dots { display:flex; gap:6px; justify-content:center; margin:18px 0 14px; }
  #tour .t-dots i { width:8px; height:8px; border-radius:4px; background:var(--line2); transition:width .2s, background .2s; }
  #tour .t-dots i.on { width:22px; background:var(--accent); }
  #tour .t-nav { display:flex; gap:8px; }
  #tour .t-nav button { flex:1; }
  #tour .t-nav .t-back { flex:0 0 auto; }
  #tourHelp { width:40px; height:40px; min-height:40px; padding:0; border-radius:50%; font-size:1rem; font-weight:800; flex:none; }
  #tour button:focus, #tour .t-card:focus { outline:none; }
  #tour button:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
  .topbar-end { display:flex; align-items:center; gap:8px; min-width:0; flex:0 1 auto; }
  .topbar-end .pill { min-width:0; flex:0 1 auto; }
  .topbar .brand { flex:none; }
  @media (max-width:430px) { .topbar-end .pill #statusText { display:none; } .topbar-end .pill { padding:6px 10px; } }`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  let i = 0, root = null;

  function render() {
    const s = slides[i], last = i === slides.length - 1;
    root.querySelector('.t-body').innerHTML =
      `<div class="t-art" aria-hidden="true">${s.art}</div><h2 id="tourTitle">${s.title}</h2>` +
      (s.list ? `<ul class="t-list">${s.list.map(([ic, n, d]) => `<li><span class="i">${ic}</span><div><b>${n}</b><span>${d}</span></div></li>`).join('')}</ul>`
              : `<p class="t-text">${s.text}</p>`);
    root.querySelector('.t-dots').innerHTML = slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    root.querySelector('.t-back').classList.toggle('hidden', i === 0);
    root.querySelector('.t-next').textContent = last ? 'Let\'s start 🎉' : 'Next';
    root.querySelector('.t-skip').classList.toggle('hidden', last);
  }
  const go = d => { const n = i + d; if (n < 0) return; if (n >= slides.length) return close(); i = n; render(); };

  function close() {
    try { localStorage.setItem(KEY, '1'); } catch (_) {}
    if (!root) return;
    document.removeEventListener('keydown', onKey);
    root.remove(); root = null;
  }
  function onKey(e) {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  }

  function open() {
    if (root) return;
    i = 0;
    root = document.createElement('div');
    root.id = 'tour';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'tourTitle');
    root.innerHTML = `<div class="t-card">
        <button class="t-skip" type="button">Skip</button>
        <div class="t-body"></div>
        <div class="t-dots" aria-hidden="true"></div>
        <div class="t-nav"><button class="ghost t-back" type="button">Back</button><button class="t-next" type="button">Next</button></div>
      </div>`;
    root.querySelector('.t-skip').onclick = close;
    root.querySelector('.t-back').onclick = () => go(-1);
    root.querySelector('.t-next').onclick = () => go(1);
    // Swipe left/right on phones.
    let x0 = null;
    const card = root.querySelector('.t-card');
    card.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(root);
    render();
    card.setAttribute('tabindex', '-1'); card.focus({ preventScroll: true });
  }

  // "?" in the top bar opens the tour again.
  function addHelpButton() {
    const bar = document.querySelector('.topbar');
    if (!bar || document.getElementById('tourHelp')) return;
    const b = document.createElement('button');
    b.id = 'tourHelp'; b.type = 'button'; b.className = 'ghost';
    b.textContent = '?'; b.title = 'How it works'; b.setAttribute('aria-label', 'How it works');
    b.onclick = open;
    // Keep the status pill and any other top-bar buttons together on the right.
    const right = [...bar.children].slice(1);
    const end = document.createElement('div');
    end.className = 'topbar-end';
    right.forEach(el => end.appendChild(el));
    end.appendChild(b);
    bar.appendChild(end);
  }

  function start() {
    addHelpButton();
    let done = false; try { done = !!localStorage.getItem(KEY); } catch (_) {}
    if (!done && !new URLSearchParams(location.search).has('notour')) open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.CVPTour = { open };
})();
