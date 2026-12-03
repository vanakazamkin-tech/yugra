// Regional social research snapshot used by the population and education catalogues.
// Regional totals remain separate from municipal indicators and municipal rankings.
export const RESEARCH_DATE = '25 ноября 2026';
export const SOURCES = {
  births2024: { label: 'Региональная стратегия медицинской помощи, раздел III', url: 'https://base.garant.ru/412681287/daf75cc17d0d1b8b796480bc59f740b8/' },
  fertility: { label: 'Росстат: «Регионы России — 2025», таблица СКР в «Демоскопе»', url: 'https://db.demoscope.ru/weekly/2026/01109/biblio05.php' },
  births2025: { label: 'Тюменьстат: естественное движение, январь–февраль 2025', url: 'https://72.rosstat.gov.ru/storage/mediabank/Срочная%20информация%20ХМАО%20январь-февраль%202025.htm' },
  spo: { label: 'Федеральный мониторинг СПО — 2025: данные за 2024 год', url: 'https://monitoring.miccedu.ru/iam/2025/_spo/material.php?id=10908&type=2' },
  matrix: { label: 'Минпросвещения; обработка «Если быть точным»: матрица миграции СПО', url: 'https://tochno.st/datasets/monitoring_spo' },
  pending: { label: 'Федеральный мониторинг СПО: доступность материалов за 2025 год', url: 'https://monitoring.miccedu.ru/?m=spo' },
  admissions2024: { label: 'Дума Югры: исполнение закона об образовании в 2024 году', url: 'https://www.dumahmao.ru/povest/0748_4/28/7.pdf' },
  education2025: { label: 'Правительство Югры: отчёт за 2025 год, стр. 19', url: 'https://www.dumahmao.ru/povest/0756_3/02/03.pdf' },
  admissions2026: { label: 'СургутИнформ-ТВ: итоги приёма, 24 сентября 2026', url: 'https://sitv.ru/arhiv/news/na-pervye-kursy-ssuzov-v-yugre-v-etom-godu-zachislili-115-tysyachi-studentov/' },
  media: { label: '«Югра-News», 4 июня 2026: сведения о приёме из других регионов', url: 'https://ugra-news.ru/article/v_vuzakh_yugry_bolee_80_pervokursnikov_vypuskniki_shkol_okruga/' },
  holiday: { label: 'Сообщение Депздрава о новогодних праздниках 2026, перепечатка', url: 'https://myseldon.com/ru/news/index/340402997' },
};

export const BIRTH_ROWS = [
  { year: 2024, period: 'Январь–декабрь', births: 18742, rate: 10.6, fertility: 1.670, status: 'Годовые данные', source: 'births2024' },
  { year: 2024, period: 'Январь–февраль', births: 2956, rate: 10.2, fertility: null, status: 'Сопоставимый период', source: 'births2025' },
  { year: 2025, period: 'Январь–февраль', births: 2863, rate: 9.9, fertility: null, status: 'Неполный год', source: 'births2025' },
  { year: 2025, period: 'Январь–декабрь', births: null, rate: null, fertility: null, status: 'Подтверждённый итог не найден', source: null },
  { year: 2026, period: 'Январь–декабрь', births: null, rate: null, fertility: null, status: 'Год не завершён на дату среза', source: null },
];

export const SPO_2024 = { year: 2024, monitoringYear: 2025, incoming: 680, outgoing: 2176, stayed: 8252, educatedAbroad: 188 };
export const spoBalance = (flow) => flow.incoming == null || flow.outgoing == null ? null : flow.incoming - flow.outgoing;
export const MIGRATION_ROWS = [
  { ...SPO_2024, status: 'Сопоставимые данные СПО', source: 'spo' },
  { year: 2025, incoming: null, outgoing: null, stayed: null, status: 'Сопоставимый итог не найден', source: 'pending' },
  { year: 2026, incoming: null, outgoing: null, stayed: null, status: 'Сопоставимый итог не найден', source: null },
];

export const SPO_DESTINATIONS = [
  ['Свердловская область', 484], ['Тюменская область (без ХМАО и ЯНАО)', 452],
  ['Омская область', 188], ['Москва', 176], ['Республика Башкортостан', 127],
  ['Санкт-Петербург', 94], ['Республика Татарстан', 86], ['Челябинская область', 74],
  ['Курганская область', 59], ['Краснодарский край', 54], ['Пермский край', 54],
  ['Остальные направления', 328],
];

export const EDUCATION_ROWS = [
  { year: 2024, label: 'Приём / выпуск, высшее образование', value: '5 685 / 4 109 человек', note: 'Годовой приём и выпуск; не показатели миграции.', source: 'admissions2024' },
  { year: 2024, label: 'Приём / выпуск, СПО', value: '12 570 / 7 796 человек', note: 'Все приведённые в отчёте программы СПО.', source: 'admissions2024' },
  { year: 2025, label: 'Обучающиеся в вузах', value: '20 566 человек', note: 'Общий контингент, а не число первокурсников.', source: 'education2025' },
  { year: 2025, label: 'Зачислены в СПО за счёт бюджета Югры', value: '7 745 человек', note: 'Только региональное бюджетное финансирование.', source: 'education2025' },
  { year: 2025, label: 'Места в вузах за счёт бюджета Югры', value: '3 280 мест', note: 'Количество мест, а не общий приём.', source: 'education2025' },
  { year: 2026, label: 'Первокурсники СПО / вузов', value: 'Около 11 500 / почти 5 500 человек', note: 'Округлённые итоги, опубликованные 24 сентября. Не данные о приезде.', source: 'admissions2026' },
];
