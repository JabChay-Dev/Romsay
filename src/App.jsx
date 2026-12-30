import { useHomeSection } from './components/HomeLink';
import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import Intro from './sections/Intro';
import Features from './sections/Features';
import Reminder from './sections/Reminder';
import HowItWorks from './sections/HowItWorks';
import SupportBanner from './sections/SupportBanner';
import { lazy, Suspense } from 'react';
import Footer from './components/Footer';

<<<<<<< HEAD
const features = [
 { icon: MessageCircleHeart, title: 'Sora AI', label: 'A space to talk', description: 'A friendly space to talk things through, in Khmer or English. No judgment, just a listening ear.', variant: 'rose' },
 { icon: NotebookPen, title: 'Mood Tracker & Journal', label: 'Understand your feelings', description: 'Check in with yourself, put your thoughts into words, and notice how your days feel over time.', variant: 'peach' },
 { icon: Flower2, title: 'Relax & Recharge', label: 'Small moments for you', description: 'Take a gentle pause with breathing exercises, reflection prompts, and study-break timers.', variant: 'lilac' },
 { icon: HandHeart, title: 'Find Human Support', label: 'You are not alone', description: 'Explore mental health organizations and support services in Cambodia when you need a person to talk to.', variant: 'sage' },
];
export default function App() {return <><Navbar/><main><Hero/><section className="intro" id="about"><div className="container intro-inner"><div className="intro-icon"><Heart size={20} fill="currentColor"/></div><h2>It’s okay to <em>not feel okay.</em></h2><p>Romsay is here to make emotional well-being feel a little easier to talk about.</p><span className="intro-star" aria-hidden="true">✽</span></div></section><section className="features section" id="features"><div className="container"><div className="section-heading features-heading"><p className="eyebrow"><span className="eyebrow-line"/> A LITTLE SUPPORT, IN DIFFERENT WAYS</p><div className="heading-row"><h2>Four ways to<br/><em>care for yourself.</em></h2><p>Whether you want to talk, reflect, take a breath, or reach out — there’s a place to begin.</p></div></div><div className="features-grid">{features.map((feature, index) => <FeatureCard {...feature} number={`0${index + 1}`} key={feature.title}/>)}</div><p className="disclaimer"><span>✽</span> Romsay is a wellness support platform, not a replacement for professional mental health care.</p></div></section><section className="quote-section"><div className="container quote-inner"><span className="quote-mark" aria-hidden="true">“</span><span className="quote-flower quote-flower-one" aria-hidden="true">✽</span><span className="quote-flower quote-flower-two" aria-hidden="true">✽</span><p className="eyebrow">A GENTLE REMINDER</p><h2>Small steps are still<br/><em>steps forward.</em></h2><p>You deserve patience, kindness, and room to grow — especially from yourself.</p><div className="quote-decoration" aria-hidden="true">· &nbsp; · &nbsp; ·</div></div></section><HowItWorks/><SupportBanner/></main><Footer/></>}
=======
const SupportDirectory = lazy(() => import('./sections/SupportDirectory'));

export default function App() {
  useHomeSection();
  const support = /^\/support\/?$/.test(window.location.pathname);
  return (
    <>
      <Navbar />
      <main>
        {support ? (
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
    </>
  );
}
>>>>>>> 955ee6f6a4e1f50cff5563891d84e2b29f8e6036
