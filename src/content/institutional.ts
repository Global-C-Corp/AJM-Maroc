/**
 * Contenu institutionnel de référence (docs/specs/09_CONTENT.md).
 *
 * ⚠️ Texte institutionnel à utiliser EXACTEMENT — ne pas reformuler sans instruction AJM.
 * Version française révisée et validée par AJM pour la page d’accueil.
 *
 * La version anglaise a été confirmée par AJM. Les versions AR / HE sont des traductions complètes
 * établies depuis la source française (le nom officiel reste en caractères latins). Toute
 * correction demandée par AJM se fait ici, sans toucher au français.
 */
import type { Locale } from '@/lib/i18n/config'

type Localized = { fr: string } & Partial<Record<Exclude<Locale, 'fr'>, string>>

export const institutionalText: Localized = {
  fr: 'Les Amis du Judaïsme Marocain (AJM) est une association à but non lucratif, fondée en 2016 à l’initiative de citoyens marocains juifs et musulmans.\n\nSon objet associatif porte sur la préservation du patrimoine juif marocain, matériel et immatériel, la diffusion des connaissances relatives à la culture judéo-marocaine et la transmission de ses différentes expressions historiques et culturelles.\n\nL’AJM développe, à l’échelle nationale et internationale, des programmes culturels, éducatifs, scientifiques et patrimoniaux, en collaboration avec des acteurs institutionnels, académiques et associatifs.',
  en: 'Les Amis du Judaïsme Marocain (AJM) is a non-profit association founded in 2016 on the initiative of Jewish and Muslim Moroccan citizens.\n\nIts mission is to preserve Morocco’s tangible and intangible Jewish heritage, disseminate knowledge about Moroccan Jewish culture, and transmit its different historical and cultural expressions.\n\nAJM develops cultural, educational, scientific and heritage programmes at national and international level, in collaboration with institutional, academic and civil-society partners.',
  ar: 'Les Amis du Judaïsme Marocain (AJM) جمعية غير ربحية تأسست سنة 2016 بمبادرة من مواطنين مغاربة يهود ومسلمين.\n\nيتمثّل غرضها الجمعوي في صون التراث اليهودي المغربي المادي وغير المادي، ونشر المعرفة بالثقافة اليهودية المغربية، ونقل مختلف تعبيراتها التاريخية والثقافية.\n\nتطوّر AJM برامج ثقافية وتربوية وعلمية وتراثية على المستويين الوطني والدولي، بالتعاون مع فاعلين مؤسساتيين وأكاديميين وجمعويين.',
  he: 'Les Amis du Judaïsme Marocain (AJM) היא עמותה ללא כוונת רווח שנוסדה בשנת 2016 ביוזמת אזרחים מרוקאים יהודים ומוסלמים.\n\nמטרות העמותה הן שימור המורשת היהודית המרוקאית, המוחשית והבלתי מוחשית, הפצת הידע על התרבות היהודית־מרוקאית והנחלת ביטוייה ההיסטוריים והתרבותיים השונים.\n\nAJM מפתחת תוכניות תרבותיות, חינוכיות, מדעיות ומורשתיות ברמה הלאומית והבינלאומית, בשיתוף גורמים מוסדיים ואקדמיים ועם עמותות.',
}

export const heroTitle: Localized = {
  fr: 'Préservation, valorisation et transmission du patrimoine judéo-marocain',
  en: 'Preserving, promoting and transmitting Moroccan Jewish heritage',
  ar: 'صون التراث اليهودي المغربي وتثمينه ونقله',
  he: 'שימור, קידום והעברת המורשת היהודית המרוקאית',
}

/**
 * Accroche du hero, titre de la section « L’association » et axes : rédaction française validée.
 * EN : traduction confirmée par AJM. AR / HE : traductions complètes depuis le français.
 */
