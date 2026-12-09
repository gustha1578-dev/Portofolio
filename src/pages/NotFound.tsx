import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">OUT OF FRAME · 404</span>
      <h1>This page<br /><em>isn't in the story.</em></h1>
      <p>The page you&apos;re looking for may have moved, or never existed in the first place.</p>
      <div><Link className="button button--light" to="/"><ArrowLeft size={15} /> Back to the beginning</Link><Link className="text-link" to="/portfolio">Explore the work <ArrowUpRight size={15} /></Link></div>
    </main>
  );
}
