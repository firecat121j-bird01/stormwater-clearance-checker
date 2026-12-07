import { useState } from 'react';
import HomePage from './pages/Homepage.jsx';
import PlanReviewPage from './pages/PlanReviewPage.jsx';
import './App.css';

export default function App() {
  const [activePlan, setActivePlan] = useState(null);

  return (
    <div className="App">
      <nav className="topbar">
        <button className="topbar__brand" onClick={() => setActivePlan(null)}>
          <span className="topbar__mark">▤</span>
          Underground Clearance Checker
        </button>
        <span className="topbar__tag">Sydney underground services · design reference</span>
      </nav>

      <main className="app__main">
        {activePlan ? (
          <PlanReviewPage plan={activePlan} onBack={() => setActivePlan(null)} />
        ) : (
          <HomePage onOpenPlan={setActivePlan} />
        )}
      </main>

      <div className="chatbot-host">
        <zapier-interfaces-chatbot-embed
          is-popup="true"
          chatbot-id="cmripkzug001h19cky3nzr124"
        />
      </div>

      <footer className="footer">
        Compiled from Ausgrid NS156, SafeWork NSW, Sydney Water, Jemena and
        council standards. Verify against current standards and the BYDA
        response before construction.
      </footer>
    </div>
  );
}
