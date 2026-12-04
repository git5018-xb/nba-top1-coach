/* NBA顶级1教练app —— 主程序（无构建、哈希路由） */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const view = () => $('#view');
  const L = id => window.LESSONS.find(l => l.id === id);
  const PL = id => window.PLAYS.byId[id];

  /* ---------- 本地存储（当前设备） ---------- */
  const KEY = 'nba1coach.v1';
  let S = { done: {}, fav: {}, reviews: [], quiz: {} };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const favBtn = (id) => `<button class="fav ${S.fav[id] ? 'on' : ''}" data-fav="${id}" aria-label="收藏">${S.fav[id] ? '★ 已收藏' : '☆ 收藏'}</button>`;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fav]'); if (!b) return;
    const id = b.dataset.fav; S.fav[id] = !S.fav[id]; if (!S.fav[id]) delete S.fav[id]; save();
    b.classList.toggle('on', !!S.fav[id]); b.textContent = S.fav[id] ? '★ 已收藏' : '☆ 收藏';
  });

  /* 解析帧（继承位置、计算时间） */
  function resolve(frames, base) {
    let prev = base || null, t = base ? base.t : 0;
    return frames.map((f0, i) => {
      const f = Object.assign({}, f0);
      const pos = prev ? JSON.parse(JSON.stringify(prev.pos)) : {};
      Object.keys(f.m || {}).forEach(k => { if (f.m[k]) pos[k] = f.m[k]; });
      f.pos = pos; if (prev && (i || base)) t += (f.d || 1); f.t = t; prev = f; return f;
    });
  }

  /* ---------- 路由 ---------- */
  const routes = {};
  let cleanup = null;
  function go() {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    const [name, ...args] = (location.hash.slice(1) || 'home').split('/').map(decodeURIComponent);
    (routes[name] || routes.home)(...args);
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + name || (name === 'lesson' && a.getAttribute('href') === '#courses') || (name === 'press' && a.getAttribute('href') === '#courses') || (name === 'video' && a.getAttribute('href') === '#videos')));
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', go);

  /* ---------- 首页 ---------- */
  routes.home = () => {
    const done = Object.keys(S.done).length;
    const last = S.reviews[0];
    view().innerHTML = `
      <section class="hero">
        <div class="hero-txt">
          <p class="eyebrow">代表课 · 带队实战</p>
          <h1>末节两分钟，如何破解全场紧逼</h1>
          <p>比分持平，我方底线发球，对方全场紧逼夹击。你来暂停画面、点出接应人、下达一句指令——再看十个人怎么动。</p>
          <a class="btn big" href="#press" id="startPress">▶ 一键开始这节课</a>
          <p class="muted small">约8分钟 · 两种防守变化可重玩 · 离线可用</p>
        </div>
        <div class="hero-board" id="heroBoard"></div>
      </section>
      <section class="grid3">
        <a class="tile" href="#courses"><b>分级课程</b><span>入门 / 进阶 / 带队实战 · 8节</span><em>已完成 ${done}/8</em></a>
        <a class="tile" href="#board"><b>交互战术板</b><span>9组攻防回合 · 逐帧口令</span></a>
        <a class="tile" href="#videos"><b>视频技战术</b><span>2段中文字幕战术动画</span></a>
        <a class="tile" href="#library"><b>篮球资料馆</b><span>书目·人物·体系·技术·规则</span></a>
        <a class="tile" href="#search"><b>战术与科研搜索</b><span>站内 + OpenAlex 学术检索</span></a>
        <a class="tile" href="#sim"><b>模拟带队</b><span>部署→变阵→暂停→最后两回合</span></a>
      </section>
      ${last ? `<section class="card"><h2>最近的复盘</h2>${reviewLine(last)}<p><a href="#reviews">查看全部复盘 →</a></p></section>` : ''}
      <section class="card"><h2>你将学会</h2><ul class="checks">
        <li>讲清五个人在一个战术里的职责</li><li>在一瞬间识别夹击、协防和对方变阵</li>
        <li>在暂停中给出一句可执行的调整</li><li>完成一次模拟带队比赛，并能复盘每个回合</li></ul>
        <p class="muted small">本应用为独立篮球教学应用，与NBA、FIBA及任何球队无隶属关系；内容用于学习，不承诺教练等级或比赛成绩。</p></section>`;
    const b = Board.create($('#heroBoard'), { vertical: false });
    b.load(PL('press-a'), { half: false }); setTimeout(() => b.play(), 400);
    const loop = b.on('end', () => setTimeout(() => { if (document.contains($('#heroBoard'))) b.play(); }, 1500));
    cleanup = () => b.pause();
  };

  function reviewLine(r) {
    return `<a class="review-line" href="#review/${r.id}"><b>${esc(r.title)}</b><span>${esc(r.summary)}</span><time>${new Date(r.at).toLocaleString('zh-CN')}</time></a>`;
  }

  /* ---------- 课程 ---------- */
  routes.courses = () => {
    view().innerHTML = `<h1>分级课程</h1><p class="muted">每课包含：什么时候用 · 球员怎么站 · 教练观察谁 · 对手变招 · 情境题 · 球场练习。</p>` +
      window.PATHS.map(p => `<section class="card path"><h2>${p.name}</h2><p class="muted">${p.desc}</p>
        <div class="lessons">${p.lessons.map(id => { const l = L(id); return `<a class="lesson-card ${S.done[id] ? 'done' : ''}" href="#lesson/${id}">
          <span class="tag">${l.topic}</span><b>${l.title}</b><span class="muted small">${l.minutes}分钟 · ${l.scene}${l.featured ? ' · ★代表课' : ''}</span>
          ${S.done[id] ? '<span class="ok">✓ 已完成</span>' : ''}</a>`; }).join('')}</div></section>`).join('');
  };

  routes.lesson = (id) => {
    const l = L(id); if (!l) return routes.courses();
    const plays = l.plays || [l.play];
    const vid = l.video && window.VIDEOS.find(v => v.id === l.video);
    view().innerHTML = `<p class="crumb"><a href="#courses">课程</a> › ${esc(window.PATHS.find(p => p.id === l.path).name)}</p>
      <div class="lesson-head"><div><span class="tag">${l.topic} · ${l.level}</span><h1>${esc(l.title)}</h1></div>${favBtn(id)}</div>
      ${l.interactive ? `<a class="btn big" href="#press">▶ 进入互动课：暂停、点人、下指令</a>` : ''}
      <div class="split">
        <div class="split-board"><div class="play-tabs">${plays.map((p, i) => `<button data-p="${p}" class="${i ? '' : 'on'}">${esc(PL(p).title.split('·').pop().trim())}</button>`).join('')}</div>
          <div id="lb"></div><p class="small"><a id="openBoard" href="#board/${plays[0]}">在完整战术板中打开 →</a>${vid ? ` · <a href="#video/${vid.id}">观看视频：${esc(vid.title)}</a>` : ''}</p></div>
        <div class="split-text">
          <section><h3>学完你能做到</h3><ul class="checks">${l.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></section>
          <section><h3>什么时候用</h3><p>${esc(l.when)}</p></section>
          <section><h3>球员怎么站</h3><p>${esc(l.setup)}</p></section>
          <section><h3>教练该观察谁</h3><p>${esc(l.watch)}</p></section>
          <section><h3>对手变招后怎么办</h3><p>${esc(l.counter)}</p></section>
        </div>
      </div>
      <section class="card quiz" id="quiz"><h3>情境题</h3><p>${esc(l.quiz.q)}</p>
        <div class="opts">${l.quiz.options.map((o, i) => `<button data-i="${i}">${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join('')}</div><div class="fb"></div></section>
      <section class="card drill"><h3>带到球场上练：${esc(l.drill.name)}</h3><p><b>组织：</b>${esc(l.drill.setup)}</p>
        <ol>${l.drill.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p><b>教练要点：</b>${esc(l.drill.coaching)}</p></section>
      <div class="row"><button class="btn" id="doneBtn">${S.done[id] ? '✓ 已完成（再次标记）' : '完成本课'}</button>
        ${nextLesson(id) ? `<a class="btn ghost" href="#lesson/${nextLesson(id)}">下一课 →</a>` : `<a class="btn ghost" href="#sim">去模拟带队 →</a>`}</div>`;
    const b = Board.create($('#lb')); b.load(PL(plays[0]));
    view().querySelectorAll('.play-tabs button').forEach(btn => btn.onclick = () => {
      view().querySelectorAll('.play-tabs button').forEach(x => x.classList.remove('on')); btn.classList.add('on');
      b.load(PL(btn.dataset.p)); $('#openBoard').href = '#board/' + btn.dataset.p;
    });
    view().querySelectorAll('#quiz .opts button').forEach(btn => btn.onclick = () => {
      const i = +btn.dataset.i, ok = i === l.quiz.answer;
      view().querySelectorAll('#quiz .opts button').forEach((x, j) => x.classList.toggle('right', j === l.quiz.answer));
      if (!ok) btn.classList.add('wrong');
      $('#quiz .fb').innerHTML = `<p class="${ok ? 'good' : 'bad'}">${ok ? '答对了。' : '再想想。'}${esc(l.quiz.explain)}</p>`;
      S.quiz[id] = ok; save();
    });
    $('#doneBtn').onclick = () => { S.done[id] = Date.now(); save(); $('#doneBtn').textContent = '✓ 已完成'; };
    cleanup = () => b.pause();
  };
  const order = window.PATHS.flatMap(p => p.lessons);
  const nextLesson = id => order[order.indexOf(id) + 1];

  /* ---------- 代表课：互动流程 ---------- */
  routes.press = (vArg) => {
    const C = window.PRESS_LESSON;
    let variant = vArg === 'A' || vArg === 'B' ? vArg : (Math.random() < 0.5 ? 'A' : 'B');
    const st = { receiver: null, choice: null, cmd: '' };
    view().innerHTML = `<p class="crumb"><a href="#courses">课程</a> › <a href="#lesson/L4">第4课</a> › 互动课</p>
      <h1>末节两分钟，如何破解全场紧逼</h1>
      <div class="split press">
        <div class="split-board"><div id="pb"></div></div>
        <div class="split-text"><div class="steps"><span class="s on">1 看</span><span class="s">2 点人</span><span class="s">3 选择</span><span class="s">4 指令</span><span class="s">5 结果</span></div>
          <div id="panel" class="panel"></div></div>
      </div>`;
    const b = Board.create($('#pb'));
    const steps = n => view().querySelectorAll('.steps .s').forEach((s, i) => s.classList.toggle('on', i <= n));
    const panel = $('#panel');
    cleanup = () => b.pause();

    function intro() {
      steps(0);
      panel.innerHTML = `<p class="situ">${esc(C.intro)}</p>
        <p>先看全场动画：后卫沿边线接球，对方第二名防守人会上前夹击。画面会在夹击形成的瞬间<b>自动暂停</b>。</p>
        <p class="small muted">本次防守变化：<b>随机</b>（复盘后可重玩另一种）。</p>
        <button class="btn big" id="go">▶ 播放</button>`;
      b.load(PL(C.variants[variant].play), { half: false });
      $('#go').onclick = () => { panel.innerHTML = '<p class="muted">观看中…注意对方3号站在我方3号的哪一侧。</p>'; b.playTo(1); };
      b.on('stop', i => { if (i === 1 && !st.receiver) pick(); });
    }
    function pick() {
      steps(1); b.clickable(true); $('#pb').classList.add('hidecue');
      panel.innerHTML = `<p class="situ">⏸ 夹击形成！1号被对方1号、2号夹在边线。</p><p><b>任务1：</b>在战术板上<b>点出</b>你认为 1号 应该传给的<b>接应球员</b>（红色）。</p><div class="fb"></div>`;
      const handler = id => {
        if (st.receiver || id[0] !== 'O' || id === 'O1') return;
        st.receiver = id; b.clickable(false); b.highlight([id]);
        const v = C.variants[variant], sc = v.receivers[id] || 0;
        panel.querySelector('.fb').innerHTML = `<p class="${sc >= 3 ? 'good' : sc ? 'mid' : 'bad'}">你点了 ${id[1]}号。${sc >= 3 ? '这是此刻最好的接应点。' : sc ? '可以考虑，但不是最清晰的线路。' : '这条线路此刻风险较大。'}（复盘时会解释线索）</p><button class="btn" id="n2">下一步 →</button>`;
        $('#n2').onclick = choose;
      };
      b.on('player', handler);
    }
    function choose() {
      steps(2);
      panel.innerHTML = `<p><b>任务2：</b>选择下一步。</p><div class="opts">${C.choices.map(c => `<button data-c="${c.id}">${esc(c.text)}</button>`).join('')}</div>`;
      panel.querySelectorAll('[data-c]').forEach(btn => btn.onclick = () => { st.choice = btn.dataset.c; command(); });
    }
    function command() {
      steps(3);
      panel.innerHTML = `<p><b>任务3：</b>试着说出一句给队员的指令（像在场边喊话一样，越具体越好：谁、看什么、做什么）。</p>
        <textarea id="cmd" rows="3" placeholder="格式：X号……（谁、看什么、做什么）"></textarea>
        <button class="btn" id="n4">下达指令，看结果 ▶</button>`;
      $('#n4').onclick = () => { st.cmd = $('#cmd').value.trim(); outcome(); };
    }
    function outcome() {
      steps(4);
      const v = C.variants[variant], base = PL(v.play);
      let tail;
      if (st.choice === v.best) tail = base.frames.slice(2).map(f => ({ d: f.d, label: f.label, ball: f.ball, m: f.m, say: f.say, cue: f.cue }));
      else if (st.choice === 'mid' && variant === 'B') tail = C.branches.midB;
      else if (st.choice === 'back' && variant === 'A') tail = C.branches.backA;
      else tail = C.branches[st.choice];
      const head = base.frames.slice(0, 2);
      const frames = head.concat(resolve(tail, head[1]));
      b.load({ id: 'tmp', title: '', court: 'full', frames }, { half: false, t: head[1].t });
      b.setSpeed(0.75);
      panel.innerHTML = `<p class="muted">正在播放你的选择之后十名球员和球的移动…（可用 ⏮ ⏭ 回看每一步）</p>`;
      b.playTo(frames.length - 1);
      b.on('stop', () => review(frames));
    }
    function review(frames) {
      $('#pb').classList.remove('hidecue');
      const v = C.variants[variant], other = variant === 'A' ? 'B' : 'A';
      const rec = v.outcomes[st.choice];
      const sTap = Math.min(3, v.receivers[st.receiver] || 0);
      let sChoice = v.scores[st.choice];
      const cmd = st.cmd;
      const hitsKey = v.cmdKeys.filter(k => cmd.includes(k));
      const hitsGen = C.generalKeys.filter(k => cmd.includes(k));
      // 有依据的不同选择：指令里说清了自己选择的理由，额外认可
      const ownKeys = { mid: ['中路', '转身'], back: ['回传', '转移', '弱侧'], dribble: ['运球', '突破'], lob: ['长传', '5号'] }[st.choice];
      const justified = ownKeys.some(k => cmd.includes(k)) && sChoice >= 1;
      if (justified && sChoice === 2) sChoice = 3;
      const sCmd = Math.min(3, (cmd.length >= 6 ? 1 : 0) + Math.min(1, hitsKey.length) + Math.min(1, hitsGen.length + (justified ? 1 : 0)));
      const total = sTap + sChoice + sCmd;
      const pauseCue = PL(v.play).frames[1].cue;
      const r = {
        id: 'r' + Date.now(), kind: 'press', at: Date.now(), title: '破紧逼 · ' + v.name,
        summary: `得分 ${total}/9 · ${rec.adv ? '成功推进' : '未能推进'} · ${rec.to ? '活球失误' : '无失误'} · ${rec.open ? '过半场后有空位' : '无空位机会'}`,
        detail: { variant, receiver: st.receiver, choice: st.choice, cmd, total, sTap, sChoice, sCmd, rec, pauseCue, justified }
      };
      S.reviews.unshift(r); S.reviews = S.reviews.slice(0, 50); S.done.L4 = S.done.L4 || Date.now(); save();
      panel.innerHTML = renderPressReview(r) + `
        <div class="row wrap"><a class="btn" href="#press/${other}">↻ 重玩：${esc(C.variants[other].name)}</a>
        <a class="btn ghost" href="#board/${C.variants[other].play}">在战术板回看另一种防守</a>
        <a class="btn ghost" href="#video/v1">播放教学视频</a></div>`;
      b.setSpeed(1);
    }
    intro();
  };

  function renderPressReview(r) {
    const d = r.detail, C = window.PRESS_LESSON, v = C.variants[d.variant];
    const ch = C.choices.find(c => c.id === d.choice);
    const best = C.choices.find(c => c.id === v.best);
    return `<div class="review"><h3>复盘 · ${esc(v.name)}</h3>
      <div class="score"><b>${d.total}</b>/9</div>
      <table class="rt"><tr><th>成功推进</th><td>${d.rec.adv ? '✓ 是' : '✗ 否'}</td></tr>
        <tr><th>活球失误</th><td>${d.rec.to ? '✗ 有' : '✓ 无'}</td></tr>
        <tr><th>过半场后空位机会</th><td>${d.rec.open ? '✓ 有' : '— 无'}</td></tr></table>
      <p><b>点人（${d.sTap}/3）：</b>你点了 ${d.receiver ? d.receiver[1] + '号' : '—'}。</p>
      <p><b>选择（${d.sChoice}/3）：</b>${esc(ch.text)}。${d.choice === v.best ? '与场上线索一致。' : d.sChoice >= 2 ? '有依据的稳妥选择，被接受。' : `本变化下更好的选择是：${esc(best.text)}。`}</p>
      <p><b>指令（${d.sCmd}/3）：</b>“${esc(d.cmd || '（未填写）')}”${d.justified ? ' —— 你说清了选择的理由，评分予以认可。' : ''}</p>
      <p class="cue"><b>暂停那一刻你能看到的线索：</b>${esc(d.pauseCue)}</p>
      <p class="small muted">参考指令：${d.variant === 'A' ? '“1号举球别运！3号中路接球就转身，2号5号冲两翼。”' : '“1号别运，回传4号！4号转移给弱侧2号，3号往篮下切。”'}</p>
      <p class="small"><a href="#lesson/L4">回到第4课</a> · <a href="#lesson/L7">第7课：暂停与换人</a></p></div>`;
  }

  /* ---------- 战术板 ---------- */
  routes.board = (pid, fi) => {
    const p = PL(pid) || window.PLAYS.list[0];
    view().innerHTML = `<h1>交互战术板</h1>
      <div class="row wrap"><select id="playSel" aria-label="选择回合">${window.PLAYS.list.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}</select>${favBtn('play:' + p.id)}</div>
      <div class="split"><div class="split-board"><div id="bb"></div><p class="small muted">提示：手机上左右滑动战术板可逐步前进/回看；横屏可看全场演示。</p></div>
        <div class="split-text"><p>${esc(p.summary)}</p><p class="small">对应课程：<a href="#lesson/${p.lesson}">${esc(L(p.lesson).title)}</a></p>
          <ol class="frames">${p.frames.map((f, i) => `<li data-i="${i}"><b>${esc(f.label)}</b><span>“${esc(f.say)}”</span>${f.cue ? `<em>线索：${esc(f.cue)}</em>` : ''}</li>`).join('')}</ol></div></div>`;
    const b = Board.create($('#bb')); b.load(p);
    if (fi) b.seekFrame(+fi);
    b.on('frame', ({ index }) => view().querySelectorAll('.frames li').forEach((li, i) => li.classList.toggle('on', i === index)));
    view().querySelectorAll('.frames li').forEach(li => li.onclick = () => b.seekFrame(+li.dataset.i));
    $('#playSel').onchange = e => location.hash = '#board/' + e.target.value;
    cleanup = () => b.pause();
  };

  /* ---------- 视频 ---------- */
  function chapters(v) {
    if (!v.chapters.length) {
      const tl = Board.videoTimeline(v.segs);
      tl.segs.forEach(s => { if (s.kind === 'title') v.chapters.push({ t: s.vt, label: '【' + s.play.title + '】', play: s.play.id, f: 0 }); if (s.kind === 'hold') v.chapters.push({ t: s.vt, label: s.f.label, play: s.play.id, f: s.i }); });
      v.total = tl.total;
    }
    return v.chapters;
  }
  const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  routes.videos = () => {
    view().innerHTML = `<h1>视频技战术</h1><p class="muted">本项目原创战术动画视频，内嵌中文字幕；每个关键片段可一键进入对应战术板。</p>` +
      window.VIDEOS.map(v => `<a class="card video-card" href="#video/${v.id}"><b>▶ ${esc(v.title)}</b><span class="muted small">${esc(v.source)} · 对应课程：${esc(L(v.lesson).title)}</span></a>`).join('');
  };
  routes.video = (id) => {
    const v = window.VIDEOS.find(x => x.id === id) || window.VIDEOS[0];
    const ch = chapters(v);
    view().innerHTML = `<p class="crumb"><a href="#videos">视频</a></p><h1>${esc(v.title)}</h1>
      <div class="split"><div class="split-board">
        <video id="vid" controls playsinline preload="metadata" crossorigin="anonymous" src="${v.src}">
          <track kind="subtitles" srclang="zh" label="中文" src="${v.vtt}" default></video>
        <p class="vstatus small muted" id="vstat"></p>
        <p class="small muted">出处：${esc(v.source)}。若视频无法播放，可直接使用下方图解：每个章节都能在战术板中逐帧学习。</p></div>
        <div class="split-text"><h3>关键片段</h3><ol class="chapters">${ch.map((c, i) => `<li><button data-t="${c.t}" class="jump">${fmt(c.t)}</button><span>${esc(c.label)}</span><a href="#board/${c.play}/${c.f}" class="small">战术板 →</a></li>`).join('')}</ol>
        <p><a href="#lesson/${v.lesson}">回到课程：${esc(L(v.lesson).title)}</a></p></div></div>`;
    const vid = $('#vid');
    vid.addEventListener('error', () => { $('#vstat').textContent = '⚠ 视频加载失败（可能处于离线且未缓存，或浏览器不支持该格式）。请使用右侧章节进入战术板图解。'; }, true);
    vid.addEventListener('loadedmetadata', () => {
      // 录制的 WebM 缺少时长信息：先跳到极远处让浏览器计算时长，再回到开头，之后章节跳转即可精确定位
      if (vid.duration === Infinity || isNaN(vid.duration)) {
        vid.addEventListener('durationchange', function fx() { if (vid.duration !== Infinity) { vid.removeEventListener('durationchange', fx); vid.currentTime = 0; $('#vstat').textContent = `视频时长 ${fmt(vid.duration)} · 中文字幕已开启`; } });
        vid.currentTime = 1e7;
      } else $('#vstat').textContent = `视频时长 ${fmt(vid.duration)} · 中文字幕已开启`;
    });
    view().querySelectorAll('.jump').forEach(b => b.onclick = () => { vid.currentTime = +b.dataset.t + 0.05; vid.play().catch(() => {}); });
    vid.addEventListener('timeupdate', () => {
      let k = -1; ch.forEach((c, i) => { if (vid.currentTime >= c.t) k = i; });
      view().querySelectorAll('.chapters li').forEach((li, i) => li.classList.toggle('on', i === k));
    });
    cleanup = () => vid.pause();
  };

  /* ---------- 资料馆 ---------- */
  routes.library = (id) => {
    if (id) return libDetail(id);
    view().innerHTML = `<h1>篮球资料馆</h1>
      <p class="muted small">本项目为独立篮球教学应用，与NBA、FIBA、各出版社及球队无隶属关系。书目仅在公版或明确授权时内嵌全文，其余提供书目信息、合法阅读入口（馆藏检索）与原创导读。</p>
      ${filters()}
      <div id="libList"></div>`;
    bindFilters(() => {
      const f = readFilters();
      const items = window.LIBRARY.filter(x => match(x, f));
      $('#libList').innerHTML = Object.keys(window.LIB_KINDS).map(k => {
        const xs = items.filter(x => x.kind === k); if (!xs.length) return '';
        return `<section class="card"><h2>${window.LIB_KINDS[k]}</h2>${xs.map(libRow).join('')}</section>`;
      }).join('') || '<p class="muted">没有符合筛选条件的条目。</p>';
    });
  };
  const libRow = x => `<a class="lib-row" href="#library/${x.id}"><b>${esc(x.title)}</b><span class="muted small">${esc([x.author || x.role || x.org, x.level, x.scene, x.topic].filter(Boolean).join(' · '))}</span></a>`;
  function libDetail(id) {
    const x = window.LIBRARY.find(i => i.id === id); if (!x) return routes.library();
    const kv = (k, v) => v ? `<tr><th>${k}</th><td>${v}</td></tr>` : '';
    const lessonLinks = (x.lessons || []).map(l => `<a href="#lesson/${l}">${esc(L(l).title)}</a>`).join('<br>');
    view().innerHTML = `<p class="crumb"><a href="#library">资料馆</a> › ${window.LIB_KINDS[x.kind]}</p>
      <div class="lesson-head"><h1>${esc(x.title)}</h1>${favBtn('lib:' + x.id)}</div>
      <table class="kv">${kv('作者', esc(x.author))}${kv('版本', esc(x.edition || x.version))}${kv('条款', esc(x.article))}${kv('适用赛事', esc(x.scope))}${kv('角色', esc(x.role))}
      ${kv('适合谁读', esc(x.who))}${kv('水平 / 场景 / 主题', esc([x.level, x.scene, x.topic].join(' / ')))}${kv('相关课程', lessonLinks)}
      ${kv('阅读/出处入口', (x.read || []).map(r => `<a href="${esc(r.u)}" ${r.u[0] === '#' ? '' : 'target="_blank" rel="noopener"'}>${esc(r.t)}</a>`).join('<br>') + (x.source ? `<a href="${esc(x.source)}" ${x.source[0] === '#' ? '' : 'target="_blank" rel="noopener"'}>${x.source[0] === '#' ? '站内课程' : '官方/权威出处'}</a>` : ''))}
      ${kv('版权', esc(x.license))}</table>
      ${x.guide ? `<section class="card"><h3>原创导读（教学解读）</h3><p>${esc(x.guide)}</p></section>` : ''}
      ${x.facts ? `<section class="card"><h3>${x.kind === 'rule' ? '条款要点（教学解读，以官方原文为准）' : '要点'}</h3><p>${esc(x.facts)}</p></section>` : ''}
      ${x.fulltext ? `<section class="card"><h3>全文（公版，中文译文）</h3><ol class="fulltext">${x.fulltext.map(t => `<li>${esc(t.replace(/^\d+\.\s*/, ''))}</li>`).join('')}</ol></section>` : ''}`;
  }
  const filters = () => `<div class="filters">
    <input id="fq" type="search" placeholder="关键词，如：全场紧逼、挡拆、暂停">
    <select id="fl"><option value="">全部水平</option><option>入门</option><option>进阶</option><option>带队实战</option></select>
    <select id="fs"><option value="">全部攻防场景</option><option>进攻</option><option>防守</option><option>转换</option><option>特殊情况</option><option>综合</option></select>
    <select id="ft"><option value="">全部主题</option>${[...new Set(window.LIBRARY.map(x => x.topic).concat(window.LESSONS.map(l => l.topic)))].map(t => `<option>${esc(t)}</option>`).join('')}</select></div>`;
  const readFilters = () => ({ q: ($('#fq').value || '').trim(), l: $('#fl').value, s: $('#fs').value, t: $('#ft').value });
  function bindFilters(fn) { ['#fq', '#fl', '#fs', '#ft'].forEach(s => $(s).addEventListener('input', fn)); fn(); }
  function match(x, f) {
    const text = JSON.stringify(x);
    const qs = f.q ? f.q.split(/\s+/) : [];
    return (!f.l || x.level === f.l) && (!f.s || (x.scene || '').includes(f.s)) && (!f.t || x.topic === f.t) && qs.every(q => text.toLowerCase().includes(q.toLowerCase()));
  }

  /* ---------- 搜索：站内 + 联网学术 ---------- */
  routes.search = (q0) => {
    view().innerHTML = `<h1>战术与科研搜索</h1>
      <form id="sf" class="searchbar"><input id="sq" type="search" placeholder="输入中文战术词，如：全场紧逼、转换防守" value="${esc(q0 || '')}"><button class="btn">搜索</button></form>
      <label class="small"><input type="checkbox" id="expand" checked> 用对应英文术语扩展联网查询</label>
      <div class="two">
        <section class="card"><h2>站内资料 <span class="badge local">离线可用</span></h2><div id="localRes" class="muted">输入关键词后显示。</div></section>
        <section class="card"><h2>实时联网 · 学术研究 <span class="badge net">OpenAlex</span></h2><div id="netStat" class="small"></div><div id="netRes"></div></section>
      </div>
      <p class="small muted">区分说明：「研究」= 来自 OpenAlex 学术索引的论文原文条目（标题、作者/机构、年份、原文链接）；「教学解读」= 本应用课程与资料馆的原创讲解。</p>`;
    $('#sf').onsubmit = e => { e.preventDefault(); const q = $('#sq').value.trim(); if (q) { history.replaceState(null, '', '#search/' + encodeURIComponent(q)); run(q); } };
    if (q0) run(q0);
  };
  function run(q) {
    const words = q.split(/\s+/);
    const lessons = window.LESSONS.filter(l => words.every(w => JSON.stringify(l).includes(w)));
    const libs = window.LIBRARY.filter(x => words.every(w => JSON.stringify(x).toLowerCase().includes(w.toLowerCase())));
    const plays = window.PLAYS.list.filter(p => words.every(w => (p.title + p.summary + p.tags.join()).includes(w)));
    $('#localRes').innerHTML = (lessons.length + libs.length + plays.length) ?
      lessons.map(l => `<a class="lib-row" href="#lesson/${l.id}"><b>课程 · ${esc(l.title)}</b><span class="tag">教学解读</span></a>`).join('') +
      plays.map(p => `<a class="lib-row" href="#board/${p.id}"><b>战术板 · ${esc(p.title)}</b><span class="tag">教学解读</span></a>`).join('') +
      libs.map(x => `<a class="lib-row" href="#library/${x.id}"><b>${window.LIB_KINDS[x.kind]} · ${esc(x.title)}</b><span class="tag">资料馆</span></a>`).join('')
      : '<p class="muted">站内没有匹配的内容。</p>';
    online(q);
  }
  async function online(q) {
    const stat = $('#netStat'), res = $('#netRes'); res.innerHTML = '';
    let en = '';
    if ($('#expand').checked) { Object.keys(window.TERM_MAP).forEach(k => { if (!en && q.includes(k)) en = window.TERM_MAP[k]; }); }
    const query = en || (/[一-龥]/.test(q) ? q + ' 篮球' : q + ' basketball');
    if (!navigator.onLine) { stat.innerHTML = '<span class="bad">● 网络已断开：联网检索不可用。已下载的课程、战术板和资料馆仍可正常使用。</span>'; return; }
    stat.innerHTML = `<span class="muted">● 正在检索 OpenAlex：“${esc(query)}”${en ? `（由“${esc(q)}”扩展的英文术语）` : ''}…</span>`;
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
    try {
      const url = 'https://api.openalex.org/works?per-page=10&search=' + encodeURIComponent(query) + '&select=id,display_name,publication_year,authorships,doi,primary_location,cited_by_count';
      const r = await fetch(url, { signal: ctl.signal });
      clearTimeout(to);
      if (r.status === 429) { stat.innerHTML = '<span class="bad">● 服务限流（HTTP 429）：请稍后再试。</span>'; return; }
      if (!r.ok) { stat.innerHTML = `<span class="bad">● 检索服务返回错误（HTTP ${r.status}）。</span>`; return; }
      const j = await r.json();
      if (!j.results || !j.results.length) { stat.innerHTML = `<span class="mid">● 联网检索完成：没有找到与“${esc(query)}”相关的论文。可尝试更换关键词或开启英文扩展。</span>`; return; }
      stat.innerHTML = `<span class="good">● 实时结果：共约 ${j.meta.count} 条，显示前 ${j.results.length} 条（来源：OpenAlex 学术索引）</span>`;
      res.innerHTML = j.results.map(w => {
        const au = (w.authorships || []).slice(0, 3).map(a => a.author && a.author.display_name).filter(Boolean).join('、');
        const inst = ((w.authorships || [])[0] || {}).institutions; const ins = inst && inst[0] ? inst[0].display_name : '';
        const link = w.doi || (w.primary_location && w.primary_location.landing_page_url) || w.id;
        const venue = w.primary_location && w.primary_location.source ? w.primary_location.source.display_name : '';
        return `<div class="paper"><span class="tag res">研究</span><a href="${esc(link)}" target="_blank" rel="noopener"><b>${esc(w.display_name)}</b></a>
          <span class="small muted">${esc(au || '作者未知')}${ins ? ' · ' + esc(ins) : ''} · ${w.publication_year || '年份未知'}${venue ? ' · ' + esc(venue) : ''} · 被引 ${w.cited_by_count || 0}</span>
          <a class="small" href="${esc(link)}" target="_blank" rel="noopener">打开原文入口 ↗</a></div>`;
      }).join('');
    } catch (e) {
      clearTimeout(to);
      stat.innerHTML = `<span class="bad">● ${e.name === 'AbortError' ? '请求超时（12秒）' : '网络请求失败'}：联网检索暂不可用。站内课程不受影响。</span>`;
    }
  }

  /* ---------- 模拟带队 ---------- */
  const PLANS = [
    { id: 'press', name: '压迫型', desc: '全场紧逼制造失误，抢断后快攻。适合我方后卫速度快、体能好。', mod: { s1: 1, s3: 0 } },
    { id: 'zone', name: '稳守型', desc: '半场2-3联防保护篮下，控制节奏。适合我方内线高、外线防守一般。', mod: { s2: 1 } },
    { id: 'pnr', name: '挡拆主攻型', desc: '人盯人防守，进攻以高位挡拆为核心。适合我方有能投能突的控卫。', mod: { s4: 1 } }
  ];
  const STAGES = [
    { id: 's1', name: '开场部署', situ: '开场5分钟，对方1号控卫连续推快攻得手，我方 4:10 落后。', signal: '每次我方投篮后，2号和3号同时冲前场篮板，后场只剩1人。',
      opts: [{ t: '只留4号、5号冲板，1号、2号投篮出手即退防', d: 4, ok: true, why: '直接切断对方快攻的来源。' },
             { t: '叫暂停训话“防守要用心”', d: 0, why: '没有指出具体信号，球员不知道要改什么。' },
             { t: '换上速度更快的后卫', d: 1, why: '有帮助，但问题出在冲板分工而不是速度。' },
             { t: '继续全员冲前场篮板，以攻代守', d: -3, ok: false, why: '忽略了“后场只剩1人”的信号。' }], lesson: 'L2' },
    { id: 's2', name: '对方变阵', situ: '第二节对方改打2-3联防，我方连续三次外线强投不中。', signal: '罚球线高位无人；对方弱侧前锋站得很高，底角与篮下一人顾两头。',
      opts: [{ t: '派4号闪切罚球线高位接球，再分底线和底角', d: 5, ok: true, why: '高位是2-3联防的结构空当。' },
             { t: '继续投外线，手感会回来', d: -3, why: '忽略了联防“高位无人”的信号。' },
             { t: '让最强的人一打五', d: -1, why: '联防正是为收缩单打准备的。' },
             { t: '加快节奏，在联防落位前出手', d: 2, ok: true, why: '有依据：二次快攻能避开联防，但不能每回合都用。' }], lesson: 'L6' },
    { id: 's3', name: '暂停调整', situ: '第四节剩4分钟，对方开始全场紧逼，我方两次活球失误，落后3分。你叫了暂停。', signal: '对方3号总在中路接应人身后；发球后我方发球人一直站在底线外不进场。',
      opts: [{ t: '“4号发完进场当回传点，3号中路闪，被夹就回传，不运球。”', d: 5, ok: true, why: '谁、在哪、看到什么、做什么——一句话说清。' },
             { t: '“大家冷静，别失误！”', d: -2, why: '没有可执行的动作。' },
             { t: '“1号自己运过来。”', d: -3, why: '一人对夹击，正中对方下怀。' },
             { t: '换上四个高大球员保护篮板', d: -2, why: '减少了能接应、能传球的人。' }], lesson: 'L4' },
    { id: 's4', name: '最后防守回合', situ: '剩28秒，对方持球。对方最强得分手喜欢向右突破，常与内线打边线挡拆。', signal: '对方内线不会投篮；得分手右手突破成功率高。',
      opts: [{ t: '采用 Ice：不让边线挡拆进入中路，内线沉到底线一侧，弱侧收缩', d: 3, ok: true, why: '把对手逼向弱手与底线，同时不怕内线投篮。' },
             { t: '大胆上提夹击持球人', d: -2, why: '对方内线顺下后会形成4打3。' },
             { t: '立即犯规，送对方罚球', d: -2, why: '不符合当前比分形势，白送分数与时间。' },
             { t: '全部换防', d: 1, why: '可以接受，但得分手打换上的内线仍有优势。' }], lesson: 'L5' },
    { id: 's5', name: '最后一攻', situ: '剩6.2秒，我方暂停后获得前场发球（最后两分钟暂停后前场掷界外球）。', signal: '对方底角防守人习惯离开底角去协防突破。',
      opts: [{ t: '2号借下掩护接球+5号挡拆，底角留射手作为第二选择', d: 3, ok: true, why: '第一选择被协防，第二选择就是底角空位。' },
             { t: '让1号单打到最后一秒', d: 0, why: '没有第二选择，对方可以全力包夹一人。' },
             { t: '长传篮下碰运气', d: -1, why: '飞行时间长，对方高个看得见。' },
             { t: '不发前场球，后场发球推进', d: -1, why: '浪费了规则给你的前场发球机会和时间。' }], lesson: 'L8' }
  ];
  routes.sim = () => {
    const st = { plan: null, picks: [], us: 0, them: 0 };
    view().innerHTML = `<h1>模拟带队</h1><p class="muted">选一套比赛计划，依次经历：开场部署 → 对方变阵 → 暂停调整 → 最后两个回合。赛后逐回合复盘。</p><div id="sim" class="card"></div>
      <p><a href="#reviews">查看我的比赛复盘 →</a></p>`;
    const box = $('#sim');
    box.innerHTML = `<h2>选择比赛计划</h2><div class="opts">${PLANS.map(p => `<button data-p="${p.id}"><b>${p.name}</b><br><span class="small">${p.desc}</span></button>`).join('')}</div>`;
    box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.plan = PLANS.find(p => p.id === b.dataset.p); stage(0); });
    const base = [[18, 22], [38, 42], [60, 58], [0, 0], [0, 0]]; // 各阶段结束时的基准比分
    function stage(i) {
      const sg = STAGES[i];
      const lr = Math.max(-3, Math.min(3, Math.round((st.lead || 0) / 4)));
      const score = i < 3 ? `${base[i][0] + st.us}:${base[i][1] + st.them}` : `${68 + Math.max(0, lr)}:${68 + Math.max(0, -lr)}`;
      box.innerHTML = `<div class="steps">${STAGES.map((s, j) => `<span class="s ${j <= i ? 'on' : ''}">${s.name}</span>`).join('')}</div>
        <p class="scoreline">计划：${st.plan.name} · 当前比分 我方 ${score} 对方</p>
        <h2>${i + 1}. ${sg.name}</h2><p class="situ">${esc(sg.situ)}</p><p class="cue">场上信号：${esc(sg.signal)}</p>
        <div class="opts">${sg.opts.map((o, j) => `<button data-o="${j}">${esc(o.t)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const o = sg.opts[+b.dataset.o]; let d = o.d + ((st.plan.mod[sg.id] || 0) * (o.ok ? 1 : 0));
        if (i < 3) { if (d >= 0) st.us += d; else st.them += -d; }
        st.picks.push({ stage: sg.name, situ: sg.situ, signal: sg.signal, choice: o.t, ok: o.d >= 2, why: o.why, lesson: sg.lesson, best: sg.opts.find(x => x.ok && x.d === Math.max(...sg.opts.map(y => y.d))).t, d });
        if (i === 2) { st.us = 0; st.them = 0; st.lead = st.picks.slice(0, 3).reduce((a, p) => a + p.d, 0); }
        if (i < STAGES.length - 1) stage(i + 1); else finish();
      });
    }
    function finish() {
      const [p4, p5] = st.picks.slice(3);
      const lead = Math.max(-3, Math.min(3, Math.round(st.lead / 4)));
      const oppPts = p4.d >= 3 ? 0 : p4.d >= 1 ? 2 : 2 + (p4.d < -1 ? 1 : 0);
      const ourPts = p5.d >= 3 ? 3 : p5.d >= 0 ? 2 * (p5.d > 0 ? 1 : 0) : 0;
      const us = 68 + Math.max(0, lead) + ourPts, them = 68 + Math.max(0, -lead) + oppPts;
      const result = us > them ? '胜' : us < them ? '负' : '平（进入加时）';
      const r = { id: 'r' + Date.now(), kind: 'sim', at: Date.now(), title: `模拟带队 · ${st.plan.name} · ${result}`, summary: `终场 ${us}:${them} · 判断奏效 ${st.picks.filter(p => p.ok).length}/5`, detail: { plan: st.plan.name, picks: st.picks, us, them, result, last: [`对方最后回合：${oppPts ? '得到' + oppPts + '分' : '未得分'}`, `我方最后一攻：${ourPts ? '得到' + ourPts + '分' : '未得分'}`] } };
      S.reviews.unshift(r); S.reviews = S.reviews.slice(0, 50); save();
      location.hash = '#review/' + r.id;
    }
  };

  routes.reviews = () => {
    view().innerHTML = `<h1>我的复盘</h1><p class="muted small">学习进度、收藏与复盘保存在当前设备的浏览器中，刷新后仍在。</p>` +
      (S.reviews.length ? `<div class="card">${S.reviews.map(reviewLine).join('')}</div>` : '<p class="muted">还没有复盘。先完成<a href="#press">代表课</a>或一次<a href="#sim">模拟带队</a>。</p>') +
      `<h2>我的收藏</h2><div class="card">${Object.keys(S.fav).map(k => {
        if (k.startsWith('lib:')) { const x = window.LIBRARY.find(i => i.id === k.slice(4)); return x ? libRow(x) : ''; }
        if (k.startsWith('play:')) { const p = PL(k.slice(5)); return p ? `<a class="lib-row" href="#board/${p.id}"><b>${esc(p.title)}</b></a>` : ''; }
        const l = L(k); return l ? `<a class="lib-row" href="#lesson/${l.id}"><b>${esc(l.title)}</b></a>` : '';
      }).join('') || '<p class="muted">暂无收藏。</p>'}</div>`;
  };
  routes.review = (id) => {
    const r = S.reviews.find(x => x.id === id); if (!r) return routes.reviews();
    if (r.kind === 'press') { view().innerHTML = `<p class="crumb"><a href="#reviews">我的复盘</a></p>` + renderPressReview(r) + `<p><a class="btn" href="#press">再玩一次</a></p>`; return; }
    const d = r.detail;
    view().innerHTML = `<p class="crumb"><a href="#reviews">我的复盘</a></p><h1>赛后复盘：${esc(d.result)}</h1>
      <p class="scoreline">计划：${esc(d.plan)} · 终场 我方 ${d.us}:${d.them} 对方</p>
      <p class="small muted">${d.last.map(esc).join(' · ')}</p>
      ${d.picks.map((p, i) => `<section class="card rv ${p.ok ? 'okc' : 'badc'}"><h3>${i + 1}. ${esc(p.stage)} ${p.ok ? '✓ 判断奏效' : '✗ 有信号被忽略'}</h3>
        <p class="small muted">${esc(p.situ)}</p><p class="cue">当时的信号：${esc(p.signal)}</p>
        <p><b>你的决定：</b>${esc(p.choice)}</p><p><b>解释：</b>${esc(p.why)}</p>
        ${p.ok ? '' : `<p><b>更好的做法：</b>${esc(p.best)}</p>`}
        <p class="small"><a href="#lesson/${p.lesson}">→ 复习：${esc(L(p.lesson).title)}</a></p></section>`).join('')}
      <div class="row"><a class="btn" href="#sim">再带一场</a><a class="btn ghost" href="#reviews">全部复盘</a></div>`;
  };

  /* ---------- 启动 ---------- */
  function netBadge() { const n = $('#net'); if (n) { n.textContent = navigator.onLine ? '在线' : '离线'; n.className = 'net ' + (navigator.onLine ? 'on' : 'off'); } }
  window.addEventListener('online', netBadge); window.addEventListener('offline', netBadge);
  netBadge(); go();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(reg => {
      const off = $('#offlineState');
      navigator.serviceWorker.ready.then(() => { if (off) off.textContent = '✓ 核心课程已可离线复习'; });
    }).catch(() => {});
  }
})();
