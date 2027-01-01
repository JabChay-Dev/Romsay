import { lazy, Suspense } from 'react';
import { useHomeSection } from './components/HomeLink';
import Navbar from './components/Navbar';
import HomePage from './features/home/HomePage';
import Footer from './components/Footer';
import LoginPage from './auth/LoginPage';
import AuthCallback from './auth/AuthCallback';
import ProtectedRoute from './auth/ProtectedRoute';

const SoraWidget = lazy(() => import('./features/sora/components/SoraWidget'));
const SoraPage = lazy(() => import('./features/sora/pages/SoraPage'));
const SupportDirectory = lazy(() => import('./features/support/SupportDirectory'));

export default function App() {
  const path = window.location.pathname.replace(/\/$/, '');
  if (path === '/login') return <LoginPage />;
  if (path === '/auth/callback') return <AuthCallback />;
  if (path === '') return <AppContent path={path} />;
  return <ProtectedRoute><AppContent path={path} /></ProtectedRoute>;
}

function AppContent({ path }) {
  useHomeSection();
  const isSora = path === '/sora';
  const Page = isSora ? SoraPage : path === '/support' ? SupportDirectory : HomePage;
  const loading = isSora ? 'Loading Sora…' : 'Loading support directory…';
  return (
    <>
      <Navbar />
      <main>
        <Suspense fallback={<p role="status">{loading}</p>}>
          <Page />
        </Suspense>
      </main>
      <Footer />
      {path === '' && (
        <Suspense fallback={null}>
          <SoraWidget />
        </Suspense>
      )}
    </>
  );
}
