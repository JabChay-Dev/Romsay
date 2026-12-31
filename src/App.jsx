import { lazy, Suspense } from 'react';
import { useHomeSection } from './components/HomeLink';
import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import Intro from './sections/Intro';
import Features from './sections/Features';
import Reminder from './sections/Reminder';
import HowItWorks from './sections/HowItWorks';
import SupportBanner from './sections/SupportBanner';
import Footer from './components/Footer';

const SoraWidget = lazy(() => import('./features/sora/components/SoraWidget'));
const SoraPage = lazy(() => import('./features/sora/pages/SoraPage'));
const SupportDirectory = lazy(() => import('./sections/SupportDirectory'));

export default function App() {
  useHomeSection();
  const sora = /^\/sora\/?$/.test(window.location.pathname);
  const support = /^\/support\/?$/.test(window.location.pathname);
  return (
    <>
      <Navbar />
      <main>
        {sora ? (
          <Suspense fallback={<p role="status">Loading Sora…</p>}>
            <SoraPage />
          </Suspense>
        ) : support ? (
          <Suspense fallback={<p role="status">Loading support directory…</p>}>
            <SupportDirectory />
          </Suspense>
        ) : (
          <>
            <Hero />
            <Intro />
            <Features />
            <Reminder />
            <HowItWorks />
            <SupportBanner />
          </>
        )}
      </main>
      <Footer />
      {window.location.pathname === '/' && (
        <Suspense fallback={null}><SoraWidget /></Suspense>
      )}
    </>
  );
}
