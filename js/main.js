/* Evan Lin · Almmor — interactions */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 90 + 'ms';
    io.observe(el);
  });

  /* ---------- hero typing ---------- */
  const typo = document.querySelector('[data-typing]');
  if (typo) {
    const phrases = (typo.dataset.typing || '').split('|').filter(Boolean);
    const caret = document.createElement('span');
    caret.className = 'caret';
    caret.textContent = '▌';
    typo.textContent = '';

    if (reduceMotion) {
      typo.textContent = phrases[0] || '';
    } else {
      const textNode = document.createTextNode('');
      typo.appendChild(textNode);
      typo.appendChild(caret);
      let pi = 0, ci = 0, deleting = false;
      const tick = () => {
        const word = phrases[pi] || '';
        ci += deleting ? -1 : 1;
        textNode.nodeValue = word.slice(0, ci);
        let delay = deleting ? 45 : 95;
        if (!deleting && ci === word.length) { deleting = true; delay = 1800; }
        else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 320; }
        setTimeout(tick, delay);
      };
      setTimeout(tick, 600);
    }
  }

  /* ---------- count up ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || '';
      const dur = 1200;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach((el) => cio.observe(el));

  /* ---------- progress bars ---------- */
  const bars = document.querySelectorAll('.fill[data-pct], .bar .fill[data-pct]');
  const bio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.style.width = el.dataset.pct + '%';
      const pctLabel = el.closest('.progress, .skill')?.querySelector('.pct, .v');
      if (pctLabel) {
        let n = 0;
        const target = parseInt(el.dataset.pct, 10) || 0;
        const timer = setInterval(() => {
          n = Math.min(n + Math.ceil(target / 24), target);
          pctLabel.textContent = n + '%';
          if (n >= target) clearInterval(timer);
        }, 40);
      }
      bio.unobserve(el);
    });
  }, { threshold: 0.4 });
  bars.forEach((el) => bio.observe(el));

  /* ---------- project filter ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('[data-cat]');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('on'));
      btn.classList.add('on');
      const cat = btn.dataset.filter;
      cards.forEach((card) => {
        const show = cat === 'all' || card.dataset.cat.split(' ').includes(cat);
        card.classList.toggle('hide', !show);
        if (show) {
          card.classList.remove('in');
          requestAnimationFrame(() => card.classList.add('in'));
        }
      });
    });
  });

  /* ---------- card tilt ---------- */
  if (!reduceMotion && window.matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (ev) => {
        const r = card.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = `translateY(-6px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- toast ---------- */
  let toastEl = document.querySelector('.toast');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast glass';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  /* ---------- avatar bubbles ---------- */
  const whale = document.querySelector('.hero-avatar');
  if (whale) {
    let blessings = 0;
    whale.addEventListener('click', (ev) => {
      const r = whale.getBoundingClientRect();
      const glyphs = ['🌸', '🫧', '🎀', '✨', '💫'];
      for (let i = 0; i < 7; i++) {
        const b = document.createElement('span');
        b.className = 'fx-bubble';
        b.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
        b.style.left = (r.left + r.width / 2 + (Math.random() - 0.5) * 120) + 'px';
        b.style.setProperty('--sway', ((Math.random() - 0.5) * 90) + 'px');
        b.style.animationDelay = (i * 70) + 'ms';
        b.style.fontSize = (0.9 + Math.random() * 1.1) + 'rem';
        document.body.appendChild(b);
        setTimeout(() => b.remove(), 2400);
      }
      blessings++;
      if (blessings >= 5) {
        blessings = 0;
        blessingGlow();
        petalRain(26);
        toast('图灵的祝福已授予 🎀');
      } else {
        toast('嗨，我是 Evan ✨');
      }
    });
  }

  /* ---------- mascot 随机站位 ---------- */
  const mascot = document.querySelector('.mascot');
  if (mascot) {
    mascot.classList.add(Math.random() < 0.5 ? 'left' : 'right');
  }

  /* ---------- easter eggs ---------- */
  const GLYPHS = ['🌸', '🫧', '✨', '🎀', '💫'];
  const rand = (a, b) => a + Math.random() * (b - a);

  function emojiRain(count) {
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'egg-drop';
      s.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      s.style.left = rand(2, 96) + 'vw';
      s.style.fontSize = rand(0.9, 2) + 'rem';
      s.style.animationDuration = rand(2000, 4200) + 'ms';
      s.style.animationDelay = rand(0, 900) + 'ms';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 5400);
    }
  }

  function whaleSwim(tip) {
    const el = document.createElement('div');
    el.className = 'egg-whale';
    el.textContent = '🐳';
    el.style.top = rand(18, 62) + 'vh';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 9500);
    if (tip) toast(tip);
  }

  function petalRain(count) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'fx-petal';
      p.textContent = ['🌸', '🩷', '🫧'][Math.floor(Math.random() * 3)];
      p.style.left = rand(2, 96) + 'vw';
      p.style.fontSize = rand(0.8, 1.6) + 'rem';
      p.style.animationDuration = rand(2800, 5600) + 'ms';
      p.style.animationDelay = rand(0, 1100) + 'ms';
      p.style.setProperty('--sway', rand(-90, 130) + 'px');
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 7200);
    }
  }

  function blessingGlow() {
    const g = document.createElement('div');
    g.className = 'blessing-glow';
    document.body.appendChild(g);
    setTimeout(() => g.remove(), 2800);
  }

  /* ① 科乐美秘技：↑↑↓↓←→←→BA */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let ki = 0;
  document.addEventListener('keydown', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    ki = k === KONAMI[ki] ? ki + 1 : (k === KONAMI[0] ? 1 : 0);
    if (ki === KONAMI.length) {
      ki = 0;
      emojiRain(40);
      whaleSwim('彩蛋解锁：液态鲸鱼风暴 🐳');
    }
  });

  /* ② 键盘输入咒语 */
  let typed = '';
  document.addEventListener('keydown', (e) => {
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-12);
    if (typed.endsWith('whale')) {
      typed = '';
      whaleSwim('嘘——鲸鱼路过 🫧');
    } else if (typed.endsWith('almmor')) {
      typed = '';
      emojiRain(18);
      toast('隐藏成就：Almmor 的访客 ✨');
    } else if (typed.endsWith('turing')) {
      typed = '';
      vonNeumann();
    }
  });

  /* ④ 冯·诺依曼形态：圆角消失、配色退化成灰白黑，三秒后弹回 */
  let vnBusy = false;
  function vonNeumann() {
    if (vnBusy) return;
    vnBusy = true;
    const root = document.documentElement;
    root.classList.add('vn-mode');
    const note = document.createElement('div');
    note.className = 'vn-note';
    note.textContent = '[ von neumann mode: on ] 限时体验 3 秒';
    document.body.appendChild(note);
    setTimeout(() => { note.textContent = '还是这样舒服。'; }, 2600);
    setTimeout(() => {
      root.classList.remove('vn-mode');
      note.remove();
      vnBusy = false;
    }, 3400);
  }

  /* ---------- 会变身的终端 ---------- */
  const term = document.querySelector('[data-terminal]');
  if (term) {
    const out = term.querySelector('[data-term-out]');
    const SCRAMBLE = '░▒▓<>/\\{}[]$#@%&*+=~^01✦✧';
    const COMMANDS = {
      help: [
        'help      列出所有命令',
        'whoami    我是谁（一句话版本）',
        'stack     常用的技术栈',
        'contact   找到我的方式',
        'clear     清屏',
        'tip       在键盘上连续敲 turing 试试'
      ],
      whoami: [
        'Evan Lin · 林一舟 / Almmor',
        'Android 模块工 · 桌面工具作者 · 把 AI 塞进日常',
        '自称图灵派：外表软一点，Hook 写稳一点。'
      ],
      stack: [
        'Python / Java / TypeScript / JavaScript',
        'LSPosed · Magisk / KernelSU · PyQt6',
        'DeepSeek & LLMs · MQTT / IoT · 一点点 Rust'
      ],
      contact: [
        'github    github.com/Almmor',
        'mail      almmor@163.com',
        'x         x.com/LinEvan27',
        'note      不接急活，只接好玩的东西。'
      ],
      'sudo rm -rf 刻板印象': [
        '正在删除：秃顶、格子衫、黑底绿字终端…',
        '完成。剩余刻板印象：0 条。',
        '欢迎来到图灵派。 ✦'
      ],
      clear: []
    };

    let queue = Promise.resolve();
    function revealLine(text) {
      const p = document.createElement('p');
      out.appendChild(p);
      const cls = text.indexOf('完成') >= 0 || text.indexOf('欢迎') >= 0 ? 'ok'
        : text.indexOf('note') === 0 ? 'warn' : '';
      if (cls) p.className = cls;
      if (reduceMotion) { p.textContent = text; return Promise.resolve(); }
      return new Promise((resolve) => {
        const glyphs = Math.max(4, Math.round(text.length * 0.35));
        let frame = 0;
        const total = 20;
        const timer = setInterval(() => {
          frame++;
          const done = Math.floor(text.length * (frame / total));
          let s = text.slice(0, done);
          for (let i = 0; i < glyphs && done + i < text.length; i++) {
            s += SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
          }
          p.textContent = s;
          if (frame >= total) {
            clearInterval(timer);
            p.textContent = text;
            resolve();
          }
        }, 26);
      });
    }

    function run(cmd) {
      const key = cmd.trim();
      if (key === 'clear') { out.innerHTML = ''; return; }
      const lines = COMMANDS[key];
      if (!lines) {
        queue = queue.then(() => revealLine('command not found: ' + key + ' —— 试试 help')).then(() => {
          out.scrollTop = out.scrollHeight;
        });
        return;
      }
      queue = queue.then(async () => {
        for (const line of lines) {
          await revealLine(line);
          out.scrollTop = out.scrollHeight;
        }
        await revealLine('');
        out.scrollTop = out.scrollHeight;
      });
    }

    term.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => run(btn.dataset.cmd));
    });

    // 首屏自动跑一次 help
    setTimeout(() => run('help'), 700);
  }

  /* ---------- 技术栈扭蛋机 ---------- */
  const gacha = document.querySelector('[data-gacha]');
  if (gacha) {
    const TECH = [
      ['Python', '桌宠、IoT 网关、脚本胶水 —— 需求一变，改起来最快。'],
      ['Java', 'LSPosed 模块的宿主语言，Hook 一个方法就能改掉整块 UI。'],
      ['TypeScript', '悬浮窗与 Web 端，类型写对了，重构才敢下手。'],
      ['PyQt6', '无边框透明置顶窗口，BigWhale 就住在这里面。'],
      ['LSPosed / Xposed', '在系统进程里优雅地插一脚，是门手艺。'],
      ['Magisk / KernelSU', '超级岛、开机脚本、系统级小修改。'],
      ['MQTT', '让小爱音箱和电脑说上话，消息延迟压到 100ms 内。'],
      ['DeepSeek / LLM', '接进日常工具，负责那些「说一句就行」的活。'],
      ['Rust', '偶尔写一点，为了让「其实我也写 Rust」这句话成立。'],
      ['HTML / CSS', '液态玻璃、毛玻璃、扭蛋机 —— 本站的全部实现。']
    ];
    const nameEl = gacha.querySelector('[data-gacha-name]');
    const useEl = gacha.querySelector('[data-gacha-use]');
    const outEl = gacha.querySelector('[data-gacha-out]');
    const btn = gacha.querySelector('[data-gacha-btn]');
    let rolling = false;
    btn.addEventListener('click', () => {
      if (rolling) return;
      rolling = true;
      outEl.classList.add('rolling');
      const spin = setInterval(() => {
        const t = TECH[Math.floor(Math.random() * TECH.length)];
        nameEl.textContent = t[0];
        useEl.textContent = t[1];
      }, 70);
      setTimeout(() => {
        clearInterval(spin);
        const t = TECH[Math.floor(Math.random() * TECH.length)];
        nameEl.textContent = t[0];
        useEl.textContent = t[1];
        outEl.classList.remove('rolling');
        rolling = false;
        btn.textContent = '再扭一次 ✦';
      }, 760);
    });
  }

  /* ③ 连点 Elsewhere 五次 */
  const secret = document.querySelector('[data-secret]');
  if (secret) {
    let taps = 0;
    secret.addEventListener('click', () => {
      taps++;
      if (taps < 5) {
        toast(`再点 ${5 - taps} 下…`);
        return;
      }
      taps = 0;
      const panel = secret.closest('.links-panel');
      if (panel) panel.classList.add('unlocked');
      emojiRain(14);
      toast('彩蛋：谢谢你翻到这里 🐳');
    });
  }

  /* ---------- live GitHub activity ---------- */
  const ago = (d) => {
    const s = (Date.now() - d.getTime()) / 1000;
    if (s < 3600) return Math.max(1, Math.floor(s / 60)) + ' 分钟前';
    if (s < 86400) return Math.floor(s / 3600) + ' 小时前';
    if (s < 2592000) return Math.floor(s / 86400) + ' 天前';
    return Math.floor(s / 2592000) + ' 个月前';
  };

  const actList = document.querySelector('[data-activity]');
  if (actList) {
    const link = (full) => `<a href="https://github.com/${full}" target="_blank" rel="noopener">${full.split('/')[1]}</a>`;
    const ac = new AbortController();
    const acTimer = setTimeout(() => ac.abort(), 5000);
    fetch('https://api.github.com/users/Almmor/events/public?per_page=30', { signal: ac.signal })
      .then((r) => { clearTimeout(acTimer); return r.ok ? r.json() : Promise.reject(new Error('http')); })
      .then((events) => {
        const keep = ['PushEvent', 'ReleaseEvent', 'CreateEvent', 'PullRequestEvent', 'WatchEvent'];
        const items = events.filter((e) => keep.includes(e.type)).slice(0, 6);
        if (!items.length) throw new Error('empty');
        actList.innerHTML = items.map((e) => {
          let ic = '📦', text = '';
          const p = e.payload || {};
          if (e.type === 'PushEvent') {
            ic = '⬆️';
            const n = (p.commits || []).length || 1;
            text = `向 ${link(e.repo.name)} 推送了 <b>${n}</b> 个提交`;
          } else if (e.type === 'ReleaseEvent') {
            ic = '🚀';
            text = `${link(e.repo.name)} 发布了新版本 <b>${p.release ? p.release.tag_name : ''}</b>`;
          } else if (e.type === 'CreateEvent') {
            ic = '✨';
            text = p.ref_type === 'repository'
              ? `开源了新仓库 ${link(e.repo.name)}`
              : `在 ${link(e.repo.name)} 创建了 ${p.ref_type} <b>${p.ref || ''}</b>`;
          } else if (e.type === 'PullRequestEvent') {
            ic = '🔀';
            const merged = p.pull_request && p.pull_request.merged;
            const act = merged ? '合并' : (p.action === 'opened' ? '提交' : '更新');
            text = `向 ${link(e.repo.name)} ${act}了 PR <b>#${p.number}</b>`;
          } else {
            ic = '⭐';
            text = `star 了 ${link(e.repo.name)}`;
          }
          return `<li><span class="ic">${ic}</span><div class="body">${text}<div class="time">${ago(new Date(e.created_at))}</div></div></li>`;
        }).join('');
      })
      .catch(() => {
        const fallback = [
          ['mipay-liquid-glass', '为小米钱包注入液态玻璃的 LSPosed 模块', '🫧'],
          ['BigWhale', '住进桌面的鲸鱼娘桌宠', '🐳'],
          ['VoxNode', '让小爱音箱接管你的电脑', '🔊'],
          ['TalkSphere', '多模型 AI 对话平台', '🧠']
        ];
        actList.innerHTML = '<li><div class="body empty">实时动态暂不可用（GitHub API 访问受限），先看看这些仓库：</div></li>' +
          fallback.map(([r, d, e]) =>
            `<li><span class="ic">${e}</span><div class="body"><a href="https://github.com/Almmor/${r}" target="_blank" rel="noopener">${r}</a> — ${d}</div></li>`
          ).join('');
      });
  }

  /* ---------- contribution heatmap ---------- */
  const heat = document.querySelector('[data-heat]');
  if (heat) {
    fetch('https://github-contributions-api.jogruber.de/v4/Almmor?y=last')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('http'))))
      .then((d) => {
        const list = d.contributions || [];
        if (!list.length) throw new Error('empty');
        heat.innerHTML = list.map((c) => {
          const level = Math.min(4, c.level || 0);
          return `<i class="l${level}" title="${c.date} · ${c.count} 次提交"></i>`;
        }).join('');
        const totalEl = document.querySelector('[data-heat-total]');
        if (totalEl) totalEl.textContent = list.reduce((s, c) => s + (c.count || 0), 0);
      })
      .catch(() => {
        heat.outerHTML = '<img src="https://ghchart.rshah.org/5eead4/Almmor" alt="GitHub 提交记录" style="width:100%;opacity:.85">';
      });
  }

  /* ---------- nav active ---------- */
  const page = document.body.dataset.page;
  if (page) {
    document.querySelectorAll('[data-nav]').forEach((a) => {
      a.classList.toggle('active', a.dataset.nav === page);
    });
  }

  /* ---------- smooth anchor ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
})();
