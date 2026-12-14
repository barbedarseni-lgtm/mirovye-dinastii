(() => {
  'use strict';

  Object.values(window.DYNASTIES).forEach((dynasty) => {
    dynasty.members.forEach((person) => {
      const scholarship = window.NICKNAME_SCHOLARSHIP?.[person.id];
      if (!scholarship) return;
      person.nicknameNote = scholarship.note;
      person.nicknameSource = scholarship.source || '';
      person.nicknameSourceLabel = scholarship.sourceLabel || '';
      person.nicknamePrimarySource = scholarship.primary || '';
      person.nicknamePrimarySourceLabel = scholarship.primaryLabel || '';
      person.nicknamePrimarySourceNote = scholarship.primaryNote || '';
    });
  });

  const dynastyScreen = document.getElementById('dynastyScreen');
  const treeScreen = document.getElementById('treeScreen');
  const treeScroll = document.getElementById('treeScroll');
  const treeZoomStage = document.getElementById('treeZoomStage');
  const treeCanvas = document.getElementById('treeCanvas');
  const treeGenerations = document.getElementById('treeGenerations');
  const treeConnections = document.getElementById('treeConnections');
  const treeTableWrap = document.getElementById('treeTableWrap');
  const treeTableBody = document.getElementById('treeTableBody');
  const treeToolbar = document.getElementById('treeToolbar');
  const treeZoomControls = document.getElementById('treeZoomControls');
  const generationJump = document.getElementById('generationJump');
  const clearLineageBtn = document.getElementById('clearLineageBtn');
  const backButton = document.getElementById('backButton');
  const backButtonText = document.getElementById('backButtonText');
  const homeButton = document.getElementById('homeButton');
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const printButton = document.getElementById('printButton');
  const treePrintBtn = document.getElementById('treePrintBtn');
  const treeCompareBtn = document.getElementById('treeCompareBtn');
  const modal = document.getElementById('personModal');
  const modalDialog = document.getElementById('modalDialog');
  const modalClose = document.getElementById('modalClose');
  const readingProgressBar = document.getElementById('readingProgressBar');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const dynastyEntries = Object.values(window.DYNASTIES);
  const collectionIds = new Set(['vikings']);
  const dynastyCollections = dynastyEntries.filter((dynasty) => collectionIds.has(dynasty.id));
  const nestedDynastyIds = new Set(dynastyCollections.flatMap((dynasty) => dynasty.nestedDynastyIds || []));
  const actualDynasties = dynastyEntries.filter((dynasty) => !collectionIds.has(dynasty.id) && !nestedDynastyIds.has(dynasty.id));
  const collatorRu = new Intl.Collator('ru', { sensitivity: 'base' });

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function toRoman(num) {
    const map = [
      [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
      [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
      [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
    ];
    let n = num;
    let out = '';
    for (const [val, sym] of map) {
      while (n >= val) { out += sym; n -= val; }
    }
    return out;
  }

  function formatCenturyRoman(year) {
    const century = Math.floor((Math.abs(year) - 1) / 100) + 1;
    return year < 0 ? `${toRoman(century)} в. до н. э.` : `${toRoman(century)} в.`;
  }

  function formatYearShort(year) {
    if (year < 0) return `${Math.abs(year)} до н. э.`;
    if (year >= 2025) return 'н. в.';
    return `${year}`;
  }

  function dynastyMeta(id) {
    return window.DYNASTY_META?.[id] || {
      macroRegion: 'europe',
      epochs: ['late_middle'],
      status: 'extinct',
      startYear: 1000,
      endYear: 1500,
      capital: '—',
      coords: null,
      peak: 'Сведения представлены в карточках правителей.',
      reforms: 'Сведения представлены в биографиях правителей.',
      decline: 'Сведения представлены в биографиях последних правителей.',
      legacy: 'Сведения представлены в описании династии.'
    };
  }

  function collectionNestedDynasties(collection) {
    return (collection.nestedDynastyIds || []).map((id) => window.DYNASTIES[id]).filter(Boolean);
  }

  const yearValues = dynastyEntries.flatMap((dynasty) => dynasty.members.flatMap((person) => [person.born, person.died]
    .map((value) => {
      const text = String(value ?? '');
      const match = text.match(/(?:^|[^0-9])(\d{3,4})(?![0-9])/);
      if (!match) return null;
      const year = Number(match[1]);
      return /до\s+н\.?\s*э\.?/i.test(text) ? -year : year;
    })
    .filter((year) => year != null)));

  function updateHeroStats() {
    const minYear = Math.min(...yearValues);
    const maxYear = Math.max(...yearValues);
    const totalFigures = dynastyEntries.reduce((sum, dynasty) => sum + dynasty.members.length, 0);
    const totalNicknames = dynastyEntries.reduce(
      (sum, dynasty) => sum + dynasty.members.filter((person) => Boolean(person.nickname)).length,
      0
    );
    const spanText = `${formatCenturyRoman(minYear)} – ${formatCenturyRoman(maxYear)}`;
    const dynastyStatEl = document.getElementById('dynastyStat');
    const figureStatEl = document.getElementById('figureStat');
    const nicknameStatEl = document.getElementById('nicknameStat');
    const periodStatEl = document.getElementById('periodStat');
    const tocPeriodEl = document.getElementById('tocPeriodStat');
    if (dynastyStatEl) dynastyStatEl.textContent = String(actualDynasties.length);
    if (figureStatEl) figureStatEl.textContent = String(totalFigures);
    if (nicknameStatEl) nicknameStatEl.textContent = String(totalNicknames);
    if (periodStatEl) periodStatEl.textContent = spanText;
    if (tocPeriodEl) tocPeriodEl.textContent = spanText;
    const heroCount = document.getElementById('heroDynastyCountText');
    if (heroCount) heroCount.textContent = `${actualDynasties.length} династий и отдельная подборка викингов`;

    const calloutText = document.getElementById('collectionCalloutText');
    const vikings = window.DYNASTIES.vikings;
    if (calloutText && vikings) {
      const nested = collectionNestedDynasties(vikings);
      const total = vikings.members.length + nested.reduce((sum, dynasty) => sum + dynasty.members.length, 0);
      calloutText.innerHTML = `Отдельных людей: ${vikings.members.length} · вложенных династий: ${nested.length} · персоналий: ${total}. Всё это доступно в общем поиске династий и правителей<button type="button" class="footnote-ref" data-footnote="6" aria-label="Примечание 6">[6]</button>.`;
    }
  }

  let activeDynastyCard = null;
  let currentDynastyId = 'romanovs';
  let currentParentCollectionId = null;
  let lastFocusedElement = null;
  let drawFrame = 0;
  let currentZoom = 1;
  let currentTreeView = 'tree';
  let pinnedLineageId = null;
  let leafletMap = null;
  let leafletBaseLayer = null;
  let leafletLabelLayer = null;

  /* === Полоса прогресса чтения === */
  let progressRaf = 0;
  function updateReadingProgress() {
    progressRaf = 0;
    if (!readingProgressBar) return;
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    readingProgressBar.style.width = `${pct.toFixed(1)}%`;
  }
  function scheduleProgress() {
    if (!progressRaf) progressRaf = requestAnimationFrame(updateReadingProgress);
  }
  window.addEventListener('scroll', scheduleProgress, { passive: true });
  window.addEventListener('resize', scheduleProgress, { passive: true });

  /* === Тема (светлая архивная бумага / тёмный графит) === */
  function updateThemeControl() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    const labelText = isDark ? 'Светлая тема' : 'Тёмная тема';
    themeLabel.textContent = labelText;
    themeToggle.setAttribute('aria-label', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = isDark ? '#171918' : '#FAF7F2';
    updateMapTiles(isDark);
  }

  function toggleTheme() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    if (isDark) {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = 'dark';
    }
    try {
      localStorage.setItem('dynasties-theme', isDark ? 'light' : 'dark');
    } catch (_) { /* Работает без сохранения. */ }
    updateThemeControl();
    scheduleConnections();
  }

  /* === Sticky TOC + мобильное «Содержание» + Scroll-Spy === */
  const desktopTocList = document.getElementById('desktopTocList');
  const mobileTocTrigger = document.getElementById('mobileTocTrigger');
  const mobileTocPanel = document.getElementById('mobileTocPanel');
  const mobileTocCurrent = document.getElementById('mobileTocCurrent');
  let tocObserver = null;
  let tocItems = [];

  function setActiveToc(id) {
    if (!id) return;
    let activeLabel = '';
    desktopTocList?.querySelectorAll('a').forEach((link) => {
      const match = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', match);
      if (match) activeLabel = link.textContent.trim();
    });
    mobileTocPanel?.querySelectorAll('a').forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
    if (activeLabel && mobileTocCurrent) mobileTocCurrent.textContent = activeLabel;
  }

  function rebuildToc() {
    if (!desktopTocList || !mobileTocPanel) return;
    if (tocObserver) tocObserver.disconnect();
    desktopTocList.replaceChildren();
    mobileTocPanel.replaceChildren();

    const isTree = !treeScreen.hidden;
    const selector = isTree ? '#treeScreen [data-tree-toc]' : '#dynastyScreen [data-toc-label]';
    const attr = isTree ? 'treeToc' : 'tocLabel';
    tocItems = [...document.querySelectorAll(selector)].filter((el) => !el.hidden);

    tocItems.forEach((section) => {
      const label = section.dataset[attr];
      const id = section.id;
      if (!id || !label) return;

      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'toc-link';
      a.href = `#${id}`;
      a.textContent = label;
      li.appendChild(a);
      desktopTocList.appendChild(li);

      const mobileLink = document.createElement('a');
      mobileLink.href = `#${id}`;
      mobileLink.textContent = label;
      mobileLink.addEventListener('click', () => {
        mobileTocPanel.hidden = true;
        mobileTocTrigger?.setAttribute('aria-expanded', 'false');
      });
      mobileTocPanel.appendChild(mobileLink);
    });

    if (tocItems[0]) setActiveToc(tocItems[0].id);

    if ('IntersectionObserver' in window && tocItems.length) {
      tocObserver = new IntersectionObserver((entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveToc(visible[0].target.id);
      }, { rootMargin: '-84px 0px -65% 0px', threshold: 0 });
      tocItems.forEach((section) => tocObserver.observe(section));
    }
  }

  mobileTocTrigger?.addEventListener('click', () => {
    const expanded = mobileTocTrigger.getAttribute('aria-expanded') === 'true';
    mobileTocTrigger.setAttribute('aria-expanded', String(!expanded));
    mobileTocPanel.hidden = expanded;
  });

  /* === Всплывающие поповеры для сносок [1]–[6] и терминов глоссария === */
  const popover = document.getElementById('scholarlyPopover');
  const popoverType = document.getElementById('popoverType');
  const popoverTitle = document.getElementById('popoverTitle');
  const popoverBody = document.getElementById('popoverBody');
  const popoverLink = document.getElementById('popoverLink');
  const popoverClose = document.getElementById('popoverClose');
  let activePopoverTrigger = null;

  function closePopover(restoreFocus = false) {
    if (!popover || popover.hidden) return;
    popover.hidden = true;
    if (activePopoverTrigger) {
      activePopoverTrigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) activePopoverTrigger.focus();
      activePopoverTrigger = null;
    }
  }

  function openPopover(trigger, payload) {
    if (!popover) return;
    if (activePopoverTrigger === trigger && !popover.hidden) {
      closePopover();
      return;
    }
    if (activePopoverTrigger) activePopoverTrigger.setAttribute('aria-expanded', 'false');
    activePopoverTrigger = trigger;
    trigger.setAttribute('aria-expanded', 'true');

    popoverType.textContent = payload.type;
    popoverTitle.textContent = payload.title;
    popoverBody.textContent = payload.body;
    if (payload.url && payload.urlLabel) {
      popoverLink.href = payload.url;
      popoverLink.textContent = payload.urlLabel;
      popoverLink.hidden = false;
    } else {
      popoverLink.hidden = true;
      popoverLink.removeAttribute('href');
    }

    popover.hidden = false;
    const rect = trigger.getBoundingClientRect();
    const popRect = popover.getBoundingClientRect();
    const pad = 12;
    let left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(pad, Math.min(window.innerWidth - popRect.width - pad, left));
    let top = rect.bottom + 8;
    if (top + popRect.height > window.innerHeight - pad) {
      top = Math.max(pad, rect.top - popRect.height - 8);
    }
    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  }

  popoverClose?.addEventListener('click', () => closePopover(true));

  function populateApparatus() {
    const footnotesList = document.getElementById('footnotesList');
    const glossaryGrid = document.getElementById('glossaryGrid');
    if (footnotesList && window.EDITORIAL_FOOTNOTES) {
      footnotesList.replaceChildren();
      Object.entries(window.EDITORIAL_FOOTNOTES).forEach(([num, item]) => {
        const li = document.createElement('li');
        li.id = `fn-${num}`;
        const n = document.createElement('span');
        n.className = 'footnotes-list__num';
        n.textContent = `[${num}]`;
        const box = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = `${item.title}. `;
        box.append(strong, document.createTextNode(item.body));
        if (item.sourceUrl && item.sourceLabel) {
          const link = document.createElement('a');
          link.href = item.sourceUrl;
          link.textContent = ` ${item.sourceLabel}`;
          if (item.sourceUrl.startsWith('http')) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          box.append(document.createTextNode(' '), link);
        }
        li.append(n, box);
        footnotesList.appendChild(li);
      });
    }
    if (glossaryGrid && window.EDITORIAL_GLOSSARY) {
      glossaryGrid.replaceChildren();
      Object.entries(window.EDITORIAL_GLOSSARY).forEach(([key, item]) => {
        const card = document.createElement('div');
        card.className = 'glossary-card';
        card.id = `term-${key}`;
        const dt = document.createElement('dt');
        dt.textContent = item.term;
        const dd = document.createElement('dd');
        dd.textContent = item.definition;
        card.append(dt, dd);
        glossaryGrid.appendChild(card);
      });
    }
  }

  /* === Синхронизированная интерактивная лента времени (JS/JSON) === */
  function setupTimeline() {
    const regionFilterRoot = document.getElementById('timelineRegionFilter');
    const canvas = document.getElementById('timelineCanvas');
    const inspector = document.getElementById('timelineInspector');
    const inspectorActions = document.getElementById('timelineInspectorActions');
    const scaleButtons = [...document.querySelectorAll('[data-timeline-scale]')];
    if (!regionFilterRoot || !canvas) return;

    const MIN_YEAR = -600;
    const MAX_YEAR = 2026;
    const SPAN = MAX_YEAR - MIN_YEAR;
    let activeRegion = 'all';
    let scale = 1;
    let selectedId = 'romanovs';

    const regionKeys = Object.keys(window.MACRO_REGIONS || {});
    function renderRegionButtons() {
      regionFilterRoot.replaceChildren();
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'filter-pill';
      allBtn.textContent = 'Все регионы';
      allBtn.setAttribute('aria-pressed', String(activeRegion === 'all'));
      allBtn.addEventListener('click', () => { activeRegion = 'all'; renderRegionButtons(); renderTimeline(); });
      regionFilterRoot.appendChild(allBtn);

      regionKeys.forEach((key) => {
        const info = window.MACRO_REGIONS[key];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-pill';
        btn.setAttribute('aria-pressed', String(activeRegion === key));
        const dot = document.createElement('span');
        dot.className = 'region-dot';
        dot.style.background = info.color;
        btn.append(dot, document.createTextNode(info.short));
        btn.addEventListener('click', () => { activeRegion = key; renderRegionButtons(); renderTimeline(); });
        regionFilterRoot.appendChild(btn);
      });
    }

    function updateInspector(dynastyId) {
      const dynasty = window.DYNASTIES[dynastyId];
      if (!dynasty || !inspector) return;
      selectedId = dynastyId;
      const meta = dynastyMeta(dynastyId);
      const regionInfo = window.MACRO_REGIONS?.[meta.macroRegion];
      const nicks = dynasty.members.filter((m) => m.nickname).length;
      const statusLabel = meta.status === 'ruling' ? 'Правящая династия' : 'Историческая династия';
      const infoBox = inspector.querySelector('.timeline-inspector__info');
      infoBox.innerHTML = `
        <div class="timeline-inspector__title">${dynasty.name}</div>
        <div class="timeline-inspector__meta">${dynasty.period} · ${meta.capital} · ${regionInfo?.label || dynasty.country} · ${statusLabel} · ${dynasty.members.length} персоналий (${nicks} с прозвищами)</div>
      `;
      inspectorActions.replaceChildren();
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'header-btn header-btn--primary';
      openBtn.textContent = 'Открыть древо';
      openBtn.addEventListener('click', () => showTree(dynastyId));

      const cmpBtn = document.createElement('button');
      cmpBtn.type = 'button';
      cmpBtn.className = 'header-btn';
      cmpBtn.textContent = 'В сравнение';
      cmpBtn.addEventListener('click', () => openInCompare(dynastyId));

      inspectorActions.append(openBtn, cmpBtn);
      canvas.querySelectorAll('.timeline-bar').forEach((bar) => {
        bar.classList.toggle('is-selected', bar.dataset.timelineId === dynastyId);
      });
    }

    function yearToPct(year) {
      return ((Math.max(MIN_YEAR, Math.min(MAX_YEAR, year)) - MIN_YEAR) / SPAN) * 100;
    }

    function renderTimeline() {
      canvas.replaceChildren();
      canvas.style.minWidth = `${Math.round(1260 * scale)}px`;

      // Полосы эпох
      const erasBar = document.createElement('div');
      erasBar.className = 'timeline-eras';
      (window.EPOCH_DEFINITIONS || []).forEach((era) => {
        const left = yearToPct(era.start);
        const right = yearToPct(era.end);
        const cell = document.createElement('div');
        cell.className = 'timeline-era';
        cell.style.width = `${(right - left).toFixed(4)}%`;
        cell.innerHTML = `<div class="timeline-era__name">${era.label}</div><div class="timeline-era__range">${era.range}</div>`;
        erasBar.appendChild(cell);
      });
      canvas.appendChild(erasBar);

      // Отметки веков
      const ticksBar = document.createElement('div');
      ticksBar.className = 'timeline-ticks';
      const ticks = [-500, -250, 0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000];
      ticks.forEach((yr) => {
        const tick = document.createElement('span');
        tick.className = 'timeline-tick';
        tick.style.left = `${yearToPct(yr).toFixed(3)}%`;
        tick.textContent = yr < 0 ? `${Math.abs(yr)} до н. э.` : yr === 0 ? '1 г. н. э.' : `${yr}`;
        ticksBar.appendChild(tick);
      });
      canvas.appendChild(ticksBar);

      // Полосы по макрорегионам
      const lanesWrap = document.createElement('div');
      lanesWrap.className = 'timeline-lanes';
      const visibleRegions = activeRegion === 'all' ? regionKeys : [activeRegion];

      visibleRegions.forEach((rKey) => {
        const regionInfo = window.MACRO_REGIONS[rKey];
        const items = actualDynasties
          .filter((d) => dynastyMeta(d.id).macroRegion === rKey)
          .sort((a, b) => dynastyMeta(a.id).startYear - dynastyMeta(b.id).startYear);
        if (!items.length) return;

        const lane = document.createElement('div');
        lane.className = 'timeline-lane';
        const header = document.createElement('div');
        header.className = 'timeline-lane__header';
        const dot = document.createElement('span');
        dot.className = 'region-dot';
        dot.style.background = regionInfo.color;
        const count = document.createElement('span');
        count.className = 'timeline-lane__count';
        count.textContent = `(${items.length})`;
        header.append(dot, document.createTextNode(regionInfo.label), count);

        // Размещение без перекрытий (greedy interval packing)
        const trackEnds = [];
        const placed = items.map((dynasty) => {
          const meta = dynastyMeta(dynasty.id);
          const leftPct = yearToPct(meta.startYear);
          const rawWidthPct = yearToPct(meta.endYear) - leftPct;
          const minWidthPct = Math.max(6.4 / scale, 2.8);
          const widthPct = Math.max(rawWidthPct, minWidthPct);
          const effectiveEnd = leftPct + widthPct + (0.5 / scale);
          let track = trackEnds.findIndex((end) => end <= leftPct);
          if (track === -1) {
            track = trackEnds.length;
            trackEnds.push(effectiveEnd);
          } else {
            trackEnds[track] = effectiveEnd;
          }
          return { dynasty, meta, leftPct, widthPct, track };
        });

        const tracks = document.createElement('div');
        tracks.className = 'timeline-lane__tracks';
        const rowHeight = 31;
        tracks.style.height = `${Math.max(1, trackEnds.length) * rowHeight}px`;

        placed.forEach(({ dynasty, meta, leftPct, widthPct, track }) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `timeline-bar${meta.status === 'ruling' ? ' timeline-bar--ruling' : ''}${selectedId === dynasty.id ? ' is-selected' : ''}`;
          btn.dataset.timelineId = dynasty.id;
          btn.style.left = `${leftPct.toFixed(3)}%`;
          btn.style.width = `${Math.min(100 - leftPct, widthPct).toFixed(3)}%`;
          btn.style.top = `${track * rowHeight}px`;
          btn.style.backgroundColor = regionInfo.color;
          btn.title = `${dynasty.name} (${dynasty.period}) — ${meta.capital}`;
          btn.setAttribute('aria-label', `${dynasty.name}, ${dynasty.period}, ${meta.capital}`);
          btn.textContent = dynasty.name;
          btn.addEventListener('mouseenter', () => updateInspector(dynasty.id));
          btn.addEventListener('focus', () => updateInspector(dynasty.id));
          btn.addEventListener('click', () => updateInspector(dynasty.id));
          btn.addEventListener('dblclick', () => showTree(dynasty.id));
          tracks.appendChild(btn);
        });

        lane.append(header, tracks);
        lanesWrap.appendChild(lane);
      });

      canvas.appendChild(lanesWrap);
    }

    scaleButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        scale = Number(btn.dataset.timelineScale) || 1;
        scaleButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === btn)));
        renderTimeline();
      });
    });

    renderRegionButtons();
    renderTimeline();
    updateInspector('romanovs');
  }

  /* === Географическая карта Leaflet === */
  function updateMapTiles(isDark) {
    if (!leafletMap || !window.L) return;
    if (leafletBaseLayer) leafletMap.removeLayer(leafletBaseLayer);
    if (leafletLabelLayer) leafletMap.removeLayer(leafletLabelLayer);
    const baseUrl = isDark
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    const refUrl = isDark
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
    leafletBaseLayer = window.L.tileLayer(baseUrl, {
      attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap',
      maxZoom: 16
    }).addTo(leafletMap);
    leafletLabelLayer = window.L.tileLayer(refUrl, {
      maxZoom: 16,
      opacity: 0.72,
      pane: 'overlayPane'
    }).addTo(leafletMap);
  }

  function setupMap() {
    const container = document.getElementById('dynastyMap');
    const epochFilterRoot = document.getElementById('mapEpochFilter');
    const legendRoot = document.getElementById('mapLegend');
    const statusText = document.getElementById('mapStatusText');
    const keyboardList = document.getElementById('mapKeyboardList');
    const resetBtn = document.getElementById('mapResetBtn');
    if (!container || !epochFilterRoot) return;

    let activeEpoch = 'all';
    const markersById = new Map();
    let markersLayer = null;

    // Легенда макрорегионов
    if (legendRoot && window.MACRO_REGIONS) {
      legendRoot.replaceChildren();
      Object.values(window.MACRO_REGIONS).forEach((info) => {
        const span = document.createElement('span');
        span.className = 'map-legend__item';
        const dot = document.createElement('span');
        dot.className = 'region-dot';
        dot.style.background = info.color;
        span.append(dot, document.createTextNode(info.short));
        legendRoot.appendChild(span);
      });
    }

    function renderEpochPills() {
      epochFilterRoot.replaceChildren();
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'filter-pill';
      allBtn.textContent = 'Все эпохи';
      allBtn.setAttribute('aria-pressed', String(activeEpoch === 'all'));
      allBtn.addEventListener('click', () => { activeEpoch = 'all'; renderEpochPills(); renderMarkers(); });
      epochFilterRoot.appendChild(allBtn);

      (window.EPOCH_DEFINITIONS || []).forEach((era) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-pill';
        btn.textContent = era.label;
        btn.setAttribute('aria-pressed', String(activeEpoch === era.id));
        btn.addEventListener('click', () => { activeEpoch = era.id; renderEpochPills(); renderMarkers(); });
        epochFilterRoot.appendChild(btn);
      });
    }

    if (window.L) {
      leafletMap = window.L.map(container, {
        center: [43, 35],
        zoom: 3,
        minZoom: 2,
        maxZoom: 12,
        scrollWheelZoom: false,
        keyboard: true
      });
      leafletMap.attributionControl?.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a>');
      updateMapTiles(document.documentElement.dataset.theme === 'dark');
      markersLayer = window.L.layerGroup().addTo(leafletMap);
    } else {
      container.innerHTML = '<div style="padding:32px;color:var(--text-muted);text-align:center;">Интерактивная карта Leaflet недоступна в офлайн-режиме. Используйте указатель столиц ниже для перехода к любой династии.</div>';
    }

    function renderMarkers() {
      markersById.clear();
      if (markersLayer) markersLayer.clearLayers();
      if (keyboardList) keyboardList.replaceChildren();

      const filtered = actualDynasties
        .filter((d) => {
          const meta = dynastyMeta(d.id);
          if (!meta.coords) return false;
          if (activeEpoch === 'all') return true;
          return meta.epochs.includes(activeEpoch);
        })
        .sort((a, b) => collatorRu.compare(a.name, b.name));

      // Лёгкое разведение совпадающих столиц по микро-окружности
      const coordBuckets = new Map();
      filtered.forEach((d) => {
        const meta = dynastyMeta(d.id);
        const key = `${Math.round(meta.coords[0] * 4)}:${Math.round(meta.coords[1] * 4)}`;
        if (!coordBuckets.has(key)) coordBuckets.set(key, []);
        coordBuckets.get(key).push(d.id);
      });

      filtered.forEach((dynasty) => {
        const meta = dynastyMeta(dynasty.id);
        const regionInfo = window.MACRO_REGIONS?.[meta.macroRegion];
        const key = `${Math.round(meta.coords[0] * 4)}:${Math.round(meta.coords[1] * 4)}`;
        const bucket = coordBuckets.get(key) || [dynasty.id];
        const idx = bucket.indexOf(dynasty.id);
        let lat = meta.coords[0];
        let lng = meta.coords[1];
        if (bucket.length > 1) {
          const angle = (idx / bucket.length) * Math.PI * 2;
          const radius = 0.42;
          lat += Math.sin(angle) * radius;
          lng += Math.cos(angle) * radius * 1.3;
        }

        if (leafletMap && markersLayer && window.L) {
          const marker = window.L.circleMarker([lat, lng], {
            radius: meta.status === 'ruling' ? 8 : 6.5,
            fillColor: regionInfo?.color || '#7A1F2B',
            color: '#FAF7F2',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9
          });

          const popupEl = document.createElement('div');
          popupEl.className = 'map-popup';
          popupEl.innerHTML = `
            <div class="map-popup__title">${dynasty.name}</div>
            <div class="map-popup__meta">${dynasty.period} · ${meta.capital}</div>
            <div class="map-popup__desc">${meta.peak}</div>
          `;
          const actions = document.createElement('div');
          actions.className = 'map-popup__actions';
          const openBtn = document.createElement('button');
          openBtn.type = 'button';
          openBtn.className = 'map-popup__btn';
          openBtn.textContent = 'Открыть древо';
          openBtn.addEventListener('click', () => showTree(dynasty.id));
          const cmpBtn = document.createElement('button');
          cmpBtn.type = 'button';
          cmpBtn.className = 'map-popup__btn map-popup__btn--ghost';
          cmpBtn.textContent = 'Сравнить';
          cmpBtn.addEventListener('click', () => openInCompare(dynasty.id));
          actions.append(openBtn, cmpBtn);
          popupEl.appendChild(actions);

          marker.bindPopup(popupEl, { maxWidth: 280 });
          marker.bindTooltip(`${dynasty.name} (${dynasty.period})`, { direction: 'top', offset: [0, -6] });
          marker.addTo(markersLayer);
          markersById.set(dynasty.id, { marker, lat, lng });
        }

        if (keyboardList) {
          const kBtn = document.createElement('button');
          kBtn.type = 'button';
          kBtn.className = 'map-keyboard-btn';
          kBtn.textContent = `${dynasty.name} (${meta.capital.split(',')[0]})`;
          kBtn.addEventListener('click', () => {
            const entry = markersById.get(dynasty.id);
            if (entry && leafletMap) {
              leafletMap.setView([entry.lat, entry.lng], 6, { animate: !reducedMotion.matches });
              entry.marker.openPopup();
            } else {
              showTree(dynasty.id);
            }
          });
          keyboardList.appendChild(kBtn);
        }
      });

      if (statusText) {
        statusText.textContent = `Отображено центров династий: ${filtered.length}`;
      }
    }

    resetBtn?.addEventListener('click', () => {
      activeEpoch = 'all';
      renderEpochPills();
      renderMarkers();
      leafletMap?.setView([43, 35], 3, { animate: !reducedMotion.matches });
    });

    renderEpochPills();
    renderMarkers();
  }

  /* === Блок «Сравнить две династии» === */
  const compareSelectA = document.getElementById('compareSelectA');
  const compareSelectB = document.getElementById('compareSelectB');
  const compareSwapBtn = document.getElementById('compareSwapBtn');
  const comparePresetsRoot = document.getElementById('comparePresets');
  const compareHeadA = document.getElementById('compareHeadA');
  const compareHeadB = document.getElementById('compareHeadB');
  const compareBody = document.getElementById('compareBody');

  function formatDuration(meta) {
    const span = Math.max(1, meta.endYear - meta.startYear);
    return meta.status === 'ruling' ? `более ${span} лет (правит по сей день)` : `ок. ${span} лет`;
  }

  function renderComparison() {
    if (!compareSelectA || !compareSelectB || !compareBody) return;
    const dA = window.DYNASTIES[compareSelectA.value];
    const dB = window.DYNASTIES[compareSelectB.value];
    if (!dA || !dB) return;

    const mA = dynastyMeta(dA.id);
    const mB = dynastyMeta(dB.id);
    const stats = (d) => {
      const gens = new Set(d.members.map((p) => p.generation)).size;
      const nicks = d.members.filter((p) => p.nickname);
      const pct = d.members.length ? Math.round((nicks.length / d.members.length) * 100) : 0;
      return { total: d.members.length, gens, nicks, pct };
    };
    const sA = stats(dA);
    const sB = stats(dB);

    compareHeadA.innerHTML = `<div class="compare-col-title">${dA.name}</div><div class="compare-col-sub">${dA.period} · ${dA.country}</div>`;
    compareHeadB.innerHTML = `<div class="compare-col-title">${dB.name}</div><div class="compare-col-sub">${dB.period} · ${dB.country}</div>`;

    const rows = [
      { label: 'Период и протяжённость', a: `${dA.period} (${formatDuration(mA)})`, b: `${dB.period} (${formatDuration(mB)})` },
      { label: 'Регион и столица', a: `${window.MACRO_REGIONS?.[mA.macroRegion]?.label || dA.country}. Центр: ${mA.capital}`, b: `${window.MACRO_REGIONS?.[mB.macroRegion]?.label || dB.country}. Центр: ${mB.capital}` },
      { label: 'Статус', a: mA.status === 'ruling' ? 'Правящая династия' : 'Угасшая / утратившая престол', b: mB.status === 'ruling' ? 'Правящая династия' : 'Угасшая / утратившая престол' },
      { label: 'Объём родословной', a: `${sA.total} персоналий, ${sA.gens} поколений, ${sA.nicks.length} с прозвищами (${sA.pct}%)`, b: `${sB.total} персоналий, ${sB.gens} поколений, ${sB.nicks.length} с прозвищами (${sB.pct}%)` },
      { label: 'Пик могущества', a: mA.peak, b: mB.peak },
      { label: 'Реформы и институты', a: mA.reforms, b: mB.reforms },
      { label: 'Причины упадка / трансформации', a: mA.decline, b: mB.decline },
      { label: 'Историческое наследие', a: mA.legacy, b: mB.legacy }
    ];

    compareBody.replaceChildren();
    rows.forEach((row) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = row.label;
      const tdA = document.createElement('td');
      tdA.textContent = row.a;
      const tdB = document.createElement('td');
      tdB.textContent = row.b;
      tr.append(th, tdA, tdB);
      compareBody.appendChild(tr);
    });

    // Строка ключевых правителей с прозвищами
    const nickRow = document.createElement('tr');
    const nickTh = document.createElement('th');
    nickTh.scope = 'row';
    nickTh.textContent = 'Характерные прозвища';
    const buildNickCell = (dynasty, list) => {
      const td = document.createElement('td');
      if (!list.length) {
        td.textContent = 'В проверенных источниках для этой линии устоявшиеся прозвища не зафиксированы.';
        return td;
      }
      const wrap = document.createElement('div');
      wrap.className = 'compare-nick-chips';
      list.slice(0, 5).forEach((person) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'compare-nick-chip';
        chip.textContent = `${person.name} «${person.nickname}»`;
        chip.addEventListener('click', () => {
          showTree(dynasty.id);
          const node = treeGenerations.querySelector(`[data-person-id="${person.id}"]`);
          openPerson(person.id, node);
        });
        wrap.appendChild(chip);
      });
      td.appendChild(wrap);
      return td;
    };
    nickRow.append(nickTh, buildNickCell(dA, sA.nicks), buildNickCell(dB, sB.nicks));
    compareBody.appendChild(nickRow);

    // Кнопки перехода к древу
    const actionRow = document.createElement('tr');
    actionRow.className = 'no-print';
    const actionTh = document.createElement('th');
    actionTh.scope = 'row';
    actionTh.textContent = 'Родословное древо';
    const makeActionTd = (dynasty) => {
      const td = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'header-btn';
      btn.textContent = `Открыть древо: ${dynasty.name}`;
      btn.addEventListener('click', () => showTree(dynasty.id));
      td.appendChild(btn);
      return td;
    };
    actionRow.append(actionTh, makeActionTd(dA), makeActionTd(dB));
    compareBody.appendChild(actionRow);
  }

  function setupCompare() {
    if (!compareSelectA || !compareSelectB) return;
    const sorted = [...actualDynasties].sort((a, b) => collatorRu.compare(a.name, b.name));
    [compareSelectA, compareSelectB].forEach((sel) => {
      sel.replaceChildren();
      sorted.forEach((d) => {
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = `${d.name} (${d.period})`;
        sel.appendChild(opt);
      });
    });
    compareSelectA.value = 'romanovs';
    compareSelectB.value = 'habsburgs';

    compareSelectA.addEventListener('change', renderComparison);
    compareSelectB.addEventListener('change', renderComparison);
    compareSwapBtn?.addEventListener('click', () => {
      const tmp = compareSelectA.value;
      compareSelectA.value = compareSelectB.value;
      compareSelectB.value = tmp;
      renderComparison();
    });

    if (comparePresetsRoot && window.COMPARE_PRESETS) {
      window.COMPARE_PRESETS.forEach((preset) => {
        if (!window.DYNASTIES[preset.a] || !window.DYNASTIES[preset.b]) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-pill';
        btn.textContent = preset.label;
        btn.addEventListener('click', () => {
          compareSelectA.value = preset.a;
          compareSelectB.value = preset.b;
          renderComparison();
        });
        comparePresetsRoot.appendChild(btn);
      });
    }

    renderComparison();
  }

  function openInCompare(dynastyId) {
    if (!window.DYNASTIES[dynastyId] || collectionIds.has(dynastyId) || nestedDynastyIds.has(dynastyId)) return;
    if (!treeScreen.hidden) showDynasties(false);
    if (compareSelectA && compareSelectB) {
      if (compareSelectB.value === dynastyId) {
        compareSelectB.value = compareSelectA.value;
      }
      compareSelectA.value = dynastyId;
      renderComparison();
    }
    const sec = document.getElementById('sec-compare');
    sec?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }

  /* === Рендер карточек персон и генеалогического древа === */
  function portraitImage(person, isModal = false) {
    const image = document.createElement('img');
    image.src = person.photo;
    image.className = 'person__photo';
    image.alt = isModal ? `Историческое изображение: ${person.name}` : '';
    image.loading = isModal ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.draggable = false;
    return image;
  }

  function personButton(person) {
    const button = document.createElement('button');
    const nicknameText = person.nickname ? `«${person.nickname}»` : 'Без прозвища';
    button.type = 'button';
    button.className = `person ${person.nickname ? 'person--nicknamed' : 'person--unnamed'}`;
    button.dataset.personId = person.id;
    const lifeText = person.lifeLabel || `${person.born}–${person.died}`;
    button.setAttribute('aria-label', `Открыть карточку: ${person.name}, ${lifeText}, ${nicknameText}`);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', 'personModal');

    const portrait = document.createElement('span');
    portrait.className = 'person__portrait';
    portrait.setAttribute('aria-hidden', 'true');
    if (person.photo) {
      portrait.appendChild(portraitImage(person));
    } else {
      portrait.textContent = person.initials;
    }

    const name = document.createElement('span');
    name.className = 'person__name';
    name.textContent = person.name;
    const life = document.createElement('span');
    life.className = 'person__life';
    life.textContent = lifeText;
    const nickname = document.createElement('span');
    nickname.className = `person__nickname${person.nickname ? '' : ' person__nickname--none'}`;
    nickname.textContent = nicknameText;
    const more = document.createElement('span');
    more.className = 'person__more';
    more.textContent = person.nickname ? 'Происхождение прозвища' : 'Подробнее';

    button.append(portrait, name, life, nickname, more);
    return button;
  }

  function collectionDynastyCard(dynasty) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'collection-dynasty-card';
    button.dataset.dynasty = dynasty.id;
    button.setAttribute('aria-label', `Открыть династию: ${dynasty.name}`);

    const period = document.createElement('span');
    period.className = 'collection-dynasty-card__period';
    period.textContent = dynasty.period;
    const title = document.createElement('span');
    title.className = 'collection-dynasty-card__title';
    title.textContent = dynasty.name;
    const meta = document.createElement('span');
    meta.className = 'collection-dynasty-card__meta';
    meta.textContent = `${dynasty.country} · ${dynasty.members.length} персоналий`;
    const summary = document.createElement('span');
    summary.className = 'collection-dynasty-card__summary';
    summary.textContent = dynasty.summary || dynasty.intro;
    const more = document.createElement('span');
    more.className = 'collection-dynasty-card__more';
    more.innerHTML = 'Открыть династию <i data-lucide="arrow-right" aria-hidden="true"></i>';

    button.append(period, title, meta, summary, more);
    return button;
  }

  function collectionRegionGroups(collection) {
    const regionOrder = collection.regionOrder || [];
    const groups = new Map();
    collection.members.forEach((person) => {
      const region = person.region || 'Прочие';
      if (!groups.has(region)) groups.set(region, []);
      groups.get(region).push(person);
    });
    const ordered = [
      ...regionOrder.filter((region) => groups.has(region)),
      ...[...groups.keys()].filter((region) => !regionOrder.includes(region)).sort(collatorRu.compare)
    ];
    return ordered.map((region) => ({ region, people: groups.get(region) }));
  }

  function renderCollection(collection) {
    treeGenerations.replaceChildren();
    treeGenerations.classList.add('collection-gallery');
    const nested = collectionNestedDynasties(collection);
    const regions = collectionRegionGroups(collection);

    const peopleSection = document.createElement('section');
    peopleSection.className = 'collection-section';
    const peopleHeading = document.createElement('h2');
    peopleHeading.className = 'collection-section__title';
    peopleHeading.textContent = 'Отдельные люди с прозвищами';
    const peopleCount = document.createElement('p');
    peopleCount.className = 'collection-section__meta';
    peopleCount.textContent = `${collection.members.length} персоналий вне вложенных династий${regions.length > 1 ? ` · ${regions.length} регионов` : ''}`;
    const peopleGallery = document.createElement('div');
    const hasRegionGroups = regions.length > 1 || (regions[0] && regions[0].region !== 'Прочие');
    if (hasRegionGroups) {
      peopleGallery.className = 'collection-region-groups';
      regions.forEach(({ region, people }) => {
        const group = document.createElement('section');
        group.className = 'collection-region';
        group.dataset.region = region;
        const groupHeading = document.createElement('h3');
        groupHeading.className = 'collection-region__title';
        groupHeading.textContent = region;
        const groupCount = document.createElement('p');
        groupCount.className = 'collection-region__meta';
        groupCount.textContent = `${people.length} персоналий`;
        const groupGrid = document.createElement('div');
        groupGrid.className = 'collection-gallery__people';
        people.forEach((person) => groupGrid.appendChild(personButton(person)));
        group.append(groupHeading, groupCount, groupGrid);
        peopleGallery.appendChild(group);
      });
    } else {
      peopleGallery.className = 'collection-gallery__people';
      collection.members.forEach((person) => peopleGallery.appendChild(personButton(person)));
    }
    peopleSection.append(peopleHeading, peopleCount, peopleGallery);
    treeGenerations.appendChild(peopleSection);

    if (!nested.length) return;
    const dynastySection = document.createElement('section');
    dynastySection.className = 'collection-section';
    const dynastyHeading = document.createElement('h2');
    dynastyHeading.className = 'collection-section__title';
    dynastyHeading.textContent = 'Династии викингов';
    const dynastyCount = document.createElement('p');
    dynastyCount.className = 'collection-section__meta';
    const total = nested.reduce((sum, dynasty) => sum + dynasty.members.length, 0);
    dynastyCount.textContent = `${nested.length} династии · ${total} персоналий`;
    const dynastyGrid = document.createElement('div');
    dynastyGrid.className = 'collection-dynasties';
    nested.forEach((dynasty) => dynastyGrid.appendChild(collectionDynastyCard(dynasty)));
    dynastySection.append(dynastyHeading, dynastyCount, dynastyGrid);
    treeGenerations.appendChild(dynastySection);
    refreshIcons();
  }

  function renderRulerTable(dynasty) {
    if (!treeTableBody) return;
    treeTableBody.replaceChildren();
    const sorted = [...dynasty.members].sort((a, b) => (a.generation - b.generation));
    sorted.forEach((person) => {
      const tr = document.createElement('tr');
      const genTd = document.createElement('td');
      genTd.className = 'tabular';
      genTd.textContent = collectionIds.has(dynasty.id) ? (person.region || '—') : `${person.generation + 1}`;

      const nameTd = document.createElement('td');
      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className = 'ruler-table__person-btn';
      nameBtn.textContent = person.name;
      nameBtn.addEventListener('click', () => openPerson(person.id, nameBtn));
      const titleDiv = document.createElement('div');
      titleDiv.style.fontSize = '12.5px';
      titleDiv.style.color = 'var(--text-muted)';
      titleDiv.textContent = person.title || '';
      nameTd.append(nameBtn, titleDiv);

      const nickTd = document.createElement('td');
      nickTd.textContent = person.nickname ? `«${person.nickname}»` : '—';
      if (person.nickname) { nickTd.style.fontWeight = '600'; nickTd.style.color = 'var(--accent)'; }

      const datesTd = document.createElement('td');
      datesTd.className = 'tabular';
      const life = person.lifeLabel || `${person.born}–${person.died}`;
      datesTd.innerHTML = `<div>${life}</div><div style="font-size:12.5px;color:var(--text-muted);">${person.reign || ''}</div>`;

      const photoTd = document.createElement('td');
      photoTd.style.fontSize = '12.5px';
      photoTd.style.color = 'var(--text-muted)';
      const parts = [person.photoKind, person.photoArtist, person.photoLicense].filter(Boolean);
      photoTd.textContent = parts.length ? parts.join(' · ') : 'Wikimedia Commons';

      tr.append(genTd, nameTd, nickTd, datesTd, photoTd);
      treeTableBody.appendChild(tr);
    });
  }

  function renderTree(dynasty) {
    treeGenerations.replaceChildren();
    generationJump?.replaceChildren();
    const isCollection = collectionIds.has(dynasty.id);
    treeGenerations.classList.toggle('collection-gallery', isCollection);
    renderRulerTable(dynasty);

    if (isCollection) {
      if (generationJump) generationJump.hidden = true;
      renderCollection(dynasty);
      return;
    }

    const generations = new Map();
    dynasty.members.forEach((person) => {
      if (!generations.has(person.generation)) generations.set(person.generation, []);
      generations.get(person.generation).push(person);
    });

    const genKeys = [...generations.keys()].sort((a, b) => a - b);
    if (generationJump) {
      generationJump.hidden = genKeys.length < 4;
      if (genKeys.length >= 4) {
        const lbl = document.createElement('span');
        lbl.textContent = 'Перейти к поколению:';
        generationJump.appendChild(lbl);
        genKeys.forEach((genNum) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = `${genNum + 1}`;
          btn.setAttribute('aria-label', `Перейти к поколению ${genNum + 1}`);
          btn.addEventListener('click', () => {
            document.getElementById(`gen-${genNum}`)?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
          });
          generationJump.appendChild(btn);
        });
      }
    }

    genKeys.forEach((generationNumber) => {
      const section = document.createElement('section');
      section.className = 'generation';
      section.id = `gen-${generationNumber}`;
      section.setAttribute('aria-label', `Поколение ${generationNumber + 1}`);
      const label = document.createElement('h2');
      label.className = 'generation__label';
      label.textContent = `${generationNumber + 1} поколение`;
      const members = document.createElement('div');
      members.className = 'generation__members';
      generations.get(generationNumber).forEach((person) => members.appendChild(personButton(person)));
      section.append(label, members);
      treeGenerations.appendChild(section);
    });
  }

  /* === Подсветка прямой линии предков и потомков === */
  function computeLineageSet(dynasty, rootId) {
    const memberMap = new Map(dynasty.members.map((p) => [p.id, p]));
    const related = new Set([rootId]);
    // Вверх по предкам
    const upQueue = [rootId];
    while (upQueue.length) {
      const id = upQueue.shift();
      const p = memberMap.get(id);
      if (!p) continue;
      [p.father, p.mother].forEach((pid) => {
        if (pid && memberMap.has(pid) && !related.has(pid)) {
          related.add(pid);
          upQueue.push(pid);
        }
      });
    }
    // Вниз по потомкам
    const downQueue = [rootId];
    while (downQueue.length) {
      const id = downQueue.shift();
      dynasty.members.forEach((candidate) => {
        if ((candidate.father === id || candidate.mother === id) && !related.has(candidate.id)) {
          related.add(candidate.id);
          downQueue.push(candidate.id);
        }
      });
    }
    return related;
  }

  function applyLineageHighlight(personId) {
    const dynasty = window.DYNASTIES[currentDynastyId];
    if (!dynasty || collectionIds.has(dynasty.id)) return;
    if (!personId) {
      treeCanvas.classList.remove('has-lineage');
      treeGenerations.querySelectorAll('.is-lineage').forEach((el) => el.classList.remove('is-lineage'));
      treeConnections.querySelectorAll('.is-lineage').forEach((el) => el.classList.remove('is-lineage'));
      if (clearLineageBtn) clearLineageBtn.hidden = true;
      return;
    }
    const related = computeLineageSet(dynasty, personId);
    treeCanvas.classList.add('has-lineage');
    treeGenerations.querySelectorAll('[data-person-id]').forEach((node) => {
      node.classList.toggle('is-lineage', related.has(node.dataset.personId));
    });
    treeConnections.querySelectorAll('[data-parent-id]').forEach((el) => {
      const pId = el.dataset.parentId;
      const cId = el.dataset.childId;
      const hit = cId
        ? related.has(pId) && related.has(cId)
        : related.has(pId) && (el.dataset.children || '').split(',').some((id) => related.has(id));
      el.classList.toggle('is-lineage', hit);
    });
    if (clearLineageBtn) clearLineageBtn.hidden = !pinnedLineageId;
  }

  function setTreeZoom(scale) {
    currentZoom = Math.max(0.5, Math.min(1.25, Number(scale.toFixed(2))));
    if (treeZoomStage) {
      treeZoomStage.style.transform = currentZoom === 1 ? '' : `scale(${currentZoom})`;
      // Компенсация высоты контейнера после transform: scale()
      const unscaledHeight = treeCanvas.offsetHeight;
      const unscaledWidth = treeCanvas.offsetWidth;
      treeZoomStage.style.width = `${Math.round(unscaledWidth * currentZoom)}px`;
      treeZoomStage.style.height = `${Math.round(unscaledHeight * currentZoom)}px`;
    }
    const levelText = document.getElementById('zoomLevelText');
    if (levelText) levelText.textContent = `${Math.round(currentZoom * 100)}%`;
  }

  function drawConnections() {
    drawFrame = 0;
    if (treeScreen.hidden || currentTreeView !== 'tree') return;
    const dynasty = window.DYNASTIES[currentDynastyId];
    if (!dynasty) return;
    if (collectionIds.has(dynasty.id)) {
      treeConnections.replaceChildren();
      return;
    }
    const scale = currentZoom || 1;
    const memberMap = new Map(dynasty.members.map((person) => [person.id, person]));
    const canvasRect = treeCanvas.getBoundingClientRect();
    const width = treeCanvas.offsetWidth;
    const height = treeCanvas.offsetHeight;
    treeConnections.setAttribute('width', width);
    treeConnections.setAttribute('height', height);
    treeConnections.setAttribute('viewBox', `0 0 ${width} ${height}`);
    treeConnections.replaceChildren();

    const nodeRects = new Map();
    treeGenerations.querySelectorAll('[data-person-id]').forEach((node) => {
      nodeRects.set(node.dataset.personId, node.getBoundingClientRect());
    });

    const edges = [];
    dynasty.members.forEach((person) => {
      const childRect = nodeRects.get(person.id);
      if (!childRect) return;
      const validParents = ['father', 'mother']
        .map((parentKey) => person[parentKey])
        .filter((parentId, index, list) => parentId && memberMap.has(parentId) && nodeRects.has(parentId) && list.indexOf(parentId) === index);
      if (!validParents.length) return;

      const sortedParents = [...validParents].sort((a, b) => {
        const rectA = nodeRects.get(a);
        const rectB = nodeRects.get(b);
        return (rectA.left + rectA.width / 2) - (rectB.left + rectB.width / 2);
      });

      sortedParents.forEach((parentId, index) => {
        const parent = memberMap.get(parentId);
        const parentRect = nodeRects.get(parentId);
        const offsetX = sortedParents.length === 2 ? (index === 0 ? -6 : 6) : 0;
        const startX = (parentRect.left + parentRect.width / 2 - canvasRect.left) / scale;
        const startY = (parentRect.bottom - canvasRect.top) / scale;
        const endX = (childRect.left + childRect.width / 2 - canvasRect.left) / scale + offsetX;
        const endY = (childRect.top - canvasRect.top) / scale;
        edges.push({
          parentId,
          childId: person.id,
          gapKey: `${parent.generation}->${person.generation}`,
          startX,
          startY,
          endX,
          endY
        });
      });
    });

    const edgesByGap = new Map();
    edges.forEach((edge) => {
      if (!edgesByGap.has(edge.gapKey)) edgesByGap.set(edge.gapKey, []);
      edgesByGap.get(edge.gapKey).push(edge);
    });

    edgesByGap.forEach((gapEdges) => {
      const parentsInGap = new Map();
      gapEdges.forEach((edge) => {
        if (!parentsInGap.has(edge.parentId)) {
          parentsInGap.set(edge.parentId, {
            parentId: edge.parentId,
            startX: edge.startX,
            minX: Math.min(edge.startX, edge.endX),
            maxX: Math.max(edge.startX, edge.endX),
            maxStartY: edge.startY,
            minEndY: edge.endY,
            edges: []
          });
        }
        const group = parentsInGap.get(edge.parentId);
        group.minX = Math.min(group.minX, edge.startX, edge.endX);
        group.maxX = Math.max(group.maxX, edge.startX, edge.endX);
        group.maxStartY = Math.max(group.maxStartY, edge.startY);
        group.minEndY = Math.min(group.minEndY, edge.endY);
        group.edges.push(edge);
      });

      const parentGroups = [...parentsInGap.values()].sort((a, b) => a.minX - b.minX || a.startX - b.startX);
      const lanes = [];
      parentGroups.forEach((group) => {
        let laneIndex = lanes.findIndex((spans) => spans.every((span) => group.minX > span.maxX + 8 || group.maxX < span.minX - 8));
        if (laneIndex === -1) {
          laneIndex = lanes.length;
          lanes.push([]);
        }
        lanes[laneIndex].push({ minX: group.minX, maxX: group.maxX });
        group.lane = laneIndex;
      });

      const laneCount = Math.max(1, lanes.length);
      const gapStartY = Math.max(...parentGroups.map((group) => group.maxStartY));
      const gapEndY = Math.min(...parentGroups.map((group) => group.minEndY));
      const available = Math.max(16, gapEndY - gapStartY);
      const bandTop = gapStartY + Math.min(10, available * 0.2);
      const bandBottom = Math.max(bandTop + 4, Math.min(gapStartY + 34, gapEndY - 12));

      parentGroups.forEach((group) => {
        const rawBusY = laneCount === 1
          ? Math.round((bandTop + bandBottom) / 2)
          : Math.round(bandTop + ((group.lane + 0.5) * (bandBottom - bandTop)) / laneCount);
        const busY = Math.max(group.maxStartY + 8, Math.min(group.minEndY - 8, rawBusY));

        group.edges.forEach((edge) => {
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', `M ${group.startX} ${edge.startY} V ${busY} H ${edge.endX} V ${edge.endY}`);
          path.dataset.parentId = edge.parentId;
          path.dataset.childId = edge.childId;
          treeConnections.appendChild(path);

          const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          dot.setAttribute('cx', edge.endX);
          dot.setAttribute('cy', edge.endY - 2);
          dot.setAttribute('r', 2.5);
          dot.dataset.parentId = edge.parentId;
          dot.dataset.childId = edge.childId;
          treeConnections.appendChild(dot);
        });
      });
    });

    if (treeZoomStage && currentZoom !== 1) {
      treeZoomStage.style.width = `${Math.round(width * currentZoom)}px`;
      treeZoomStage.style.height = `${Math.round(height * currentZoom)}px`;
    } else if (treeZoomStage) {
      treeZoomStage.style.width = '';
      treeZoomStage.style.height = '';
    }
    if (pinnedLineageId) applyLineageHighlight(pinnedLineageId);
  }

  function scheduleConnections() {
    if (drawFrame) cancelAnimationFrame(drawFrame);
    drawFrame = requestAnimationFrame(() => requestAnimationFrame(drawConnections));
  }

  function setTreeViewMode(mode) {
    currentTreeView = mode;
    const isTree = mode === 'tree';
    treeScroll.hidden = !isTree;
    treeTableWrap.hidden = isTree;
    document.getElementById('viewModeTreeBtn')?.setAttribute('aria-pressed', String(isTree));
    document.getElementById('viewModeTableBtn')?.setAttribute('aria-pressed', String(!isTree));
    const isCollection = collectionIds.has(currentDynastyId);
    if (treeZoomControls) treeZoomControls.hidden = !isTree || isCollection;
    if (generationJump) generationJump.hidden = !isTree || isCollection || generationJump.children.length === 0;
    document.querySelector('.tree-legend').hidden = !isTree || isCollection;
    if (isTree) scheduleConnections();
  }

  function showTree(dynastyId, sourceCard) {
    const dynasty = window.DYNASTIES[dynastyId];
    if (!dynasty) return;
    closePopover();
    currentDynastyId = dynastyId;
    pinnedLineageId = null;
    currentZoom = 1;
    if (treeZoomStage) {
      treeZoomStage.style.transform = '';
      treeZoomStage.style.width = '';
      treeZoomStage.style.height = '';
    }
    const levelText = document.getElementById('zoomLevelText');
    if (levelText) levelText.textContent = '100%';

    activeDynastyCard = sourceCard || document.querySelector(`[data-dynasty="${dynastyId}"]`);
    const parentCollection = dynastyCollections.find((collection) => (collection.nestedDynastyIds || []).includes(dynastyId));
    currentParentCollectionId = parentCollection?.id || null;
    const isCollection = collectionIds.has(dynasty.id);
    const isNested = Boolean(currentParentCollectionId);

    renderTree(dynasty);
    document.getElementById('treeTitle').textContent = dynasty.heading || `Дом ${dynasty.name}`;
    treeScroll.classList.toggle('tree-scroll--collection', isCollection);
    treeCanvas.classList.toggle('tree-canvas--collection', isCollection);
    if (treeCompareBtn) treeCompareBtn.hidden = isCollection || isNested;
    if (treeToolbar) treeToolbar.hidden = false;

    const backText = isCollection ? 'Назад к каталогу' : isNested ? 'Назад к подборке' : 'Назад к династиям';
    backButton.setAttribute('aria-label', backText);
    if (backButtonText) backButtonText.textContent = backText;

    document.querySelector('.tree-intro__hint').hidden = isCollection;
    treeScroll.setAttribute('aria-label', isCollection
      ? 'Подборка: Викинги. Люди с прозвищами сгруппированы по странам и регионам; группы не обозначают родственные связи.'
      : `Древо: ${dynasty.name}. На небольшом экране прокручивайте древо по горизонтали.`);

    const meta = document.getElementById('treeMeta');
    meta.replaceChildren();
    const dMeta = dynastyMeta(dynasty.id);
    const nested = isCollection ? collectionNestedDynasties(dynasty) : [];
    const regions = isCollection ? [...new Set(dynasty.members.map((person) => person.region).filter(Boolean))] : [];
    const metaParts = [dynasty.period, dynasty.country];
    if (dMeta.capital && dMeta.capital !== '—') metaParts.push(`Центр: ${dMeta.capital}`);
    if (isCollection) {
      metaParts.push(`Отдельных людей: ${dynasty.members.length}`, `Регионов: ${regions.length}`, `Вложенных династий: ${nested.length}`);
    } else {
      const nicks = dynasty.members.filter((m) => m.nickname).length;
      metaParts.push(`${dynasty.members.length} персоналий`, `с прозвищами: ${nicks}`);
    }
    metaParts.forEach((text) => {
      const item = document.createElement('span');
      item.textContent = text;
      meta.appendChild(item);
    });

    const dossier = document.getElementById('treeDossier');
    if (dossier && window.DYNASTY_META?.[dynasty.id]) {
      dossier.replaceChildren();
      [
        ['Пик могущества', dMeta.peak],
        ['Реформы и институты', dMeta.reforms],
        ['Причины упадка / трансформации', dMeta.decline],
        ['Наследие', dMeta.legacy]
      ].forEach(([dtText, ddText]) => {
        const wrap = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = dtText;
        const dd = document.createElement('dd');
        dd.textContent = ddText;
        wrap.append(dt, dd);
        dossier.appendChild(wrap);
      });
      dossier.hidden = false;
    } else if (dossier) {
      dossier.hidden = true;
    }

    document.getElementById('treeIntroText').textContent = dynasty.intro;
    dynastyScreen.hidden = true;
    treeScreen.hidden = false;
    setTreeViewMode('tree');
    treeScroll.scrollLeft = Math.max(0, (treeCanvas.offsetWidth - treeScroll.clientWidth) / 2);
    document.title = `${dynasty.name} — Мировые династии правления`;
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    backButton.focus({ preventScroll: true });
    rebuildToc();
    scheduleConnections();
    scheduleProgress();
  }

  function showDynasties(returnFocus = true) {
    closePopover();
    treeScreen.hidden = true;
    dynastyScreen.hidden = false;
    currentParentCollectionId = null;
    pinnedLineageId = null;
    document.title = 'Мировые династии правления';
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    if (returnFocus && activeDynastyCard) activeDynastyCard.focus({ preventScroll: true });
    rebuildToc();
    if (leafletMap) setTimeout(() => leafletMap.invalidateSize(), 80);
    scheduleProgress();
  }

  /* === Карточка персоны (#personModal) === */
  function openPerson(personId, focusElement = null) {
    const dynasty = window.DYNASTIES[currentDynastyId];
    const person = dynasty?.members.find((item) => item.id === personId);
    if (!person) return;
    lastFocusedElement = focusElement || document.activeElement;

    const modalPortrait = document.getElementById('modalPortrait');
    modalPortrait.replaceChildren();
    if (person.photo) {
      modalPortrait.appendChild(portraitImage(person, true));
    } else {
      modalPortrait.textContent = person.initials;
    }
    document.getElementById('modalReign').textContent = person.reign;
    document.getElementById('modalName').textContent = person.name;
    document.getElementById('modalLife').textContent = person.lifeLabel
      ? person.lifeLabel
      : `Годы жизни: ${person.born}–${person.died}`;
    document.getElementById('modalTitle').textContent = person.title;
    document.getElementById('modalBio').textContent = person.bio;
    document.getElementById('modalNickname').textContent = person.nickname || 'Не подтверждено';
    document.getElementById('modalNicknameLabel').textContent = person.nickname
      ? 'Устоявшееся прозвище'
      : 'Сведения о прозвище';
    document.getElementById('modalNicknameNote').textContent = person.nickname
      ? person.nicknameNote
      : 'В проверенных источниках не удалось подтвердить устоявшееся историческое прозвище. Это не означает, что его никогда не было.';

    // Родственные связи в пределах текущего древа
    const kinshipRoot = document.getElementById('modalKinship');
    if (kinshipRoot) {
      kinshipRoot.replaceChildren();
      const memberMap = new Map(dynasty.members.map((m) => [m.id, m]));
      const links = [];
      if (person.father && memberMap.has(person.father)) links.push({ role: 'Отец', target: memberMap.get(person.father) });
      if (person.mother && memberMap.has(person.mother)) links.push({ role: 'Мать', target: memberMap.get(person.mother) });
      const kids = dynasty.members.filter((m) => m.father === person.id || m.mother === person.id);
      kids.forEach((child) => links.push({ role: 'Потомок', target: child }));

      if (links.length) {
        const lbl = document.createElement('span');
        lbl.className = 'modal-kinship__label';
        lbl.textContent = 'Связи в древе:';
        kinshipRoot.appendChild(lbl);
        links.forEach(({ role, target }) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'modal-kinship__btn';
          btn.textContent = `${role}: ${target.name}`;
          btn.addEventListener('click', () => {
            const node = treeGenerations.querySelector(`[data-person-id="${target.id}"]`);
            openPerson(target.id, node || lastFocusedElement);
          });
          kinshipRoot.appendChild(btn);
        });
        if (!collectionIds.has(dynasty.id)) {
          const traceBtn = document.createElement('button');
          traceBtn.type = 'button';
          traceBtn.className = 'modal-kinship__btn';
          traceBtn.style.borderColor = 'var(--accent)';
          traceBtn.style.color = 'var(--accent)';
          traceBtn.textContent = 'Подсветить ветвь в древе';
          traceBtn.addEventListener('click', () => {
            pinnedLineageId = person.id;
            closePerson();
            setTreeViewMode('tree');
            applyLineageHighlight(person.id);
            treeGenerations.querySelector(`[data-person-id="${person.id}"]`)?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center', inline: 'center' });
          });
          kinshipRoot.appendChild(traceBtn);
        }
        kinshipRoot.hidden = false;
      } else {
        kinshipRoot.hidden = true;
      }
    }

    function fillSource(elementId, url, label) {
      const link = document.getElementById(elementId);
      link.hidden = !url;
      link.removeAttribute('href');
      link.textContent = '';
      link.removeAttribute('aria-label');
      if (!url) return;
      link.href = url;
      link.textContent = label;
      link.setAttribute('aria-label', `${label}. Откроется в новой вкладке`);
    }

    const primaryBlock = document.getElementById('modalPrimaryBlock');
    primaryBlock.hidden = !person.nicknamePrimarySource;
    fillSource('modalPrimarySource', person.nicknamePrimarySource, person.nicknamePrimarySourceLabel);
    document.getElementById('modalPrimarySourceNote').textContent = person.nicknamePrimarySourceNote || '';

    const hasResearch = person.nicknameSource && person.nicknameSource !== person.nicknamePrimarySource;
    document.getElementById('modalResearchBlock').hidden = !hasResearch;
    fillSource('modalNicknameSource', hasResearch ? person.nicknameSource : '', person.nicknameSourceLabel);

    const photoMetaParts = [person.photoKind, person.photoArtist, person.photoLicense]
      .map((part) => String(part || '').trim().replace(/\.+$/, ''))
      .filter(Boolean);
    document.getElementById('modalPhotoMeta').textContent = person.photo && photoMetaParts.length
      ? `${photoMetaParts.join('. ')}.`
      : '';
    fillSource('modalPhotoSource', person.photoSource, 'Источник и лицензия (Wikimedia Commons)');

    modal.hidden = false;
    document.body.classList.add('modal-open');
    modalDialog.scrollTop = 0;
    modalClose.focus();
  }

  function closePerson() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  /* === Поиск, фильтры и переключение видов каталога === */
  function normalizeCatalogText(value) {
    return String(value || '')
      .replace(/\s/g, ' ')
      .toLocaleLowerCase('ru')
      .replaceAll('ё', 'е')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function setupCatalog() {
    const catalog = document.getElementById('dynastyCatalog');
    const search = document.getElementById('dynastySearch');
    const clearSearch = document.getElementById('clearDynastySearch');
    const searchStatus = document.getElementById('catalogSearchStatus');
    const alphabet = document.getElementById('alphabetIndex');
    const filterRegion = document.getElementById('filterRegion');
    const filterEpoch = document.getElementById('filterEpoch');
    const filterStatus = document.getElementById('filterStatus');
    const resetCatalogFilters = document.getElementById('resetCatalogFilters');
    const emptyResetBtn = document.getElementById('emptyResetBtn');
    const catalogEmpty = document.getElementById('catalogEmpty');
    const toggleAllCountriesBtn = document.getElementById('toggleAllCountriesBtn');
    const viewButtons = [...document.querySelectorAll('[data-catalog-view]')];
    if (!catalog || !search || !clearSearch || !alphabet) return;

    // Заполняем селекты фильтров
    if (filterRegion && window.MACRO_REGIONS) {
      Object.entries(window.MACRO_REGIONS).forEach(([key, info]) => {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = info.label;
        filterRegion.appendChild(opt);
      });
    }
    if (filterEpoch && window.EPOCH_DEFINITIONS) {
      window.EPOCH_DEFINITIONS.forEach((era) => {
        const opt = document.createElement('option');
        opt.value = era.id;
        opt.textContent = `${era.label} (${era.range})`;
        filterEpoch.appendChild(opt);
      });
    }

    const sourceCards = [...catalog.querySelectorAll(':scope > [data-dynasty]')];
    const nestedResults = document.getElementById('nestedDynastyResults');
    const nestedRecords = dynastyEntries
      .filter((dynasty) => nestedDynastyIds.has(dynasty.id))
      .map((dynasty) => {
        const countryNames = (dynasty.country || '').split('·').map((item) => item.trim()).filter(Boolean);
        return {
          dynasty,
          searchFields: [normalizeCatalogText(dynasty.name), ...(dynasty.aliases || []).map(normalizeCatalogText), ...countryNames.map(normalizeCatalogText)]
        };
      });

    // Обогащаем все 67 карточек метаданными из DYNASTIES и DYNASTY_META
    const cardRecords = sourceCards.map((card) => {
      const id = card.dataset.dynasty;
      const dynasty = window.DYNASTIES[id];
      const meta = dynastyMeta(id);
      const regionInfo = window.MACRO_REGIONS?.[meta.macroRegion];
      const names = (card.dataset.countries || 'Прочие').split('·').map((item) => item.trim()).filter(Boolean);
      const title = card.querySelector('.dynasty-card__title')?.textContent.trim() || dynasty?.name || '';
      const countryNames = names.length ? names : ['Прочие'];
      const searchFields = [normalizeCatalogText(title), ...countryNames.map(normalizeCatalogText)];

      const periodEl = card.querySelector('.dynasty-card__period');
      if (periodEl && dynasty) periodEl.textContent = dynasty.period;
      const badgeEl = card.querySelector('.dynasty-card__badge');
      if (badgeEl) {
        const isRuling = meta.status === 'ruling';
        badgeEl.textContent = isRuling ? 'Правящая' : (regionInfo?.short || '');
        badgeEl.className = `dynasty-card__badge ${isRuling ? 'dynasty-card__badge--ruling' : 'dynasty-card__badge--extinct'}`;
      }
      const metaEl = card.querySelector('.dynasty-card__meta');
      if (metaEl && dynasty) {
        metaEl.textContent = meta.capital && meta.capital !== '—'
          ? `${dynasty.country} · ${meta.capital}`
          : dynasty.country;
      }
      const countsEl = card.querySelector('.dynasty-card__counts');
      if (countsEl && dynasty) {
        const nicks = dynasty.members.filter((m) => m.nickname).length;
        countsEl.textContent = nicks > 0
          ? `${dynasty.members.length} персоналий · ${nicks} прозв.`
          : `${dynasty.members.length} персоналий`;
      }
      return { card, id, title, countryNames, searchFields, meta, dynasty };
    });

    let catalogView = 'countries';
    let allCountriesExpanded = false;

    function rebuildAlphabet(letters, mode = 'cards') {
      alphabet.replaceChildren();
      [...letters].sort(collatorRu.compare).forEach((letter) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.letter = letter;
        button.textContent = letter;
        button.setAttribute('aria-label', mode === 'countries'
          ? `Перейти к странам на «${letter}»`
          : `Перейти к династиям на «${letter}»`);
        button.addEventListener('click', () => {
          if (mode === 'countries') {
            const sec = [...catalog.querySelectorAll('.country-section')]
              .find((el) => normalizeCatalogText(el.dataset.country).charAt(0).toUpperCase() === letter);
            if (!sec) return;
            const toggle = sec.querySelector('.country-section__toggle');
            const content = sec.querySelector('.country-section__content');
            if (toggle && content && toggle.getAttribute('aria-expanded') !== 'true') {
              toggle.setAttribute('aria-expanded', 'true');
              content.hidden = false;
            }
            sec.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
            toggle?.focus({ preventScroll: true });
            return;
          }
          const first = [...catalog.querySelectorAll('.dynasty-card')]
            .find((card) => normalizeCatalogText(card.querySelector('.dynasty-card__title')?.textContent).charAt(0).toUpperCase() === letter);
          first?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
          first?.focus({ preventScroll: true });
        });
        alphabet.appendChild(button);
      });
    }

    function hasActiveFilters() {
      return Boolean(
        search.value.trim() ||
        (filterRegion && filterRegion.value !== 'all') ||
        (filterEpoch && filterEpoch.value !== 'all') ||
        (filterStatus && filterStatus.value !== 'all')
      );
    }

    function renderCatalog() {
      const query = normalizeCatalogText(search.value.trim());
      const regionVal = filterRegion?.value || 'all';
      const epochVal = filterEpoch?.value || 'all';
      const statusVal = filterStatus?.value || 'all';
      const personQuery = document.getElementById('personSearch')?.value.trim() || '';

      const vikingsCallout = document.getElementById('vikingsCallout');
      if (vikingsCallout) vikingsCallout.hidden = hasActiveFilters() || Boolean(personQuery);

      const fieldMatches = (field, q) => (q.length < 3 ? field.startsWith(q) : field.includes(q));

      const filtered = cardRecords.filter((rec) => {
        if (regionVal !== 'all' && rec.meta.macroRegion !== regionVal) return false;
        if (epochVal !== 'all' && !rec.meta.epochs.includes(epochVal)) return false;
        if (statusVal !== 'all' && rec.meta.status !== statusVal) return false;
        if (!query) return true;
        return rec.searchFields.some((field) => fieldMatches(field, query));
      });

      const visibleLetters = new Set();
      const visibleCountryLetters = new Set();
      filtered.forEach((rec) => {
        visibleLetters.add(normalizeCatalogText(rec.title).charAt(0).toUpperCase());
      });

      catalog.replaceChildren();
      catalog.classList.toggle('dynasty-grid--cards', catalogView !== 'countries');
      catalog.classList.toggle('dynasty-grid--countries', catalogView === 'countries');
      if (toggleAllCountriesBtn) toggleAllCountriesBtn.hidden = catalogView !== 'countries' || filtered.length === 0;
      if (catalogEmpty) catalogEmpty.hidden = filtered.length > 0;

      if (catalogView === 'countries') {
        const byCountry = new Map();
        filtered.forEach((rec) => {
          rec.countryNames.forEach((country) => {
            if (query) {
              const nameHit = fieldMatches(normalizeCatalogText(rec.title), query);
              const countryHit = fieldMatches(normalizeCatalogText(country), query);
              if (!nameHit && !countryHit) return;
            }
            if (!byCountry.has(country)) byCountry.set(country, []);
            byCountry.get(country).push(rec);
          });
        });

        [...byCountry.keys()].sort(collatorRu.compare).forEach((country, index) => {
          visibleCountryLetters.add(normalizeCatalogText(country).charAt(0).toUpperCase());
          const slug = `country-${index}`;
          const list = byCountry.get(country).sort((a, b) => collatorRu.compare(a.title, b.title));
          const section = document.createElement('section');
          section.className = 'country-section';
          section.dataset.country = country;
          section.id = slug;

          const expandedByDefault = allCountriesExpanded || hasActiveFilters();
          const heading = document.createElement('h3');
          const toggle = document.createElement('button');
          toggle.className = 'country-section__toggle';
          toggle.type = 'button';
          toggle.setAttribute('aria-expanded', String(expandedByDefault));
          toggle.setAttribute('aria-controls', `${slug}-content`);
          toggle.innerHTML = `<span>${country}</span><span class="country-section__count">${list.length}</span><span class="country-section__chevron" aria-hidden="true"><i data-lucide="chevron-down"></i></span>`;
          heading.appendChild(toggle);

          const content = document.createElement('div');
          content.className = 'country-section__content';
          content.id = `${slug}-content`;
          content.hidden = !expandedByDefault;

          const grid = document.createElement('div');
          grid.className = 'country-section__grid';
          list.forEach((rec) => grid.appendChild(rec.card.cloneNode(true)));
          content.appendChild(grid);

          toggle.addEventListener('click', () => {
            const exp = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', String(!exp));
            content.hidden = exp;
          });

          section.append(heading, content);
          catalog.appendChild(section);
        });
      } else {
        const sorted = [...filtered].sort((a, b) => (
          catalogView === 'chronological'
            ? (a.meta.startYear - b.meta.startYear) || collatorRu.compare(a.title, b.title)
            : collatorRu.compare(a.title, b.title)
        ));
        sorted.forEach((rec) => catalog.appendChild(rec.card.cloneNode(true)));
      }

      const nestedMatches = query
        ? nestedRecords.filter(({ searchFields }) => searchFields.some((field) => fieldMatches(field, query)))
        : [];
      if (nestedResults) {
        nestedResults.replaceChildren();
        nestedResults.hidden = nestedMatches.length === 0;
        if (nestedMatches.length) {
          const heading = document.createElement('h3');
          heading.className = 'collection-search-results__title';
          heading.textContent = 'В подборке «Викинги»';
          const grid = document.createElement('div');
          grid.className = 'collection-search-results__grid';
          nestedMatches.forEach(({ dynasty }) => {
            const card = collectionDynastyCard(dynasty);
            grid.appendChild(card);
          });
          nestedResults.append(heading, grid);
        }
      }

      clearSearch.hidden = !search.value;
      const statusParts = [];
      if (filtered.length) statusParts.push(`Показано династий: ${filtered.length} из ${cardRecords.length}`);
      if (nestedMatches.length) statusParts.push(`в подборке «Викинги»: ${nestedMatches.length}`);
      if (searchStatus) {
        searchStatus.textContent = hasActiveFilters()
          ? (statusParts.length ? statusParts.join(' · ') : 'Ничего не найдено. Измените запрос или сбросьте фильтры.')
          : `Династий в каталоге: ${cardRecords.length}`;
      }

      const showAlphabet = (catalogView === 'cards' || catalogView === 'countries') && filtered.length > 0;
      alphabet.hidden = !showAlphabet;
      if (showAlphabet) {
        rebuildAlphabet(
          catalogView === 'countries' ? visibleCountryLetters : visibleLetters,
          catalogView === 'countries' ? 'countries' : 'cards'
        );
      }
      refreshIcons();
    }

    function resetAllFilters() {
      search.value = '';
      if (filterRegion) filterRegion.value = 'all';
      if (filterEpoch) filterEpoch.value = 'all';
      if (filterStatus) filterStatus.value = 'all';
      renderCatalog();
    }

    search.addEventListener('input', renderCatalog);
    clearSearch.addEventListener('click', () => { search.value = ''; renderCatalog(); search.focus(); });
    filterRegion?.addEventListener('change', renderCatalog);
    filterEpoch?.addEventListener('change', renderCatalog);
    filterStatus?.addEventListener('change', renderCatalog);
    resetCatalogFilters?.addEventListener('click', resetAllFilters);
    emptyResetBtn?.addEventListener('click', resetAllFilters);

    toggleAllCountriesBtn?.addEventListener('click', () => {
      allCountriesExpanded = !allCountriesExpanded;
      toggleAllCountriesBtn.textContent = allCountriesExpanded ? 'Свернуть все страны' : 'Раскрыть все страны';
      renderCatalog();
    });

    viewButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        catalogView = btn.dataset.catalogView;
        viewButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === btn)));
        renderCatalog();
      });
    });

    renderCatalog();

    /* === Поиск по правителям (сохраняет 100% контракта test-person-search.mjs) === */
    const personSearch = document.getElementById('personSearch');
    const clearPersonSearch = document.getElementById('clearPersonSearch');
    const personSearchResults = document.getElementById('personSearchResults');
    const personSearchStatus = document.getElementById('personSearchStatus');

    if (personSearch && clearPersonSearch && personSearchResults && personSearchStatus) {
      let currentFocusIndex = -1;
      const MAX_PERSON_RESULTS = 8;

      function arabicToRoman(value) {
        return value.replace(/\d+/g, (digits) => {
          const n = Number(digits);
          if (!Number.isInteger(n) || n < 1 || n > 3999) return digits;
          const thousands = Math.floor(n / 1000);
          const hundreds = Math.floor((n % 1000) / 100);
          const tens = Math.floor((n % 100) / 10);
          const ones = n % 10;
          return ('m'.repeat(thousands) + ['', 'c', 'cc', 'ccc', 'cd', 'd', 'dc', 'dcc', 'dccc', 'cm'][hundreds]
            + ['', 'x', 'xx', 'xxx', 'xl', 'l', 'lx', 'lxx', 'lxxx', 'xc'][tens]
            + ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'][ones]);
        });
      }

      function fieldWordRank(field, word) {
        if (field === word) return 1;
        if (field.startsWith(word)) return 2;
        if (field.split(/\s+/).some((part) => part.startsWith(word))) return 3;
        if (word.length >= 3 && field.includes(word)) return 4;
        return null;
      }

      function personMatchRank(person, nickname, q) {
        const nameNorm = normalizeCatalogText(person.name);
        const nickNorm = nickname ? normalizeCatalogText(nickname) : '';
        const fields = nickNorm ? [nameNorm, nickNorm] : [nameNorm];

        const queryWords = arabicToRoman(q).split(/\s+/).filter(Boolean);
        if (queryWords.length > 1) {
          const bestRanks = queryWords.map((word) => {
            const fieldRanks = fields.map((field) => fieldWordRank(field, word)).filter((rank) => rank != null);
            return fieldRanks.length ? Math.min(...fieldRanks) : null;
          });
          if (bestRanks.every((rank) => rank != null)) return Math.min(...bestRanks);
          return null;
        }

        const word = queryWords[0] || q;
        if (nameNorm === q || nickNorm === q) return 1;
        if (nameNorm.startsWith(q) || nickNorm.startsWith(q)) return 2;

        const nameWords = nameNorm.split(/\s+/);
        if (nameWords.some((w) => w.startsWith(word))) return 3;
        if (nickNorm && nickNorm.split(/\s+/).some((w) => w.startsWith(word))) return 3;

        if (word.length >= 3 && (nameNorm.includes(word) || nickNorm.includes(word))) return 4;
        return null;
      }

      personSearch.addEventListener('input', () => {
        clearPersonSearch.hidden = !personSearch.value;
        const vikingsCallout = document.getElementById('vikingsCallout');
        if (vikingsCallout) vikingsCallout.hidden = Boolean(personSearch.value.trim()) || hasActiveFilters();
        const query = normalizeCatalogText(personSearch.value.trim());
        if (!query) {
          personSearchResults.hidden = true;
          personSearch.setAttribute('aria-expanded', 'false');
          personSearchStatus.textContent = '';
          return;
        }

        const matches = [];
        const seenPersons = new Set();
        for (const dynasty of dynastyEntries) {
          for (const person of dynasty.members) {
            const personKey = `${person.id}·${dynasty.id}`;
            if (seenPersons.has(personKey)) continue;
            seenPersons.add(personKey);
            const rank = personMatchRank(person, person.nickname, query);
            if (rank != null) {
              matches.push({
                person,
                dynasty,
                type: rank === 1 ? 'exact' : rank === 2 ? 'starts' : rank === 3 ? 'word-start' : 'contains',
                rank
              });
            }
          }
        }

        matches.sort((a, b) => {
          if (a.rank !== b.rank) return a.rank - b.rank;
          return collatorRu.compare(a.person.name, b.person.name) || collatorRu.compare(a.dynasty.name, b.dynasty.name);
        });

        const limitedMatches = matches.slice(0, MAX_PERSON_RESULTS);

        if (limitedMatches.length === 0) {
          personSearchResults.hidden = true;
          personSearch.setAttribute('aria-expanded', 'false');
          personSearchStatus.textContent = 'Ничего не найдено';
          return;
        }

        personSearchResults.replaceChildren();
        limitedMatches.forEach(({ person, dynasty, type }, index) => {
          const option = document.createElement('div');
          option.className = 'person-search__option';
          option.setAttribute('role', 'option');
          option.setAttribute('aria-selected', 'false');
          option.dataset.index = index;
          const displayName = type === 'exact'
            ? `${person.name} (${person.nickname ? `«${person.nickname}»` : 'Нет прозвища'})`
            : type === 'starts'
              ? (person.nickname ? `${person.name} «${person.nickname}»` : person.name)
              : person.name;
          const metaText = person.reign || `${person.born}–${person.died}`;
          option.innerHTML = `
            <span class="person-search__option__name">${displayName}</span>
            <span class="person-search__option__meta">${dynasty.name} (${metaText})</span>
          `;
          option.addEventListener('click', () => {
            currentFocusIndex = -1;
            personSearchResults.hidden = true;
            personSearch.setAttribute('aria-expanded', 'false');
            personSearchResults.setAttribute('aria-expanded', 'false');
            showTree(dynasty.id);
            const personNode = treeGenerations.querySelector(`[data-person-id="${person.id}"]`);
            openPerson(person.id, personNode);
          });
          personSearchResults.appendChild(option);
        });

        personSearchResults.hidden = false;
        personSearchResults.setAttribute('aria-expanded', 'true');
        personSearch.setAttribute('aria-expanded', 'true');
        personSearchStatus.textContent = matches.length > limitedMatches.length
          ? `Показано ${limitedMatches.length} из ${matches.length}`
          : `Найдено: ${matches.length}`;
        currentFocusIndex = -1;
      });

      personSearch.addEventListener('keydown', (event) => {
        if (personSearchResults.hidden) return;
        const options = [...personSearchResults.querySelectorAll('.person-search__option')];
        if (event.key === 'Escape') {
          personSearchResults.hidden = true;
          personSearch.setAttribute('aria-expanded', 'false');
          event.preventDefault();
          return;
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          currentFocusIndex = Math.min(currentFocusIndex + 1, options.length - 1);
          updateFocus(options);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          currentFocusIndex = Math.max(currentFocusIndex - 1, 0);
          updateFocus(options);
        } else if (event.key === 'Enter' && currentFocusIndex >= 0) {
          event.preventDefault();
          options[currentFocusIndex].click();
        }
      });

      function updateFocus(options) {
        options.forEach((opt, i) => {
          opt.setAttribute('aria-selected', String(i === currentFocusIndex));
          if (i === currentFocusIndex) opt.scrollIntoView({ block: 'nearest' });
        });
      }

      clearPersonSearch.addEventListener('click', () => {
        personSearch.value = '';
        clearPersonSearch.hidden = true;
        personSearchResults.hidden = true;
        personSearch.setAttribute('aria-expanded', 'false');
        personSearchStatus.textContent = '';
        const vikingsCallout = document.getElementById('vikingsCallout');
        if (vikingsCallout) vikingsCallout.hidden = hasActiveFilters();
        personSearch.focus();
      });
    }
  }

  /* === Инициализация и глобальные обработчики === */
  updateHeroStats();
  populateApparatus();
  setupTimeline();
  setupMap();
  setupCompare();
  setupCatalog();
  rebuildToc();
  refreshIcons();

  document.addEventListener('click', (event) => {
    const fnBtn = event.target.closest('[data-footnote]');
    if (fnBtn) {
      const num = fnBtn.dataset.footnote;
      const item = window.EDITORIAL_FOOTNOTES?.[num];
      if (item) {
        openPopover(fnBtn, {
          type: `Примечание [${num}]`,
          title: item.title,
          body: item.body,
          url: item.sourceUrl,
          urlLabel: item.sourceLabel
        });
      }
      return;
    }

    const glBtn = event.target.closest('[data-glossary]');
    if (glBtn) {
      const key = glBtn.dataset.glossary;
      const item = window.EDITORIAL_GLOSSARY?.[key];
      if (item) {
        openPopover(glBtn, {
          type: 'Термин глоссария',
          title: item.term,
          body: item.definition
        });
      }
      return;
    }

    if (popover && !popover.hidden && !popover.contains(event.target)) {
      closePopover();
    }

    if (mobileTocPanel && !mobileTocPanel.hidden && !event.target.closest('#mobileToc')) {
      mobileTocPanel.hidden = true;
      mobileTocTrigger?.setAttribute('aria-expanded', 'false');
    }

    const card = event.target.closest('[data-dynasty]');
    if (card && card.dataset.dynasty) showTree(card.dataset.dynasty, card);
  });

  backButton.addEventListener('click', () => {
    if (!currentParentCollectionId) {
      showDynasties();
      return;
    }
    const nestedId = currentDynastyId;
    showTree(currentParentCollectionId);
    requestAnimationFrame(() => {
      const card = treeGenerations.querySelector(`[data-dynasty="${nestedId}"]`);
      card?.focus({ preventScroll: true });
      card?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  });

  homeButton.addEventListener('click', () => showDynasties(false));
  themeToggle.addEventListener('click', toggleTheme);
  printButton?.addEventListener('click', () => window.print());
  treePrintBtn?.addEventListener('click', () => window.print());
  treeCompareBtn?.addEventListener('click', () => openInCompare(currentDynastyId));

  // Панель древа: вид, масштаб, подсветка ветви
  document.getElementById('viewModeTreeBtn')?.addEventListener('click', () => setTreeViewMode('tree'));
  document.getElementById('viewModeTableBtn')?.addEventListener('click', () => setTreeViewMode('table'));
  document.getElementById('zoomInBtn')?.addEventListener('click', () => { setTreeZoom(currentZoom + 0.15); scheduleConnections(); });
  document.getElementById('zoomOutBtn')?.addEventListener('click', () => { setTreeZoom(currentZoom - 0.15); scheduleConnections(); });
  document.getElementById('zoomResetBtn')?.addEventListener('click', () => { setTreeZoom(1); scheduleConnections(); });
  document.getElementById('zoomFitBtn')?.addEventListener('click', () => {
    const rawWidth = treeCanvas.offsetWidth;
    const avail = Math.max(300, treeScroll.clientWidth - 8);
    if (rawWidth > 0) {
      setTreeZoom(Math.min(1, avail / rawWidth));
      treeScroll.scrollLeft = 0;
      scheduleConnections();
    }
  });
  clearLineageBtn?.addEventListener('click', () => {
    pinnedLineageId = null;
    applyLineageHighlight(null);
  });

  treeGenerations.addEventListener('click', (event) => {
    const node = event.target.closest('[data-person-id]');
    if (node) openPerson(node.dataset.personId, node);
  });
  treeGenerations.addEventListener('pointerover', (event) => {
    if (pinnedLineageId) return;
    const node = event.target.closest('[data-person-id]');
    if (node) applyLineageHighlight(node.dataset.personId);
  });
  treeGenerations.addEventListener('pointerleave', () => {
    if (!pinnedLineageId) applyLineageHighlight(null);
  });
  treeGenerations.addEventListener('load', scheduleConnections, true);

  modalClose.addEventListener('click', closePerson);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closePerson();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (popover && !popover.hidden) {
        event.preventDefault();
        closePopover(true);
        return;
      }
      if (mobileTocPanel && !mobileTocPanel.hidden) {
        mobileTocPanel.hidden = true;
        mobileTocTrigger?.setAttribute('aria-expanded', 'false');
        mobileTocTrigger?.focus();
        return;
      }
    }
    if (modal.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closePerson();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...modalDialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
      .filter((element) => !element.hidden && element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !modalDialog.contains(document.activeElement))) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });

  window.addEventListener('resize', () => {
    scheduleConnections();
    closePopover();
  }, { passive: true });

  if ('ResizeObserver' in window) {
    const connectionObserver = new ResizeObserver(scheduleConnections);
    connectionObserver.observe(treeScroll);
    connectionObserver.observe(treeCanvas);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleConnections);
  }

  updateThemeControl();
  scheduleProgress();
})();
