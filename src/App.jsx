import { lazy, Suspense } from 'react';
import { useHomeSection } from './components/HomeLink';
import Navbar from './components/Navbar';
import HomePage from './features/home/HomePage';
import Footer from './components/Footer';

const SoraWidget = lazy(() => import('./features/sora/components/SoraWidget'));
const SoraPage = lazy(() => import('./features/sora/pages/SoraPage'));
const SupportDirectory = lazy(() => import('./features/support/SupportDirectory'));

export default function App() {
  useHomeSection();
  const path = window.location.pathname.replace(/\/$/, '');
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
