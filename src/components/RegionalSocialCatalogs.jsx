import { useState } from 'react';
import { BIRTH_ROWS, EDUCATION_ROWS, MIGRATION_ROWS, RESEARCH_DATE, SOURCES, SPO_2024, SPO_DESTINATIONS, spoBalance } from '../lib/regionalSocialData';
import './RegionalSocialCatalogs.css';

const fmt = (value, digits = 0) => value == null ? '—' : new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: digits, maximumFractionDigits: digits,
}).format(value);

function SourceLink({ id }) {
  const source = id ? SOURCES[id] : null;
  return source
    ? <a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>
    : <span className="regional-social-muted">Подтверждённый источник итогового значения не найден</span>;
}

export function RegionalPopulationCatalog() {
  const [year, setYear] = useState('all');
  const rows = BIRTH_ROWS.filter((row) => year === 'all' || row.year === Number(year));
  const cards = [
    { year: 2024, label: 'Родились за год', value: fmt(18742), detail: '2024 · январь–декабрь' },
    { year: 2025, label: 'Родились за период', value: fmt(2863), detail: '2025 · только январь–февраль' },
    { year: 2024, label: 'Суммарный коэффициент рождаемости', value: fmt(1.670, 3), detail: '2024 · ребёнка на женщину' },
  ].filter((item) => year === 'all' || item.year === Number(year));
  const janFeb2024 = BIRTH_ROWS.find((row) => row.year === 2024 && row.period === 'Январь–февраль');
  const janFeb2025 = BIRTH_ROWS.find((row) => row.year === 2025 && row.period === 'Январь–февраль');
  const janFebChange = janFeb2024?.births && janFeb2025?.births
    ? (janFeb2025.births / janFeb2024.births - 1) * 100 : null;

  return <section className="population-trend-panel panel regional-social-panel" aria-labelledby="regional-births-title">
    <div className="section-heading">
      <div className="heading-label"><span className="heading-icon"><span aria-hidden="true">◉</span></span>
        <div><h2 id="regional-births-title">Рождаемость в Югре</h2><p>Региональные показатели населения · отдельно от муниципальных рядов</p></div>
      </div>
      <span className="section-tag">НАСЕЛЕНИЕ · ОКРУГ</span>
    </div>
    <div className="regional-social-controls">
      <label className="official-trend-select"><span>Год и период</span>
        <select value={year} onChange={(event) => setYear(event.target.value)}>
          <option value="all">Все доступные периоды</option>
          {[2024, 2025, 2026].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
    </div>
    <div className="regional-social-context"><strong>Как читать данные</strong>
      <p>Числа относятся ко всему ХМАО — Югре. Неполные периоды подписаны отдельно. Прочерк означает отсутствие подтверждённого значения, а не ноль. Срез исследования: {RESEARCH_DATE} года.</p>
    </div>
    {cards.length > 0 && <div className="population-trend-kpis regional-social-kpis">
      {cards.map((card) => <article key={card.label + card.year}><span>{card.label}</span><strong>{card.value}</strong><small>{card.detail}</small></article>)}
    </div>}
    <div className="table-scroll official-trend-table-wrap" role="region" tabIndex={0} aria-label="Таблица рождаемости в Югре">
      <table className="ranking-table">
        <caption className="sr-only">Рождаемость по годам и периодам</caption>
        <thead><tr><th scope="col">Год и период</th><th scope="col">Родившиеся, человек</th><th scope="col">На 1 000 жителей, ‰</th><th scope="col">Статус и источник</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.year + '-' + row.period}>
          <td><strong>{row.year}</strong><small className="cell-subnote">{row.period}</small></td>
          <td className="number-cell">{fmt(row.births)}</td><td className="number-cell">{fmt(row.rate, 1)}</td>
          <td><span className="cell-subnote">{row.status}</span><SourceLink id={row.source}/></td>
        </tr>)}</tbody>
      </table>
    </div>
    {(year === 'all' || year === '2024') && <p className="source-panel-note">Суммарный коэффициент рождаемости за 2024 год — <strong>1,670 ребёнка на женщину</strong>. Он отличается от числа рождений на 1 000 жителей. Источники: <SourceLink id="fertility"/> и <SourceLink id="births2024"/>.</p>}
    {year === 'all' && janFebChange != null && <div className="regional-social-comparison">
      <div><h3>Январь–февраль: сопоставимый период</h3><p>В 2025 году на {fmt(janFeb2024.births - janFeb2025.births)} рождений меньше, чем в 2024-м ({fmt(janFebChange, 1)}%). Это сравнение двух месяцев, а не итог за год.</p></div>
      <div className="regional-social-bars" role="img" aria-label="Январь–февраль: 2024 год — 2 956 рождений; 2025 год — 2 863">
        <div><span>2024</span><i style={{ width: '100%' }}/><b>{fmt(janFeb2024.births)}</b></div>
        <div><span>2025</span><i style={{ width: (janFeb2025.births / janFeb2024.births * 100) + '%' }}/><b>{fmt(janFeb2025.births)}</b></div>
      </div>
    </div>}
    {(year === 'all' || year === '2026') && <details className="regional-social-details">
      <summary>Оперативные сведения за начало 2026 года</summary>
      <p>За новогодние праздники сообщалось о 382 детях: 190 мальчиках и 192 девочках, включая пять пар двойняшек. Это короткий праздничный период по медицинскому сообщению; он не заменяет годовую статистику Росстата.</p>
      <SourceLink id="holiday"/>
    </details>}
  </section>;
}

