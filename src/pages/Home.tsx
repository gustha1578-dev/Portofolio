import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Camera, Clapperboard, MoveUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { usePortfolio } from '../hooks/usePortfolio';
import { WorkCard } from '../components/WorkCard';
import { Lightbox } from '../components/Lightbox';
import type { PortfolioItem } from '../types/portfolio';
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL as string | undefined;

export function Home() {
  const { items, loading, error } = usePortfolio();
  const [selected, setSelected] = useState<PortfolioItem | null>(null);
  const featured = items.filter((item) => item.featured).slice(0, 3);
  const heroImage = featured[0]?.image_url || featured[0]?.image_path || null;

  return (
    <>
      <section className="hero">
        {heroImage && <img className="hero__image" src={heroImage} alt="" fetchPriority="high" />}
        {!heroImage && <div className="hero__cinematic" aria-hidden="true"><span /></div>}
        <div className="hero__shade" />
        <div className="hero__meta"><span>INDEPENDENT PHOTOGRAPHER & VIDEOGRAPHER</span><span>BASED IN INDONESIA Â· AVAILABLE WORLDWIDE</span></div>
        <motion.div className="hero__content" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15 }}>
          <span className="eyebrow hero__eyebrow">PHOTOGRAPHY &amp; VIDEOGRAPHY Â· EST. 2024</span>
          <h1>Capturing Moments,<br /><em>Creating Stories.</em></h1>
          <p>Honest images. Moving pictures. A lasting feeling.</p>
          <Link className="button button--light" to="/portfolio">Explore my works <ArrowUpRight size={16} /></Link>
        </motion.div>
        <a className="hero__scroll" href="#selected"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
        <span className="hero__index">01 â€” 04</span>
      </section>

      <section className="section selected-section" id="selected">
        <div className="section-topline"><span className="eyebrow">A FEW RECENT STORIES</span><span>01 / SELECTED WORK</span></div>
        <div className="section-heading">
          <h2>Frames that <em>stay.</em></h2>
          <Link to="/portfolio" className="text-link">View all projects <ArrowUpRight size={15} /></Link>
        </div>
        <div className="featured-grid">
          {error ? <p className="empty-note">{error}</p> : loading ? <p className="empty-note">Loading recent storiesâ€¦</p> : featured.length > 0 ? featured.map((item, index) => (
            <WorkCard key={item.id} item={item} index={index} onSelect={setSelected} />
          )) : <p className="empty-note">New stories are on their way. Check back soon.</p>}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-image-wrap">
          <div className="about-monogram" aria-label="Gustha Visuals"><span>G.</span><small>STORY / LIGHT / MOTION</small></div>
          <span className="image-stamp">GUSTHA<br />VISUALS Â· 01</span>
        </div>
        <div className="about-copy">
          <span className="eyebrow">02 / THE PERSON BEHIND THE LENS</span>
          <h2>There&apos;s always<br />more <em>to the story.</em></h2>
          <p className="about-lead">I&apos;m Gustha â€” a photographer and filmmaker drawn to the honest, fleeting moments that make a story feel real.</p>
          <p>From quiet portraits to the electricity of a live event, I work with people and brands to create imagery with intention, warmth, and a point of view. Thoughtful by nature, cinematic by instinct.</p>
          <a href="#contact" className="text-link">A little more about me <ArrowRight size={15} /></a>
        </div>
      </section>

      <section className="services-section">
        <div className="section-topline"><span className="eyebrow">03 / WHAT I DO</span><span>MADE WITH INTENTION</span></div>
        <div className="services-heading"><h2>Good stories<br /><em>take many forms.</em></h2><p>One creative partner, from the first idea through the final frame.</p></div>
        <div className="services-grid">
          <article className="service-card">
            <Camera size={23} strokeWidth={1.3} /><span className="service-index">01</span>
            <h3>Photography</h3><p>Portraits, weddings, events, and campaigns â€” crafted to feel timeless, personal, and unmistakably yours.</p>
            <Link to="/portfolio" aria-label="Explore photography portfolio"><MoveUpRight size={17} /></Link>
          </article>
          <article className="service-card">
            <Clapperboard size={23} strokeWidth={1.3} /><span className="service-index">02</span>
            <h3>Film &amp; motion</h3><p>Thoughtful films and moving images that hold attention and make you feel something.</p>
            <Link to="/portfolio" aria-label="Explore videography portfolio"><MoveUpRight size={17} /></Link>
          </article>
          <article className="service-card">
            <ArrowUpRight size={23} strokeWidth={1.3} /><span className="service-index">03</span>
            <h3>Creative direction</h3><p>From the first spark to the final delivery, a collaborative vision that brings the whole story together.</p>
            <a href="#contact" aria-label="Get in touch about creative direction"><MoveUpRight size={17} /></a>
          </article>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <span className="eyebrow">04 / HAVE SOMETHING IN MIND?</span>
        <h2>Let&apos;s make<br /><em>something matter.</em></h2>
        <p>Tell me what you&apos;re dreaming up. I&apos;d love to hear about it.</p>
        <a className="button button--light" href={`mailto:${contactEmail || ''}?subject=${encodeURIComponent('Letâ€™s create something together')}`}>
          Start a conversation <ArrowUpRight size={16} />
        </a>
        <span className="contact-side-note">GOOD THINGS START WITH A HELLO</span>
      </section>
      {selected && <Lightbox item={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