export const heroLede: Localized = {
  fr: 'Créée en 2016, l’AJM œuvre à la sauvegarde du patrimoine juif marocain, au développement de la connaissance de la culture judéo-marocaine et à la reconnaissance de sa place dans l’histoire et l’identité nationale.',
  en: 'Founded in 2016, AJM works to safeguard Moroccan Jewish heritage, deepen knowledge of Moroccan Jewish culture and affirm its place in the country’s history and national identity.',
  ar: 'تعمل AJM، منذ تأسيسها سنة 2016، على صون التراث اليهودي المغربي، وتطوير المعرفة بالثقافة اليهودية المغربية، وتعزيز الاعتراف بمكانتها في التاريخ والهوية الوطنية.',
  he: 'מאז הקמתה בשנת 2016, AJM פועלת לשימור המורשת היהודית המרוקאית, להעמקת הידע על התרבות היהודית המרוקאית ולהכרה במקומה בהיסטוריה ובזהות הלאומית.',
}

export const associationHeading: Localized = {
  fr: 'Une association engagée dans la valorisation du judaïsme marocain',
  en: 'An association committed to promoting Moroccan Judaism',
  ar: 'جمعية ملتزمة بتثمين اليهودية المغربية',
  he: 'עמותה המחויבת לקידום יהדות מרוקו',
}

export const pressIntro: Localized = {
  fr: 'Retrouvez la couverture médiatique des activités, des initiatives et des interventions de l’association dans la presse nationale et internationale.',
  en: 'Discover national and international media coverage of the association’s activities, initiatives and public interventions.',
  ar: 'اطّلعوا على التغطية الإعلامية لأنشطة الجمعية ومبادراتها ومداخلاتها في الصحافة الوطنية والدولية.',
  he: 'הכירו את הסיקור בתקשורת הלאומית והבינלאומית של פעילויות העמותה, יוזמותיה והופעותיה הציבוריות.',
}

export const latestNewsIntro: Localized = {
  fr: 'Retrouvez les dernières activités de l’AJM, ses manifestations culturelles, ses rencontres institutionnelles et l’évolution de ses projets au Maroc et à l’international.',
  en: 'Discover AJM’s latest activities, cultural events, institutional meetings and project developments in Morocco and internationally.',
  ar: 'تابعوا أحدث أنشطة AJM وفعالياتها الثقافية ولقاءاتها المؤسساتية وتطور مشاريعها في المغرب وعلى المستوى الدولي.',
  he: 'עקבו אחר הפעילויות האחרונות של AJM, אירועי התרבות, המפגשים המוסדיים והתפתחויות הפרויקטים שלה במרוקו ובעולם.',
}

/** Année de création (texte institutionnel). */
export const foundingYear = 2016

