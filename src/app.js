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
  const treeCanvas = document.getElementById('treeCanvas');
  const treeGenerations = document.getElementById('treeGenerations');
  const treeConnections = document.getElementById('treeConnections');
  const backButton = document.getElementById('backButton');
  const homeButton = document.getElementById('homeButton');
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const modal = document.getElementById('personModal');
  const modalDialog = document.getElementById('modalDialog');
  const modalClose = document.getElementById('modalClose');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const dynastyEntries = Object.values(window.DYNASTIES);
  const collectionIds = new Set(['vikings']);
  const dynastyCollections = dynastyEntries.filter((dynasty) => collectionIds.has(dynasty.id));
  const nestedDynastyIds = new Set(dynastyCollections.flatMap((dynasty) => dynasty.nestedDynastyIds || []));
  const actualDynasties = dynastyEntries.filter((dynasty) => !collectionIds.has(dynasty.id) && !nestedDynastyIds.has(dynasty.id));
  const yearValues = dynastyEntries.flatMap((dynasty) => dynasty.members.flatMap((person) => [person.born, person.died]
    .map((value) => {
      const text = String(value ?? '');
      const match = text.match(/(?:^|[^0-9])(\d{3,4})(?![0-9])/);
      if (!match) return null;
      const year = Number(match[1]);
      return /до\s+н\.?\s*э\.?/i.test(text) ? -year : year;
    })
    .filter((year) => year != null)));

  function formatCentury(year) {
    const century = Math.floor((Math.abs(year) - 1) / 100) + 1;
    return year < 0 ? `${century} в. до н. э.` : `${century} в.`;
  }
  function updateHeroStats() {
    const minYear = Math.min(...yearValues);
    const maxYear = Math.max(...yearValues);
    document.getElementById('dynastyStat').textContent = actualDynasties.length;
    document.getElementById('figureStat').textContent = dynastyEntries.reduce((sum, dynasty) => sum + dynasty.members.length, 0);
    document.getElementById('periodStat').textContent = `${formatCentury(minYear)}–${formatCentury(maxYear)}`;
    document.getElementById('heroDynastyCountText').textContent = `${actualDynasties.length} династий и отдельная подборка викингов`;
    const calloutText = document.getElementById('collectionCalloutText');
    const vikings = window.DYNASTIES.vikings;
    if (calloutText && vikings) {
      const nested = collectionNestedDynasties(vikings);
      const total = vikings.members.length + nested.reduce((sum, dynasty) => sum + dynasty.members.length, 0);
      calloutText.textContent = `Отдельных людей: ${vikings.members.length} · вложенных династий: ${nested.length} · персоналий: ${total}. Всё это доступно в общем поиске династий и правителей.`;
    }
  }

  let activeDynastyCard = null;
  let currentDynastyId = 'romanovs';
  let currentParentCollectionId = null;
  let lastFocusedElement = null;
  let drawFrame = 0;

  function updateThemeControl() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeLabel.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
    document.querySelector('meta[name="theme-color"]').content = isDark ? '#292422' : '#f7f6f4';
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
    } catch (_) { /* Сайт работает и без сохранения настройки. */ }
    updateThemeControl();
    scheduleConnections();
  }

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
    more.textContent = person.nickname ? 'Происхождение прозвища →' : 'Подробнее →';

    button.append(portrait, name, life, nickname, more);
    return button;
  }

  function collectionNestedDynasties(collection) {
    return (collection.nestedDynastyIds || []).map((id) => window.DYNASTIES[id]).filter(Boolean);
  }

  function collectionDynastyCard(dynasty) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'collection-dynasty-card';
    button.dataset.dynasty = dynasty.id;
    button.setAttribute('aria-label', `Открыть династию: ${dynasty.name}`);

    const kicker = document.createElement('span');
    kicker.className = 'collection-dynasty-card__kicker';
    kicker.textContent = dynasty.period;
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
    more.textContent = 'Открыть династию →';

    button.append(kicker, title, meta, summary, more);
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
    const collator = new Intl.Collator('ru', { sensitivity: 'base' });
    const ordered = [
      ...regionOrder.filter((region) => groups.has(region)),
      ...[...groups.keys()].filter((region) => !regionOrder.includes(region)).sort(collator.compare)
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
  }

  function renderTree(dynasty) {
    treeGenerations.replaceChildren();
    const isCollection = collectionIds.has(dynasty.id);
    treeGenerations.classList.toggle('collection-gallery', isCollection);
    if (isCollection) {
      renderCollection(dynasty);
      return;
    }
    const generations = new Map();
    dynasty.members.forEach((person) => {
      if (!generations.has(person.generation)) generations.set(person.generation, []);
      generations.get(person.generation).push(person);
    });

    [...generations.keys()].sort((a, b) => a - b).forEach((generationNumber) => {
      const section = document.createElement('section');
      section.className = 'generation';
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

  function drawConnections() {
    drawFrame = 0;
    if (treeScreen.hidden) return;
    const dynasty = window.DYNASTIES[currentDynastyId];
    if (!dynasty) return;
    if (collectionIds.has(dynasty.id)) {
      treeConnections.replaceChildren();
      return;
    }
    const memberMap = new Map(dynasty.members.map((person) => [person.id, person]));
    const canvasRect = treeCanvas.getBoundingClientRect();
    // Абсолютный SVG сам входит в scroll-размеры древа и не должен влиять на их расчёт.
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
        const startX = parentRect.left + parentRect.width / 2 - canvasRect.left;
        const startY = parentRect.bottom - canvasRect.top;
        const endX = childRect.left + childRect.width / 2 - canvasRect.left + offsetX;
        const endY = childRect.top - canvasRect.top;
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

    // Группируем линии по промежуткам поколений и разносим по вертикали
    // только пересекающиеся горизонтальные шины разных родителей.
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

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        if (group.edges.length === 1) {
          const edge = group.edges[0];
          path.setAttribute('d', `M ${edge.startX} ${edge.startY} V ${busY} H ${edge.endX} V ${edge.endY}`);
        } else {
          const minBusX = Math.min(group.startX, ...group.edges.map((edge) => edge.endX));
          const maxBusX = Math.max(group.startX, ...group.edges.map((edge) => edge.endX));
          const segments = [`M ${group.startX} ${group.edges[0].startY} V ${busY}`];
          if (maxBusX - minBusX > 0.5) segments.push(`M ${minBusX} ${busY} H ${maxBusX}`);
          group.edges.forEach((edge) => {
            segments.push(`M ${edge.endX} ${busY} V ${edge.endY}`);
          });
          path.setAttribute('d', segments.join(' '));
        }
        treeConnections.appendChild(path);

        group.edges.forEach((edge) => {
          const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          dot.setAttribute('cx', edge.endX);
          dot.setAttribute('cy', edge.endY - 2);
          dot.setAttribute('r', 2.5);
          treeConnections.appendChild(dot);
        });
      });
    });
  }

  function scheduleConnections() {
    if (drawFrame) cancelAnimationFrame(drawFrame);
    drawFrame = requestAnimationFrame(() => requestAnimationFrame(drawConnections));
  }

  function showTree(dynastyId, sourceCard) {
    const dynasty = window.DYNASTIES[dynastyId];
    if (!dynasty) return;
    currentDynastyId = dynastyId;
    activeDynastyCard = sourceCard || document.querySelector(`[data-dynasty="${dynastyId}"]`);
    const parentCollection = dynastyCollections.find((collection) => (collection.nestedDynastyIds || []).includes(dynastyId));
    currentParentCollectionId = parentCollection?.id || null;
    const isCollection = collectionIds.has(dynasty.id);
    const isNested = Boolean(currentParentCollectionId);
    renderTree(dynasty);
    document.getElementById('treeTitle').textContent = dynasty.heading || `Дом ${dynasty.name}`;
    treeScroll.classList.toggle('tree-scroll--collection', isCollection);
    treeCanvas.classList.toggle('tree-canvas--collection', isCollection);
    document.querySelector('.tree-legend').hidden = isCollection;
    document.querySelector('.tree-heading .kicker').textContent = isCollection
      ? 'Галерея прозвищ'
      : isNested ? 'Династия в подборке' : 'Родословное древо';
    const backText = isCollection ? 'Назад к каталогу' : isNested ? 'Назад к подборке' : 'Назад к династиям';
    backButton.setAttribute('aria-label', backText);
    backButton.lastChild.textContent = backText;
    document.querySelector('.tree-intro__hint').hidden = isCollection;
    document.getElementById('treeScroll').setAttribute('aria-label', isCollection
      ? 'Подборка: Викинги. Люди с прозвищами сгруппированы по странам и регионам; группы не обозначают родственные связи.'
      : `Древо: ${dynasty.name}. На небольшом экране прокручивайте древо по горизонтали.`);
    const meta = document.getElementById('treeMeta');
    meta.replaceChildren();
    const nested = isCollection ? collectionNestedDynasties(dynasty) : [];
    const regions = isCollection ? [...new Set(dynasty.members.map((person) => person.region).filter(Boolean))] : [];
    const metaParts = [dynasty.period, dynasty.country];
    if (isCollection) {
      metaParts.push(`Отдельных людей: ${dynasty.members.length}`, `Регионов: ${regions.length}`, `Вложенных династий: ${nested.length}`);
    } else {
      metaParts.push(`${dynasty.members.length} персоналий`);
    }
    metaParts.forEach((text) => {
      const item = document.createElement('span');
      item.textContent = text;
      meta.appendChild(item);
    });
    document.getElementById('treeIntroText').textContent = dynasty.intro;
    dynastyScreen.hidden = true;
    treeScreen.hidden = false;
    treeScroll.scrollLeft = Math.max(0, (treeCanvas.offsetWidth - treeScroll.clientWidth) / 2);
    document.title = `${dynasty.name} — Мировые династии правления`;
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    backButton.focus({ preventScroll: true });
    scheduleConnections();
  }

  function showDynasties(returnFocus = true) {
    treeScreen.hidden = true;
    dynastyScreen.hidden = false;
    currentParentCollectionId = null;
    document.title = 'Мировые династии правления';
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    if (returnFocus && activeDynastyCard) activeDynastyCard.focus({ preventScroll: true });
  }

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

    function fillSource(elementId, url, label) {
      const link = document.getElementById(elementId);
      link.hidden = !url;
      link.removeAttribute('href');
      link.textContent = '';
      link.removeAttribute('aria-label');
      if (!url) return;
      link.href = url;
      link.textContent = `${label} ↗`;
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
    fillSource('modalPhotoSource', person.photoSource, 'Источник изображения и лицензия');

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

  function normalizeCatalogText(value) {
    // NBSP и другие юникод-пробелы приводим к обычному пробелу, ё → е,
    // диакритика снимается, регистр — нижний.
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
    if (!catalog || !search || !clearSearch || !alphabet) return;

    const sourceCards = [...catalog.querySelectorAll(':scope > [data-dynasty]')];
    const catalogLabel = catalog.querySelector(':scope > .dynasty-grid__label');
     const futureCard = catalog.querySelector(':scope > .dynasty-card--future');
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
    const countries = new Map();
    const countryOrder = new Intl.Collator('ru', { sensitivity: 'base' });

    sourceCards.forEach((card) => {
      const names = (card.dataset.countries || 'Прочие').split('·').map((item) => item.trim()).filter(Boolean);
      const title = card.querySelector('.dynasty-card__title')?.textContent.trim() || '';
      const countryNames = names.length ? names : ['Прочие'];
      // Индекс поиска: только название династии и связанные страны (без описаний/дат/имён).
      const searchFields = [normalizeCatalogText(title), ...countryNames.map(normalizeCatalogText)];
      countryNames.forEach((country) => {
        if (!countries.has(country)) countries.set(country, []);
        countries.get(country).push({ card, title, id: card.dataset.dynasty, searchFields });
      });
    });

    catalog.replaceChildren();
    if (catalogLabel) catalog.append(catalogLabel);
    const sections = new Map();
    [...countries.keys()].sort(countryOrder.compare).forEach((country, index) => {
      const slug = `country-${index}`;
      const section = document.createElement('section');
      section.className = 'country-section';
      section.dataset.country = country;
      section.id = slug;
      const heading = document.createElement('h3');
      const toggle = document.createElement('button');
      toggle.className = 'country-section__toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', `${slug}-content`);
      toggle.innerHTML = `<span>${country}</span><span class="country-section__count"></span><span class="country-section__chevron" aria-hidden="true">⌄</span>`;
      heading.appendChild(toggle);
      const content = document.createElement('div');
      content.className = 'country-section__content';
      content.id = `${slug}-content`;
      content.hidden = true;
      const grid = document.createElement('div');
      grid.className = 'country-section__grid';
      content.appendChild(grid);
      section.append(heading, content);
      catalog.appendChild(section);
      sections.set(country, { section, toggle, content, grid, records: countries.get(country).sort((a, b) => countryOrder.compare(a.title, b.title)) });
      toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!expanded));
        content.hidden = expanded;
      });
    });

    if (futureCard) catalog.appendChild(futureCard);

    let queryActive = false;
    const alphabetCollator = new Intl.Collator('ru', { sensitivity: 'base' });

    function rebuildAlphabet(letters) {
      alphabet.replaceChildren();
      [...letters].sort(alphabetCollator.compare).forEach((letter) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.letter = letter;
        button.textContent = letter;
        button.setAttribute('aria-label', `Перейти к династиям на «${letter}»`);
        button.addEventListener('click', () => {
          const first = [...sections.values()]
            .flatMap(({ grid }) => [...grid.querySelectorAll('.dynasty-card')])
            .find((card) => normalizeCatalogText(card.querySelector('.dynasty-card__title')?.textContent).charAt(0).toUpperCase() === letter);
          first?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
          first?.focus({ preventScroll: true });
        });
        alphabet.appendChild(button);
      });
    }

    function renderCatalog() {
      const query = normalizeCatalogText(search.value.trim());
      const wasQueryActive = queryActive;
      queryActive = Boolean(query);
      document.querySelector('.collection-callout').hidden = queryActive || Boolean(document.getElementById('personSearch')?.value.trim());
      const uniqueMatches = new Set();
      const visibleLetters = new Set();
      // Совпадение с полем (название или страна): короткий запрос — по началу,
      // длинный — подстрокой. Короткие запросы не попадают в середину («ро»≠Каролинги).
      const fieldMatches = (field, q) => (q.length < 3 ? field.startsWith(q) : field.includes(q));
      // Совпадает ли страна секции с запросом (тогда показываем все её династии).
      const countryMatchesQuery = (country) => query && fieldMatches(normalizeCatalogText(country), query);
      const countryEntries = [...sections.values()];
      countryEntries.forEach(({ section, toggle, content, grid, records }) => {
        grid.replaceChildren();
        const country = section.dataset.country;
        const matches = records.filter(({ title, searchFields, id }) => {
           if (!query) return true;
          const nameField = normalizeCatalogText(title);
          const nameHit = fieldMatches(nameField, query);
          // Страна учитывается только если запрос совпал с названием этой страны (а не с чужой),
          // иначе мультистрановые династии протекали бы в посторонние секции.
          const countryHit = countryMatchesQuery(country) && searchFields.some((field) => field.includes(query));
          return nameHit || countryHit;
        });
        matches.forEach(({ card, title, id }) => {
          grid.appendChild(card.cloneNode(true));
          uniqueMatches.add(id);
          visibleLetters.add(normalizeCatalogText(title).charAt(0).toUpperCase());
        });
        section.hidden = matches.length === 0;
        section.querySelector('.country-section__count').textContent = `${matches.length}`;
        if (query) {
          // Во время активного поиска все секции с результатами раскрыты.
          toggle.setAttribute('aria-expanded', String(matches.length > 0));
          content.hidden = matches.length === 0;
        } else if (wasQueryActive) {
          // Переход от непустого запроса к пустому: детерминированный сброс —
          // все секции закрыты (ручное раскрытие при пустом поиске не трогаем,
          // потому что при пустом неактивном поиске состояние не сбрасывается).
          toggle.setAttribute('aria-expanded', 'false');
          content.hidden = true;
        }
      });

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
            card.classList.add('collection-search-results__card');
            grid.appendChild(card);
          });
          nestedResults.append(heading, grid);
        }
      }

      clearSearch.hidden = !search.value;
      const statusParts = [];
      if (uniqueMatches.size) statusParts.push(`Найдено династий: ${uniqueMatches.size}`);
      if (nestedMatches.length) statusParts.push(`в подборке «Викинги»: ${nestedMatches.length}`);
      if (searchStatus) searchStatus.textContent = query
        ? (statusParts.length ? statusParts.join(' · ') : 'Ничего не найдено. Попробуйте другое название или страну.')
        : `Династий в каталоге: ${sourceCards.length}`;
      // Указатель виден только при активном поиске с результатами.
      const showAlphabet = queryActive && uniqueMatches.size > 0;
      alphabet.hidden = !showAlphabet;
      if (showAlphabet) rebuildAlphabet(visibleLetters);
    }

    search.addEventListener('input', renderCatalog);
    clearSearch.addEventListener('click', () => { search.value = ''; renderCatalog(); search.focus(); });
    renderCatalog();

    // Поиск по правителям
    const personSearch = document.getElementById('personSearch');
    const clearPersonSearch = document.getElementById('clearPersonSearch');
    const personSearchResults = document.getElementById('personSearchResults');
    const personSearchStatus = document.getElementById('personSearchStatus');

    if (personSearch && clearPersonSearch && personSearchResults && personSearchStatus) {
      let currentFocusIndex = -1;
      const MAX_PERSON_RESULTS = 8;
      const personCollator = new Intl.Collator('ru', { sensitivity: 'base' });

      // «Николай 2» → «николай ii»: в данных порядковые — римскими цифрами,
      // а нормализованный текст всегда в нижнем регистре.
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

      // Ранг релевантности совпадения (чем меньше, тем выше):
      // 1 — точное совпадение полного имени или прозвища;
      // 2 — имя/прозвище начинается с запроса;
      // 3 — начало отдельного слова (имя, фамилия, римская цифра);
      // 4 — совпадение внутри слова (только для запросов длиной 3+ букв).
      // Многословный запрос («иван грозный», «николай 2») разбивается на слова:
      // каждое слово должно совпасть с одним из полей (имя или прозвище),
      // ранг — лучший из частичных рангов. Однословный работает как раньше.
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
        document.querySelector('.collection-callout').hidden = Boolean(personSearch.value.trim() || search.value.trim());
        const query = normalizeCatalogText(personSearch.value.trim());
        if (!query) {
          personSearchResults.hidden = true;
          personSearch.setAttribute('aria-expanded', 'false');
          personSearchStatus.textContent = '';
          return;
        }

        // Собираем все совпадения с рейтингом
        const matches = [];
        const seenPersons = new Set();
        for (const dynasty of dynastyEntries) {
          for (const person of dynasty.members) {
            // Дубликат — это одно и то же лицо в нескольких династиях
            // (или двойная вставка человека в древо). В пределах одной династии
            // полные тёзки с разными прозвищами остаются отдельными строками.
            const personKey = `${person.id}·${dynasty.id}`;
            if (seenPersons.has(personKey)) continue;
            seenPersons.add(personKey);
            const nameNorm = normalizeCatalogText(person.name);
            const nicknameNorm = person.nickname ? normalizeCatalogText(person.nickname) : '';
            const rank = personMatchRank(person, person.nickname, query);
            if (rank != null) {
              matches.push({ person, dynasty, type: rank === 1 ? 'exact' : rank === 2 ? 'starts' : rank === 3 ? 'word-start' : 'contains', rank });
            }
          }
        }

        // Сортировка: сначала по рангу, затем по алфавиту/порядку появления
        matches.sort((a, b) => {
          if (a.rank !== b.rank) return a.rank - b.rank;
          return personCollator.compare(a.person.name, b.person.name) || personCollator.compare(a.dynasty.name, b.dynasty.name);
        });

        // Ограничиваем список
        const limitedMatches = matches.slice(0, MAX_PERSON_RESULTS);

        if (limitedMatches.length === 0) {
          personSearchResults.hidden = true;
          personSearch.setAttribute('aria-expanded', 'false');
          personSearchStatus.textContent = 'Ничего не найдено';
          return;
        }

        // Создаём варианты
        personSearchResults.replaceChildren();
        limitedMatches.forEach(({ person, dynasty, type }, index) => {
          const option = document.createElement('div');
          option.className = 'person-search__option';
          option.setAttribute('role', 'option');
          option.setAttribute('aria-selected', 'false');
          option.dataset.index = index;
          const displayName = limitedMatches[index].type === 'exact' ? `${person.name} (${person.nickname ? `«${person.nickname}»` : 'Нет прозвища'})` : limitedMatches[index].type === 'starts' ? (person.nickname ? `${person.name} «${person.nickname}»` : person.name) : person.name;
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
            // Фокус при закрытии карточки вернётся на кнопку человека в древе,
            // а не на скрытый пункт выдачи поиска.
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

      // Клавиатурная навигация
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
          if (i === currentFocusIndex) {
            opt.scrollIntoView({ block: 'nearest' });
          }
        });
      }

      clearPersonSearch.addEventListener('click', () => {
        personSearch.value = '';
        clearPersonSearch.hidden = true;
        personSearchResults.hidden = true;
        personSearch.setAttribute('aria-expanded', 'false');
        personSearchStatus.textContent = '';
        document.querySelector('.collection-callout').hidden = Boolean(search.value.trim());
        personSearch.focus();
      });
    }
  }

    updateHeroStats();
    setupCatalog();
  document.addEventListener('click', (event) => {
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
  treeGenerations.addEventListener('click', (event) => {
    const node = event.target.closest('[data-person-id]');
    if (node) openPerson(node.dataset.personId);
  });
  treeGenerations.addEventListener('load', scheduleConnections, true);
  modalClose.addEventListener('click', closePerson);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closePerson();
  });
  document.addEventListener('keydown', (event) => {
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
  window.addEventListener('resize', scheduleConnections, { passive: true });
  if ('ResizeObserver' in window) {
    const connectionObserver = new ResizeObserver(scheduleConnections);
    connectionObserver.observe(treeScroll);
    connectionObserver.observe(treeCanvas);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleConnections);
  }

  updateThemeControl();
})();
