import { useState } from 'react';
import HomePage from './pages/Homepage.jsx';
import PlanReviewPage from './pages/PlanReviewPage.jsx';
import QuickLookupPage from './pages/QuickLookupPage.jsx';
import ZapierChatbot from './components/ZapierChatbot.jsx';
import './App.css';

export default function App() {
  const [activePlan, setActivePlan] = useState(null);
  const [reviewOptions,setReviewOptions]=useState({});
  const openPlan=(plan,options={})=>{setReviewOptions(options);setActivePlan(plan);};
  const [quickLookup, setQuickLookup] = useState(false);
  const goHome = () => { setActivePlan(null); setQuickLookup(false); };

  return (
    <div className="App">
      <nav className="topbar">
        <button className="topbar__brand" onClick={goHome}>
          <span className="topbar__mark">▤</span>
          Underground Clearance Checker
        </button>
        <span className="topbar__tag">Sydney underground services · design reference</span>
      </nav>

      <main className="app__main">
        {activePlan ? (
          <PlanReviewPage key={activePlan.id} plan={activePlan} onBack={goHome} {...reviewOptions} />
        ) : quickLookup ? (
          <QuickLookupPage onBack={goHome} />
        ) : (
          <HomePage onOpenPlan={openPlan} onQuickLookup={() => setQuickLookup(true)} />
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
