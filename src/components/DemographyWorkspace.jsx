import { useState } from 'react';
import { BIRTH_ROWS, EDUCATION_ROWS, MIGRATION_ROWS, RESEARCH_DATE, SOURCES, SPO_2024, SPO_DESTINATIONS, spoBalance } from '../lib/demographyData';
import './DemographyWorkspace.css';

const number = (value, digits = 0) => value == null ? 'Нет данных' : new Intl.NumberFormat('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
const Source = ({ id }) => id ? <a href={SOURCES[id].url} target="_blank" rel="noreferrer">{SOURCES[id].label}</a> : <span className="dg-muted">Источник итогового значения не найден</span>;

export default function DemographyWorkspace() {
  const [year, setYear] = useState('all');
  const matches = (row) => year === 'all' || row.year === Number(year);
  const balance = spoBalance(SPO_2024);
  const total = SPO_2024.stayed + SPO_2024.outgoing;
  const outgoingShare = SPO_2024.outgoing / total * 100;
  const cards = [
    { year: 2024, label: 'Родились в Югре', value: number(18742), detail: '2024 · полный год', source: 'births2024' },
    { year: 2025, label: 'Родились в Югре', value: number(2863), detail: '2025 · только январь–февраль', source: 'births2025' },
    { year: 2024, label: 'Баланс поступления в СПО', value: number(balance), detail: '2024 · межрегиональный обмен', source: 'spo' },
  ].filter(matches);

  return <section className="panel full-panel dg-workspace" aria-labelledby="dg-title">
    <header className="dg-header">
      <div><span className="eyebrow">ХМАО — ЮГРА · 2024–2026</span><h1 id="dg-title">Рождаемость и студенческая миграция</h1><p>Региональные данные, образовательные потоки и доступность статистики за каждый год.</p><span className="dg-muted">Срез исследования: {RESEARCH_DATE} года</span></div>
      <label className="dg-year">Период<select value={year} onChange={(event) => setYear(event.target.value)}><option value="all">2024–2026 · все годы</option>{[2024, 2025, 2026].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
    </header>

    <div className="dg-notice"><strong>Как читать данные</strong><p>Числа относятся ко всему округу. Неполные периоды подписаны отдельно. «Нет данных» означает отсутствие подтверждённого значения в исследовании, а не ноль.</p></div>
    {cards.length > 0 && <div className="dg-cards">{cards.map((card) => <article className="dg-card" key={card.label + card.year}><span>{card.label}</span><strong>{card.value}</strong><p>{card.detail}</p><Source id={card.source} /></article>)}</div>}

    <section className="dg-panel" aria-labelledby="dg-births"><div className="dg-section-heading"><div><h2 id="dg-births">Рождаемость</h2><p>Полный год и доступные сопоставимые периоды</p></div><span className="dg-tag">Росстат и региональные документы</span></div>
      <div className="dg-table-wrap"><table><caption className="sr-only">Рождаемость по годам и периодам</caption><thead><tr><th scope="col">Год и период</th><th scope="col">Родившиеся, человек</th><th scope="col">На 1 000 жителей, ‰</th><th scope="col">Статус и источник</th></tr></thead><tbody>{BIRTH_ROWS.filter(matches).map((row) => <tr key={row.year + row.period}><th scope="row">{row.year}<small>{row.period}</small></th><td>{number(row.births)}</td><td>{number(row.rate, 1)}</td><td><span className="dg-status">{row.status}</span><Source id={row.source} /></td></tr>)}</tbody></table></div>
      {(year === 'all' || year === '2024') && <p className="dg-footnote">Суммарный коэффициент рождаемости за 2024 год — <strong>1,670 ребёнка на женщину</strong>. Он отличается от числа рождений на 1 000 жителей. <Source id="fertility" /></p>}
      {year === 'all' && <div className="dg-comparison"><div><h3>Январь–февраль: одинаковый период</h3><p>В 2025 году на 93 рождения меньше, чем в 2024-м (−3,1%). Этот результат не описывает весь год.</p></div><div className="dg-bars" role="img" aria-label="Январь–февраль: 2024 год — 2 956 рождений; 2025 год — 2 863, снижение 3,1 процента."><div><span>2024</span><i style={{ width: '100%' }} /><b>2 956</b></div><div><span>2025</span><i style={{ width: `${2863 / 2956 * 100}%` }} /><b>2 863</b></div></div></div>}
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
