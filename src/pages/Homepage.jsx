import { useEffect, useState } from 'react';
import UploadPlan from '../components/UploadPlan';
import PlanList from '../components/PlanList';
import { listPlans, deletePlan } from '../services/plansService';
import Robert_bird_logo from '../assets/Robert_bird_logo.png';

const STEPS = [
  ['Upload', 'Drop in a BYDA or design plan (PDF or image).'],
  ['Zoom', 'Navigate to where stormwater works meet existing services.'],
  ['Highlight', 'Click around the interaction area to outline it.'],
  ['Log', 'Pick the proposed service and every nearby service, tree or footing.'],
  ['Check', 'Get governing clearances, authority rules and a risk ranking — filter by authority, interaction and work method.'],
];

export default function HomePage({ onOpenPlan, onQuickLookup }) {
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState(null);
  const [newId, setNewId] = useState(null);

  useEffect(() => {
    listPlans().then(setPlans).catch((e) => setError(`Could not load plans: ${e.message ?? e}`));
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

      <section className="workflow-choices" aria-label="Choose your workflow">
        <article className="workflow-choice">
          <h2>Plan-based assessment</h2>
          <p>Upload a BYDA or design plan, highlight interactions and generate a report.</p>
          <a className="btn btn--ghost workflow-choice__action" href="#plan-upload">Upload a plan</a>
        </article>
        <article className="workflow-choice workflow-choice--quick">
          <h2>Quick clearance lookup</h2>
          <p>Select assets and retrieve preliminary clearance and excavation guidance without a drawing.</p>
          <button type="button" className="btn btn--primary workflow-choice__action" onClick={onQuickLookup}>Check clearances</button>
        </article>
      </section>
      <div id="plan-upload">
      <UploadPlan
        onUploaded={(plan) => {
          // Add it to the list and let the user open it with the Open button.
          setPlans((p) => [plan, ...p]);
          setNewId(plan.id);
        }}
        onOpenExisting={onOpenPlan}
      />
      </div>

      {error && <p className="home__error">{error}</p>}

      {plans.length > 0 && (
        <PlanList
          plans={plans}
          highlightId={newId}
          onOpen={onOpenPlan}
          onDelete={async (plan) => {
            try {
              await deletePlan(plan);
              setPlans((list) => list.filter((x) => x.id !== plan.id));
            } catch (e) {
              setError(`Could not delete ${plan.name}: ${e.message ?? e}`);
            }
          }}
        />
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
