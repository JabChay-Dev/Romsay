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

const SupportDirectory = lazy(() => import('./sections/SupportDirectory'));

export default function App() {
  useHomeSection();
  const support = /^\/support\/?$/.test(window.location.pathname);
  return (
    <>
      <Navbar />
      <main>
        {support ? (
          <Suspense
            fallback={
              <div className="container support-loading" role="status">
                Loading support directory…
              </div>
            }
          >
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
    </>
  );
}
