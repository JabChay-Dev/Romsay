import SoraWidget from '../sora/components/SoraWidget';
import Hero from './components/Hero';
import Intro from './components/Intro';
import Features from './components/Features';
import Reminder from './components/Reminder';
import HowItWorks from './components/HowItWorks';
import SupportBanner from './components/SupportBanner';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Intro />
      <Features />
      <Reminder />
      <HowItWorks />
      <SupportBanner />
      <SoraWidget />
    </>
  );
}
