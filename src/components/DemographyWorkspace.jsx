import { useEffect, useMemo, useState } from 'react';
import { BIRTH_ROWS, EDUCATION_ROWS, MIGRATION_ROWS, RESEARCH_DATE, SOURCES, SPO_2024, SPO_DESTINATIONS, spoBalance } from '../lib/demographyData';
import './DemographyWorkspace.css';

const number = (value, digits = 0) => value == null ? 'Нет данных' : new Intl.NumberFormat('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
const Source = ({ id }) => id ? <a href={SOURCES[id].url} target="_blank" rel="noreferrer">{SOURCES[id].label}</a> : <span className="dg-muted">Источник итогового значения не найден</span>;

const MUNICIPAL_GROUPS = [
  { key: 'population', label: 'Численность населения' },
  { key: 'natural', label: 'Естественное движение' },
  { key: 'migration', label: 'Миграция' },
  { key: 'structure', label: 'Возрастно-половая структура' },
  { key: 'all', label: 'Все демографические группы' },
];

function demographicGroup(row) {
  const code = String(row?.indicator_code ?? '').trim();
  const name = String(row?.indicator_name ?? '').toLocaleLowerCase('ru-RU');

  if (code === '8112027_total' || code === '8112027_urban') return 'population';
  if (['8112001', '8112003', '8112007', '8112008'].includes(code)) return 'natural';
  if (['8112021', '8112022', '8112023'].includes(code)) return 'migration';
  if (/^811201[456](?:_|$)/.test(code)) return 'structure';

  if (/миграц|прибывш|выбывш/.test(name)) return 'migration';
  if (/рождаем|смертн|родивш|умерш/.test(name)) return 'natural';
  if (/населен|возраст|половозраст/.test(name)) return 'population';
  return null;
}

function periodText(value) {
  const key = String(value ?? '').trim().toLowerCase();
  const labels = {
    annual: 'год',
    year: 'год',
    q1: 'I квартал',
    q2: 'II квартал',
    q3: 'III квартал',
    q4: 'IV квартал',
    h1: 'полугодие',
    h2: 'второе полугодие',
  };
  return labels[key] || (key && key !== 'null' ? key : 'период не указан');
}

function normalizeText(value) {
  return String(value ?? '').toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').trim();
}

function metricSummary(rows, code, municipalityId, municipalityCount, selectedYear) {
  const items = rows.filter((item) => item.code === code
    && (selectedYear === 'all' || item.year === Number(selectedYear)));
  if (!items.length) return null;

  if (municipalityId !== 'all') {
    const latest = items
      .filter((item) => item.municipalityId === municipalityId)
      .sort((a, b) => b.year - a.year)[0];
    return latest ? { value: latest.value, year: latest.year, coverage: 1, period: latest.period } : null;
  }

  const latestYear = Math.max(...items.map((item) => item.year));
  const inYear = items.filter((item) => item.year === latestYear);
  const byMunicipality = new Map();
  for (const item of inYear) {
    if (!byMunicipality.has(item.municipalityId)) byMunicipality.set(item.municipalityId, item);
  }
  const coverage = byMunicipality.size;
  const value = coverage === municipalityCount
    ? [...byMunicipality.values()].reduce((sum, item) => sum + item.value, 0)
    : null;
  const period = [...byMunicipality.values()][0]?.period || null;
  return { value, year: latestYear, coverage, period };
}

export default function DemographyWorkspace({ indicators = [], municipalities = [], sources = [] }) {
  const [year, setYear] = useState('all');
  const [municipalityId, setMunicipalityId] = useState('all');
  const [group, setGroup] = useState('population');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(60);

  const municipalityMap = useMemo(
    () => new Map((municipalities || []).map((item) => [String(item.id), item.name || item.id])),
    [municipalities]
  );
  const sourceMap = useMemo(
    () => new Map((sources || []).map((item) => [String(item.id), item])),
    [sources]
  );
  const municipalityOptions = useMemo(
    () => [...(municipalities || [])].sort((a, b) => String(a.name).localeCompare(String(b.name), 'ru-RU')),
    [municipalities]
  );

  const municipalRows = useMemo(() => (indicators || [])
    .map((row) => {
      const category = demographicGroup(row);
      const level = String(row?.geographic_level ?? '').trim().toLowerCase();
      const municipalityKey = String(row?.municipality_id ?? '').trim();
      const rawValue = row?.value;
      const value = rawValue == null || rawValue === '' ? NaN : Number(rawValue);
      if (!category || level !== 'municipality' || !municipalityKey || !Number.isFinite(value)) return null;

      const source = row.source_id ? sourceMap.get(String(row.source_id)) : null;
      return {
        id: row.id || [municipalityKey, row.indicator_code, row.reference_year, row.reference_period].join('-'),
        municipalityId: municipalityKey,
        municipalityName: municipalityMap.get(municipalityKey) || row.geographic_name || municipalityKey,
        code: String(row.indicator_code || ''),
        name: String(row.indicator_name || row.indicator_code || 'Показатель без названия'),
        category,
        year: Number(row.reference_year),
        period: periodText(row.reference_period),
        value,
        unit: String(row.unit || ''),
        sourceName: source?.name || row.source_id || 'Источник не указан',
        sourceUrl: row.source_url || source?.url || '',
      };
    })
    .filter((row) => row && Number.isInteger(row.year)),
  [indicators, municipalityMap, sourceMap]);

  const years = useMemo(
    () => [...new Set(municipalRows.map((row) => row.year))].sort((a, b) => b - a),
    [municipalRows]
  );

  const filteredRows = useMemo(() => {
    const query = normalizeText(search);
    return municipalRows
      .filter((row) => municipalityId === 'all' || row.municipalityId === municipalityId)
      .filter((row) => group === 'all' || row.category === group)
      .filter((row) => year === 'all' || row.year === Number(year))
      .filter((row) => !query || normalizeText([
        row.municipalityName, row.name, row.code, row.unit, row.sourceName,
      ].join(' ')).includes(query))
      .sort((a, b) => b.year - a.year
        || a.municipalityName.localeCompare(b.municipalityName, 'ru-RU')
        || a.name.localeCompare(b.name, 'ru-RU'));
  }, [municipalRows, municipalityId, group, year, search]);

  const municipalityCount = municipalityOptions.length || 22;
  const metrics = [
    { code: '8112027_total', label: 'Численность населения', hint: 'Оценка на 1 января' },
    { code: '8112003', label: 'Родившиеся', hint: 'Число рождений за год' },
    { code: '8112001', label: 'Умершие', hint: 'Число умерших за год' },
    { code: '8112023', label: 'Миграционный прирост / убыль', hint: 'Прибывшие минус выбывшие' },
  ].map((item) => ({ ...item, summary: metricSummary(municipalRows, item.code, municipalityId, municipalityCount, year) }));

  const matches = (row) => year === 'all' || row.year === Number(year);
  const balance = spoBalance(SPO_2024);
  const total = SPO_2024.stayed + SPO_2024.outgoing;
  const outgoingShare = SPO_2024.outgoing / total * 100;
  const cards = [
    { year: 2024, label: 'Родились в Югре', value: number(18742), detail: '2024 · полный год', source: 'births2024' },
    { year: 2025, label: 'Родились в Югре', value: number(2863), detail: '2025 · только январь–февраль', source: 'births2025' },
    { year: 2024, label: 'Баланс поступления в СПО', value: number(balance), detail: '2024 · межрегиональный обмен', source: 'spo' },
  ].filter(matches);

  useEffect(() => {
    setVisibleCount(60);
  }, [municipalityId, group, year, search]);

  return <section className="panel full-panel dg-workspace" aria-labelledby="dg-title">
    <header className="dg-header">
      <div><span className="eyebrow">ХМАО — ЮГРА · 2009–2026</span><h1 id="dg-title">Население и демографические процессы Югры</h1><p>Муниципальная статистика, естественное и миграционное движение, возрастная структура и региональный образовательный контекст.</p><span className="dg-muted">Срез исследования: {RESEARCH_DATE} года</span></div>
      <label className="dg-year">Период исследования<select value={year} onChange={(event) => setYear(event.target.value)}><option value="all">Все доступные годы</option>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
    </header>

    <div className="dg-notice"><strong>Как читать данные</strong><p>Муниципальные значения показываются отдельно от региональных итогов. Сумма по всем территориям выводится только при полном покрытии выбранного показателя; отсутствие наблюдения не заменяется нулём.</p></div>

    <section className="dg-panel dg-municipal-panel" aria-labelledby="dg-municipal">
      <div className="dg-section-heading"><div><h2 id="dg-municipal">Муниципальная демография</h2><p>Данные из общего статистического массива проекта: население, рождения и смерти, миграция, возрастно-половая структура.</p></div><span className="dg-tag">{municipalRows.length.toLocaleString('ru-RU')} наблюдений</span></div>
      <div className="dg-municipal-controls">
        <label><span>Муниципалитет</span><select value={municipalityId} onChange={(event) => setMunicipalityId(event.target.value)}><option value="all">Все 22 муниципалитета</option>{municipalityOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label><span>Группа показателей</span><select value={group} onChange={(event) => setGroup(event.target.value)}>{MUNICIPAL_GROUPS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label>
        <label><span>Год</span><select value={year} onChange={(event) => setYear(event.target.value)}><option value="all">Все годы</option>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label><span>Поиск</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Показатель, территория или код"/></label>
      </div>

      <div className="dg-municipal-metrics">
        {metrics.map((item) => {
          const summary = item.summary;
          const coverage = summary ? (municipalityId === 'all'
            ? summary.coverage + ' из ' + municipalityCount + ' МО'
            : 'Муниципальный показатель') : 'Нет наблюдений';
          const value = summary?.value == null ? '—' : number(summary.value);
          const detail = summary
            ? (summary.year + ' · ' + periodText(summary.period) + ' · ' + coverage)
            : 'Для выбранной территории значение не найдено';
          return <article className="dg-card dg-metric-card" key={item.code}>
            <span>{item.label}</span><strong>{value}</strong><p>{item.hint}</p><small>{detail}</small>
          </article>;
        })}
      </div>

      <div className="dg-municipal-table-heading"><strong>Наблюдения по выбранному срезу</strong><span>{filteredRows.length.toLocaleString('ru-RU')} записей</span></div>
      {filteredRows.length > 0 ? <div className="dg-table-wrap dg-municipal-table-wrap"><table><caption className="sr-only">Муниципальные демографические показатели</caption><thead><tr><th scope="col">Муниципалитет</th><th scope="col">Показатель</th><th scope="col">Значение</th><th scope="col">Единица</th><th scope="col">Период</th><th scope="col">Источник</th></tr></thead><tbody>{filteredRows.slice(0, visibleCount).map((row) => <tr key={row.id}><th scope="row">{row.municipalityName}</th><td>{row.name}<small>{row.code}</small></td><td className="dg-value-cell">{number(row.value, Number.isInteger(row.value) ? 0 : 2)}</td><td>{row.unit || '—'}</td><td>{row.year}<small>{row.period}</small></td><td>{row.sourceUrl ? <a href={row.sourceUrl} target="_blank" rel="noreferrer" title={row.sourceName}>{row.sourceName} ↗</a> : row.sourceName}</td></tr>)}</tbody></table></div> : <div className="dg-empty-state"><strong>Наблюдения не найдены</strong><p>Измените муниципалитет, группу показателей, год или поисковый запрос.</p></div>}
      {filteredRows.length > visibleCount && <button type="button" className="dg-load-more" onClick={() => setVisibleCount((value) => value + 60)}>Показать ещё 60 · осталось {filteredRows.length - visibleCount}</button>}
      <p className="dg-footnote">Возрастно-половые ряды представлены отдельно и не складываются с общей численностью населения. Показатели городского населения не подменяют муниципальные итоги. Источник и ссылка выводятся для каждой записи при наличии в наборе.</p>
    </section>

    {cards.length > 0 && <div className="dg-cards">{cards.map((card) => <article className="dg-card" key={card.label + card.year}><span>{card.label}</span><strong>{card.value}</strong><p>{card.detail}</p><Source id={card.source} /></article>)}</div>}

    <section className="dg-panel" aria-labelledby="dg-births"><div className="dg-section-heading"><div><h2 id="dg-births">Рождаемость в округе</h2><p>Региональные итоги и доступные сопоставимые периоды</p></div><span className="dg-tag">Росстат и региональные документы</span></div>
      <div className="dg-table-wrap"><table><caption className="sr-only">Рождаемость по годам и периодам</caption><thead><tr><th scope="col">Год и период</th><th scope="col">Родившиеся, человек</th><th scope="col">На 1 000 жителей, ‰</th><th scope="col">Статус и источник</th></tr></thead><tbody>{BIRTH_ROWS.filter(matches).map((row) => <tr key={row.year + row.period}><th scope="row">{row.year}<small>{row.period}</small></th><td>{number(row.births)}</td><td>{number(row.rate, 1)}</td><td><span className="dg-status">{row.status}</span><Source id={row.source} /></td></tr>)}</tbody></table></div>
      {(year === 'all' || year === '2024') && <p className="dg-footnote">Суммарный коэффициент рождаемости за 2024 год — <strong>1,670 ребёнка на женщину</strong>. Он отличается от числа рождений на 1 000 жителей. <Source id="fertility" /></p>}
      {year === 'all' && <div className="dg-comparison"><div><h3>Январь–февраль: одинаковый период</h3><p>В 2025 году на 93 рождения меньше, чем в 2024-м (−3,1%). Этот результат не описывает весь год.</p></div><div className="dg-bars" role="img" aria-label="Январь–февраль: 2024 год — 2 956 рождений; 2025 год — 2 863, снижение 3,1 процента."><div><span>2024</span><i style={{ width: '100%' }} /><b>2 956</b></div><div><span>2025</span><i style={{ width: 2863 / 2956 * 100 + '%' }} /><b>2 863</b></div></div></div>}
      {(year === 'all' || year === '2026') && <details className="dg-details"><summary>Оперативные сведения за начало 2026 года</summary><p>За новогодние праздники сообщалось о 382 детях: 190 мальчиках и 192 девочках, включая пять пар двойняшек. Это короткий праздничный период по медицинскому сообщению; он не заменяет годовую статистику Росстата.</p><Source id="holiday" /></details>}
    </section>

    <section className="dg-panel" aria-labelledby="dg-migration"><div className="dg-section-heading"><div><h2 id="dg-migration">Студенческая миграция</h2><p>Подтверждённый межрегиональный баланс доступен для СПО за 2024 год</p></div><span className="dg-tag">Колледжи и техникумы</span></div>
      <div className="dg-table-wrap"><table><caption className="sr-only">Межрегиональные потоки поступления в СПО</caption><thead><tr><th scope="col">Год</th><th scope="col">В Югру</th><th scope="col">Из Югры</th><th scope="col">Баланс</th><th scope="col">Статус и источник</th></tr></thead><tbody>{MIGRATION_ROWS.filter(matches).map((row) => <tr key={row.year}><th scope="row">{row.year}</th><td>{number(row.incoming)}</td><td>{number(row.outgoing)}</td><td className={spoBalance(row) == null ? '' : 'dg-balance'}>{number(spoBalance(row))}</td><td><span className="dg-status">{row.status}</span><Source id={row.source} /></td></tr>)}</tbody></table></div>
      <p className="dg-footnote">Охват: граждане РФ, получившие общее образование в соответствующем году и поступившие на программы СПО в охвате мониторинга. Регион школьного образования сопоставляется с регионом обучения. Физический переезд каждого человека отдельно не подтверждён. По вузам сопоставимое число уехавших за 2024–2026 годы не найдено.</p>
      {(year === 'all' || year === '2024') && <>
        <div className="dg-flow"><div><span>Поступили в Югру</span><strong>{number(SPO_2024.incoming)}</strong><small>из других регионов России</small></div><div className="dg-flow-result"><span>Приехавшие − уехавшие</span><strong>{number(balance)}</strong><small>680 − 2 176</small></div><div><span>Поступили из Югры</span><strong>{number(SPO_2024.outgoing)}</strong><small>в другие регионы России</small></div></div>
        <div className="dg-split"><div><h3>Сколько осталось учиться</h3><p><strong>{number(SPO_2024.stayed)} человек</strong> окончили школу в Югре и поступили в СПО внутри округа. Ещё {number(SPO_2024.outgoing)} выбрали другие регионы.</p><p>Из {number(total)} человек в этих двух направлениях поступления <strong>{number(100 - outgoingShare, 1)}% остались</strong> и <strong>{number(outgoingShare, 1)}% поступили за пределами округа</strong>.</p><p className="dg-muted">Дополнительно 188 граждан РФ окончили школу за рубежом и поступили в СПО Югры. В межрегиональный баланс России они не включены.</p></div><div><h3>Куда поступили из Югры</h3><div className="dg-destinations">{SPO_DESTINATIONS.map(([name, count]) => <div key={name}><span>{name}</span><strong>{number(count)}</strong></div>)}</div><p className="dg-footnote">Всего: {number(SPO_DESTINATIONS.reduce((sum, [, count]) => sum + count, 0))} человек. <Source id="matrix" /></p></div></div>
      </>}
      <p className="dg-footnote">На дату исследования страница мониторинга сообщает о подготовке материалов 2026 года по данным за 2025 год. Год мониторинга нельзя подставлять вместо года данных. <Source id="pending" /></p>
    </section>

    <section className="dg-panel" aria-labelledby="dg-education"><div className="dg-section-heading"><div><h2 id="dg-education">Приём, выпуск и численность студентов</h2><p>Контекст образовательной системы: эти величины не участвуют в миграционном балансе</p></div></div><div className="dg-table-wrap"><table><caption className="sr-only">Дополнительные образовательные показатели</caption><thead><tr><th scope="col">Год</th><th scope="col">Показатель</th><th scope="col">Значение</th><th scope="col">Охват и источник</th></tr></thead><tbody>{EDUCATION_ROWS.filter(matches).map((row) => <tr key={row.year + row.label}><th scope="row">{row.year}</th><td>{row.label}</td><td>{row.value}</td><td>{row.note}<small><Source id={row.source} /></small></td></tr>)}</tbody></table></div></section>
  </section>;
}
