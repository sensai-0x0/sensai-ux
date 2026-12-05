import { lazy, Suspense, useSyncExternalStore } from 'react';
import { Evaluations } from '@src/components/Evaluations';
import { Specifications } from '@src/components/Specifications';
import { phaseFromHash, phases, planVersion } from '@src/planning';
import { manifest } from 'virtual:research-plan';

const ProjectWorkspace = lazy(() => import('@src/components/ProjectWorkspace')
  .then(({ ProjectWorkspace }) => ({ default: ProjectWorkspace })));
const Methodology = lazy(() => import('@src/components/Methodology')
  .then(({ Methodology }) => ({ default: Methodology })));
const PlanReference = lazy(() => import('@src/components/PlanReference')
  .then(({ PlanReference }) => ({ default: PlanReference })));

function subscribeToHash(update: () => void) {
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
}

function readHash() {
  return window.location.hash;
}

export function App() {
  const hash = useSyncExternalStore(subscribeToHash, readHash);
  const [page, suiteId = 'WORKSPACE', contractId] = hash.slice(1).split('/');
  const showEvaluations = page === 'evaluations';
  const showProject = page === 'project';
  const showMethodology = page === 'methodology';
  const showPlan = page === 'plan';
  const showGuide = !showEvaluations && !showProject && !showMethodology && !showPlan;
  const phase = phaseFromHash(hash);

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>Product Researcher</span>
        </div>
        <nav className="primary-nav" aria-label="Workspace">
          <a href="#project" aria-current={showProject ? 'page' : undefined}>Project</a>
          <a href="#G01" aria-current={showGuide ? 'page' : undefined}>Research</a>
          <a href="#plan" aria-current={showPlan ? 'page' : undefined}>Plan</a>
          <a href="#evaluations" aria-current={showEvaluations ? 'page' : undefined}>Evaluations</a>
          <a href="#methodology" aria-current={showMethodology ? 'page' : undefined}>Methodology</a>
        </nav>
        <span className="workspace-status">Local planning</span>
      </header>

      {showEvaluations && <Evaluations suiteId={suiteId} />}
      <Suspense fallback={<main aria-busy="true">Loading workspace…</main>}>
        {showProject && <ProjectWorkspace section={suiteId} />}
        {showMethodology && <Methodology section={suiteId} />}
        {showPlan && <PlanReference section={suiteId} contractId={contractId} />}
      </Suspense>
      {showGuide && (
        <div className="workspace">
          <aside className="sidebar">
            <nav aria-labelledby="navigation-heading">
              <h2 id="navigation-heading">Research phases</h2>
              {(['POC', 'Post-POC'] as const).map((scope) => (
                <div className="navigation-group" key={scope}>
                  <p>{scope}</p>
                  <ul>
                    {phases.filter((item) => item.scope === scope).map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`} aria-current={phase.id === item.id ? 'page' : undefined}>
                          <span className="phase-code">{item.id}</span>
                          <span>{item.name}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <p className="sidebar-note">
              <strong>Research inputs pending</strong>
              Repository, journey, and participant evidence are unknown.
            </p>
          </aside>

          <main>
            <div className="page-heading">
              <h1>Research workspace</h1>
              <span className="plan-version">Plan v{planVersion(manifest.version)}</span>
            </div>

            <article className="phase-guide" aria-labelledby="phase-heading">
              <div className="phase-heading">
                <span className="gate-label">{phase.id} <span>{phase.scope}</span></span>
                <h2 id="phase-heading">{phase.name}</h2>
                <p>{phase.summary}</p>
              </div>
              <div className="phase-checklist">
                <section aria-labelledby="inputs-heading">
                  <h3 id="inputs-heading">Required inputs</h3>
                  <ul>{phase.inputs.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
                <section aria-labelledby="outputs-heading">
                  <h3 id="outputs-heading">Expected deliverables</h3>
                  <ul>{phase.outputs.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
              </div>
              <div className="review-note">
                <h3>Human review</h3>
                <p>{phase.review}</p>
              </div>
              <div className="phase-footer">
                <a href="#project">Open project workspace</a>
                <a href="#plan/gates">Read gate policy</a>
                <a href={`#evaluations/${phase.id}`}>View {phase.id} evaluations</a>
              </div>
            </article>

            <Specifications key={phase.id} phase={phase} />
          </main>
        </div>
      )}
    </>
  );
}
