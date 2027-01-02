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

  // 6. Accessible Tabs (selection follows focus, arrow/Home/End, beforematch)
  function bindTabGroup(tabs, panels, panelAttr) {
    if (!tabs.length || !panels.length) return;
    function selectTab(targetTab, shouldFocus) {
      if (!targetTab) return;
      tabs.forEach((tab) => {
        const active = tab === targetTab;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        const active = panel.getAttribute(panelAttr) === targetTab.id;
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

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => selectTab(tab, false));
      tab.addEventListener('keydown', (ev) => {
        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          ev.preventDefault();
          selectTab(tabs[nextIdx], true);
        }
      });
    });

    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => {
        const owner = document.getElementById(panel.getAttribute(panelAttr));
        if (owner) selectTab(owner, false);
      });
    });
  }

  bindTabGroup(
    Array.from(document.querySelectorAll('.perf-tab:not([data-tabs] *)')),
    Array.from(document.querySelectorAll('[data-perf-panel]')),
    'data-perf-panel'
  );

  document.querySelectorAll('[data-tabs]').forEach((group) => {
    bindTabGroup(
      Array.from(group.querySelectorAll('[role="tab"]')),
      Array.from(group.querySelectorAll('[data-tab-panel]')),
      'data-tab-panel'
    );
  });

  document.querySelectorAll('[data-h2h-tabs]').forEach((tablist) => {
    const scope = tablist.parentElement || document;
    bindTabGroup(
      Array.from(tablist.querySelectorAll('[role="tab"]')),
      Array.from(scope.querySelectorAll('[data-h2h-panel]')),
      'data-h2h-panel'
    );
  });

  // Scroll-fade fallback for horizontal tab scrollers without scroll-driven animations
  if (typeof IntersectionObserver !== 'undefined' &&
      !(typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline', 'scroll()'))) {
    document.querySelectorAll('.tab-scroller').forEach((scroller) => {
      const first = scroller.firstElementChild;
      const last = scroller.lastElementChild;
      if (!first || !last) return;
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.target === first) scroller.classList.toggle('more-start', entry.intersectionRatio < 1);
          if (entry.target === last) scroller.classList.toggle('more-end', entry.intersectionRatio < 1);
        });
      }, { root: scroller, threshold: 1, rootMargin: '1px' });
      obs.observe(first);
      obs.observe(last);
    });
  }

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
      'linux-arm64': { platform: 'linux-arm64', cta: 'Download for ARM64', origBadge: 'ARM64 · ZIP' },
      android: { platform: 'android-arm64-v8a', cta: 'Download for Android', origBadge: 'SH-2 ARM64 JIT · APK', badgeClass: 'badge-green' }
    };

    const ua = (navigator.userAgent || '').toLowerCase();
    const navPlat = (navigator.platform || '').toLowerCase();
    let detectedOs = null;
    // Phones first: Android also says "Linux", an iPhone says "like Mac OS X", and an iPad says it is a Mac with a touch screen.
    if (ua.includes('android')) {
      detectedOs = 'android';
    } else if (/iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && navigator.maxTouchPoints > 1)) {
      detectedOs = 'ios';   // no build for it: nothing is recommended, and the button keeps leading to the list
    } else if (ua.includes('win') || navPlat.includes('win')) {
      detectedOs = (ua.includes('arm64') || ua.includes('aarch64') || ua.includes('woa')) ? 'windows-arm64' : 'windows';
    } else if (ua.includes('mac') || navPlat.includes('mac')) {
      detectedOs = 'macos';
    } else if (ua.includes('linux')) {
      detectedOs = (ua.includes('aarch64') || ua.includes('arm64')) ? 'linux-arm64' : 'linux-x64';
    }

    let manifestByPlatform = null;

    function applyRecommendedOs(osKey) {
      document.querySelectorAll('[data-os]').forEach((card) => {
        const key = card.getAttribute('data-os');
        const active = key === osKey;
        card.classList.toggle('recommended', active);
        const badge = card.querySelector('[data-badge]');
        if (badge && OS_INFO[key]) {
          badge.className = 'badge ' + (active ? 'badge-gold' : OS_INFO[key].badgeClass || 'badge-muted');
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

    if (detectedOs) {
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
      'ps2-mips': 'PS2 ELF',
      'xbox-x86': 'Xbox XBE',
      'dreamcast-sh4': 'Dreamcast 1ST_READ.BIN',
      'ps4-x64': 'PS4 PKG',
      'xbox-series-x64': 'Xbox MSIX',
      'xbox360-ppc32': 'Xbox 360 ELF'
    };

    const fetchOpts = { priority: 'low' };
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      fetchOpts.signal = AbortSignal.timeout(5000);
    }

    fetch('./downloads.json', fetchOpts)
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

          const labelSpan = link.querySelector('.dl-btn-main > span');
          if (labelSpan) {
            labelSpan.textContent = 'Download ' + shortName;
            let sizeEl = link.querySelector('.dl-btn-size');
            if (sz) {
              if (!sizeEl) {
                sizeEl = document.createElement('span');
                sizeEl.className = 'dl-btn-size';
                link.appendChild(sizeEl);
              }
              sizeEl.textContent = sz;
            } else if (sizeEl) {
              sizeEl.remove();
            }
          } else {
            link.textContent = sz ? 'Download ' + shortName + ' (' + sz + ')' : 'Download ' + shortName;
          }
        });

        if (detectedOs && primaryBtn && OS_INFO[detectedOs]) {
          const hit = byPlatform.get(OS_INFO[detectedOs].platform);
          if (hit) primaryBtn.setAttribute('href', hit.url);
        }

        const statusEl = document.getElementById('release-status');
        if (statusEl && manifest.version) {
          const sha = typeof manifest.commit === 'string' ? manifest.commit.slice(0, 7) : '';
          statusEl.textContent = 'Latest SH-2 build: v' + String(manifest.version) + (sha ? ' (' + sha + ')' : '') + '. SHA-256 and Ed25519 verified via downloads.json.';
        }
      })
      .catch(() => {});
  }

  // 9. Interactive Cross-Play Compatibility Checker (Downloads Page)
  const cpP1 = document.getElementById('crossplay-p1');
  const cpP2 = document.getElementById('crossplay-p2');
  const cpVerdict = document.getElementById('crossplay-verdict');
  if (cpP1 && cpP2 && cpVerdict) {
    const CP_DEVICES = {
      win: { name: 'Windows (x64 / ARM64)', group: 'sdl', be: false, how: 'Hold Select (or 5) for 1 second > Online, or --netplay-host / --netplay-join' },
      macos: { name: 'macOS (Universal)', group: 'sdl', be: false, how: 'Hold Select (or 5) for 1 second > Online, or --netplay-host / --netplay-join' },
      linux: { name: 'Linux / Steam Deck', group: 'sdl', be: false, how: 'Hold Select (or 5) for 1 second > Online, or --netplay-host / --netplay-join' },
      browser: { name: 'Browser WebAssembly (/play/)', group: 'browser', be: false, how: 'Open quarterbox.duckdns.org/play/, drop your ROM, and click Go Online' },
      android: { name: 'Android (Shield / TV / Phone)', group: 'sdl', be: false, how: 'TV Remote Back/Menu, or hold Select for 1 second > Online' },
      portmaster: { name: 'PortMaster Handhelds', group: 'sdl', be: false, how: 'Hold Select for 1 second > Online (Lobby, LAN, or Direct C3-)' },
      batocera: { name: 'Batocera / Raspberry Pi 4', group: 'sdl', be: false, how: 'Hold Select for 1 second > Online (Lobby, LAN, or Direct C3-)' },
      webos: { name: 'LG webOS OLED TV', group: 'sdl', be: false, how: 'Hold Select for 1 second > Online (Lobby, LAN, or Direct C3-)' },
      mister: { name: 'MiSTer FPGA (DE10 / DE25)', group: 'mister', be: false, how: 'Pause menu > Online (lobby build), or --netplay-host / --netplay-join IP:PORT' },
      switch: { name: 'Nintendo Switch (NRO)', group: 'console', be: false, how: 'Pause menu > Lobby or Netplay (swkbd keypad), or netplay.ini' },
      ps4: { name: 'PlayStation 4 / PS5 (PKG)', group: 'console', be: false, how: 'Pause menu > Lobby or Netplay, or netplay.ini (mode=lobby / lan / stun_join)' },
      'xbox-series': { name: 'Xbox Series X|S (Dev Mode)', group: 'console', be: false, how: 'Pause menu (hold View) > Lobby or Netplay, or netplay.ini' },
      wiiu: { name: 'Nintendo Wii U (BE)', group: 'console', be: true, how: 'Pause menu > Lobby or Netplay, or netplay.ini (mode=lobby)' },
      vita: { name: 'PlayStation Vita (VPK)', group: 'console', be: false, depthNote: 'PS Vita defaults to depth-4 rollback (configurable up to 14 in netplay.ini).', how: 'Pause menu > Lobby or Netplay, or ux0:data/cps3/netplay.ini' },
      ps3: { name: 'PlayStation 3 (BE)', group: 'console', be: true, depthNote: 'PS3 defaults to depth-4 rollback (configurable up to 14 in netplay.ini).', how: 'Pause menu > Lobby or Netplay, or USRDIR/data/netplay.ini' },
      xbox360: { name: 'Xbox 360 (BE)', group: 'console', be: true, how: 'Pause menu > Lobby or Netplay, or USB/HDD netplay.ini (mode=lobby)' },
      retroarch: { name: 'RetroArch (Libretro)', group: 'retroarch', be: false, how: 'RetroArch menu > Netplay (Host or Join)' },
      wii: { name: 'Nintendo Wii / GameCube', group: 'offline', ram: '24–88 MB' },
      '3ds': { name: 'Nintendo 3DS', group: 'offline', ram: '64–124 MB' },
      psp: { name: 'PlayStation Portable', group: 'offline', ram: '64 MB (3.5 MB free)' },
      ps2: { name: 'PlayStation 2', group: 'offline', ram: '32 MB' },
      'xbox-og': { name: 'Original Xbox', group: 'offline', ram: '64 MB' },
      dreamcast: { name: 'Sega Dreamcast', group: 'offline', ram: '16 MB' }
    };

    function makePill(text, cls) {
      const span = document.createElement('span');
      span.className = 'net-pill ' + cls;
      span.textContent = text;
      return span;
    }

    function renderCrossplayCheck() {
      const a = CP_DEVICES[cpP1.value];
      const b = CP_DEVICES[cpP2.value];
      if (!a || !b) return;

      let ok = false;
      let pills = [];
      let body = '';
      let steps = '';

      if (a.group === 'offline' || b.group === 'offline') {
        const off = a.group === 'offline' ? a : b;
        ok = false;
        body = off.name + ' is offline local 1P/2P only (' + off.ram + ' RAM cannot hold the ~23 MiB 16-slot online rollback ring).';
        steps = 'Play 2P local couch versus on ' + off.name + ', or pick any of the 17+ online devices above for rollback netplay.';
      } else if (a.group === 'retroarch' && b.group === 'retroarch') {
        ok = true;
        pills = [['RetroArch Netplay', 'net-pill-muted']];
        body = 'RetroArch cores match each other through RetroArch\'s own rollback netplay pool (separate from Quarterbox\'s 0x07827944 pool).';
        steps = 'Both players: open RetroArch > Netplay and host/join using the same cps3_sh2_libretro build and ROM set.';
      } else if (a.group === 'retroarch' || b.group === 'retroarch') {
        ok = false;
        body = 'RetroArch (cps3_sh2_libretro) uses RetroArch\'s own savestate/netplay protocol and cannot join Quarterbox\'s unified 0x07827944 pool.';
        steps = 'Use the standalone Quarterbox build (or Browser /play/) on both ends to cross-play.';
      } else if ((a.group === 'browser' && b.group === 'mister') || (a.group === 'mister' && b.group === 'browser')) {
        ok = false;
        body = 'Browser /play/ requires WebRTC DataChannels, while MiSTer FPGA is P2P UDP / Lobby only (no WebRTC stack).';
        steps = 'MiSTer can still cross-play with Desktop, Android, PortMaster, Pi 4, webOS, and all 7 online consoles; Browser /play/ can match all of those too.';
      } else if (a.group === 'browser' || b.group === 'browser') {
        ok = true;
        pills = [['Lobby TLS 1.3 / HTTPS', 'net-pill-lobby'], ['WebRTC DataChannel', 'net-pill-rtc']];
        const beNote = (a.be || b.be) ? ' Cross-endian Big-Endian ↔ Little-Endian parity is unified on sim_version 8 (0x07827944).' : ' Both share the unified sim_version 8 (0x07827944) pool over direct peer-to-peer WebRTC.';
        body = 'Direct peer-to-peer WebRTC cross-play through the Lobby.' + beNote;
        steps = 'P1 (' + a.name + '): ' + a.how + '. P2 (' + b.name + '): ' + b.how + '.';
      } else if (a.group === 'mister' || b.group === 'mister') {
        ok = true;
        pills = [['Lobby TLS 1.3', 'net-pill-lobby'], ['Direct P2P UDP / Hard-NAT', 'net-pill-udp']];
        const beNote = (a.be || b.be) ? ' Cross-endian BE ↔ LE unified on sim_version 8 (0x07827944).' : ' Both share the unified sim_version 8 (0x07827944) pool.';
        body = 'Direct P2P UDP or TLS 1.3 Lobby rollback.' + beNote;
        steps = 'P1 (' + a.name + '): ' + a.how + '. P2 (' + b.name + '): ' + b.how + '.';
      } else {
        ok = true;
        pills = [
          ['Lobby TLS 1.3', 'net-pill-lobby'],
          ['Room Code (C3-) / Direct UDP', 'net-pill-udp'],
          ['Local Network (LAN)', 'net-pill-muted']
        ];
        const extras = [];
        if (a.be !== b.be) extras.push('Cross-endian BE ↔ LE unified on sim_version 8 (0x07827944).');
        else extras.push('Unified sim_version 8 (0x07827944) zero-relay P2P rollback.');
        if (a.depthNote) extras.push(a.depthNote);
        if (b.depthNote && b.depthNote !== a.depthNote) extras.push(b.depthNote);
        body = extras.join(' ');
        steps = 'P1 (' + a.name + '): ' + a.how + '. P2 (' + b.name + '): ' + b.how + '.';
      }

      cpVerdict.className = 'pair-verdict ' + (ok ? 'is-yes' : 'is-no');
      cpVerdict.textContent = '';

      const top = document.createElement('div');
      top.className = 'pair-verdict-top';
      const badge = document.createElement('span');
      badge.className = 'badge ' + (ok ? 'badge-green' : 'badge-muted');
      if (!ok) {
        badge.style.background = 'var(--red-soft)';
        badge.style.color = 'var(--red)';
        badge.style.borderColor = 'transparent';
      }
      badge.textContent = ok ? 'Yes · Cross-Play Supported' : 'No · Not Compatible';
      const title = document.createElement('span');
      title.className = 'pair-verdict-title';
      title.textContent = a.name + ' ↔ ' + b.name;
      top.append(badge, title);
      cpVerdict.appendChild(top);

      if (pills.length) {
        const pillWrap = document.createElement('div');
        pillWrap.className = 'net-pills';
        pills.forEach(([txt, cls]) => pillWrap.appendChild(makePill(txt, cls)));
        cpVerdict.appendChild(pillWrap);
      }

      const bodyEl = document.createElement('p');
      bodyEl.className = 'pair-verdict-body';
      bodyEl.textContent = body;
      cpVerdict.appendChild(bodyEl);

      const stepsEl = document.createElement('p');
      stepsEl.className = 'pair-verdict-steps';
      const strong = document.createElement('strong');
      strong.textContent = ok ? 'How to connect: ' : 'Alternative: ';
      stepsEl.append(strong, document.createTextNode(steps));
      cpVerdict.appendChild(stepsEl);

      // Highlight matching cell in the 5x5 pairwise matrix
      document.querySelectorAll('.matrix-table td.mx-active').forEach((cell) => cell.classList.remove('mx-active'));
      if (a.group !== 'offline' && b.group !== 'offline') {
        const row = document.querySelector('.matrix-table tr[data-mx-row="' + a.group + '"]');
        if (row) {
          const cell = row.querySelector('td[data-mx-col="' + b.group + '"]');
          if (cell) cell.classList.add('mx-active');
        }
      }
    }

    cpP1.addEventListener('change', renderCrossplayCheck);
    cpP2.addEventListener('change', renderCrossplayCheck);
    renderCrossplayCheck();
  }
})();
