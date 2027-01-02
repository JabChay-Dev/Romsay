import Avatar from '../../components/Avatar';
import { useEffect, useState } from 'react';
import { Check, UserRound, MapPin } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { supabase } from '../../auth/supabase';
import './profile.css';

const regions = new Intl.DisplayNames(['en'], { type: 'region' });
const presets = {
  pronouns: ['She/her', 'He/him', 'They/them', 'She/they', 'He/they', 'Any pronouns', 'Prefer not to say'],
  gender: ['Woman', 'Man', 'Non-binary', 'Genderfluid', 'Agender', 'Prefer not to say'],
  country: (
    'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ ' +
    'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR ' +
    'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
    'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ ' +
    'NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ ' +
    'TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
  ).split(' ').map(code => regions.of(code)).sort((a, b) => a.localeCompare(b, 'en')),
  preferred_language: [
    'Arabic', 'Bengali', 'Burmese', 'Chinese', 'English', 'Filipino', 'French', 'German',
    'Hindi', 'Indonesian', 'Italian', 'Japanese', 'Khmer', 'Korean', 'Lao', 'Malay',
    'Portuguese', 'Russian', 'Spanish', 'Thai', 'Vietnamese',
  ],
};

function ProfileChoice({ field, label, limit, value, custom, onChange }) {
  const options = presets[field];
  const editing = custom ?? (value !== '' && !options.includes(value));
  return (
    <div>
      <label>{label}
        <select name={field} value={editing ? 'custom' : value} onChange={event => {
          const next = event.target.value;
          onChange(next === 'custom' ? '' : next, next === 'custom');
        }}>
          <option value="">Not specified</option>
          {options.map(option => <option key={option}>{option}</option>)}
          <option value="custom">Enter my own…</option>
        </select>
      </label>
      {editing && <input aria-label={label + ' (custom)'} placeholder={label} maxLength={limit}
        value={value} onChange={event => onChange(event.target.value, true)} />}
    </div>
  );
}

const groups = [
  { title: 'Personal details', Icon: UserRound, fields: [
    ['preferred_name', 'Preferred name', 80],
    ['pronouns', 'Pronouns', 40],
    ['gender', 'Gender', 80],
    ['birth_date', 'Date of birth'],
  ] },
  { title: 'Location & language', Icon: MapPin, fields: [
    ['city', 'City', 100],
    ['country', 'Country or region', 100],
    ['preferred_language', 'Preferred language', 80],
  ] },
];
const keys = [...groups.flatMap(group => group.fields.map(([key]) => key)), 'bio'];
const values = row => Object.fromEntries(keys.map(key => [key, row?.[key] ?? '']));

export default function ProfilePage() {
  const { user, loading } = useAuth();
  useEffect(() => {
    const previous = document.title;
    document.title = 'My profile | Romsay';
    return () => { document.title = previous; };
  }, []);
  if (loading) return <p className="profile-page">Loading account…</p>;
  if (!user) return (
    <section className="profile-page">
      <h1>My profile</h1>
      <a className="button" href="/login?next=/profile">Sign in to view your profile</a>
    </section>
  );
  return <Editor key={user.id} user={user} />;
}

function Editor({ user }) {
  const { displayName, updatePreferredName } = useAuth();
  const [custom, setCustom] = useState({});
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const today = new Date().toLocaleDateString('sv-SE');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data, error } = await supabase.from('user_profiles').select('*')
          .eq('user_id', user.id).maybeSingle();
        if (error) throw error;
        if (!active) return;
        const initial = values(data);
        updatePreferredName(initial.preferred_name);
        setSaved(initial);
        setDraft(initial);
        setStatus('idle');
      } catch {
        if (active) setStatus('load-error');
      }
    }
    load();
    return () => { active = false; };
  }, [user.id, attempt, updatePreferredName]);

  async function save(event) {
    event.preventDefault();
    setStatus('saving');
    const fields = Object.fromEntries(keys.map(key => [key, draft[key].trim() || null]));
    try {
      const { data, error } = await supabase.from('user_profiles')
        .upsert({ user_id: user.id, ...fields }).select().single();
      if (error) throw error;
      const updated = values(data);
      setCustom({});
      updatePreferredName(updated.preferred_name);
      setSaved(updated);
      setDraft(updated);
      setStatus('saved');
    } catch {
      setStatus('save-error');
    }
  }

  function change(event) {
    setDraft({ ...draft, [event.target.name]: event.target.value });
    setStatus('idle');
  }
  const dirty = draft && keys.some(key => draft[key] !== saved[key]);
  return (
    <section className="profile-page">
      <h1>My <em>profile</em></h1>
      <div className="profile-card">
        <div className="profile-account">
          <Avatar />
          <div><strong>{displayName}</strong>{user.email}</div>
        </div>
        {status === 'loading' && <p role="status">Loading profile…</p>}
        {status === 'load-error' && <p role="alert">Couldn’t load your profile. <button onClick={() => {
          setStatus('loading');
          setAttempt(attempt + 1);
        }}>Try again</button></p>}
        {draft && <form onSubmit={save}>
          <p>All fields are optional. Clear a field and save to remove it.</p>
          <fieldset disabled={status === 'saving'}>
            {groups.map(({ title, Icon, fields }) => (
              <section key={title}>
                <h2><Icon size={18} aria-hidden="true" />{title}</h2>
                <div className="profile-grid">
                  {fields.map(([key, label, limit]) => presets[key] ? (
                    <ProfileChoice key={key} field={key} label={label} limit={limit}
                      value={draft[key]} custom={custom[key]} onChange={(value, editing) => {
                        setCustom({ ...custom, [key]: editing });
                        setDraft({ ...draft, [key]: value });
                        setStatus('idle');
                      }} />
                  ) : (
                    <label key={key}>{label}
                      <input name={key} value={draft[key]} onChange={change} maxLength={limit}
                        {...(key === 'birth_date' ? { type: 'date', min: '0001-01-01', max: today, autoComplete: 'bday' } : {})} />
                    </label>
                  ))}
                </div>
              </section>
            ))}
            <label>About me
              <textarea name="bio" rows={4} maxLength={500} value={draft.bio} onChange={change} />
              <small>{draft.bio.length} / 500</small>
            </label>
            <div className="profile-actions">
              <span role="status">{status === 'saved' && 'Changes saved'}</span>
              {status === 'save-error' && <span role="alert">Couldn’t save. Please try again.</span>}
              <button type="button" disabled={!dirty} onClick={() => {
                setCustom({});
                setDraft(saved);
                setStatus('idle');
              }}>Discard</button>
              <button className="button" disabled={!dirty} type="submit">
                <Check size={16} aria-hidden="true" />{status === 'saving' ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </fieldset>
        </form>}
      </div>
    </section>
  );
}
