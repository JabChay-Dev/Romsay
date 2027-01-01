import { useEffect } from 'react';
import { useAuth } from './AuthContext';
export default function ProtectedRoute({ children }) {
  const { session, loading, authError } = useAuth();
  useEffect(() => {
    if (!loading && !session) {
      const next = window.location.pathname + window.location.search + window.location.hash;
      window.location.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [session, loading]);
  if (loading || !session) return <main className="auth-page"><p role="status">{authError || 'Checking your session…'}</p></main>;
  return children;
}