export function RegionalEducationCatalog() {
  const [year, setYear] = useState('all');
  const migrationRows = MIGRATION_ROWS.filter((row) => year === 'all' || row.year === Number(year));
  const educationRows = EDUCATION_ROWS.filter((row) => year === 'all' || row.year === Number(year));
  const balance = spoBalance(SPO_2024);
  const total = SPO_2024.stayed + SPO_2024.outgoing;
  const outgoingShare = total ? SPO_2024.outgoing / total * 100 : null;
  const destinationTotal = SPO_DESTINATIONS.reduce((sum, item) => sum + item[1], 0);
  const showFlow = year === 'all' || year === '2024';

  return <section className="population-trend-panel panel regional-social-panel" aria-labelledby="regional-education-title">
    <div className="section-heading">
      <div className="heading-label"><span className="heading-icon"><span aria-hidden="true">⌂</span></span>
        <div><h2 id="regional-education-title">Образование и студенческие потоки</h2><p>Приём, выпуск и межрегиональное распределение поступивших на программы СПО</p></div>
      </div>
      <span className="section-tag">ОБРАЗОВАНИЕ · ОКРУГ</span>
    </div>
    <div className="regional-social-controls">
      <label className="official-trend-select"><span>Год данных</span>
        <select value={year} onChange={(event) => setYear(event.target.value)}>
          <option value="all">Все доступные периоды</option>
          {[2024, 2025, 2026].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
    </div>
    <div className="regional-social-context"><strong>Важно об охвате миграции</strong>
      <p>Потоки отражают регион школьного образования и регион поступления на программы СПО в мониторинге. Они не подтверждают физический переезд каждого человека и не заменяют общую миграционную статистику населения. Срез исследования: {RESEARCH_DATE} года.</p>
    </div>

    <div className="section-heading regional-social-subheading">
      <div><h3>Межрегиональный баланс поступления в СПО</h3><p>Сопоставимые данные мониторинга доступны за 2024 год</p></div>
      <span className="section-tag">КОЛЛЕДЖИ И ТЕХНИКУМЫ</span>
    </div>
    <div className="table-scroll official-trend-table-wrap" role="region" tabIndex={0} aria-label="Межрегиональные потоки поступления в СПО">
      <table className="ranking-table">
        <caption className="sr-only">Межрегиональные потоки поступления в СПО по годам</caption>
        <thead><tr><th scope="col">Год данных</th><th scope="col">Поступили в Югру</th><th scope="col">Поступили из Югры</th><th scope="col">Баланс</th><th scope="col">Статус и источник</th></tr></thead>
        <tbody>{migrationRows.map((row) => <tr key={row.year}>
          <td>{row.year}</td><td className="number-cell">{fmt(row.incoming)}</td><td className="number-cell">{fmt(row.outgoing)}</td>
          <td className="number-cell">{fmt(spoBalance(row))}</td><td><span className="cell-subnote">{row.status}</span><SourceLink id={row.source}/></td>
        </tr>)}</tbody>
      </table>
    </div>

    {showFlow ? <>
      <div className="population-trend-kpis regional-social-kpis">
        <article><span>Поступили в Югру из других регионов</span><strong>{fmt(SPO_2024.incoming)}</strong><small>СПО · данные за 2024 год</small></article>
        <article><span>Поступили из Югры в другие регионы</span><strong>{fmt(SPO_2024.outgoing)}</strong><small>СПО · данные за 2024 год</small></article>
        <article><span>Баланс межрегионального обмена</span><strong className="regional-social-balance">{fmt(balance)}</strong><small>680 − 2 176 человек</small></article>
      </div>
      <div className="regional-social-flow">
        <div><h4>Остались учиться в Югре</h4><strong>{fmt(SPO_2024.stayed)}</strong><p>Окончили школу в округе и поступили на программы СПО внутри Югры.</p></div>
        <div><h4>Выбрали другие регионы</h4><strong>{fmt(SPO_2024.outgoing)}</strong><p>Из {fmt(total)} человек в этих двух направлениях {fmt(100 - outgoingShare, 1)}% остались, {fmt(outgoingShare, 1)}% поступили за пределами округа.</p></div>
      </div>
      <div className="regional-social-destinations">
        <div className="regional-social-destinations-heading"><h4>Куда поступали выпускники школ Югры</h4><span>{fmt(destinationTotal)} человек</span></div>
        <div className="regional-social-destination-list">{SPO_DESTINATIONS.map(([name, count]) => <div key={name}>
          <span>{name}</span><div><i style={{ width: (count / Math.max(1, ...SPO_DESTINATIONS.map((item) => item[1])) * 100) + '%' }}/></div><strong>{fmt(count)}</strong>
        </div>)}</div>
        <p className="source-panel-note">Матрица направлений: Минпросвещения, обработка проекта «Если быть точным». <SourceLink id="matrix"/>.</p>
      </div>
      <p className="source-panel-note">Дополнительно 188 граждан РФ окончили школу за рубежом и поступили в СПО Югры. В межрегиональный баланс России они не включены. Источник: <SourceLink id="spo"/>.</p>
    </> : <div className="regional-social-empty">Для выбранного года сопоставимый итог межрегиональных потоков СПО пока не найден. Значения не заменяются нулями. <SourceLink id={year === '2025' ? 'pending' : null}/></div>}

    <div className="section-heading regional-social-subheading">
      <div><h3>Приём, выпуск и численность обучающихся</h3><p>Образовательные показатели, которые не входят в миграционный баланс</p></div>
    </div>
    <div className="table-scroll official-trend-table-wrap" role="region" tabIndex={0} aria-label="Показатели приёма, выпуска и численности обучающихся">
      <table className="ranking-table">
        <caption className="sr-only">Приём, выпуск и численность обучающихся по годам</caption>
        <thead><tr><th scope="col">Год</th><th scope="col">Показатель</th><th scope="col">Значение</th><th scope="col">Охват и источник</th></tr></thead>
        <tbody>{educationRows.map((row) => <tr key={row.year + '-' + row.label}>
          <td>{row.year}</td><td>{row.label}</td><td className="number-cell">{row.value}</td>
          <td>{row.note}<small className="cell-subnote"><SourceLink id={row.source}/></small></td>
        </tr>)}</tbody>
      </table>
      {educationRows.length === 0 && <div className="regional-social-empty">Нет отдельных образовательных показателей за выбранный год.</div>}
    </div>
    <p className="source-panel-note">Год мониторинга не подменяет год данных: страница федерального мониторинга публикует материалы по завершённым периодам. Для 2025–2026 годов отсутствие сопоставимого потока отмечено отдельно, а не трактуется как нулевое значение.</p>
  </section>;
}
