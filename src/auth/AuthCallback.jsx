import { useEffect } from 'react';
import { useAuth } from './AuthContext';
import { safeDestination } from './destination';
export default function AuthCallback() {
  const { session, loading, authError } = useAuth();
  useEffect(() => {
    if (loading) return;
    const query = new URLSearchParams(window.location.search);
    const next = safeDestination(query.get('next'));
    const error = query.has('error') || new URLSearchParams(window.location.hash.slice(1)).has('error');
    if (session && !error) window.location.replace(next);
    else window.location.replace(`/login?error=callback&next=${encodeURIComponent(next)}`);
  }, [session, loading, authError]);
  return <main className="auth-page"><p role="status">Finishing sign-in…</p></main>;
}
