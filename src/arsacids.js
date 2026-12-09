// Арсакиды: цари Парфии; спорные даты и соперничество отмечены.
(() => {
  'use strict';
  function member(data) {
    const image = window.DYNASTY_IMAGE_SOURCES?.[data.id] || {};
    return { ...data, initials: `${data.name.split(' ').map((part) => part[0]).join('.')}.`,
      photo: `./assets/arsacids/${data.id}.webp?v=1`, photoKind: image.kind || 'Изображение на монете или исторический источник',
      photoArtist: image.artist || 'См. источник изображения', photoLicense: image.license || 'См. источник', photoSource: image.source,
      nickname: data.nickname || null, father: data.father || null, mother: null, spouse: null, children: data.children || [] };
  }
  Object.assign(window.DYNASTIES, {
    arsacids: {
      id: 'arsacids', name: 'Арсакиды', heading: 'Династия Арсакидов', period: 'ок. 247 до н. э.–227', country: 'Парфия',
      intro: 'Тридцать два царя и соперника — от Аршака I до Артабана IV. Датировка ряда правлений приблизительна; показаны подтверждённые отцовские связи, в спорных случаях линии не проводятся.',
      members: [
        { id: 'ars_arsaces_i', name: 'Аршак I', born: 'неизвестно', died: 'ок. 217 до н. э.', title: 'Основатель Парфянского царства', reign: 'Правление: ок. 247–217 до н. э.', generation: 0, bio: 'Основал независимое парфянское государство.', children: ['ars_arsaces_ii'] },
        { id: 'ars_arsaces_ii', name: 'Аршак II', born: 'неизвестно', died: 'ок. 191 до н. э.', title: 'Царь Парфии', reign: 'Правление: ок. 217–191 до н. э.', generation: 1, bio: 'Сын и ранний преемник основателя династии.', father: 'ars_arsaces_i' },
        { id: 'ars_priapatius', name: 'Приапатий', born: 'неизвестно', died: 'ок. 176 до н. э.', title: 'Царь Парфии', reign: 'Правление: ок. 191–176 до н. э.', generation: 2, bio: 'Внучатый племянник Аршака I. Правил в начале расширения Парфии.', children: ['ars_phraates_i', 'ars_mithridates_i', 'ars_artabanus_i'] },
        { id: 'ars_phraates_i', name: 'Фраат I', born: 'неизвестно', died: 'ок. 171 до н. э.', title: 'Царь Парфии', reign: 'Правление: ок. 176–171 до н. э.', generation: 3, bio: 'Сын Приапатия. Расширил владения к Эльбурсу.', father: 'ars_priapatius' },
        { id: 'ars_mithridates_i', name: 'Митридат I', born: 'неизвестно', died: '132 до н. э.', title: 'Царь Парфии', reign: 'Правление: 171–132 до н. э.', generation: 3, nickname: 'Великий', bio: 'Сын Приапатия. Превратил Парфию в великую державу.', father: 'ars_priapatius', children: ['ars_phraates_ii'] },
        { id: 'ars_artabanus_i', name: 'Артабан I', born: 'неизвестно', died: '124 до н. э.', title: 'Царь Парфии', reign: 'Правление: 127–124 до н. э.', generation: 3, bio: 'Сын Приапатия и брат Митридата I. Продолжал войны на восточных границах.', father: 'ars_priapatius', children: ['ars_mithridates_ii'] },
        { id: 'ars_phraates_ii', name: 'Фраат II', born: 'неизвестно', died: '127 до н. э.', title: 'Царь Парфии', reign: 'Правление: 132–127 до н. э.', generation: 4, bio: 'Сын Митридата I. Погиб в войне с кочевниками.', father: 'ars_mithridates_i' },
        { id: 'ars_mithridates_ii', name: 'Митридат II', born: 'неизвестно', died: '91 до н. э.', title: 'Царь Парфии', reign: 'Правление: 124–91 до н. э.', generation: 4, nickname: 'Великий', bio: 'Сын Артабана I. Расширил парфянское влияние и принял титул царя царей.', father: 'ars_artabanus_i', children: ['ars_gotarzes_i'] },
        { id: 'ars_sinatruces', name: 'Синатрук', born: 'неизвестно', died: 'ок. 70 до н. э.', title: 'Царь Парфии', reign: 'Правление: ок. 75–70 до н. э.', generation: 4, bio: 'Вернулся к власти в позднем возрасте.', children: ['ars_phraates_iii'] },
        { id: 'ars_gotarzes_i', name: 'Готарз I', born: 'неизвестно', died: 'ок. 80 до н. э.', title: 'Царь Парфии', reign: 'Правление: 91–80 до н. э.', generation: 5, bio: 'Сын Митридата II. Правил после отца.', father: 'ars_mithridates_ii', children: ['ars_orodes_i'] },
        { id: 'ars_phraates_iii', name: 'Фраат III', born: 'неизвестно', died: '57 до н. э.', title: 'Царь Парфии', reign: 'Правление: 70–57 до н. э.', generation: 5, bio: 'Сын Синатрука. Современник римской экспансии на востоке.', father: 'ars_sinatruces', children: ['ars_orodes_ii'] },
        { id: 'ars_orodes_i', name: 'Ород I', born: 'неизвестно', died: 'ок. 75 до н. э.', title: 'Царь Парфии', reign: 'Правление: ок. 80–75 до н. э.', generation: 6, bio: 'Сын Готарза I. Правление известно главным образом по монетам.', father: 'ars_gotarzes_i' },
        { id: 'ars_orodes_ii', name: 'Ород II', born: 'неизвестно', died: '37 до н. э.', title: 'Царь Парфии', reign: 'Правление: 57–37 до н. э.', generation: 6, bio: 'Сын Фраата III. При нём парфяне разбили римлян при Каррах.', father: 'ars_phraates_iii', children: ['ars_phraates_iv'] },
        { id: 'ars_phraates_iv', name: 'Фраат IV', born: 'неизвестно', died: '2 до н. э.', title: 'Царь Парфии', reign: 'Правление: 37–2 до н. э.', generation: 7, bio: 'Сын Орода II. Заключил соглашения с Римом.', father: 'ars_orodes_ii', children: ['ars_phraates_v', 'ars_vonones_i'] },
        { id: 'ars_tiridates_ii', name: 'Тиридат II', born: 'неизвестно', died: 'неизвестно', title: 'Соперник за престол Парфии', reign: 'Правление: ок. 32–31 до н. э.', generation: 8, bio: 'Кратко захватил престол.' },
        { id: 'ars_phraates_v', name: 'Фраат V', born: 'неизвестно', died: 4, title: 'Царь Парфии', reign: 'Правление: 2 до н. э.–4', generation: 8, bio: 'Сын Фраата IV. Правил вместе с матерью Мусой.', father: 'ars_phraates_iv' },
        { id: 'ars_vonones_i', name: 'Вонон I', born: 'неизвестно', died: 19, title: 'Царь Парфии', reign: 'Правление: 8–12', generation: 8, bio: 'Сын Фраата IV. Бывший заложник в Риме; был изгнан.', father: 'ars_phraates_iv' },
        { id: 'ars_orodes_iii', name: 'Ород III', born: 'неизвестно', died: 6, title: 'Царь Парфии', reign: 'Правление: 4–6', generation: 8, bio: 'Краткое правление при нестабильности.' },
        { id: 'ars_artabanus_ii', name: 'Артабан II', born: 'неизвестно', died: 'ок. 38', title: 'Царь Парфии', reign: 'Правление: 12–35', generation: 9, bio: 'Внук Фраата IV по материнской линии. Победил Вонона I и укрепил власть.', children: ['ars_vardanes_i', 'ars_gotarzes_ii'] },
        { id: 'ars_tiridates_iii', name: 'Тиридат III', born: 'неизвестно', died: 'неизвестно', title: 'Соперник за престол Парфии', reign: 'Правление: 35–36', generation: 9, bio: 'Внук Фраата IV. Был поддержан Римом, но быстро потерял власть.' },
        { id: 'ars_vardanes_i', name: 'Вардан I', born: 'неизвестно', died: 46, title: 'Царь Парфии', reign: 'Правление: 40–46', generation: 10, bio: 'Сын Артабана II. Боролся с братом Готарзом II.', father: 'ars_artabanus_ii' },
        { id: 'ars_gotarzes_ii', name: 'Готарз II', born: 'неизвестно', died: 51, title: 'Царь Парфии', reign: 'Правление: 40–51', generation: 10, bio: 'Сын (по части источников приёмный) Артабана II. Удержал престол после гражданской войны.', father: 'ars_artabanus_ii' },
        { id: 'ars_vologases_i', name: 'Вологез I', born: 'неизвестно', died: 'ок. 78', title: 'Царь Парфии', reign: 'Правление: 51–78', generation: 10, bio: 'Сын Вонона II. Укрепил парфянскую культуру и влияние в Армении.', children: ['ars_pacorus_ii'] },
        { id: 'ars_pacorus_ii', name: 'Пакор II', born: 'неизвестно', died: 'ок. 110', title: 'Царь Парфии', reign: 'Правление: 78–110', generation: 11, bio: 'Сын Вологеза I. Его правление известно монетами и внешними связями.', father: 'ars_vologases_i' },
        { id: 'ars_vologases_iii', name: 'Вологез III', born: 'неизвестно', died: 'ок. 147', title: 'Царь Парфии', reign: 'Правление: 110–147', generation: 11, bio: 'Правил при соперничестве с Осроем I.' },
        { id: 'ars_osroes_i', name: 'Осрой I', born: 'неизвестно', died: 'ок. 129', title: 'Царь Парфии', reign: 'Правление: 109–129', generation: 11, bio: 'Брат Пакора II. Его конфликт с Траяном привёл к римскому вторжению.', children: ['ars_parthamaspates'] },
        { id: 'ars_mithridates_iv', name: 'Митридат IV', born: 'неизвестно', died: 'ок. 140', title: 'Соперник за престол Парфии', reign: 'Правление: ок. 129–140', generation: 11, bio: 'Брат Осроя I (в ряде классификаций Митридат V). Известен преимущественно монетами.', children: ['ars_vologases_iv'] },
        { id: 'ars_parthamaspates', name: 'Партамаспат', born: 'неизвестно', died: 'неизвестно', title: 'Царь Парфии при Риме', reign: 'Правление: 116–117', generation: 12, bio: 'Сын Осроя I. Был поставлен римлянами, но не удержал власть.', father: 'ars_osroes_i' },
        { id: 'ars_vologases_iv', name: 'Вологез IV', born: 'неизвестно', died: 191, title: 'Царь Парфии', reign: 'Правление: 147–191', generation: 12, bio: 'Сын Митридата IV (V). Правил во время войны с Римом.', father: 'ars_mithridates_iv', children: ['ars_vologases_v'] },
        { id: 'ars_vologases_v', name: 'Вологез V', born: 'неизвестно', died: 208, title: 'Царь Парфии', reign: 'Правление: 191–208', generation: 13, bio: 'Сын Вологеза IV. Столкнулся с новым римским вторжением.', father: 'ars_vologases_iv', children: ['ars_vologases_vi', 'ars_artabanus_iv'] },
        { id: 'ars_vologases_vi', name: 'Вологез VI', born: 'неизвестно', died: 'ок. 228', title: 'Царь Парфии', reign: 'Правление: 208–228', generation: 14, bio: 'Сын Вологеза V. Боролся с братом Артабаном IV.', father: 'ars_vologases_v' },
        { id: 'ars_artabanus_iv', name: 'Артабан IV', born: 'неизвестно', died: 227, title: 'Последний царь Арсакидов', reign: 'Правление: 213–227', generation: 14, bio: 'Сын Вологеза V. Был разбит Ардаширом I при Хормиздагане.', father: 'ars_vologases_v' }
      ].map(member)
    }
  });
})();
