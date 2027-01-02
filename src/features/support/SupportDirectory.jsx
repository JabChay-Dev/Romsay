import Dropdown from '../../components/Dropdown';
import { useState, useEffect, useRef } from 'react';
import {
  Info,
  Languages,
  Mail,
  MapPin,
  X,
  Search,
  Phone,
  Copy,
  Check,
  Building2,
  UserRound,
  ArrowUpRight,
} from 'lucide-react';
import { supabase } from '../../auth/supabase';
import { providers as fallback, labels, matches, providerImage } from './catalog';
import './directory.css';

const filters = [
  ['type', 'Provider', ['clinic', 'person']],
  ['service', 'Service', ['therapy', 'family', 'assessment', 'psychiatry']],
  ['place', 'Location', ['pp', 'remote']],
  ['language', 'Language', ['kh', 'en', 'fr', 'es']],
];

function DirectoryFilter({ title, options, value, onChange }) {
  return <Dropdown title={title} value={value} onChange={onChange}
    options={options.map(key => [key, labels[key][0]])} />;
}

function Card({ p }) {
  const details = useRef(null);
  const [failedIcon, setFailedIcon] = useState(null);
  const [copied, setCopied] = useState(false);
  const phoneUrl = 'tel:+855' + p.phone.replace(/\s/g, '').slice(1);
  const image = providerImage(p);
  const Icon = p.type === 'person' ? UserRound : Building2;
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
          {image && failedIcon !== image ? (
            <img className={p.type === 'person' ? 'provider-portrait' : 'provider-logo'}
              src={'/providers/' + image} alt=""
              onError={() => setFailedIcon(image)} />
          ) : <Icon size={23} aria-hidden="true" />}
        </span>
        <div>
          <small>
            {label(p.type)} · {p.via || label(p.place)}
          </small>
          <h3>{p.name}</h3>
        </div>
        <button
          className="provider-icon"
          aria-label={`Details and source for ${p.name}`}
          aria-haspopup="dialog"
          onClick={() => details.current.showModal()}
        >
          <Info size={21} aria-hidden="true" />
        </button>
      </header>
      <div className="tags">
        {[...p.services, ...(p.phoneService ? ['remote'] : [])].map((k) => (
          <span key={k}>{label(k)}</span>
        ))}
      </div>
      <p>{p.info[0]}</p>
      <dialog
        className="provider-dialog"
        ref={details}
        aria-label={`Details and source for ${p.name}`}
        onClick={event => {
          if (event.target === event.currentTarget) details.current.close();
        }}
      >
        <div>
          <div className="provider-title">
            <div>
              <span><Icon size={16} aria-hidden="true" />{p.via || label(p.type)}</span>
              <h3>{p.name}</h3>
            </div>
            <button className="provider-icon" aria-label="Close" onClick={() => details.current.close()}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <div className="provider-body">
            <div><MapPin size={18} aria-hidden="true" />{label(p.place)}</div>
            <div><Languages size={18} aria-hidden="true" />{p.languages.map(label).join(', ') || 'Ask about languages'}</div>
            <p>Ask about fees and appointment times.</p>
            <a href={phoneUrl}>
              <Phone size={17} aria-hidden="true" />{p.via ? 'Call clinic' : 'Call'} {p.phone}
            </a>
            {p.email && (
              <a href={'mailto:' + p.email}>
                <Mail size={17} aria-hidden="true" /><span>{p.email}</span>
              </a>
            )}
          </div>
          <footer>
            <a href={p.url} target="_blank" rel="noreferrer">
              {new URL(p.url).hostname.replace(/^www\./, '')} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <small>Source checked <time dateTime={p.checked}>{new Date(p.checked).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
            })}</time></small>
          </footer>
        </div>
      </dialog>
      <div className="contact">
        <a href={phoneUrl}>
          <Phone size={16} />
          {p.via ? 'Call clinic' : 'Call'} {p.phone}
        </a>
        <button className="provider-icon" onClick={copy} aria-label={copied ? 'Copied' : 'Copy number'}>
          {copied ? <Check /> : <Copy size={18} />}
        </button>
      </div>
    </article>
  );
}

export default function SupportDirectory() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Find Professional Support | Romsay';
    return () => { document.title = previousTitle; };
  }, []);

  const [providers, setProviders] = useState(supabase ? null : fallback);
  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    async function load() {
      try {
        const { data, error } = await supabase.from('support_providers')
          .select('*').abortSignal(controller.signal);
        if (!controller.signal.aborted) setProviders(error ? fallback : data);
      } catch {
        if (!controller.signal.aborted) setProviders(fallback);
      }
    }
    load();
    return () => controller.abort();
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
  const update = (key, value) => setValues(previous => ({ ...previous, [key]: value }));
  const results = (providers ?? [])
    .filter((p) => matches(p, values, now))
    .sort((a, b) => a.name.localeCompare(b.name));
  const search = 'Search by name or service';
  return (
    <section id="support" className="directory container" aria-labelledby="directory-title">
      <div className="dir-row">
        <p className="eyebrow">
          <span className="eyebrow-line" />
          CAMBODIA
        </p>
      </div>
      <h1 id="directory-title">
        Find <em>professional support</em>
      </h1>
      <p>Explore mental health services in Phnom Penh or find counselling by phone.</p>
      <div className="filters">
        <label>
          <Search size={19} />
          <input
            type="search"
            autoComplete="off"
            aria-label={search}
            placeholder="Search providers…"
            value={values.query || ''}
            onChange={event => update('query', event.target.value)}
          />
        </label>
        {filters.map(([key, title, options]) => (
          <DirectoryFilter
            key={key}
            title={title}
            options={options}
            value={values[key]}
            onChange={value => update(key, value)}
          />
        ))}
      </div>
      <div className="dir-row">
        <strong role="status">
          {providers ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'Loading contacts…'}
        </strong>
        <button onClick={() => setValues({})}>Clear all</button>
      </div>
      <div className="providers">
        {results.map((p) => (
          <Card key={p.name} p={p} />
        ))}
      </div>
      {providers && !results.length && (
        <p>
          {providers.some((p) => matches(p, {}, now))
            ? 'Try another search or clear the filters.'
            : 'Contact details are awaiting review.'}
        </p>
      )}
      <p className="dir-note">
        We checked published contact details, not credentials or availability. Romsay does not
        monitor calls or provide emergency response.
      </p>
    </section>
  );
}
