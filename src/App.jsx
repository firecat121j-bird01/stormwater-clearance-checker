import { useState } from 'react';
import AuditPage from './pages/AuditPage.jsx';
import HomePage from './pages/Homepage.jsx';
import PlanReviewPage from './pages/PlanReviewPage.jsx';
import QuickLookupPage from './pages/QuickLookupPage.jsx';
import AuthoritiesPage from './pages/AuthoritiesPage.jsx';
import ZapierChatbot from './components/ZapierChatbot.jsx';
import './App.css';

export default function App() {
  const [activePlan, setActivePlan] = useState(null);
  const [reviewOptions,setReviewOptions]=useState({});
  const openPlan=(plan,options={})=>{setReviewOptions(options);setActivePlan(plan);};
  const [quickLookup, setQuickLookup] = useState(false);
  const [authorities, setAuthorities] = useState(false);
  const [audit, setAudit] = useState(false);
  const goHome = () => { setAudit(false); setActivePlan(null); setQuickLookup(false); setAuthorities(false); };
  const openAuthorities = () => { goHome(); setAuthorities(true); window.scrollTo(0, 0); };

  return (
    <div className="App">
      <nav className="topbar">
        <button className="topbar__brand" onClick={goHome}>
          <span className="topbar__mark">▤</span>
          Underground Clearance Checker
        </button>
        <button type="button" className={`topbar__link ${authorities ? 'topbar__link--on' : ''}`} onClick={openAuthorities}>
          Authorities
        </button>
        <button type="button" className={`topbar__link ${audit ? 'topbar__link--on' : ''}`}
          onClick={() => { goHome(); setAudit(true); window.scrollTo(0, 0); }}>
          Full Clearances Audit
        </button>
        <span className="topbar__tag">Sydney underground services · design reference</span>
      </nav>

      <main className="app__main">
        {audit ? (
          <AuditPage onBack={goHome} />
        ) : activePlan ? (
          <PlanReviewPage key={activePlan.id} plan={activePlan} onBack={goHome} {...reviewOptions} />
        ) : authorities ? (
          <AuthoritiesPage onBack={goHome} />
        ) : quickLookup ? (
          <QuickLookupPage onBack={goHome} />
        ) : (
          <HomePage onOpenPlan={openPlan} onQuickLookup={() => setQuickLookup(true)} onAuthorities={openAuthorities} />
        )}
      </main>

      <div className="chatbot-host">
        <ZapierChatbot />
      </div>

      <footer className="footer">
        Compiled from Ausgrid NS156, SafeWork NSW, Sydney Water, Jemena and
        council standards. Verify against current standards and the BYDA
        response before construction.
      </footer>
    </div>
  );
}
