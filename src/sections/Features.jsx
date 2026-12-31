import { MessageCircleHeart, NotebookPen, Flower2, HandHeart } from 'lucide-react';
import FeatureCard from '../components/FeatureCard';

const features = [
  {
    icon: MessageCircleHeart,
    title: 'Sora AI',
    href: '/sora',
    label: 'A space to talk',
    description:
      'A friendly space to talk things through, in Khmer or English. No judgment, just a listening ear.',
    variant: 'rose',
  },
  {
    icon: NotebookPen,
    title: 'Mood Tracker & Journal',
    label: 'Understand your feelings',
    description:
      'Check in with yourself, put your thoughts into words, and notice how your days feel over time.',
    variant: 'peach',
  },
  {
    icon: Flower2,
    title: 'Relax & Recharge',
    label: 'Small moments for you',
    description:
      'Take a gentle pause with breathing exercises, reflection prompts, and study-break timers.',
    variant: 'lilac',
  },
  {
    icon: HandHeart,
    title: 'Find Professional Support',
    href: '/support',
    label: 'You are not alone',
    description:
      'Explore mental health organizations and support services in Cambodia when you need a person to talk to.',
    variant: 'sage',
  },
];

export default function Features() {
  return (
    <section className="features section" id="features">
      <div className="container">
        <div className="section-heading features-heading">
          <p className="eyebrow">
            <span className="eyebrow-line" /> A LITTLE SUPPORT, IN DIFFERENT WAYS
          </p>
          <div className="heading-row">
            <h2>
              Four ways to
              <br />
              <em>care for yourself.</em>
            </h2>
            <p>
              Whether you want to talk, reflect, take a breath, or reach out — there’s a place to
              begin.
            </p>
          </div>
        </div>
        <div className="features-grid" id="feature-cards">
          {features.map((feature, index) => (
            <FeatureCard {...feature} number={`0${index + 1}`} key={feature.title} />
          ))}
        </div>
        <p className="disclaimer">
          <span>✽</span> Romsay is a wellness support platform, not a replacement for professional
          mental health care.
        </p>
      </div>
    </section>
  );
}
