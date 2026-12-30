import { useState, useEffect } from 'react';
import {
  Search,
  Phone,
  Copy,
  Check,
  Building2,
  UserRound,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import { providers, labels, matches } from '../lib/support';
import '../styles/directory.css';

const filters = [
  ['type', 'Provider', ['clinic', 'person']],
  ['service', 'Service', ['therapy', 'family', 'assessment', 'psychiatry']],
  ['place', 'Location or phone', ['pp', 'remote']],
  ['language', 'Language', ['kh', 'en', 'fr']],
];

function Card({ p }) {
  const [copied, setCopied] = useState(false);
  const Icon = p.via ? UserRound : Building2;
  const label = (key) => labels[key][0];
  async function copy() {
    try {
      await navigator.clipboard.writeText(p.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy number', p.phone);
    }
  }
  return (
    <article className="provider" data-type={p.type}>
      <header>
        <span>
          <Icon size={23} />
        </span>
        <div>
          <small>
            {label(p.type)} · {p.via || label('pp')}
          </small>
          <h3>{p.name}</h3>
        </div>
      </header>
      <div className="tags">
        {[...p.services, ...(p.phoneService ? ['remote'] : [])].map((k) => (
          <span key={k}>{label(k)}</span>
        ))}
      </div>
      <p>{p.info[0]}</p>
      <details>
        <summary>
          Details & source <ChevronDown size={16} />
        </summary>
        <p>
          {label(p.place)} ·{' '}
          {p.languages.map(label).join(', ') || 'Ask about languages'}
        </p>
        <p>Ask about fees and appointment times.</p>
        {p.email && <a href={'mailto:' + p.email}>{p.email}</a>}
        <a href={p.url} target="_blank" rel="noreferrer">
          {new URL(p.url).hostname} <ArrowUpRight size={14} />
        </a>
      </details>
      <small>Public source checked · {p.checked}</small>
      <div className="contact">
        <a href={'tel:+855' + p.phone.replace(/\s/g, '').slice(1)}>
          <Phone size={16} />
          {p.via ? 'Call clinic' : 'Call'} {p.phone}
        </a>
        <button onClick={copy} aria-label={copied ? 'Copied' : 'Copy number'}>
          {copied ? <Check /> : <Copy size={18} />}
        </button>
      </div>
    </article>
  );
}

export default function SupportDirectory() {
  useEffect(() => {
    document.title = 'Find Professional Support | Romsay';
  }, []);

  const [values, setValues] = useState({});
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = setInterval(refresh, 60000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  const field = (key) => ({
    value: values[key] || '',
    onChange: (e) => setValues({ ...values, [key]: e.target.value }),
  });
  const results = providers
    .filter((p) => matches(p, values, now))
    .sort((a, b) => a.name.localeCompare(b.name));
  const search = 'Search by name or service';
  return (
    <section
      id="support"
      className="directory container"

      aria-labelledby="directory-title"
    >
      <div className="dir-row">
        <p className="eyebrow">
          <span className="eyebrow-line" />
          CAMBODIA
        </p>
      </div>
      <h1 id="directory-title">
        Find <em>professional support</em>
      </h1>
      <p>
        Explore mental health services in Phnom Penh or find counselling by
        phone.
      </p>
      <div className="filters">
        <label>
          <Search size={19} />
          <input
            type="search"
            autoComplete="off"
            aria-label={search}
            placeholder={search}
            {...field('query')}
          />
        </label>
        {filters.map(([key, title, options]) => (
          <select key={key} aria-label={title} {...field(key)}>
            <option value="">{title}</option>
            {options.map((k) => (
              <option key={k} value={k}>
                {labels[k][0]}
              </option>
            ))}
          </select>
        ))}
      </div>
      <div className="dir-row">
        <strong role="status">
          {results.length} {results.length === 1 ? 'result' : 'results'}
        </strong>
        <button onClick={() => setValues({})}>Clear all</button>
      </div>
      <div className="providers">
        {results.map((p) => (
          <Card key={p.name} p={p} />
        ))}
      </div>
      {!results.length && (
        <p>
          {providers.some((p) => matches(p, {}, now))
            ? 'Try another search or clear the filters.'
            : 'Contact details are awaiting review.'}
        </p>
      )}
      <p className="dir-note">
        We checked published contact details, not credentials or availability.
        Romsay does not monitor calls or provide emergency response.
      </p>
    </section>
  );
}
