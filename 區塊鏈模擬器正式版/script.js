// lessons.js 的功能，與網址 hash/query 參數互動
(function () {
  function getTopic() {
    const h = location.hash.replace('#', '').trim();
    if (h) return h;
    const q = new URLSearchParams(location.search).get('topic');
    return q ? q.trim() : '';
  }

  function render(topic) {
    const sections = document.querySelectorAll('.tech');
    const empty = document.getElementById('empty');
    const title = document.getElementById('lesson-title');

    sections.forEach(s => s.hidden = true);

    if (!topic) {
      if (empty) empty.hidden = false;
      if (title) title.textContent = '技術簡介';
      document.title = '技術簡介｜區塊鏈模擬學習平台';
      return;
    }

    const target = document.getElementById(topic);
    if (empty) empty.hidden = true;
    if (target) {
      target.hidden = false;
      const h2 = target.querySelector('h2')?.textContent || '技術簡介';
      if (title) title.textContent = h2;
      document.title = `${h2}｜區塊鏈模擬學習平台`;

      // 捲動到內容頂部
      setTimeout(() => target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      }), 0);
    } else {
      // 無匹配時回到提示
      if (empty) empty.hidden = false;
      if (title) title.textContent = '技術簡介';
      document.title = '技術簡介｜區塊鏈模擬學習平台';
    }
  }

  // 初次載入
  document.addEventListener('DOMContentLoaded', () => render(getTopic()));

  // 監聽網址變更
  window.addEventListener('hashchange', () => render(getTopic()));
  window.addEventListener('popstate', () => render(getTopic()));

  // 同頁面點擊 lessons 的連結時，確保會重繪
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;

    const url = new URL(a.getAttribute('href'), location.href);
    const isLessons = url.pathname.endsWith('lessons.html');

    if (isLessons) {
      if (location.pathname.endsWith('lessons.html')) {
        e.preventDefault();
        if (url.hash && url.hash !== location.hash) {
          location.hash = url.hash; // 會觸發 hashchange -> render
        } else {
          // 點到相同 hash，手動 render 一次
          render(getTopic());
        }
      }
    }
  });
})();

// 手機：漢堡主選單開關
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
if (burger && menu) {
  burger.addEventListener('click', () => {
    menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', menu.classList.contains('open'));
  });
}

// 桌機：下拉延遲收起，避免游標移動時瞬間消失
document.querySelectorAll('.menu > li').forEach(item => {
  let hideTimeout;
  const dropdown = item.querySelector('.dropdown');
  if (!dropdown) return;

  const showMenu = () => {
    clearTimeout(hideTimeout);
    dropdown.style.display = 'block';
  };
  const hideMenu = () => {
    hideTimeout = setTimeout(() => {
      dropdown.style.display = 'none';
    }, 50); // 稍微增加延遲時間，避免快速移動時閃爍
  };

  item.addEventListener('mouseenter', showMenu);
  item.addEventListener('mouseleave', hideMenu);
  dropdown.addEventListener('mouseenter', showMenu);
  dropdown.addEventListener('mouseleave', hideMenu);

  // 觸控或點擊頂層項目：切換顯示
  const topLink = item.querySelector(':scope > a');
  topLink.addEventListener('click', (e) => {
    // 手機優先：若是小螢幕，改為切換
    if (matchMedia('(max-width: 920px)').matches) {
      e.preventDefault();
      dropdown.style.display = (dropdown.style.display === 'block') ? 'none' : 'block';
    }
  });
});

// 子選單：點擊展開/收合
document.querySelectorAll('.tech-head').forEach(head => {
  const toggle = () => {
    const techItem = head.closest('.tech-item');
    if (!techItem) return;

    const isCurrentlyOpen = techItem.classList.contains('open');

    // 收合所有已展開的其他面板
    document.querySelectorAll('.tech-item.open').forEach(item => {
      if (item !== techItem) {
        item.classList.remove('open');
      }
    });

    // 如果原先是收合狀態，則展開它
    if (!isCurrentlyOpen) {
      techItem.classList.add('open');
    }
  };

  head.addEventListener('click', toggle);
  head.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  });
});

// Cursor glow
const glow = document.getElementById('cursorGlow');
if (glow) {
  document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
  document.addEventListener('mouseleave', () => glow.style.opacity = 0);
  document.addEventListener('mouseenter', () => glow.style.opacity = 1);
}


// Stars bg
const canvas = document.getElementById('stars');
if (canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  addEventListener('resize', resize);
  resize();

  let stars = Array.from({
    length: Math.min(340, Math.floor(innerWidth * innerHeight / 6500))
  }).map(() => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    z: Math.random() * 1 + .25,
    a: Math.random() * .7 + .3
  }));

  let mx = 0, my = 0, vx = 0, vy = 0;
  document.addEventListener('mousemove', e => {
    mx = (e.clientX / innerWidth - .5) * 2;
    my = (e.clientY / innerHeight - .5) * 2;
  });

  (function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    vx += (mx - vx) * .02;
    vy += (my - vy) * .02;
    for (const s of stars) {
      s.x += vx * s.z * 1.1;
      s.y += vy * s.z * 1.1;
      if (s.x < -20) s.x = canvas.width + 20;
      if (s.x > canvas.width + 20) s.x = -20;
      if (s.y < -20) s.y = canvas.height + 20;
      if (s.y > canvas.height + 20) s.y = -20;
      ctx.beginPath();
      ctx.fillStyle = `rgba(175,220,255,${s.a})`;
      ctx.arc(s.x, s.y, s.z * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  })();
}


// CTA ripple
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('pointermove', e => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    btn.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});