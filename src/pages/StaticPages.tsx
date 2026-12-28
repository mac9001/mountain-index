import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <h1>About Mountain Index</h1>
        <p>
          Mountain Index is an open-data reference atlas covering Earth’s major mountain ranges and
          signature peaks, part of the <a href="https://mainindex.fun">mainindex.fun</a> network.
        </p>
        <h2>Phase 1 Methodology</h2>
        <p>
          Phase 1 launches with <strong>{dataset.counts.ranges} normalized mountain ranges</strong> across
          all seven continents, spanning {dataset.counts.countries} countries with{' '}
          <strong>{dataset.counts.peaks} profiled signature peaks</strong> and{' '}
          {dataset.counts.crosslinks} verified links to Volcano Index, Landmark Index, and Waterfall Index.
        </p>
        <p>
          Phase 2 will expand the `range_peaks.csv` seed table directly into dedicated individual
          mountain peak pages (Seven Summits, Eight-Thousanders, and Ultra-Prominent Peaks) without
          changing existing range URLs.
        </p>
        <h2>Sources &amp; Accuracy</h2>
        <p>
          Elevations, lengths, geologic origins, and coordinates are synthesized from standard geographic
          references and Wikipedia summaries. Figures are approximate for broad mountain systems; please
          report any correction via our <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <h1>Contact Mountain Index</h1>
        <p>Spotted an elevation discrepancy, missing transboundary country, or peak suggestion?</p>
        <ul>
          <li>Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
          <li>GitHub: <a href="https://github.com/mac9001/mountain-index/issues" target="_blank" rel="noreferrer">mac9001/mountain-index</a></li>
        </ul>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <h1>Privacy Policy</h1>
        <p><em>Last updated: December 2026.</em></p>
        <p>
          Mountain Index is a static reference website with no user accounts or personal data forms.
          When enabled on the production domain, analytics (GTM/GA4) and advertising (Google AdSense)
          may set standard cookies in accordance with Google’s privacy policies.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <h1>Terms of Use</h1>
        <p><em>Last updated: December 2026.</em></p>
        <p>
          Mountain Index is provided for educational and informational reference only and is not a
          mountaineering navigation or safety guide. Code is MIT licensed; data summaries are compiled
          from public geographic facts.
        </p>
      </article>
    </div>
  );
}
