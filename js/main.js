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
    whale.addEventListener('click', (ev) => {
      const r = whale.getBoundingClientRect();
      const glyphs = ['✨', '🫧', '💫', '🌊', '⭐'];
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
      toast('嗨，我是 Evan ✨');
    });
  }

  /* ---------- reaction wall ---------- */
  const STORE = 'almmor-reactions';
  const saved = JSON.parse(localStorage.getItem(STORE) || '{}');
  document.querySelectorAll('.react').forEach((btn) => {
    const key = btn.dataset.key;
    const countEl = btn.querySelector('.c');
    const base = parseInt(btn.dataset.base || '0', 10);
    let count = base + (saved[key] ? 1 : 0);
    if (countEl) countEl.textContent = count;
    if (saved[key]) btn.classList.add('voted');

    btn.addEventListener('click', () => {
      const isVoted = btn.classList.contains('voted');
      if (isVoted) {
        count--;
        btn.classList.remove('voted');
        delete saved[key];
        toast('已取消');
      } else {
        count++;
        btn.classList.add('voted', 'bump');
        saved[key] = true;
        setTimeout(() => btn.classList.remove('bump'), 500);
        toast('感谢你的支持 ✨');
      }
      if (countEl) countEl.textContent = count;
      localStorage.setItem(STORE, JSON.stringify(saved));
    });
  });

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
