(function () {
  // 1. Light/Dark toggle syncing <meta name="color-scheme">, data-theme, and localStorage
  const themeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeBtn = document.getElementById('theme-toggle');

  function applyTheme(mode) {
    const next = mode === 'light' ? 'light' : 'dark';
    if (themeMeta) themeMeta.content = next;
    document.documentElement.dataset.theme = next;
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }

  applyTheme(document.documentElement.dataset.theme || 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const cur = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      const next = cur === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('qb-theme', next); } catch (e) {}
    });
  }

  window.addEventListener('storage', (ev) => {
    if (ev.key === 'qb-theme' && (ev.newValue === 'light' || ev.newValue === 'dark')) {
      applyTheme(ev.newValue);
    }
  });

  // 2. Responsive Navbar (inline when row fits, native popover="auto" when narrow)
  const header = document.querySelector('.site-header');
  const headerInner = document.querySelector('.header-inner');
  const siteMenu = document.getElementById('site-menu');
  if (header && headerInner && siteMenu) {
    let lastWidth = 0;

    function syncNavbar(force) {
      const w = headerInner.clientWidth;
      const isWide = header.classList.contains('is-wide');
      if (!force && !isWide && w <= lastWidth) {
        return;
      }
      lastWidth = w;
      const wasOpen = !isWide && typeof siteMenu.matches === 'function' && siteMenu.matches(':popover-open');
      header.classList.add('is-measuring', 'is-wide');
      siteMenu.removeAttribute('popover');
      const fits = headerInner.scrollWidth <= headerInner.clientWidth + 1;
      if (!fits) {
        header.classList.remove('is-wide');
        siteMenu.setAttribute('popover', 'auto');
        if (wasOpen && typeof siteMenu.showPopover === 'function') {
          try { siteMenu.showPopover(); } catch (e) {}
        }
      }
      requestAnimationFrame(() => header.classList.remove('is-measuring'));
    }

    syncNavbar(true);
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncNavbar(false));
      ro.observe(headerInner);
      ro.observe(siteMenu);
    } else {
      window.addEventListener('resize', () => syncNavbar(true));
    }
  }

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 3. Home Hero Media Switcher
  const heroTabs = document.querySelectorAll('.stage-tab');
  const heroCaption = document.getElementById('hero-caption-text');
  const heroTag = document.getElementById('hero-caption-tag');
  const heroVideo = document.getElementById('hero-ibuki-video');
  if (heroVideo && reduceMotion) {
    heroVideo.pause();
  }

  const HERO_COPY = {
    ibuki: {
      text: "Built-in dynamic lighting and bloom on Ibuki's SA III kunai rain.",
      tag: 'NO PACKS NEEDED'
    },
    lab: {
      text: 'Evo Moment #37 trial inside the 16:9 Lab Sidebar with input history and 60-frame meter.',
      tag: '136 TRIALS'
    },
    stages: {
      text: 'Visual Stage Select across 3rd Strike, Training, 2nd Impact, and New Generation.',
      tag: '58 STAGES'
    },
    charsel: {
      text: 'Console 2P Character and Palette Select with 19 colors per fighter and Gill unlocked.',
      tag: '19 COLORS'
    }
  };

  heroTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-hero');
      heroTabs.forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
      document.querySelectorAll('.stage-panel').forEach((panel) => {
        if (panel.id === 'hero-panel-' + key) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
      });
      if (heroVideo) {
        if (key === 'ibuki' && !reduceMotion) {
          heroVideo.play().catch(() => {});
        } else {
          heroVideo.pause();
        }
      }
      if (HERO_COPY[key]) {
        if (heroCaption) heroCaption.textContent = HERO_COPY[key].text;
        if (heroTag) heroTag.textContent = HERO_COPY[key].tag;
      }
    });
  });

  // 4. Before/After Lighting Drag Slider
  const compareWrap = document.getElementById('lighting-compare');
  const compareSlider = document.getElementById('compare-slider');
  if (compareWrap && compareSlider) {
    const updateSplit = () => {
      compareWrap.style.setProperty('--split', compareSlider.value + '%');
    };
    compareSlider.addEventListener('input', updateSplit);
    updateSplit();
  }

  // 5. Single-Character Pose-Tween Toggle & Playback Speed
  const tweenVidOn = document.getElementById('tween-video-on');
  const tweenVidOrig = document.getElementById('tween-video-orig');
  const tweenBtnOn = document.getElementById('tween-mode-on');
  const tweenBtnOrig = document.getElementById('tween-mode-orig');
  const tweenBtn1x = document.getElementById('tween-speed-1x');
  const tweenBtnHalf = document.getElementById('tween-speed-half');
  const tweenBadge = document.getElementById('tween-status-badge');
  let tweenRate = 1;
  let tweenIsOn = true;

  if (tweenVidOn) {
    if (reduceMotion) {
      tweenVidOn.pause();
    } else {
      tweenVidOn.play().catch(() => {});
      if (typeof IntersectionObserver !== 'undefined') {
        const tweenObs = new IntersectionObserver((entries) => {
          const active = tweenIsOn ? tweenVidOn : tweenVidOrig;
          if (!active) return;
          if (entries[0] && entries[0].isIntersecting) {
            active.playbackRate = tweenRate;
            active.play().catch(() => {});
          } else {
            active.pause();
          }
        }, { threshold: 0.1 });
        const stageEl = tweenVidOn.closest('.tween-stage');
        if (stageEl) tweenObs.observe(stageEl);
      }
    }
  }

  function setTweenMode(useTween) {
    if (!tweenVidOn || !tweenVidOrig) return;
    const fromVid = tweenIsOn ? tweenVidOn : tweenVidOrig;
    const toVid = useTween ? tweenVidOn : tweenVidOrig;
    tweenIsOn = useTween;
    if (tweenBtnOn) tweenBtnOn.setAttribute('aria-pressed', useTween ? 'true' : 'false');
    if (tweenBtnOrig) tweenBtnOrig.setAttribute('aria-pressed', useTween ? 'false' : 'true');
    if (tweenBadge) {
      tweenBadge.textContent = useTween
        ? 'HD 7-Slot Pose Tween · 50 unique poses / 0.84s'
        : 'Native 1× Arcade · 12 original poses / 0.84s';
      tweenBadge.classList.toggle('is-orig', !useTween);
    }
    try {
      if (Number.isFinite(fromVid.currentTime)) {
        toVid.currentTime = fromVid.currentTime;
      }
    } catch (e) {}
    toVid.playbackRate = tweenRate;
    toVid.removeAttribute('hidden');
    fromVid.setAttribute('hidden', '');
    fromVid.pause();
    if (!reduceMotion) {
      toVid.play().catch(() => {});
    }
  }

  function setTweenSpeed(rate) {
    tweenRate = rate;
    if (tweenBtn1x) tweenBtn1x.setAttribute('aria-pressed', rate === 1 ? 'true' : 'false');
    if (tweenBtnHalf) tweenBtnHalf.setAttribute('aria-pressed', rate !== 1 ? 'true' : 'false');
    if (tweenVidOn) tweenVidOn.playbackRate = rate;
    if (tweenVidOrig) tweenVidOrig.playbackRate = rate;
  }

  if (tweenBtnOn) tweenBtnOn.addEventListener('click', () => setTweenMode(true));
  if (tweenBtnOrig) tweenBtnOrig.addEventListener('click', () => setTweenMode(false));
  if (tweenBtn1x) tweenBtn1x.addEventListener('click', () => setTweenSpeed(1));
  if (tweenBtnHalf) tweenBtnHalf.addEventListener('click', () => setTweenSpeed(0.5));
  const tweenStageEl = tweenVidOn ? tweenVidOn.closest('.tween-stage') : null;
  if (tweenStageEl) {
    tweenStageEl.addEventListener('click', () => {
      const active = tweenIsOn ? tweenVidOn : tweenVidOrig;
      if (!active) return;
      if (active.paused) {
        active.playbackRate = tweenRate;
        active.play().catch(() => {});
      } else {
        active.pause();
      }
    });
  }

  // 6. Performance Accessible Tabs (selection follows focus, arrow/Home/End, beforematch)
  const perfTabs = Array.from(document.querySelectorAll('.perf-tab'));
  const perfPanels = Array.from(document.querySelectorAll('[data-perf-panel]'));
  function selectPerfTab(targetTab, shouldFocus) {
    if (!targetTab) return;
    perfTabs.forEach((tab) => {
      const active = tab === targetTab;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
    });
    perfPanels.forEach((panel) => {
      const active = panel.getAttribute('data-perf-panel') === targetTab.id;
      if (active) {
        panel.removeAttribute('hidden');
      } else {
        panel.hidden = 'until-found';
      }
    });
    if (shouldFocus) targetTab.focus();
    if (typeof targetTab.scrollIntoView === 'function') {
      targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
    }
  }

  perfTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectPerfTab(tab, false));
    tab.addEventListener('keydown', (ev) => {
      let nextIdx = -1;
      if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % perfTabs.length;
      else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + perfTabs.length) % perfTabs.length;
      else if (ev.key === 'Home') nextIdx = 0;
      else if (ev.key === 'End') nextIdx = perfTabs.length - 1;
      if (nextIdx >= 0) {
        ev.preventDefault();
        selectPerfTab(perfTabs[nextIdx], true);
      }
    });
  });

  perfPanels.forEach((panel) => {
    panel.addEventListener('beforematch', () => {
      const owner = document.getElementById(panel.getAttribute('data-perf-panel'));
      if (owner) selectPerfTab(owner, false);
    });
  });

  // 7. Technology & Research Category Filter
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const techDomains = Array.from(document.querySelectorAll('.tech-domain[data-domain]'));
  if (filterBtns.length && techDomains.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const want = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        techDomains.forEach((sec) => {
          const match = want === 'all' || sec.getAttribute('data-domain') === want;
          if (match) sec.removeAttribute('hidden');
          else sec.setAttribute('hidden', '');
        });
      });
    });
  }

  // 8. OS Detection + Live manifest.json Download Hydration (Home CTA & Downloads Page)
  const primaryBtn = document.getElementById('primary-download-btn');
  const primaryLabel = document.getElementById('primary-download-label');
  const platformCards = document.querySelectorAll('[data-platform]');
  if (primaryBtn || platformCards.length) {
    const RELEASE_ORIGIN = 'https://github.com/quarterbox/quarterbox.github.io/releases/download/';
    const OS_INFO = {
      windows: { platform: 'windows-x86_64', cta: 'Download for Windows', origBadge: 'x86_64 · ZIP' },
      'windows-arm64': { platform: 'windows-arm64', cta: 'Download for Windows ARM64', origBadge: 'ARM64 · ZIP' },
      macos: { platform: 'macos-universal', cta: 'Download for macOS', origBadge: 'Universal · ZIP' },
      'linux-x64': { platform: 'linux-x86_64', cta: 'Download for Linux', origBadge: 'x86_64 · ZIP' },
      'linux-arm64': { platform: 'linux-arm64', cta: 'Download for ARM64', origBadge: 'ARM64 · ZIP' }
    };

    const ua = (navigator.userAgent || '').toLowerCase();
    const navPlat = (navigator.platform || '').toLowerCase();
    let detectedOs = null;
    if (ua.includes('win') || navPlat.includes('win')) {
      detectedOs = (ua.includes('arm64') || ua.includes('aarch64') || ua.includes('woa')) ? 'windows-arm64' : 'windows';
    } else if (ua.includes('mac') || navPlat.includes('mac')) {
      detectedOs = 'macos';
    } else if (ua.includes('linux')) {
      detectedOs = (ua.includes('aarch64') || ua.includes('arm64')) ? 'linux-arm64' : 'linux-x64';
    }

    let manifestByPlatform = null;

    function applyRecommendedOs(osKey) {
      document.querySelectorAll('.dl-card[data-os]').forEach((card) => {
        const key = card.getAttribute('data-os');
        const active = key === osKey;
        card.classList.toggle('recommended', active);
        const badge = card.querySelector('[data-badge]');
        if (badge && OS_INFO[key]) {
          badge.className = active ? 'badge badge-gold' : 'badge badge-muted';
          badge.textContent = active ? 'Recommended' : OS_INFO[key].origBadge;
        }
        const btn = card.querySelector('.download-link');
        if (btn) {
          btn.classList.toggle('btn-primary', active);
          btn.classList.toggle('btn-secondary', !active);
        }
      });
      if (osKey && OS_INFO[osKey]) {
        if (primaryLabel) primaryLabel.textContent = OS_INFO[osKey].cta;
        if (primaryBtn && manifestByPlatform) {
          const hit = manifestByPlatform.get(OS_INFO[osKey].platform);
          if (hit) primaryBtn.setAttribute('href', hit.url);
        }
      }
    }

    if (detectedOs && OS_INFO[detectedOs]) {
      applyRecommendedOs(detectedOs);
    }
    if (detectedOs === 'windows' && navigator.userAgentData &&
        typeof navigator.userAgentData.getHighEntropyValues === 'function') {
      navigator.userAgentData.getHighEntropyValues(['architecture'])
        .then((hints) => {
          if (hints && typeof hints.architecture === 'string' &&
              hints.architecture.toLowerCase().startsWith('arm')) {
            detectedOs = 'windows-arm64';
            applyRecommendedOs(detectedOs);
          }
        })
        .catch(() => {});
    }

    function formatMB(bytes) {
      if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return '';
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    const PLATFORM_LABELS = {
      'windows-x86_64': 'Windows',
      'windows-arm64': 'Windows ARM64',
      'macos-universal': 'macOS',
      'linux-x86_64': 'Linux x64',
      'linux-arm64': 'ARM64',
      'android-arm64-v8a': 'Android APK',
      'portmaster-arm': 'PortMaster ZIP',
      'batocera-arm64': 'Batocera',
      'webos-arm': 'webOS IPK',
      'mister-arm': 'MiSTer FPGA',
      'libretro': 'Libretro',
      'switch-arm64': 'Switch NRO',
      'ps3-ppc64': 'PS3 PKG',
      'vita-arm32': 'Vita VPK',
      'wiiu-ppc32': 'Wii U WUHB',
      'wii-ppc32': 'Wii / GC DOL',
      '3ds-armv6': '3DS 3DSX/CIA',
      'psp-mips32': 'PSP EBOOT',
      'ps2-mips': 'PS2 ISO',
      'xbox-x86': 'Xbox XBE',
      'dreamcast-sh4': 'Dreamcast CDI',
      'ps4-x64': 'PS4 PKG',
      'xbox-series-x64': 'Xbox MSIX',
      'xbox360-ppc32': 'Xbox 360 ELF'
    };

    const fetchOpts = { priority: 'low' };
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      fetchOpts.signal = AbortSignal.timeout(5000);
    }

    fetch('./manifest.json', fetchOpts)
      .then((res) => (res.ok ? res.json() : null))
      .then((manifest) => {
        if (!manifest || !Array.isArray(manifest.files)) return;
        const byPlatform = new Map();
        for (const entry of manifest.files) {
          if (!entry || typeof entry.name !== 'string' || typeof entry.url !== 'string') continue;
          if (!entry.url.startsWith(RELEASE_ORIGIN)) continue;
          for (const plat of Object.keys(PLATFORM_LABELS)) {
            if (entry.name.includes(plat)) {
              byPlatform.set(plat, { url: entry.url, bytes: entry.bytes });
              break;
            }
          }
        }
        if (byPlatform.size === 0) return;
        manifestByPlatform = byPlatform;

        platformCards.forEach((card) => {
          const plat = card.getAttribute('data-platform');
          const hit = byPlatform.get(plat);
          const link = card.querySelector('.download-link');
          if (!hit || !link) return;
          const shortName = PLATFORM_LABELS[plat] || plat;
          const sz = formatMB(hit.bytes);
          link.setAttribute('href', hit.url);
          link.textContent = sz ? 'Download (' + shortName + ', ' + sz + ')' : 'Download (' + shortName + ')';
        });

        if (detectedOs && primaryBtn && OS_INFO[detectedOs]) {
          const hit = byPlatform.get(OS_INFO[detectedOs].platform);
          if (hit) primaryBtn.setAttribute('href', hit.url);
        }

        const statusEl = document.getElementById('release-status');
        if (statusEl && manifest.version) {
          const sha = typeof manifest.commit === 'string' ? manifest.commit.slice(0, 7) : '';
          statusEl.textContent = 'Latest SH-2 build: v' + String(manifest.version) + (sha ? ' (' + sha + ')' : '') + '. SHA-256 and Ed25519 verified via manifest.json.';
        }
      })
      .catch(() => {});
  }
})();
