// 讀取 topic，支援 query 或 hash
(function() {
  const qs = new URLSearchParams(location.search);
  let topic = qs.get('topic');
  if (!topic && location.hash) topic = location.hash.replace('#', '');

  const sections = Array.from(document.querySelectorAll('section.tech'));
  const empty = document.getElementById('empty');
  const title = document.getElementById('lesson-title');

  // 全部先隱藏
  sections.forEach(s => s.hidden = true);

  // 有指定主題就顯示，否則顯示提示
  if (topic && document.getElementById(topic)) {
    empty.hidden = true;
    const s = document.getElementById(topic);
    s.hidden = false;

    // 標題與文件標題
    const h2 = s.querySelector('h2')?.textContent || '技術簡介';
    title.textContent = h2;
    document.title = `${h2}｜區塊鏈模擬學習平台`;

    // 捲到內容頂部
    setTimeout(() => s.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    }), 0);
  } else {
    empty.hidden = false;
    title.textContent = '技術簡介';
    document.title = '技術簡介｜區塊鏈模擬學習平台';
  }
})();

const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
burger?.addEventListener('click', () => {
  menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', menu.classList.contains('open'));
});

/* 桌機：下拉延遲收起，避免游標移動時瞬間消失 */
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
    }, 50);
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

/* 子選單：點擊展開/收合（技術簡介 + 開始模擬） */
document.querySelectorAll('.tech-head').forEach(head => {
  const targetSel = head.getAttribute('data-target');
  const panel = document.querySelector(targetSel);
  const chev = head.querySelector('.chev');

  const toggle = () => {
    // 檢查目前點擊的面板是否已展開
    const isOpen = panel.classList.contains('open');

    // 收合所有已展開的其他面板
    document.querySelectorAll('.tech-panel.open').forEach(openPanel => {
      // 排除當前點擊的面板，避免重複操作
      if (openPanel !== panel) {
        openPanel.classList.remove('open');
        const openHead = openPanel.closest('.tech-item').querySelector('.tech-head');
        if (openHead) {
          openHead.querySelector('.chev').textContent = '▸';
        }
      }
    });

    // 切換當前點擊面板的狀態
    if (!isOpen) {
      panel.classList.add('open');
      chev.textContent = '▾';
    } else {
      panel.classList.remove('open');
      chev.textContent = '▸';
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

// lessons.js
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
    return;
  }

  const target = document.getElementById(topic);
  if (empty) empty.hidden = true;
  if (target) {
    target.hidden = false;
    if (title) title.textContent = target.querySelector('h2')?.textContent || '技術簡介';
  } else {
    // 無匹配時回到提示
    if (empty) empty.hidden = false;
    if (title) title.textContent = '技術簡介';
  }
}

// 初次載入
document.addEventListener('DOMContentLoaded', () => render(getTopic()));

// 監聽網址變更（使用導覽列切換時不必 F5）
window.addEventListener('hashchange', () => render(getTopic()));
window.addEventListener('popstate', () => render(getTopic()));

// 同頁面點擊 lessons 的連結時，確保會重繪（處理「點同一個 hash 不觸發」）
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a) return;

  // 只攔截導向 lessons.html 的簡介連結
  const url = new URL(a.getAttribute('href'), location.href);
  const isLessons = url.pathname.endsWith('lessons.html');

  if (isLessons) {
    // 若已在 lessons.html，就用 hash 切換並強制 render
    if (location.pathname.endsWith('lessons.html')) {
      e.preventDefault();
      if (url.hash && url.hash !== location.hash) {
        location.hash = url.hash; // 會觸發 hashchange → render
      } else {
        // 點到相同 hash，手動 render 一次
        render(getTopic());
      }
    }
  }
});