export const associationAxes: Array<{
  icon: 'home-2' | 'music-note-circle' | 'user-collaborate-group' | 'feather-pen' | 'earth-1'
  title: Localized
  text: Localized
}> = [
  {
    icon: 'home-2',
    title: {
      fr: 'Patrimoine matériel',
      en: 'Tangible heritage',
      ar: 'التراث المادي',
      he: 'מורשת מוחשית',
    },
    text: {
      fr: 'Sauvegarde, réhabilitation et valorisation des sites, édifices et biens patrimoniaux liés à la présence juive au Maroc.',
      en: 'Preserving, rehabilitating and promoting sites, buildings and heritage assets connected to the Jewish presence in Morocco.',
      ar: 'صون وإعادة تأهيل وتثمين المواقع والمباني والممتلكات التراثية المرتبطة بالحضور اليهودي في المغرب.',
      he: 'שימור, שיקום וקידום אתרים, מבנים ונכסי מורשת הקשורים לנוכחות היהודית במרוקו.',
    },
  },
  {
    icon: 'music-note-circle',
    title: {
      fr: 'Patrimoine immatériel',
      en: 'Intangible heritage',
      ar: 'التراث غير المادي',
      he: 'מורשת בלתי מוחשית',
    },
    text: {
      fr: 'Documentation et valorisation des pratiques culturelles, traditions, langues et expressions artistiques du judaïsme marocain.',
      en: 'Documenting and promoting the cultural practices, traditions, languages and artistic expressions of Moroccan Judaism.',
      ar: 'توثيق وتثمين الممارسات الثقافية والتقاليد واللغات والتعبيرات الفنية لليهودية المغربية.',
      he: 'תיעוד וקידום המנהגים התרבותיים, המסורות, השפות והביטויים האמנותיים של יהדות מרוקו.',
    },
  },
  {
    icon: 'user-collaborate-group',
    title: { fr: 'Transmission', en: 'Transmission', ar: 'النقل والتوارث', he: 'הנחלה' },
    text: {
      fr: 'Développement de programmes éducatifs, pédagogiques et culturels destinés à différents publics.',
      en: 'Developing educational, pedagogical and cultural programmes for different audiences.',
      ar: 'تطوير برامج تربوية وتعليمية وثقافية موجّهة إلى فئات مختلفة من الجمهور.',
      he: 'פיתוח תוכניות חינוכיות, פדגוגיות ותרבותיות לקהלים שונים.',
    },
  },
  {
    icon: 'feather-pen',
    title: {
      fr: 'Recherche et publications',
      en: 'Research and publications',
      ar: 'البحث والمنشورات',
      he: 'מחקר ופרסומים',
    },
    text: {
      fr: 'Contribution à la production et à la diffusion de connaissances sur l’histoire et la culture judéo-marocaines.',
      en: 'Contributing to the production and dissemination of knowledge about Moroccan Jewish history and culture.',
      ar: 'المساهمة في إنتاج ونشر المعرفة حول التاريخ والثقافة اليهودية المغربية.',
      he: 'תרומה ליצירה ולהפצה של ידע על ההיסטוריה והתרבות היהודית המרוקאית.',
    },
  },
  {
    icon: 'earth-1',
    title: {
      fr: 'Relations internationales',
      en: 'International relations',
      ar: 'العلاقات الدولية',
      he: 'יחסים בינלאומיים',
    },
    text: {
      fr: 'Développement de partenariats et de coopérations avec les institutions et organisations nationales et internationales.',
      en: 'Developing partnerships and cooperation with national and international institutions and organisations.',
      ar: 'تطوير الشراكات وأوجه التعاون مع المؤسسات والمنظمات الوطنية والدولية.',
      he: 'פיתוח שותפויות ושיתופי פעולה עם מוסדות וארגונים לאומיים ובינלאומיים.',
    },
  },
]

/** Découpage des paragraphes éditoriaux, sans modifier le texte. */
export function institutionalParagraphs(text: string): string[] {
  return text.split('\n\n')
}

/** Retourne le texte dans la locale demandée, ou le français (avec sa langue réelle). */
export function pickLocalized(value: Localized, locale: Locale): { text: string; lang: Locale } {
  const localized = value[locale as Exclude<Locale, 'fr'>]
  if (locale !== 'fr' && localized) return { text: localized, lang: locale }
  return { text: value.fr, lang: 'fr' }
}

/**
 * Données initiales des 11 projets officiels (seed Payload uniquement — jamais lues par le site).
 * Icônes : correspondance des maquettes HTML. `legacyIcon` = icône du premier seed, remplacée au
 * prochain seed seulement si l’éditeur ne l’a pas modifiée.
 * Slugs, `schemaType` et `familyLabel` : mission D-06 §8.1 (slugs renommés par la migration
 * `20261211_193534_rename_project_slugs`). Noms, ordre et descriptions : 09_CONTENT (inchangés).
 */
