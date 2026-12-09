// Гедиминовичи: великие князья литовские и их непосредственная линия власти.
(() => {
  'use strict';
  function member(data) {
    const image = window.DYNASTY_IMAGE_SOURCES?.[data.id] || {};
    const photo = image.file ? `./assets/${image.file}?v=2` : './assets/no-portrait.svg?v=2';
    return { ...data, initials: `${data.name.split(' ').map((part) => part[0]).join('.')}.`,
      photo, photoKind: image.kind || 'Портрет не найден; используется знак отсутствия изображения',
      photoArtist: image.artist || '—', photoLicense: image.license || '—', photoSource: image.source || 'https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia',
      nickname: data.nickname || null, father: data.father || null, mother: data.mother || null, spouse: data.spouse || null, children: data.children || [] };
  }
  Object.assign(window.DYNASTIES, {
    gediminids: {
      id: 'gediminids', name: 'Гедиминовичи', heading: 'Династия Гедиминовичей', period: '1316–1572', country: 'Литва · Польша',
      intro: 'Правители Великого княжества Литовского от Гедимина до последнего Ягеллона. Ягеллоны уже представлены отдельным разделом и здесь не дублируются: показана предшествующая и переходная линия великих князей.',
      members: [
        { id: 'ged_vytenis', name: 'Витень', born: 'ок. 1260', died: 1316, title: 'Великий князь Литовский', reign: 'Правление: ок. 1295–1316', generation: 0, bio: 'Предшественник и, по наиболее распространённой версии, старший брат Гедимина. Точные даты правления реконструируются по источникам XIII–XIV веков.' },
        { id: 'ged_gediminas', name: 'Гедимин', born: 'ок. 1275', died: 1341, title: 'Великий князь Литовский', reign: 'Правление: 1316–1341', generation: 0, bio: 'Укрепил Великое княжество Литовское и основал династическую линию, названную по его имени. В латинской переписке использовал формулу «король литовцев и многих русинов», не равную общепризнанной коронации.', children: ['ged_jaunutis', 'ged_algirdas', 'ged_keistutis'] },
        { id: 'ged_jaunutis', name: 'Явнут', born: 'ок. 1306', died: 'после 1366', title: 'Великий князь Литовский', reign: 'Правление: 1341–1345', generation: 1, bio: 'Сын Гедимина. Был смещён братьями Ольгердом и Кейстутом; точные даты жизни известны приблизительно.', father: 'ged_gediminas' },
        { id: 'ged_algirdas', name: 'Ольгерд', born: 'ок. 1296', died: 1377, title: 'Великий князь Литовский', reign: 'Правление: 1345–1377', generation: 1, bio: 'Расширил Великое княжество Литовское на восток. Его правление проходило в сотрудничестве с Кейстутом; линия их потомков показана отдельными ветвями.', father: 'ged_gediminas', children: ['ged_jogaila', 'ged_svitrigaila'] },
        { id: 'ged_keistutis', name: 'Кейстут', born: 'ок. 1297', died: 1382, title: 'Великий князь Литовский', reign: 'Правление: 1381–1382', generation: 1, bio: 'Соправитель Ольгерда и защитник западных границ от Тевтонского ордена. В 1381 году занял престол, но вскоре погиб в борьбе с Ягайло.', father: 'ged_gediminas', children: ['ged_vytautas', 'ged_sigismund'] },
        { id: 'ged_jogaila', name: 'Ягайло', born: 'ок. 1351', died: 1434, title: 'Великий князь Литовский; король Польши', reign: 'Литва: 1377–1381 и 1382–1434 · Польша: 1386–1434', generation: 2, bio: 'Великий князь Литовский и после Кревской унии король Польши Владислав II. Период 1381–1382 принадлежал Кейстуту; польско-литовская линия Ягеллонов уже вынесена в отдельное древо.', father: 'ged_algirdas' },
        { id: 'ged_svitrigaila', name: 'Швитригайло', born: 'ок. 1370', died: 1452, title: 'Великий князь Литовский', reign: 'Правление: 1430–1432', generation: 2, bio: 'Сын Ольгерда. После смерти Витовта стал великим князем, но был свергнут в ходе гражданской войны и борьбы группировок знати.', father: 'ged_algirdas' },
        { id: 'ged_vytautas', name: 'Витовт', born: 'ок. 1350', died: 1430, title: 'Великий князь Литовский', reign: 'Фактическая власть: с 1392 · формально: 1401–1430', generation: 2, nickname: 'Великий', bio: 'Сын Кейстута, фактический правитель Великого княжества Литовского. Попытка коронации в 1430 году не состоялась: корона не прибыла до его смерти.', father: 'ged_keistutis' },
        { id: 'ged_sigismund', name: 'Сигизмунд Кейстутович', born: 'ок. 1365', died: 1440, title: 'Великий князь Литовский', reign: 'Правление: 1432–1440', generation: 2, bio: 'Сын Кейстута и брат Витовта. Его правление стало частью кризиса, последовавшего за смертью Витовта.', father: 'ged_keistutis' }
      ].map(member)
    }
  });
})();
