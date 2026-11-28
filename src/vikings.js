// Тематическая подборка эпохи викингов: отдельные люди и вложенные династии.
// Порядок карточек в галерее тематический и не обозначает родство.
(() => {
  'use strict';
  function member(data) {
    const image = window.DYNASTY_IMAGE_SOURCES?.[data.id] || {};
    return { ...data, initials: `${data.name.split(' ').map((part) => part[0]).join('.')}.`, photo: image.file ? `./assets/${image.file}?v=2` : './assets/no-portrait.svg?v=2',
      photoKind: image.kind || 'Для конкретного человека не найдено надёжно атрибутированного свободного изображения', photoArtist: image.artist || '—', photoLicense: image.license || '—',
      photoSource: image.source || 'https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia', nickname: data.nickname || null,
      father: data.father || null, mother: null, spouse: null, children: data.children || [] };
  }
  Object.assign(window.DYNASTIES, {
    vikings: {
      id: 'vikings', name: 'Викинги', heading: 'Люди эпохи викингов', period: 'ок. 800–1066', country: 'Скандинавия · Северная Атлантика',
      intro: 'Тематическая подборка исторических и полулегендарных людей эпохи викингов. Внутри неё — отдельные люди с прозвищами и три вложенные династии: Инглинги, Хорфагеры и Кнютлинги. Порядок карточек в галерее тематический: он не обозначает поколения или родственные связи.',
      nestedDynastyIds: ['ynglings', 'harfagers', 'knytlinga'],
      members: [
         { id: 'vik_leif_lucky', name: 'Лейф Эрикссон', born: 'ок. 970', died: 'ок. 1020', title: 'Мореплаватель и исследователь Северной Атлантики', reign: 'Деятельность: конец X – начало XI века', generation: 1, nickname: 'Счастливый', bio: 'Историчность Лейфа вероятна; подробности плаваний известны главным образом из поздних саг. Археологические данные подтверждают скандинавское поселение в Л’Анс-о-Медоуз около 1000 года, но не доказывают каждую деталь саг.' },
         { id: 'vik_ragnar_lodbrok', name: 'Рагнар Лодброк', born: 'IX век (традиционно)', died: 'IX век (традиционно)', title: 'Полулегендарный воин и правитель', reign: 'Даты жизни и правления не установлены', generation: 2, nickname: 'Лодброк', bio: 'Полулегендарная фигура саг. Имя, вероятно, объединяет сведения о нескольких исторических военачальниках; прозвище и единая биография не подтверждены современными Рагнару источниками.' },
         { id: 'vik_ivar_boneless', name: 'Ивар Бескостный', born: 'не установлено', died: 'ок. 873', title: 'Предводитель Великой языческой армии', reign: 'Деятельность: середина IX века', generation: 2, nickname: 'Бескостный', bio: 'Имеет вероятное историческое ядро и связан с походами в Англии в IX веке. Подробности биографии и происхождение прозвища в значительной степени зависят от поздней саговой традиции.' }
      ].map(member)
    }
  });
})();
