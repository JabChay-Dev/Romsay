// Decorative, CSS-built illustrations keep the mockup self-contained.
export function HeroIllustration() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="art-orbit orbit-one" />
      <div className="art-orbit orbit-two" />
      <span className="art-spark spark-one">✽</span>
      <span className="art-spark spark-two">·</span>
      <span className="art-spark spark-three">✽</span>
      <div className="art-circle">
        <div className="art-sun" />
        <div className="art-hill hill-back" />
        <div className="art-hill hill-front" />
        <div className="plant plant-left">
          <i />
          <i />
          <i />
          <i />
          <b />
        </div>
        <div className="plant plant-right">
          <i />
          <i />
          <i />
          <i />
          <b />
        </div>
        <div className="person">
          <div className="hair-back" />
          <div className="body" />
          <div className="neck" />
          <div className="face" />
          <div className="hair-top" />
          <div className="hair-side" />
          <div className="arm arm-left" />
          <div className="arm arm-right" />
          <div className="hand hand-left" />
          <div className="hand hand-right" />
          <div className="legs" />
        </div>
      </div>
      <div className="art-note note-top">
        <span>✽</span>
        <div>
          <small>A LITTLE REMINDER</small>
          <strong>You’re doing enough.</strong>
        </div>
      </div>
      <div className="art-note note-bottom">
        <span>♡</span>
        <div>
          <strong>One day at a time</strong>
          <small>YOU’VE GOT THIS</small>
        </div>
      </div>
    </div>
  );
}
export function SupportIllustration() {
  return (
    <div className="support-art" aria-hidden="true">
      <span className="support-spark">✽</span>
      <div className="support-disc" />
      <div className="friend friend-one">
        <span className="friend-hair" />
        <span className="friend-face" />
        <span className="friend-body" />
        <span className="friend-arm" />
      </div>
      <div className="friend friend-two">
        <span className="friend-hair" />
        <span className="friend-face" />
        <span className="friend-body" />
        <span className="friend-arm" />
      </div>
      <span className="support-heart">♥</span>
    </div>
  );
}
