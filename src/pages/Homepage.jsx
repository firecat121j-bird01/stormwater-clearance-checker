import { useEffect, useState } from 'react';
import UploadPlan from '../components/UploadPlan';
import { listPlans } from '../services/plansService';
import Robert_bird_logo from '../assets/Robert_bird_logo.png';

const STEPS = [
  ['Upload', 'Drop in a BYDA or design plan (PDF or image).'],
  ['Zoom', 'Navigate to where stormwater works meet existing services.'],
  ['Highlight', 'Click around the interaction area to outline it.'],
  ['Log', 'Pick the proposed service and every nearby service, tree or footing.'],
  ['Check', 'Get governing clearances, authority rules and a risk ranking — filter by authority, interaction and work method.'],
];

export default function HomePage({ onOpenPlan }) {
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    listPlans().then(setPlans).catch((e) => setError(e.message ?? String(e)));
  }, []);

  return (
    <div className="home">
      <section className="home__hero">
        <img src={Robert_bird_logo} alt="Robert Bird Logo" className="home__logo" />
        <p className="home__eyebrow">Underground services reference</p>
        <h1>
          Check underground clearances
          <br />
          <em>before</em> the ground does it for you.
        </h1>
        <p className="home__sub">
          Highlight where your proposed asset interacts with an existing asset on your BYDA plan,
          and get the governing clearance rules, risk rating and additional notes for the relevant.
        </p>
      </section>

      <UploadPlan
        onUploaded={(plan) => {
          setPlans((p) => [plan, ...p]);
          onOpenPlan(plan);
        }}
      />

      {error && <p className="home__error">Could not load plans: {error}</p>}

      {plans.length > 0 && (
        <section className="plan-list">
          <h2>Your plans</h2>
          <ul>
            {plans.map((p) => (
              <li key={p.id}>
                <button className="plan-list__item" onClick={() => onOpenPlan(p)}>
                  <span className="plan-list__glyph">
                    {p.file_type === 'application/pdf' ? 'PDF' : 'IMG'}
                  </span>
                  <span className="plan-list__name">{p.name}</span>
                  <span className="plan-list__date">
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="home__steps">
        {STEPS.map(([title, body], i) => (
          <div className="step" key={title}>
            <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
