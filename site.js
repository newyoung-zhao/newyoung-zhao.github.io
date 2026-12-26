(() => {
  const root = document.documentElement;
  const theme = document.querySelector('#theme');
  const lang = document.querySelector('#lang');
  const copy = document.querySelector('#copy');
  const message = document.querySelector('#copy-result');
  const menu = document.querySelector('#menu');
  const nav = document.querySelector('#nav');
  const small = matchMedia('(max-width: 880px)');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(a => document.querySelector(a.hash));
  let override = false;
  try { override = ['dark','light'].includes(localStorage.getItem('xz-theme')); } catch {}

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }
  function labels() {
    const zh = root.lang === 'zh-CN';
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-pressed', String(dark));
    theme.setAttribute('aria-label', zh ? '深色模式' : 'Dark mode');
    copy.setAttribute('aria-label', zh ? '复制邮箱地址' : 'Copy email address');
    copy.title = copy.getAttribute('aria-label');
    menu.setAttribute('aria-label', zh ? '导航菜单' : 'Navigation menu');
    nav.setAttribute('aria-label', zh ? '页面导航' : 'Navigation');
    lang.setAttribute('aria-label', zh ? 'Switch to English' : '切换到中文');
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0a201d' : '#fcfaf4';
    document.title = zh ? 'young | 东南大学' : 'young | Southeast University';
  }
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    let timer;
    copy.addEventListener('click', async () => {
      const zh = root.lang === 'zh-CN';
      const addr = document.querySelector('.address').getAttribute('href').slice('mailto:'.length);
      try {
        await navigator.clipboard.writeText(addr);
        message.textContent = zh ? '已复制' : 'Copied';
      } catch {
        message.textContent = zh ? '请右键点击邮件链接复制地址' : 'Right-click the email link to copy the address';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { message.textContent = ''; }, 2500);
    });
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    override = true;
    save('xz-theme', root.dataset.theme);
    labels();
  });
  system.addEventListener('change', event => {
    if (!override) {
      root.dataset.theme = event.matches ? 'dark' : 'light';
      labels();
    }
  });
  lang.addEventListener('click', () => {
    const current = [...sections].reverse().find(section => section.getBoundingClientRect().top <= 120);
    const before = current?.getBoundingClientRect().top;
    root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
    save('xz-lang', root.lang);
    labels();
    if (current) window.scrollBy({top:current.getBoundingClientRect().top - before,behavior:'instant'});
  });
  function expand(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    expand(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) links[0].focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !nav.contains(event.target)) expand(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && !nav.contains(event.target)) expand(false);
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) expand(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      expand(false);
      menu.focus();
    }
  });
  small.addEventListener('change', () => expand(false));
  function activeSection() {
    const bottom = window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= root.scrollHeight;
    const index = bottom ? links.length - 1 : sections.reduce((n, s, i) => s.getBoundingClientRect().top <= 130 ? i : n, -1);
    links.forEach((a,i) => {
      if (i === index) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  labels();
  activeSection();
  window.addEventListener('scroll',activeSection,{passive:true});
  window.addEventListener('resize',activeSection);
})();
