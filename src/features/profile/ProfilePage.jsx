import Dropdown from '../../components/Dropdown';
import BirthDate from './BirthDate';
import { profilePhoto } from './photo';
import Avatar from '../../components/Avatar';
import { memo, useCallback, useEffect, useState } from 'react';
import { Check, UserRound, MapPin } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { supabase } from '../../auth/supabase';
import './profile.css';

const regions = new Intl.DisplayNames(['en'], { type: 'region' });
const presets = {
  city: [
    'Phnom Penh', 'Siem Reap', 'Battambang', 'Sihanoukville', 'Kampot', 'Kep', 'Kampong Cham',
    'Kampong Chhnang', 'Kampong Thom', 'Kratie', 'Poipet', 'Pursat', 'Sen Monorom', 'Sisophon',
    'Stung Treng', 'Svay Rieng', 'Ta Khmau', 'Takeo', 'Bangkok', 'Hanoi', 'Ho Chi Minh City',
    'Kuala Lumpur', 'Singapore', 'Vientiane',
  ],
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

const ProfileChoice = memo(function ProfileChoice({ field, label, limit, value, custom, onChange }) {
  const options = presets[field];
  const editing = custom ?? (value !== '' && !options.includes(value));
  return (
    <div>
      <label>{label}
        <Dropdown title={label} empty="Not specified" value={editing ? 'custom' : value}
          options={[...options.map(option => [option, option]), ['custom', 'Enter my own…']]}
          onChange={next => onChange(field, next === 'custom' ? '' : next, next === 'custom')} />
      </label>
      {editing && <input aria-label={label + ' (custom)'} placeholder={label} maxLength={limit}
        value={value} onChange={event => onChange(field, event.target.value, true)} />}
    </div>
  );
});

const groups = [
  { title: 'Personal details', Icon: UserRound, fields: [
    ['first_name', 'First name', 80],
    ['last_name', 'Last name', 80],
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
const values = row => ({
  ...Object.fromEntries(keys.map(key => [key, row?.[key] ?? ''])),
  avatar_data: row?.avatar_data ?? null,
  hide_provider_photo: !!row?.hide_provider_photo,
  share_with_sora: !!row?.share_with_sora,
});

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
  const { displayName, updateIdentity } = useAuth();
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
        updateIdentity(initial);
        setSaved(initial);
        setDraft(initial);
        setStatus('idle');
      } catch {
        if (active) setStatus('load-error');
      }
    }
    load();
    return () => { active = false; };
  }, [user.id, attempt, updateIdentity]);

  const birthday = draft?.birth_date;
  const invalidDate = birthday && (!/^\d{4}-\d{2}-\d{2}$/.test(birthday) || birthday > today ||
    new Date(birthday).toISOString().slice(0, 10) !== birthday);
  const dirty = draft && Object.keys(draft).some(key => draft[key] !== saved[key]);
  const busy = status === 'saving' || status === 'processing';

  async function choosePhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    setStatus('processing');
    try {
      const photo = await profilePhoto(file);
      edit({ avatar_data: photo, hide_provider_photo: true });
    } catch {
      setStatus('photo-error');
    }
  }

  async function save(event) {
    event.preventDefault();
    if (busy || !dirty || invalidDate) return;
    setStatus('saving');
    const fields = Object.fromEntries(keys.map(key => [key, draft[key].trim() || null]));
    try {
      const { data, error } = await supabase.from('user_profiles')
        .upsert({ user_id: user.id, ...draft, ...fields, preferred_name: null }).select().single();
      if (error) throw error;
      const updated = values(data);
      setCustom({});
      updateIdentity(updated);
      setSaved(updated);
      setDraft(updated);
      setStatus('saved');
    } catch {
      setStatus('save-error');
    }
  }

  function change(event) {
    edit({ [event.target.name]: event.target.value });
  }

  const edit = useCallback(changes => {
    setDraft(previous => ({ ...previous, ...changes }));
    setStatus('idle');
  }, []);

  const choose = useCallback((key, value, editing) => {
    setCustom(previous => ({ ...previous, [key]: editing }));
    edit({ [key]: value });
  }, [edit]);
  const changeBirthday = useCallback(date => edit({ birth_date: date }), [edit]);

  return (
    <section className="profile-page">
      <h1>My <em>profile</em></h1>
      <div className="profile-card">
        <div className="profile-account">
          <Avatar preview={draft?.hide_provider_photo ? draft.avatar_data : undefined} />
          <div><strong>{displayName}</strong>{user.email}</div>
        </div>
        {status === 'loading' && <p role="status">Loading profile…</p>}
        {status === 'load-error' && <p role="alert">Couldn’t load your profile. <button onClick={() => {
          setStatus('loading');
          setAttempt(attempt + 1);
        }}>Try again</button></p>}
        {draft && <form onSubmit={save}>
          <fieldset disabled={busy}>
            <div className="photo-controls">
              <label>Change photo
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} />
              </label>
              {(draft.avatar_data || (!draft.hide_provider_photo && user.user_metadata?.avatar_url)) &&
                <button type="button" onClick={() => edit({ avatar_data: null, hide_provider_photo: true })}>Remove photo</button>}
              {draft.hide_provider_photo && user.user_metadata?.avatar_url &&
                <button type="button" onClick={() => edit({ avatar_data: null, hide_provider_photo: false })}>Use Google photo</button>}
            </div>
            {status === 'processing' && <p role="status">Preparing photo…</p>}
            {status === 'photo-error' && <p role="alert">Choose a readable JPG, PNG or WebP up to 8 MB.</p>}
            {groups.map(({ title, Icon, fields }) => (
              <section key={title}>
                <h2><Icon size={18} aria-hidden="true" />{title}</h2>
                <div className="profile-grid">
                  {fields.map(([key, label, limit]) => presets[key] ? (
                    <ProfileChoice key={key} field={key} label={label} limit={limit}
                      value={draft[key]} custom={custom[key]} onChange={choose} />
                  ) : key === 'birth_date' ? (
                    <div key={key} className="birthday">
                      <BirthDate value={birthday} onChange={changeBirthday} />
                      {invalidDate && <span role="alert">Choose a complete, valid date up to today.</span>}
                    </div>
                  ) : (
                    <label key={key}>{label}
                      <input name={key} value={draft[key]} onChange={change} maxLength={limit}
                        autoComplete={key === 'first_name' ? 'given-name' : 'family-name'} />
                    </label>
                  ))}
                </div>
              </section>
            ))}
            <label>About me
              <textarea name="bio" rows={4} maxLength={500} value={draft.bio} onChange={change} />
              <small>{draft.bio.length} / 500</small>
            </label>
            <label className="sora-sharing">
              <input type="checkbox" checked={draft.share_with_sora}
                onChange={event => edit({ share_with_sora: event.target.checked })} />
              <span>Personalize Sora with my profile
                <small>Share your first name, pronouns, language, city, country and bio with Gemini during chat. You can turn this off at any time.</small>
              </span>
            </label>
            <div className="profile-actions">
              <span role="status">{status === 'saved' && 'Changes saved'}</span>
              {status === 'save-error' && <span role="alert">Couldn’t save. Please try again.</span>}
              <button type="button" disabled={!dirty} onClick={() => {
                setCustom({});
                setDraft(saved);
                setStatus('idle');
              }}>Discard</button>
              <button className="button" disabled={!dirty || !!invalidDate} type="submit">
                <Check size={16} aria-hidden="true" />{status === 'saving' ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </fieldset>
        </form>}
      </div>
    </section>
  );
}