export const projectSeeds = [
  {
    order: 1,
    slug: 'madem',
    schemaType: 'Project',
    familyLabel: 'Programme',
    shortName: 'MADEM',
    icon: 'passport-globe',
    legacyIcon: 'airport-plane',
    name: 'Le Maroc aujourd’hui et demain (MADEM)',
    description:
      'Organisation de voyages d’étude destinés aux jeunes juifs d’origine marocaine résidant à l’étranger, afin de leur permettre d’appréhender les réalités politiques, économiques, sociales, culturelles et religieuses du Maroc contemporain.',
  },
  {
    order: 2,
    slug: 'maroc-en-mouvement',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'megaphone-1',
    legacyIcon: 'presentation',
    name: 'Le Maroc en Mouvement',
    description:
      'Organisation de rencontres, de conférences et de réunions d’information à l’international, consacrées aux évolutions, aux enjeux et aux perspectives de développement du Maroc.',
  },
  {
    order: 3,
    slug: 'jewish-days',
    schemaType: 'EventSeries',
    familyLabel: 'Série d’événements',
    icon: 'tickets',
    legacyIcon: 'music-note-circle',
    name: 'Jewish Days',
    description:
      'Programmation annuelle de manifestations culturelles dans différentes villes du Royaume, associant conférences, expositions, concerts, projections et visites de sites patrimoniaux.',
  },
  {
    order: 4,
    slug: 'relations-internationales',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'earth-1',
    name: 'Relations internationales',
    description:
      'Développement d’un réseau de relations avec les associations, les musées, les bibliothèques et les organisations philanthropiques partageant un intérêt pour le judaïsme marocain.',
  },
  {
    order: 5,
    slug: 'cooperation-academique',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'graduation-cap',
    name: 'Coopération académique internationale',
    description:
      'Établissement de conventions de coopération avec des universités, des instituts et des laboratoires de recherche, en vue d’inscrire les missions de l’association dans une démarche scientifique pérenne.',
  },
  {
    order: 6,
    slug: 'projets-educatifs',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'school',
    name: 'Coopération pour projets éducatifs',
    description:
      'Contribution à l’intégration de la culture judéo-marocaine dans les programmes scolaires, en collaboration avec le ministère de l’Éducation nationale, et organisation d’activités pédagogiques et de séminaires de formation.',
  },
  {
    order: 7,
    slug: 'edition',
    schemaType: 'Project',
    familyLabel: 'Publications',
    icon: 'book-reading',
    name: 'Édition',
    description:
      'Participation à la production et à la diffusion de publications, de ressources documentaires, de supports cartographiques et de contenus audiovisuels consacrés au judaïsme marocain.',
  },
  {
    order: 8,
    slug: 'rehabilitation',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'screwdriver-wrench',
    legacyIcon: 'watchtower-castle',
    name: 'Réhabilitation',
    description:
      'Initiation, promotion et accompagnement de projets de réhabilitation et de valorisation des lieux historiques de présence juive au Maroc.',
  },
  {
    order: 9,
    slug: 'spectacles',
    schemaType: 'EventSeries',
    familyLabel: 'Série d’événements',
    icon: 'theater-mask',
    name: 'Production de spectacles',
    description:
      'Production et diffusion de créations théâtrales, musicales et artistiques en lien avec l’objet culturel de l’association, à destination du grand public.',
  },
  {
    order: 10,
    slug: 'cours-hebreu',
    schemaType: 'Course',
    familyLabel: 'Cours',
    icon: 'dictionary-language-book',
    name: 'Cours d’hébreu',
    description:
      'Organisation de cours interactifs d’hébreu en ligne, en partenariat avec l’École de tourisme de l’Université de Haïfa.',
  },
  {
    order: 11,
    slug: 'fetes-juives',
    schemaType: 'EventSeries',
    familyLabel: 'Série d’événements',
    icon: 'calendar-mark',
    legacyIcon: 'party-popper',
    name: 'Célébration des fêtes juives',
    description:
      'Organisation de rencontres à l’occasion des fêtes et célébrations du calendrier juif, permettant aux publics de différentes confessions de découvrir leurs dimensions culturelles et traditionnelles.',
  },
] as const

/** Coordonnées initiales (seed des Réglages du site). */
export const contactSeed = {
  officeAddress: '8 rue, Abou Inane\n10000 Rabat - Maroc',
  // TODO(AJM): quartier reçu corrompu (« Youssou a ») — non affiché tant que non validé.
  headOfficeAddress:
    'Av. Ouled Mrah, résidence Dar Fatouma Imm. B, appt.15,\nquartier Youssou a, Rabat - Maroc',
  headOfficeConfirmed: false,
  phone: '+212 (0) 537 70 84 52',
  email: 'ajm.maroc@hotmail.com',
}

/** Attributs `lang` / `dir` d’un texte affiché en repli français sur une page d’une autre langue. */
export function fallbackAttrs(
  picked: { lang: Locale },
  locale: Locale,
): { lang?: string; dir?: 'ltr' } {
  return picked.lang !== locale ? { lang: picked.lang, dir: 'ltr' } : {}
}
