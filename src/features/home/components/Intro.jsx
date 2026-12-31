import { Heart } from 'lucide-react';

export default function Intro() {
  return (
    <section className="intro" id="about">
      <div className="container intro-inner">
        <div className="intro-icon">
          <Heart size={20} fill="currentColor" />
        </div>
        <h2>
          It’s okay to <em>not feel okay.</em>
        </h2>
        <p>Romsay is here to make emotional well-being feel a little easier to talk about.</p>
        <span className="intro-star" aria-hidden="true">
          ✽
        </span>
      </div>
    </section>
  );
}
