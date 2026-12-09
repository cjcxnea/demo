(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initAddressBar() {
    const root = document.getElementById('addr');
    const textEl = document.getElementById('addrText');
    const schemeEl = document.getElementById('addrScheme');
    const statusEl = document.getElementById('addrStatus');
    const flowItems = Array.from(document.querySelectorAll('#addrFlow li'));
    if (!root || !textEl) return;

    const LOCAL_URL = 'file:///C:/Users/你/my-site/index.html';
    const LIVE_URL = 'https://my-site.pages.dev';

    const showLive = function () {
      textEl.textContent = LIVE_URL;
      schemeEl.textContent = 'HTTPS';
      statusEl.textContent = '200 OK · 已上线';
      root.classList.add('is-live');
      flowItems.forEach(function (li) { li.classList.add('is-done'); });
    };

    if (prefersReducedMotion) {
      showLive();
      return;
    }

    const type = function (str, done) {
      let i = 0;
      textEl.textContent = '';
      const tick = function () {
        textEl.textContent = str.slice(0, ++i);
        if (i < str.length) {
          window.setTimeout(tick, 28);
        } else if (typeof done === 'function') {
          window.setTimeout(done, 650);
        }
      };
      tick();
    };

    const flowStep = function (index) {
      if (flowItems[index]) flowItems[index].classList.add('is-done');
    };

    flowStep(0);
    type(LOCAL_URL, function () {
      flowStep(1);
      flowStep(2);
      type(LIVE_URL, function () {
        flowStep(3);
        root.classList.add('is-live');
        schemeEl.textContent = 'HTTPS';
        statusEl.textContent = '200 OK · 已上线';
      });
    });
  }

  function initScrollSpy() {
    const bar = document.getElementById('progressBar');
    const nowNo = document.getElementById('nowNo');
    const nowTitle = document.getElementById('nowTitle');
    const railLinks = Array.from(document.querySelectorAll('.rail-list a'));
    const bands = Array.from(document.querySelectorAll('[data-spy]'));
    const steps = Array.from(document.querySelectorAll('.step'));
    if (!bar || bands.length === 0) return;

    const lineY = function () { return window.innerHeight * 0.36; };

    let activeBandId = '';
    let activeStep = null;

    const setBand = function (id) {
      if (id === activeBandId) return;
      activeBandId = id;
      railLinks.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('data-spy-link') === id);
      });
      renderNow();
    };

    const renderNow = function () {
      if (activeStep) {
        nowNo.textContent = activeStep.querySelector('.step-no').textContent;
        nowTitle.textContent = activeStep.querySelector('h3').textContent;
        return;
      }

      const link = railLinks.filter(function (l) {
        return l.getAttribute('data-spy-link') === activeBandId;
      })[0];
      const band = document.querySelector('[data-spy="' + activeBandId + '"]');
      const heading = band ? band.querySelector('h1, h2') : null;
      nowNo.textContent = link ? link.querySelector('.rail-no').textContent : '00';
      nowTitle.textContent = heading ? heading.textContent : '';
    };

    const setStep = function (step) {
      if (step === activeStep) return;
      activeStep = step;
      renderNow();
    };

    const update = function () {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      bar.style.width = Math.min(100, Math.max(0, ratio * 100)).toFixed(1) + '%';

      const y = lineY();

      let current = bands[0];
      bands.forEach(function (band) {
        if (band.hidden) return;
        if (band.getBoundingClientRect().top <= y) current = band;
      });
      setBand(current.getAttribute('data-spy'));

      let currentStep = null;
      steps.forEach(function (step) {
        if (step.closest('[hidden]')) return;
        if (step.getBoundingClientRect().top <= y) currentStep = step;
      });
      setStep(currentStep);
    };

    let ticking = false;
    window.addEventListener('scroll', function () {

      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        update();
        ticking = false;
      });
    }, { passive: true });

    window.addEventListener('resize', update);
    update();
  }

  function initCopyButtons() {
    const buttons = Array.from(document.querySelectorAll('[data-copy]'));
    if (buttons.length === 0) return;

    const legacyCopy = function (text) {
      return new Promise(function (resolve, reject) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      });
    };

    const writeText = function (text) {

      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).catch(function () {
          return legacyCopy(text);
        });
      }
      return legacyCopy(text);
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {

        const code = btn.closest('.cmd').querySelector('code');
        const text = code ? code.textContent : '';
        writeText(text).then(function () {
          const original = btn.textContent;
          btn.textContent = '已复制';
          btn.classList.add('is-copied');
          window.setTimeout(function () {
            btn.textContent = original;
            btn.classList.remove('is-copied');
          }, 1600);
        }).catch(function () {
          btn.textContent = '请手动选中复制';
          window.setTimeout(function () { btn.textContent = '复制'; }, 2000);
        });
      });
    });
  }

  function initRouteFilter() {
    const buttons = Array.from(document.querySelectorAll('.filter-btn'));
    const routeBlocks = Array.from(document.querySelectorAll('[data-route]'));
    if (buttons.length === 0) return;

    const apply = function (route) {
      buttons.forEach(function (btn) {
        const on = btn.getAttribute('data-filter') === route;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      routeBlocks.forEach(function (el) {
        const match = route === 'all' || el.getAttribute('data-route') === route;
        el.hidden = !match;
      });

      window.dispatchEvent(new Event('scroll'));
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        apply(btn.getAttribute('data-filter'));
      });
    });

    apply('all');
  }

  function initChecklist() {
    const inputs = Array.from(document.querySelectorAll('[data-check]'));
    const doneEl = document.getElementById('checkDone');
    const totalEl = document.getElementById('checkTotal');
    const resetBtn = document.getElementById('checkReset');
    if (inputs.length === 0) return;

    const KEY = 'deploy-runbook-checks-v1';

    const readStore = function () {
      try {
        const raw = window.localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (err) {

        return {};
      }
    };

    const writeStore = function (data) {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(data));
      } catch (err) {

      }
    };

    const state = readStore();

    const refresh = function () {
      let done = 0;
      inputs.forEach(function (input) {
        if (input.checked) done += 1;
      });
      doneEl.textContent = String(done);
      totalEl.textContent = String(inputs.length);
    };

    inputs.forEach(function (input) {
      const id = input.getAttribute('data-check');
      if (state[id]) input.checked = true;
      input.addEventListener('change', function () {
        state[id] = input.checked;
        writeStore(state);
        refresh();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        inputs.forEach(function (input) { input.checked = false; });
        Object.keys(state).forEach(function (k) { delete state[k]; });
        writeStore(state);
        refresh();
      });
    }

    refresh();
  }

  function initStickyOffsets() {
    const topbar = document.querySelector('.topbar');
    const rail = document.getElementById('rail');
    if (!topbar) return;

    const apply = function () {
      const root = document.documentElement;
      const barH = topbar.offsetHeight;
      root.style.setProperty('--topbar-h', barH + 'px');

      const narrow = window.matchMedia('(max-width: 980px)').matches;
      const extra = narrow && rail ? rail.offsetHeight : 0;
      root.style.setProperty('--anchor-offset', (barH + extra + 16) + 'px');
    };

    apply();
    window.addEventListener('resize', apply);
    if (window.ResizeObserver) {
      new window.ResizeObserver(apply).observe(topbar);
    }
  }

  [initStickyOffsets, initAddressBar, initScrollSpy, initCopyButtons, initRouteFilter, initChecklist]
    .forEach(function (fn) {
      try { fn(); } catch (err) { console.error(fn.name + ' 初始化失败：', err); }
    });
})();
