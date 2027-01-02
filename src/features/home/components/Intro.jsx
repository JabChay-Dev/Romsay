import { ArrowUpRight } from 'lucide-react';
import letter from './letter.svg';

export default function Intro() {
  return (
    <section className="intro" id="about" aria-labelledby="about-title">
      <div className="container intro-inner">
        <div>
          <p className="intro-label">About Romsay</p>
          <h2 id="about-title">
            It’s okay to <em>not feel okay.</em>
          </h2>
          <p className="intro-copy">
            Romsay helps young people in Cambodia talk through difficult days.
            Chat with Sora, our AI companion, in Khmer or English, or find a mental health
            professional who speaks your language.
          </p>
          <div className="intro-links">
            <a href="/sora">Talk to Sora <ArrowUpRight size={16} aria-hidden="true" /></a>
            <a href="/support">Find support <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <img className="intro-art" src={letter} width="420" height="260" alt="" />
      </div>
    </section>
  );
}
