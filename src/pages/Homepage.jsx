import { useEffect, useState } from 'react';
import UploadPlan from '../components/UploadPlan';
import PlanList from '../components/PlanList';
import ProjectLibrary from '../components/ProjectLibrary';
import { AUTHORITIES } from '../utils/authorityRegister';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { listPlans, deletePlan } from '../services/plansService';
import Robert_bird_logo from '../assets/Robert_bird_logo.png';

const STEPS = [
  ['Upload', 'Drop in a BYDA or design plan (PDF or image).'],
  ['Zoom', 'Navigate to where stormwater works meet existing services.'],
  ['Highlight', 'Click around the interaction area to outline it.'],
  ['Log', 'Pick the proposed service and every nearby service, tree or footing.'],
  ['Check', 'Get governing clearances, authority rules and a risk ranking — filter by authority, interaction and work method.'],
];

export default function HomePage({ onOpenPlan, onQuickLookup, onAuthorities }) {
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState(null);
  const [newId, setNewId] = useState(null);

  useEffect(() => {
    listPlans().then(setPlans).catch((e) => setError(`Could not load plans: ${e.message ?? e}`));
  }, []);

  const openPlan=(plan,options={})=>onOpenPlan(plan,{...options,readOnly:!isSupabaseConfigured&&plans.some(p=>p.drawing_id===plan.drawing_id&&p.revision_order>plan.revision_order)});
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
          Check preliminary clearance requirements and excavation guidance for proposed and existing
          underground services, with or without a BYDA or design plan.
        </p>
      </section>

      <section className="workflow-choices" aria-label="Choose your workflow">
        <article className="workflow-choice workflow-choice--main">
          <span className="workflow-choice__badge">Recommended · full assessment</span>
          <h2>Plan-based assessment</h2>
          <p>Upload a BYDA or design plan, highlight where services interact and get a checked report.</p>
          <ul className="workflow-choice__points">
            <li>Highlight interactions directly on the drawing</li>
            <li>Measure separations to scale and check them against the requirements</li>
            <li>PDF report with close-ups, section views and references</li>
          </ul>
          <UploadPlan
            compact
            buttonLabel="Upload a plan to start"
            onUploaded={(plan) => {
              setPlans((p) => [plan, ...p]);
              setNewId(plan.id);
            }}
            onOpenExisting={openPlan}
          />
        </article>
        <aside className="workflow-choice workflow-choice--quick">
          <span className="workflow-choice__badge workflow-choice__badge--muted">No drawing?</span>
          <h2>Quick clearance lookup</h2>
          <p>Pick the assets to get preliminary clearance and excavation guidance. No plan, measurements or report.</p>
          <button type="button" className="btn btn--ghost workflow-choice__action" onClick={onQuickLookup}>Quick lookup →</button>
          <p className="workflow-choice__also">
            Or browse the <button type="button" className="linkish" onClick={onAuthorities}>{AUTHORITIES.length} authorities and their rules</button>.
          </p>
        </aside>
      </section>

      {error && <p className="home__error">{error}</p>}

      {!isSupabaseConfigured && <ProjectLibrary plans={plans} onOpen={openPlan}
        onUploaded={plan=>{setPlans(p=>[plan,...p]);setNewId(plan.id);}}
        onDelete={async plan=>{try{await deletePlan(plan);setPlans(p=>p.filter(x=>x.id!==plan.id));}catch(e){setError(e.message);}}}
      />}
      {isSupabaseConfigured && plans.length > 0 && (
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
