/* 交互战术板（SVG）。支持全场/半场、横竖屏自动旋转、播放/暂停/逐步/回看/慢放、点击球员、手指滑动逐步。 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const ease = a => a < 0.5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2;
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

  function ballPos(f) {
    if (Array.isArray(f.ball)) return f.ball;
    const p = f.pos[f.ball]; return p ? [p[0] + 1.1, p[1] - 1.1] : [47, 25];
  }

  /* 在时间 t 计算整场状态 */
  function stateAt(frames, t) {
    let i = 0;
    while (i < frames.length - 1 && frames[i + 1].t <= t) i++;
    const a = frames[i], b = frames[Math.min(i + 1, frames.length - 1)];
    const span = b.t - a.t;
    const k = span > 0 ? ease(Math.min(1, Math.max(0, (t - a.t) / span))) : 0;
    const pos = {};
    Object.keys(b.pos).forEach(id => { pos[id] = lerp(a.pos[id] || b.pos[id], b.pos[id], k); });
    const holder = k > 0.6 ? b.ball : a.ball;
    return { i, k, a, b, pos, ball: lerp(ballPos(a), ballPos(b), k), holder: typeof holder === 'string' ? holder : null };
  }

  function courtSVG() {
    const end = (flip) => {
      const X = v => flip ? 94 - v : v, sw = flip ? 0 : 1;
      return `<rect x="${flip ? 75 : 0}" y="17" width="19" height="16" class="paint"/>
        <circle cx="${X(19)}" cy="25" r="6" class="ln"/>
        <path d="M${X(0)},3 L${X(14.2)},3 A23.75,23.75 0 0 ${sw} ${X(14.2)},47 L${X(0)},47" class="ln"/>
        <path d="M${X(5.25)},21 A4,4 0 0 ${sw} ${X(5.25)},29" class="ln"/>
        <line x1="${X(4)}" y1="22" x2="${X(4)}" y2="28" class="board"/>
        <circle cx="${X(5.25)}" cy="25" r="0.75" class="rim"/>`;
    };
    return `<rect x="0" y="0" width="94" height="50" class="floor"/>
      <line x1="47" y1="0" x2="47" y2="50" class="ln"/><circle cx="47" cy="25" r="6" class="ln"/>
      ${end(false)}${end(true)}
      <rect x="0" y="0" width="94" height="50" class="ln outline"/>
      <text x="70" y="-1.2" class="courtlabel" text-anchor="middle">我方进攻 →</text>`;
  }

  function create(host, opts = {}) {
    host.classList.add('board');
    host.innerHTML = `<div class="board-svgwrap"><svg class="board-svg" role="img" aria-label="战术板"></svg>
      <div class="board-cap"><div class="cap-label"></div><div class="cap-say"></div><div class="cap-cue"></div></div></div>
      <div class="board-ctrl">
        <button data-a="back" aria-label="回看上一步">⏮</button>
        <button data-a="play" class="pri" aria-label="播放">▶</button>
        <button data-a="step" aria-label="逐步前进">⏭</button>
        <input type="range" min="0" max="1000" value="0" aria-label="时间轴">
        <select aria-label="速度"><option value="1">1×</option><option value="0.5">0.5×</option><option value="0.25">0.25×</option></select>
        <button data-a="half" aria-label="切换全场/半场">半场</button>
      </div>
      <div class="board-legend"><span class="lg o">我方</span><span class="lg d">对方</span><span class="lg b">球</span><span class="lg h">持球人</span></div>`;
    const svg = host.querySelector('svg'), cap = host.querySelector('.board-cap');
    const range = host.querySelector('input'), speedSel = host.querySelector('select');
    const playBtn = host.querySelector('[data-a=play]'), halfBtn = host.querySelector('[data-a=half]');
    let play = null, frames = [], t = 0, playing = false, last = 0, speed = 1, half = false, stopAt = null, vertical = false;
    const listeners = {};
    const emit = (e, d) => (listeners[e] || []).forEach(f => f(d));

    function orient() {
      const w = host.clientWidth || 360;
      const v = opts.vertical != null ? opts.vertical : (w < 560 && window.innerHeight > window.innerWidth);
      if (v !== vertical || !svg.dataset.built) { vertical = v; build(); }
    }
    const map = p => vertical ? [p[1], 94 - p[0]] : p;

    function build() {
      svg.dataset.built = 1;
      const vb = half ? (vertical ? '-3 -4 56 52' : '45 -4 53 58') : (vertical ? '-4 -4 58 102' : '-4 -4 102 58');
      svg.setAttribute('viewBox', vb);
      svg.innerHTML = `<g class="court" transform="${vertical ? 'matrix(0,-1,1,0,0,94)' : ''}">${courtSVG()}</g>
        <g class="trails"></g><g class="players"></g><circle class="ball" r="0.95"/>`;
      host.classList.toggle('vertical', vertical);
      if (vertical) { const tl = svg.querySelector('.courtlabel'); if (tl) tl.remove(); }
      const g = svg.querySelector('.players');
      ['O1', 'O2', 'O3', 'O4', 'O5', 'D1', 'D2', 'D3', 'D4', 'D5'].forEach(id => {
        const el = document.createElementNS(NS, 'g');
        el.setAttribute('class', 'pl ' + (id[0] === 'O' ? 'off' : 'def'));
        el.dataset.id = id;
        el.innerHTML = `<circle class="hit" r="3.6"/><circle class="ring" r="2.9"/><circle class="body" r="2.15"/><text class="num" dy="0.8">${id[1]}</text>`;
        el.addEventListener('click', () => emit('player', id));
        g.appendChild(el);
      });
      render();
    }

    function render() {
      if (!frames.length) return;
      const s = stateAt(frames, t);
      svg.querySelectorAll('.pl').forEach(el => {
        const p = s.pos[el.dataset.id]; if (!p) { el.style.display = 'none'; return; }
        el.style.display = ''; const m = map(p);
        el.setAttribute('transform', `translate(${m[0].toFixed(2)},${m[1].toFixed(2)})`);
        el.classList.toggle('holder', s.holder === el.dataset.id);
      });
      const bm = map(s.ball); const ball = svg.querySelector('.ball');
      ball.setAttribute('cx', bm[0]); ball.setAttribute('cy', bm[1]);
      // 轨迹：当前段 a→b 的跑动与传球
      const tr = svg.querySelector('.trails'); let h = '';
      if (s.b !== s.a) {
        Object.keys(s.b.pos).forEach(id => {
          const p0 = s.a.pos[id], p1 = s.b.pos[id]; if (!p0) return;
          if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 2.5) {
            const A = map(p0), B = map(p1);
            h += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" class="run ${id[0] === 'O' ? 'off' : 'def'}" marker-end="url(#ar)"/>`;
          }
        });
        if (JSON.stringify(s.a.ball) !== JSON.stringify(s.b.ball)) {
          const A = map(ballPos(s.a)), B = map(ballPos(s.b));
          h += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" class="pass"/>`;
        }
      }
      tr.innerHTML = `<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0L10,5L0,10z" class="arh"/></marker></defs>` + h;
      // 字幕：到达某帧后显示该帧讲解
      const f = (s.k > 0.98 || s.b === s.a) ? s.b : s.a;
      const idx = frames.indexOf(f);
      cap.querySelector('.cap-label').textContent = `${idx + 1}/${frames.length} · ${f.label}`;
      cap.querySelector('.cap-say').textContent = '教练：' + f.say;
      cap.querySelector('.cap-cue').textContent = f.cue ? '线索：' + f.cue : '';
      range.value = Math.round((t / (frames[frames.length - 1].t || 1)) * 1000);
      emit('frame', { index: idx, frame: f, t });
    }

    function tick(now) {
      if (!playing) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      t += dt * speed;
      const end = frames[frames.length - 1].t;
      if (stopAt != null && t >= stopAt) { t = stopAt; stopAt = null; setPlaying(false); render(); emit('stop', currentIndex()); return; }
      if (t >= end) { t = end; setPlaying(false); render(); emit('end'); return; }
      render(); requestAnimationFrame(tick);
    }
    function setPlaying(v) {
      playing = v; playBtn.textContent = v ? '⏸' : '▶'; playBtn.setAttribute('aria-label', v ? '暂停' : '播放');
      if (v) { last = performance.now(); requestAnimationFrame(tick); }
    }
    function currentIndex() { let i = 0; while (i < frames.length - 1 && frames[i + 1].t <= t + 1e-6) i++; return i; }

    const api = {
      load(p, o = {}) {
        play = p; frames = p.frames; t = o.t || 0; stopAt = null; setPlaying(false);
        if (o.half != null) half = o.half; else half = p.court === 'half';
        halfBtn.textContent = half ? '全场' : '半场';
        svg.dataset.built = ''; orient(); return api;
      },
      play() { if (t >= frames[frames.length - 1].t - 1e-3) t = 0; setPlaying(true); },
      pause() { setPlaying(false); },
      // 播放到某关键帧后自动暂停
      playTo(i) { stopAt = frames[Math.min(i, frames.length - 1)].t; setPlaying(true); },
      step() { const i = currentIndex(); if (i < frames.length - 1) api.playTo(i + 1); },
      back() { setPlaying(false); let i = currentIndex(); if (Math.abs(frames[i].t - t) < 0.05 && i > 0) i--; t = frames[i].t; render(); },
      seekTime(x) { setPlaying(false); t = x; render(); },
      seekFrame(i) { setPlaying(false); t = frames[Math.max(0, Math.min(i, frames.length - 1))].t; render(); },
      setSpeed(v) { speed = v; speedSel.value = String(v); },
      highlight(ids) { svg.querySelectorAll('.pl').forEach(el => el.classList.toggle('pick', ids.includes(el.dataset.id))); },
      clickable(v) { host.classList.toggle('picking', v); },
      on(e, f) { (listeners[e] = listeners[e] || []).push(f); return api; },
      get index() { return currentIndex(); }, get frames() { return frames; }, get svg() { return svg; },
      refresh: orient
    };
    host.querySelector('.board-ctrl').addEventListener('click', e => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'play') playing ? api.pause() : api.play();
      if (a === 'step') api.step();
      if (a === 'back') api.back();
      if (a === 'half') { half = !half; halfBtn.textContent = half ? '全场' : '半场'; build(); }
    });
    range.addEventListener('input', () => { setPlaying(false); t = range.value / 1000 * frames[frames.length - 1].t; render(); });
    speedSel.addEventListener('change', () => speed = +speedSel.value);
    // 手指左右滑动：逐步前进/回看
    let sx = null;
    svg.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    svg.addEventListener('touchend', e => {
      if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) dx < 0 ? api.step() : api.back();
    });
    window.addEventListener('resize', () => orient());
    if (opts.speed) api.setSpeed(opts.speed);
    return api;
  }

  /* 视频时间线：每个关键帧停留 hold 秒，移动以 0.75 倍速慢放，供录制与章节跳转共用 */
  function videoTimeline(segs, hold = 2.6, slow = 1.35) {
    const out = []; let vt = 0;
    segs.forEach(sg => {
      const p = window.PLAYS.byId[sg.play];
      out.push({ kind: 'title', vt, dur: 2.5, play: p, text: p.title }); vt += 2.5;
      p.frames.forEach((f, i) => {
        out.push({ kind: 'hold', vt, dur: hold, play: p, i, f }); vt += hold;
        const n = p.frames[i + 1];
        if (n) { const dur = (n.t - f.t) * slow; out.push({ kind: 'move', vt, dur, play: p, i, t0: f.t, t1: n.t }); vt += dur; }
      });
    });
    return { segs: out, total: vt };
  }

  window.Board = { create, stateAt, videoTimeline };
})();
