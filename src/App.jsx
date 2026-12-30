import { useHomeSection } from './components/HomeLink';
import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import Intro from './sections/Intro';
import Features from './sections/Features';
import Reminder from './sections/Reminder';
import HowItWorks from './sections/HowItWorks';
import SupportBanner from './sections/SupportBanner';
import SupportDirectory from './sections/SupportDirectory';
import Footer from './components/Footer';

export default function App() {
  useHomeSection();
  const support = /^\/support\/?$/.test(window.location.pathname);
  return (
    <>
      <Navbar />
      <main>
        {support ? (
          <SupportDirectory />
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
