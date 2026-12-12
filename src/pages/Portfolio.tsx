import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Lightbox } from '../components/Lightbox';
import { WorkCard } from '../components/WorkCard';
import { usePortfolio } from '../hooks/usePortfolio';
import type { MediaType, PortfolioItem } from '../types/portfolio';
import { CATEGORIES } from '../types/portfolio';
type Filter = 'All' | MediaType | string;

export function Portfolio() {
  const { items, loading, error } = usePortfolio();
  const [filter, setFilter] = useState<Filter>('All');
  const [selected, setSelected] = useState<PortfolioItem | null>(null);
  const filters = useMemo(() => ['All', 'photography', 'videography', ...CATEGORIES], []);
  const visible = items.filter((item) => {
    if (filter === 'All') return true;
    if (filter === 'photography' || filter === 'videography') return item.media_type === filter;
    return item.category === filter;
  });

  return (
    <main className="portfolio-page">
      <section className="portfolio-intro">
        <div className="section-topline"><span className="eyebrow">A COLLECTION OF MOMENTS</span><span>2024 â€” {new Date().getFullYear()}</span></div>
        <h1>Selected <em>works.</em></h1>
        <p>A collection of people, places, and meaningful moments captured through photography and videography. Each frame tells a story â€” preserving the atmosphere and memories behind every experience.</p>
        <a href="#work-grid" className="portfolio-scroll">EXPLORE THE COLLECTION <ArrowDown size={14} /></a>
        <span className="portfolio-decoration">G.</span>
      </section>
      <section className="portfolio-gallery" id="work-grid">
        <div className="filter-bar" aria-label="Filter portfolio">
          {filters.map((option) => (
            <button key={option} className={filter === option ? 'filter-chip filter-chip--active' : 'filter-chip'} onClick={() => setFilter(option)}>
              {option === 'All' ? 'All Work' : option === 'photography' ? 'Photography' : option === 'videography' ? 'Videography' : option}
            </button>
          ))}
          <span className="gallery-count">{visible.length.toString().padStart(2, '0')} STORIES</span>
        </div>
        {error && <div className="notice notice--error">{error}</div>}
        {loading ? <div className="loading-state"><span className="loader" /> Loading stories</div> : (
          visible.length ? (
            <div className="portfolio-grid">
              {visible.map((item, index) => <WorkCard key={item.id} item={item} index={index} onSelect={setSelected} />)}
            </div>
          ) : <div className="empty-gallery"><span>Nothing in this frame just yet.</span><p>Choose another category or come back soon.</p></div>
        )}
      </section>
      <section className="portfolio-cta">
        <span className="eyebrow">HAVE A STORY TO TELL?</span>
        <a href="/#contact">Let&apos;s create together <ArrowUpRight size={18} /></a>
      </section>
      {selected && <Lightbox item={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}



