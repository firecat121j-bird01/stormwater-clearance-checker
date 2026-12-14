import { useEffect, useState } from 'react';
import UploadPlan from '../components/UploadPlan';
import PlanList from '../components/PlanList';
import ProjectLibrary from '../components/ProjectLibrary';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { listPlans, deletePlan } from '../services/plansService';
import Robert_bird_logo from '../assets/Robert_bird_logo.png';

const STEPS = [
  ['Upload', 'Add a BYDA or design plan.'],
  ['Navigate', 'Zoom to the area and set the drawing scale.'],
  ['Highlight', 'Mark the interaction on the drawing.'],
  ['Log', 'Select assets, owners and interaction details.'],
  ['Review', 'Check requirements and measurements, then export a report.'],
];

function HomeIcon({name}) {
  const paths={
    plan:<><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h3v6H8zM14 11h2m-2 3h2m-2 3h2"/></>,
    search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
    arrow:<><path d="M4 12h15m-6-6 6 6-6 6"/></>,
    folder:<><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></>,
    info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/></>,
  };
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

// Decorative schematic only: not a real plan, measured geometry or clearance result.
function HomeSchematic() {
  return <div className="home-schematic" aria-hidden="true">
    <div className="home-schematic__label"><span>INTERACTION OVERVIEW</span><span>SCHEMATIC</span></div>
    <svg viewBox="0 0 380 220" className="home-schematic__drawing" fill="none">
      <defs><pattern id="home-plan-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#C9D8E7" strokeWidth=".65"/></pattern></defs>
      <rect width="380" height="220" rx="9" fill="#F7FAFD"/>
      <rect width="380" height="220" rx="9" fill="url(#home-plan-grid)"/>
      <g stroke="#B7C5D5" strokeWidth="1.4"><path d="M40 25h280v170H40zM65 48h230v124H65zM65 110h230M135 48v124M245 48v124"/><path d="M87 80h32v19H87zM155 120h68v35h-68zM265 65h18v28h-18z"/></g>
      <path d="M13 75H367M13 91H367" stroke="#4099CE" strokeWidth="2.5" strokeDasharray="10 5"/>
      <path d="M190 10v200M206 10v200" stroke="#25397B" strokeWidth="2.5"/>
      <path d="M13 151h102v47h252" stroke="#B67A37" strokeWidth="2" strokeDasharray="7 5"/>
      <rect x="166" y="59" width="64" height="49" rx="2" fill="#8B3F32" fillOpacity=".09" stroke="#8B3F32" strokeWidth="2"/>
      {[ [166,59],[230,59],[230,108],[166,108] ].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.5" fill="#8B3F32" stroke="#fff" strokeWidth="1"/>)}
      <path d="M230 59l28-30h67" stroke="#8B3F32" strokeWidth="1.3"/>
      <rect x="253" y="14" width="111" height="25" rx="5" fill="white" stroke="#D4DFE9"/>
      <text x="308.5" y="30" fill="#8B3F32" fontSize="10" textAnchor="middle" fontFamily="system-ui,sans-serif">Interaction area</text>
      <g transform="translate(17 178)"><rect width="142" height="27" rx="5" fill="#fff" stroke="#D4DFE9"/><path d="M10 13h18" stroke="#4099CE" strokeDasharray="5 3" strokeWidth="2"/><text x="35" y="17" fontSize="10" fill="#3D4C5C" fontFamily="system-ui,sans-serif">Existing service</text></g>
    </svg>
    <div className="home-schematic__footer"><span><i/> Existing service</span><span><i/> Proposed service</span><span><i/> Highlight</span></div>
  </div>;
}

export default function HomePage({ onOpenPlan, onQuickLookup }) {
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState(null);
  const [newId, setNewId] = useState(null);
  const [loading,setLoading]=useState(true);

  useEffect(() => {
    listPlans().then(setPlans).catch((e) => setError(`Could not load plans: ${e.message ?? e}`)).finally(()=>setLoading(false));
  }, []);

  const openPlan=(plan,options={})=>onOpenPlan(plan,{...options,readOnly:!isSupabaseConfigured&&plans.some(p=>p.drawing_id===plan.drawing_id&&p.revision_order>plan.revision_order)});
  return (
    <div className="home">
      <section className="home__hero">
        <div className="home__hero-copy">
          <img src={Robert_bird_logo} alt="Robert Bird Group" className="home__logo" />
          <p className="home__eyebrow">UNDERGROUND SERVICES · DESIGN REFERENCE</p>
          <h1>Check underground clearances <em>before you build.</em></h1>
          <p className="home__sub">Review service interactions, preliminary separation requirements and excavation guidance in one engineering workspace.</p>
          <a className="home__library-link" href="#home-library"><HomeIcon name="folder"/> {isSupabaseConfigured?'Your saved plans':'Your project library'} <HomeIcon name="arrow"/></a>
        </div>
        <HomeSchematic />
      </section>

      <div className="home__section-head"><div><h2>Start an assessment</h2><p>Choose the workflow that suits your design stage.</p></div></div>
      <section className="workflow-choices" aria-label="Choose your workflow">
        <article className="workflow-choice workflow-choice--main">
          <div className="workflow-choice__top"><span className="workflow-choice__icon"><HomeIcon name="plan"/></span><span className="workflow-choice__badge">Recommended · full assessment</span></div>
          <h2>Plan-based assessment</h2>
          <p>Upload a BYDA or design plan to review interactions directly on the drawing.</p>
          <ul className="workflow-choice__points">
            <li>Highlight and measure separations to scale</li>
            <li>Check clearance rules and excavation guidance</li>
            <li>Export a PDF with close-ups, section views and references</li>
          </ul>
          <UploadPlan
            compact
            buttonLabel="Upload a plan"
            onUploaded={(plan) => {
              setPlans((p) => [plan, ...p]);
              setNewId(plan.id);
            }}
            onOpenExisting={openPlan}
          />
        </article>
        <aside className="workflow-choice workflow-choice--quick">
          <div className="workflow-choice__top"><span className="workflow-choice__icon"><HomeIcon name="search"/></span><span className="workflow-choice__badge workflow-choice__badge--muted">No drawing needed</span></div>
          <h2>Quick clearance lookup</h2>
          <p>Select proposed and existing assets to retrieve preliminary clearance and excavation requirements.</p>
          <p className="workflow-choice__note">Reference only · no plan measurements or report.</p>
          <button type="button" className="btn btn--ghost workflow-choice__action" onClick={onQuickLookup}>Start quick lookup <HomeIcon name="arrow"/></button>
        </aside>
      </section>

      <section className="home__library" id="home-library" aria-label="Saved drawings and projects">
        <div className="home__section-head"><div><h2>Continue your work</h2><p>Find previous drawings and resume an assessment.</p></div></div>
        {loading && <p className="home__library-state" role="status">Loading saved drawings…</p>}
      {error && <p className="home__error" role="alert">{error}</p>}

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

        {isSupabaseConfigured && !loading && !error && plans.length===0 && <div className="home__library-state"><HomeIcon name="folder"/><div><strong>No saved drawings yet</strong><p>Upload a plan above to start your first assessment.</p></div></div>}
      </section>

      <section className="home__process" aria-label="How the plan-based assessment works">
        <div className="home__section-head"><div><h2>From drawing to report</h2><p>Five steps to review an underground service interaction.</p></div></div>
        <div className="home__steps">
          {STEPS.map(([title, body], i) => (
            <div className="step" key={title}>
              <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
      <aside className="home__reference-note"><HomeIcon name="info"/><div><strong>Preliminary engineering reference</strong><p>Verify current authority requirements, actual asset locations and work methods before construction. This tool does not replace professional engineering judgement or formal authority approval.</p></div></aside>
    </div>
  );
}
