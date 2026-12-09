// Аббасиды: багдадские халифы 750–1258 годов.
(() => {
  'use strict';
  function member(data) {
    const image = window.DYNASTY_IMAGE_SOURCES?.[data.id] || {};
    return { ...data, initials: `${data.name.split(' ').map((part) => part[0]).join('.')}.`,
      photo: `./assets/abbasids/${data.id}.webp?v=1`, photoKind: image.kind || 'Историческое изображение',
      photoArtist: image.artist || 'См. источник изображения', photoLicense: image.license || 'См. источник', photoSource: image.source,
      nickname: data.nickname || null, father: data.father || null, mother: null, spouse: null, children: data.children || [] };
  }
  Object.assign(window.DYNASTIES, {
    abbasids: {
      id: 'abbasids', name: 'Аббасиды', heading: 'Династия Аббасидов', period: '750–1258', country: 'Багдад',
      intro: 'Тридцать семь багдадских халифов — от ас-Саффаха до аль-Мустасима. Каирская линия Аббасидов в это древо не включена.',
      members: [
        { id: 'abb_saffah', name: 'Ас-Саффах', born: 721, died: 754, title: 'Халиф', reign: '750–754', generation: 0, nickname: 'Кровопроливец', bio: 'Основатель династии.' },
        { id: 'abb_mansur', name: 'Аль-Мансур', born: 714, died: 775, title: 'Халиф', reign: '754–775', generation: 0, bio: 'Старший брат ас-Саффаха. Основал Багдад.', children: ['abb_mahdi'] },
        { id: 'abb_mahdi', name: 'Аль-Махди', born: 744, died: 785, title: 'Халиф', reign: '775–785', generation: 1, bio: 'Сын аль-Мансура. Укреплял администрацию.', father: 'abb_mansur', children: ['abb_hadi', 'abb_harun'] },
        { id: 'abb_hadi', name: 'Аль-Хади', born: 764, died: 786, title: 'Халиф', reign: '785–786', generation: 2, bio: 'Сын аль-Махди.', father: 'abb_mahdi' },
        { id: 'abb_harun', name: 'Харун ар-Рашид', born: 763, died: 809, title: 'Халиф', reign: '786–809', generation: 2, bio: 'Сын аль-Махди. Его эпоха связана с расцветом Багдада.', father: 'abb_mahdi', children: ['abb_amin', 'abb_mamun', 'abb_mutasim'] },
        { id: 'abb_amin', name: 'Аль-Амин', born: 787, died: 813, title: 'Халиф', reign: '809–813', generation: 3, bio: 'Сын Харуна. Погиб в гражданской войне.', father: 'abb_harun' },
        { id: 'abb_mamun', name: 'Аль-Мамун', born: 786, died: 833, title: 'Халиф', reign: '813–833', generation: 3, bio: 'Сын Харуна. Победил брата и поддерживал науки.', father: 'abb_harun' },
        { id: 'abb_mutasim', name: 'Аль-Мутасим', born: 796, died: 842, title: 'Халиф', reign: '833–842', generation: 3, bio: 'Сын Харуна. Основал Самарру.', father: 'abb_harun', children: ['abb_wathiq', 'abb_mutawakkil'] },
        { id: 'abb_wathiq', name: 'Аль-Васик', born: 812, died: 847, title: 'Халиф', reign: '842–847', generation: 4, bio: 'Сын аль-Мутасима.', father: 'abb_mutasim', children: ['abb_muhtadi'] },
        { id: 'abb_mutawakkil', name: 'Аль-Мутаваккиль', born: 822, died: 861, title: 'Халиф', reign: '847–861', generation: 4, bio: 'Сын аль-Мутасима. Правил в Самарре.', father: 'abb_mutasim', children: ['abb_muntasir', 'abb_mutazz', 'abb_mutamid'] },
        { id: 'abb_muhtadi', name: 'Аль-Мухтади', born: 847, died: 870, title: 'Халиф', reign: '869–870', generation: 5, bio: 'Сын аль-Васика. Погиб в военном мятеже.', father: 'abb_wathiq' },
        { id: 'abb_mustaim', name: 'Аль-Мустаин', born: 836, died: 866, title: 'Халиф', reign: '862–866', generation: 5, bio: 'Внук аль-Мутасима. Правил во время анархии в Самарре.' },
        { id: 'abb_muntasir', name: 'Аль-Мунтасир', born: 837, died: 862, title: 'Халиф', reign: '861–862', generation: 5, bio: 'Сын аль-Мутаваккиля.', father: 'abb_mutawakkil' },
        { id: 'abb_mutazz', name: 'Аль-Мутазз', born: 847, died: 869, title: 'Халиф', reign: '866–869', generation: 5, bio: 'Сын аль-Мутаваккиля. Был свергнут и убит.', father: 'abb_mutawakkil' },
        { id: 'abb_mutamid', name: 'Аль-Мутамид', born: 842, died: 892, title: 'Халиф', reign: '870–892', generation: 5, bio: 'Сын аль-Мутаваккиля. Фактическая власть была у брата аль-Муваффака.', father: 'abb_mutawakkil' },
        { id: 'abb_mutadid', name: 'Аль-Мутадид', born: 857, died: 902, title: 'Халиф', reign: '892–902', generation: 6, bio: 'Внук аль-Мутаваккиля и сын аль-Муваффака. Восстановил часть влияния халифата.', children: ['abb_muktafi', 'abb_muqtadir', 'abb_qahir'] },
        { id: 'abb_muktafi', name: 'Аль-Муктафи', born: 877, died: 908, title: 'Халиф', reign: '902–908', generation: 7, bio: 'Сын аль-Мутадида. Подавил карматов.', father: 'abb_mutadid', children: ['abb_mustakfi'] },
        { id: 'abb_muqtadir', name: 'Аль-Муктадир', born: 895, died: 932, title: 'Халиф', reign: '908–932', generation: 7, bio: 'Сын аль-Мутадида. Наследовал ребёнком.', father: 'abb_mutadid', children: ['abb_radi', 'abb_muttaqi', 'abb_muti'] },
        { id: 'abb_qahir', name: 'Аль-Кахир', born: 899, died: 950, title: 'Халиф', reign: '929 · 932–934', generation: 7, bio: 'Сын аль-Мутадида. Дважды занимал престол.', father: 'abb_mutadid' },
        { id: 'abb_mustakfi', name: 'Аль-Мустакфи', born: 905, died: 949, title: 'Халиф', reign: '944–946', generation: 8, bio: 'Сын аль-Муктафи. Был низложен Буидами.', father: 'abb_muktafi' },
        { id: 'abb_radi', name: 'Ар-Ради', born: 909, died: 940, title: 'Халиф', reign: '934–940', generation: 8, bio: 'Сын аль-Муктадира. При нём усилилась власть эмиров.', father: 'abb_muqtadir' },
        { id: 'abb_muttaqi', name: 'Аль-Муттаки', born: 908, died: 968, title: 'Халиф', reign: '940–944', generation: 8, bio: 'Сын аль-Муктадира. Был ослеплён после свержения.', father: 'abb_muqtadir' },
        { id: 'abb_muti', name: 'Аль-Мути', born: 914, died: 974, title: 'Халиф', reign: '946–974', generation: 8, bio: 'Сын аль-Муктадира. Правил под контролем Буидов.', father: 'abb_muqtadir', children: ['abb_tai'] },
        { id: 'abb_tai', name: 'Ат-Таи', born: 932, died: 1003, title: 'Халиф', reign: '974–991', generation: 9, bio: 'Сын аль-Мути. Потерял реальную власть.', father: 'abb_muti' },
        { id: 'abb_qadir', name: 'Аль-Кадир', born: 947, died: 1031, title: 'Халиф', reign: '991–1031', generation: 9, bio: 'Внук аль-Муктадира. Укрепил религиозный авторитет.', children: ['abb_qaim'] },
        { id: 'abb_qaim', name: 'Аль-Каим', born: 1001, died: 1075, title: 'Халиф', reign: '1031–1075', generation: 10, bio: 'Сын аль-Кадира. Правил при сельджуках.', father: 'abb_qadir' },
        { id: 'abb_muqtadi', name: 'Аль-Муктади', born: 1056, died: 1094, title: 'Халиф', reign: '1075–1094', generation: 11, bio: 'Внук аль-Каима. Поддерживал сельджукскую администрацию.', children: ['abb_mustazhir'] },
        { id: 'abb_mustazhir', name: 'Аль-Мустазхир', born: 1078, died: 1118, title: 'Халиф', reign: '1094–1118', generation: 12, bio: 'Сын аль-Муктади. Его эпоха включала крестовые походы.', father: 'abb_muqtadi', children: ['abb_mustarshid', 'abb_muqtafi'] },
        { id: 'abb_mustarshid', name: 'Аль-Мустаршид', born: 1092, died: 1135, title: 'Халиф', reign: '1118–1135', generation: 13, bio: 'Сын аль-Мустазхира. Пытался вернуть военную самостоятельность.', father: 'abb_mustazhir', children: ['abb_rashid'] },
        { id: 'abb_muqtafi', name: 'Аль-Муктафи II', born: 1096, died: 1160, title: 'Халиф', reign: '1136–1160', generation: 13, bio: 'Сын аль-Мустазхира. Укрепил Багдад.', father: 'abb_mustazhir', children: ['abb_mustanjid'] },
        { id: 'abb_rashid', name: 'Ар-Рашид', born: 1109, died: 1138, title: 'Халиф', reign: '1135–1136', generation: 14, bio: 'Сын аль-Мустаршида. Был низложен сельджуками.', father: 'abb_mustarshid' },
        { id: 'abb_mustanjid', name: 'Аль-Мустанджид', born: 1124, died: 1170, title: 'Халиф', reign: '1160–1170', generation: 14, bio: 'Сын аль-Муктафи II.', father: 'abb_muqtafi', children: ['abb_mustadi'] },
        { id: 'abb_mustadi', name: 'Аль-Мустади', born: 1142, died: 1180, title: 'Халиф', reign: '1170–1180', generation: 15, bio: 'Сын аль-Мустанджида. Современник Саладина.', father: 'abb_mustanjid', children: ['abb_nasir'] },
        { id: 'abb_nasir', name: 'Ан-Насир', born: 1158, died: 1225, title: 'Халиф', reign: '1180–1225', generation: 16, bio: 'Сын аль-Мустади. Восстановил международный авторитет халифата.', father: 'abb_mustadi', children: ['abb_zahir'] },
        { id: 'abb_zahir', name: 'Аз-Захир', born: 1176, died: 1226, title: 'Халиф', reign: '1225–1226', generation: 17, bio: 'Сын ан-Насира.', father: 'abb_nasir', children: ['abb_mustansir'] },
        { id: 'abb_mustansir', name: 'Аль-Мустансир', born: 1192, died: 1242, title: 'Халиф', reign: '1226–1242', generation: 18, bio: 'Сын аз-Захира. Основал медресе Мустансирия.', father: 'abb_zahir', children: ['abb_mistasim'] },
        { id: 'abb_mistasim', name: 'Аль-Мустасим', born: 1213, died: 1258, title: 'Последний багдадский халиф', reign: '1242–1258', generation: 19, bio: 'Сын аль-Мустансира. Был убит после монгольского штурма Багдада.', father: 'abb_mustansir' }
      ].map(member)
    }
  });
})();
