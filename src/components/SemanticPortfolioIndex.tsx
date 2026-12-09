import {
  CAPABILITIES,
  CASE_STUDIES,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  TOOL_STACK,
  WORKFLOW_TOOLS,
} from '../data/portfolio';

/**
 * Visually hidden semantic index exposing full structured portfolio copy to
 * assistive screen readers and JavaScript-executing AI/ATS crawlers without
 * adding extra keyboard tab stops to the interactive 3D viewport.
 */
export function SemanticPortfolioIndex() {
  return (
    <aside aria-label="Full structured portfolio overview" className="sr-only">
      <h2>
        {PROFILE.brand} — {PROFILE.role} ({PROFILE.experience})
      </h2>
      <p>{PROFILE.statement}</p>
      <p>
        Location: {PROFILE.location}. Status: {PROFILE.availability}. Email: {PROFILE.email}. Phone:{' '}
        {PROFILE.phone}.
      </p>

      <section>
        <h3>Core Capabilities &amp; Workflow</h3>
        <ul>
          {CAPABILITIES.map((c) => (
            <li key={c.title}>
              <strong>{c.title}:</strong> {c.detail}
            </li>
          ))}
          {WORKFLOW_TOOLS.map((w) => (
            <li key={w.title}>
              <strong>{w.title}:</strong> {w.detail}
            </li>
          ))}
        </ul>
        <p>Tools &amp; Stack: {TOOL_STACK.join(', ')}</p>
      </section>

      <section>
        <h3>Professional Experience</h3>
        {EXPERIENCE.map((exp) => (
          <article key={`${exp.company}-${exp.period}`}>
            <h4>
              {exp.role} at {exp.company} ({exp.period}, {exp.note})
            </h4>
            <ul>
              {exp.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section>
        <h3>Education</h3>
        <ul>
          {EDUCATION.map((ed) => (
            <li key={ed.program}>
              {ed.program} — {ed.school} ({ed.period})
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Selected Product Design Case Studies</h3>
        {CASE_STUDIES.map((study) => (
          <article key={study.id}>
            <h4>
              {study.index}. {study.title} — {study.subtitle} ({study.category}, {study.year})
            </h4>
            <p>
              Role: {study.role}. Affiliation: {study.affiliation}. Impact: {study.impact}.
            </p>
            <p>{study.summary}</p>
            <p>Problem: {study.problem}</p>
            <p>Approach: {study.approach}</p>
            <ul>
              {study.outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            <p>Tags: {study.tags.join(', ')}</p>
          </article>
        ))}
      </section>
    </aside>
  );
}
