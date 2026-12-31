const steps = [
  [
    'Start where you are',
    'Share what is on your mind, or simply check in with how you feel today.',
  ],
  [
    'Find a small next step',
    'Explore a calming activity or reflect on what might help in this moment.',
  ],
  [
    'Reach out when you need',
    'Discover trusted people and services for support beyond the screen.',
  ],
];
export default function HowItWorks() {
  return (
    <section className="journey section" id="how-it-works">
      <div className="container">
        <div className="section-heading journey-heading">
          <p className="eyebrow">
            <span className="eyebrow-line" /> YOUR JOURNEY, YOUR PACE
          </p>
          <h2>
            There’s no perfect
            <br />
            <em>place to start.</em>
          </h2>
          <p>
            Romsay brings gentle tools and helpful resources together, so you can choose what feels
            right for you.
          </p>
        </div>
        <div className="steps">
          {steps.map(([title, text], i) => (
            <article className="step" key={title}>
              <div className="step-line">
                <span>0{i + 1}</span>
                <i />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
