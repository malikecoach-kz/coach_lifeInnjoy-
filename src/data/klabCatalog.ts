export type SessionId = 'theme-1' | 'theme-2' | 'theme-3' | 'theme-4' | 'theme-5';

export interface LabSession {
  id: SessionId;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  title: string;
  tag?: string;
  formatLabel: 'Арт-завтрак' | 'Культурная лаборатория';
  description: string;
  artworkFocus: string;
  dateLabel: string;
  timeLabel: string;
  isoStart: string;
  durationMinutes: number;
  venue: string;
  priceKzt: number;
  priceLabel: string;
  capacity: number;
  bookedCount: number;
  image: string;
  imageAlt: string;
  imagePosition: string;
  stampBg: string;
  rotation: string;
  clip: 't1' | 't2' | 't3' | 't4' | 't5' | 't6';
  isWide?: boolean;
}

export interface BookingRecord {
  id: string;
  code: string;
  sessionId: SessionId;
  name: string;
  contact: string;
  attendanceMode: 'in-person' | 'gift';
  note: string;
  createdAt: string;
  status: 'confirmed' | 'cancelled';
}

export const KLAB_INITIAL_SESSIONS: LabSession[] = [
  {
    id: 'theme-1',
    roman: 'I',
    title: 'Искусство быть собой',
    tag: 'ближайший арт-завтрак',
    formatLabel: 'Арт-завтрак',
    description:
      'Что делает человека индивидуальностью: талант, характер, опыт, выбор или признание окружающих?',
    artworkFocus: 'Автопортреты и ранние дневники художников',
    dateLabel: '12 апреля, суббота',
    timeLabel: '11:00 – 13:00',
    isoStart: '2026-04-12T11:00:00',
    durationMinutes: 120,
    venue: 'Кофейня-гостиная «Бюро», пр. Сатпаева, 24',
    priceKzt: 12000,
    priceLabel: '12 000 ₸',
    capacity: 10,
    bookedCount: 4,
    image: '/assets/klab/theme-1.jpg',
    imageAlt: 'Участники за арт-завтраком КЛаб с блокнотами и кофе',
    imagePosition: 'center 20%',
    stampBg: '#965000',
    rotation: '-1.1deg',
    clip: 't2',
    isWide: true,
  },
  {
    id: 'theme-2',
    roman: 'II',
    title: 'Внутренний дом',
    formatLabel: 'Культурная лаборатория',
    description:
      'Что создаёт ощущение дома: пространство, отношения или возможность быть собой?',
    artworkFocus: 'Камерные интерьеры Эдуара Вюйара и письма о доме',
    dateLabel: '19 апреля, суббота',
    timeLabel: '11:00 – 13:00',
    isoStart: '2026-04-19T11:00:00',
    durationMinutes: 120,
    venue: 'Кофейня-гостиная «Бюро», пр. Сатпаева, 24',
    priceKzt: 12000,
    priceLabel: '12 000 ₸',
    capacity: 10,
    bookedCount: 3,
    image: '/assets/klab/theme-2.jpg',
    imageAlt: 'Репродукция картины и чашка кофе на деревянном столе',
    imagePosition: 'center 30%',
    stampBg: '#4A3F35',
    rotation: '1.2deg',
    clip: 't3',
  },
  {
    id: 'theme-3',
    roman: 'III',
    title: 'Когда мир кажется нестабильным',
    formatLabel: 'Арт-завтрак',
    description:
      'Как люди переживали кризисы и ожидание перемен в разные эпохи?',
    artworkFocus: 'Полотно «Весна» Боттичелли и хроники эпох перемен',
    dateLabel: '26 апреля, суббота',
    timeLabel: '11:00 – 13:00',
    isoStart: '2026-04-26T11:00:00',
    durationMinutes: 120,
    venue: 'Кофейня-гостиная «Бюро», пр. Сатпаева, 24',
    priceKzt: 12000,
    priceLabel: '12 000 ₸',
    capacity: 10,
    bookedCount: 2,
    image: '/assets/klab/theme-3.jpg',
    imageAlt: 'Живой разговор с психологом за столом культурной лаборатории',
    imagePosition: 'center 25%',
    stampBg: '#965000',
    rotation: '-0.8deg',
    clip: 't4',
  },
  {
    id: 'theme-4',
    roman: 'IV',
    title: 'Невидимый труд',
    formatLabel: 'Культурная лаборатория',
    description:
      'Как представления о женственности влияли на возможности и самореализацию женщин?',
    artworkFocus: 'Работы Берты Моризо, Мэри Кассат и личные эссе',
    dateLabel: '3 мая, суббота',
    timeLabel: '11:00 – 13:00',
    isoStart: '2026-05-03T11:00:00',
    durationMinutes: 120,
    venue: 'Кофейня-гостиная «Бюро», пр. Сатпаева, 24',
    priceKzt: 12000,
    priceLabel: '12 000 ₸',
    capacity: 10,
    bookedCount: 2,
    image: '/assets/klab/theme-4.jpg',
    imageAlt: 'Творческая встреча: открытки, блокноты и обсуждение искусства',
    imagePosition: 'center 40%',
    stampBg: '#4A3F35',
    rotation: '1.0deg',
    clip: 't5',
  },
  {
    id: 'theme-5',
    roman: 'V',
    title: 'Красота, мастерство, процесс',
    formatLabel: 'Арт-завтрак',
    description:
      'Почему мастерство и красивые вещи могут быть частью хорошей жизни?',
    artworkFocus: 'Идеи ручного труда и внимательного созерцания',
    dateLabel: '10 мая, суббота',
    timeLabel: '11:00 – 13:00',
    isoStart: '2026-05-10T11:00:00',
    durationMinutes: 120,
    venue: 'Кофейня-гостиная «Бюро», пр. Сатпаева, 24',
    priceKzt: 12000,
    priceLabel: '12 000 ₸',
    capacity: 10,
    bookedCount: 1,
    image: '/assets/klab/theme-5.jpg',
    imageAlt: 'Материалы для набросков, бумага и тёплая атмосфера завтрака',
    imagePosition: 'center',
    stampBg: '#965000',
    rotation: '-1.3deg',
    clip: 't6',
  },
];

export const CLUB_FAQ = [
  {
    q: 'Нужно ли уметь рисовать?',
    a: 'Нет. Страница с наброском или несколькими словами нужна, чтобы заметить своё, а не показать результат.',
  },
  {
    q: 'Это терапия?',
    a: 'Нет. Это камерная встреча с элементами арт-терапевтического подхода. Она не заменяет психотерапию.',
  },
  {
    q: 'Можно ли прийти одной и никого не знать?',
    a: 'Да. Знакомиться ни с кем не нужно, формат этого не требует.',
  },
  {
    q: 'Что взять с собой?',
    a: 'Ничего не нужно: плотная бумага для набросков, карандаши, маркеры, блокнот и репродукции ждут вас на месте. Завтрак и кофе или чай уже включены в стоимость.',
  },
  {
    q: 'А если я не смогу прийти?',
    a: 'Можно бесплатно перенести запись на другую тему за 24 часа до начала встречи или передать место подруге — просто напишите Мадине или отмените бронь на открытке.',
  },
  {
    q: 'Как узнавать о следующих встречах?',
    a: 'Анонсы новых тем и открытой записи публикуются в Telegram и Instagram @coach_life_innjoy. Приходить можно на любую встречу, обязательств нет.',
  },
];
