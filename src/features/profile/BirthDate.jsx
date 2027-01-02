import { memo } from 'react';
import Dropdown from '../../components/Dropdown';

const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2000, i, 1).toLocaleString('en', { month: 'short' }));
const pad = n => String(n).padStart(2, '0');

function BirthDate({ value, onChange }) {
  const [year, month, day] = (value || '--').split('-');
  const current = new Date().getFullYear();
  const years = Array.from({ length: 126 }, (_, i) => String(current - i));
  if (year && !years.includes(year)) years.push(year);
  const count = new Date(Number(year || 2000), Number(month || 1), 0).getDate();
  function set(y, m, d) {
    onChange(y || m || d ? [y, m, d].join('-') : '');
  }
  return (
    <div className="birth-date">
      <div>Date of birth
        {value && <button type="button" onClick={() => onChange('')}>Clear date</button>}
      </div>
      <div className="date-parts">
        <Dropdown title="Year" value={year} options={years.map(y => [y, y])}
          onChange={y => set(y, month, day)} />
        <Dropdown title="Month" value={month} options={months.map((m, i) => [pad(i + 1), m])}
          onChange={m => set(year, m, day)} />
        <Dropdown title="Day" value={day} options={Array.from({ length: Math.max(count, +day) }, (_, i) =>
          [pad(i + 1), String(i + 1), i >= count])} onChange={d => set(year, month, d)} />
      </div>
    </div>
  );
}

export default memo(BirthDate);
