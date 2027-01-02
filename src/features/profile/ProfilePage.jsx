import { useEffect, useState } from 'react';
import { Check, UserRound, MapPin } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { supabase } from '../../auth/supabase';
import './profile.css';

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
        setSaved(initial);
        setDraft(initial);
        setStatus('idle');
      } catch {
        if (active) setStatus('load-error');
      }
    }
    load();
    return () => { active = false; };
  }, [user.id, attempt]);

  async function save(event) {
    event.preventDefault();
    setStatus('saving');
    const fields = Object.fromEntries(keys.map(key => [key, draft[key].trim() || null]));
    try {
      const { data, error } = await supabase.from('user_profiles')
        .upsert({ user_id: user.id, ...fields }).select().single();
      if (error) throw error;
      const updated = values(data);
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
  const name = saved?.preferred_name || user.user_metadata?.full_name || user.email;
  return (
    <section className="profile-page">
      <h1>My <em>profile</em></h1>
      <div className="profile-card">
        <div className="profile-account">
          <span className="account-avatar">{name?.charAt(0).toUpperCase()}</span>
          <div><strong>{name}</strong>{user.email}</div>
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
                  {fields.map(([key, label, limit]) => (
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
