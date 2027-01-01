import { Link } from 'react-router-dom';
import { RangeComparer } from '../components/RangeComparer';
import { dataset } from '../data/db';

export function ComparePage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Mountain Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Compare</span>
      </nav>
      <header className="group-header">
        <h1>Compare Mountain Ranges</h1>
        <p className="hero-lead">
          Place up to six of the {dataset.counts.ranges} major mountain ranges side by side by highest summit elevation or total horizontal span.
        </p>
      </header>
      <RangeComparer initialIds={['himalayas', 'karakoram', 'andes', 'alaska-range', 'alps', 'rocky-mountains']} />
      <section className="seo-guide" style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border, #2a3441)' }}>
        <h2>How Mountain Range Comparisons Work</h2>
        <p>
          Comparing major mountain ranges side by side highlights how tectonic setting, crustal thickness, and erosion shape Earth’s highest relief. Convergent continental collision zones such as the Himalayas and Karakoram concentrate extreme vertical uplift into compact belts exceeding 8,000 meters, whereas subduction-driven cordilleras like the Andes stretch thousands of kilometers along active oceanic plate margins while still sustaining peaks near 7,000 meters.
        </p>
        <p>
          Horizontal span and summit elevation measure very different aspects of mountain geography. Older Paleozoic and Precambrian systems, including the Appalachians and the Urals, preserve long structural arcs across continental interiors even though hundreds of millions of years of weathering have lowered their crests compared with Cenozoic alpine belts.
        </p>
        <h3>Key Metrics Shown Above</h3>
        <ul>
          <li><strong>Summit Elevation (m / ft):</strong> Measured to the highest surveyed point within each range, referencing national geodetic datums and primary topographic surveys.</li>
          <li><strong>Total Length (km / mi):</strong> Approximate along-strike span of the main range axis from end to end across its defining structural province.</li>
          <li><strong>Geologic Origin:</strong> Distinguishes continental collision, oceanic-continental subduction, intraplate block uplift, volcanic arc construction, and ancient eroded orogens.</li>
        </ul>
      </section>
    </div>
  );
}
