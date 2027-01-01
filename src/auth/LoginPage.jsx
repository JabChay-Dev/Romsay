import { useState } from 'react';
import { useAuth } from './AuthContext';
import { safeDestination } from './destination';
import './auth.css';

export default function LoginPage() {
  const { signIn, authError, session } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const query = new URLSearchParams(window.location.search);
  const next = safeDestination(query.get('next'));
  async function start() {
    setBusy(true); setError('');
    try { await signIn(next); } catch { setError('Unable to start Google sign-in. Please try again.'); setBusy(false); }
  }
  return <main className="auth-page"><section className="auth-card">
    <p className="auth-brand">ROM SAY</p><h1>Welcome to Romsay.</h1>
    <p>Your personal space for mental wellness and support.</p>
    {session ? <a className="auth-button" href={next}>Continue to Romsay</a> :
      <button className="auth-button" onClick={start} disabled={busy}>
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.3-.1-2.6-.4-3.8H24v7.2h11a9.4 9.4 0 0 1-4 6.2v4.7h6.4c3.7-3.4 6.2-8.4 6.2-14.3z"/><path fill="#34A853" d="M24 44c5.4 0 9.9-1.8 13.2-4.9l-6.4-4.9c-1.8 1.2-4 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H6.2v5A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.8 27.9A12 12 0 0 1 12.2 24c0-1.4.2-2.7.6-3.9v-5H6.2a20 20 0 0 0 0 17.8l6.6-5z"/><path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 6.2 15.1l6.6 5c1.6-4.7 6-8.2 11.2-8.2z"/></svg>{busy ? 'Connecting…' : 'Continue with Google'}
      </button>}
    {(error || authError || query.has('error')) && <p className="auth-error" role="alert">{error || authError || 'Sign-in was cancelled or could not be completed. Please try again.'}</p>}
    <p className="auth-help">If you are in immediate danger, contact local emergency services or someone you trust.</p>
  </section></main>;
}
