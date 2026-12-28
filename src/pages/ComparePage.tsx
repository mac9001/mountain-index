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
    </div>
  );
}
