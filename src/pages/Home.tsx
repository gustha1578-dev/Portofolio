
import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Camera, Video, MoveUpRight } from 'lucide-react';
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

        <div className="hero__meta">
          <span>INDEPENDENT PHOTOGRAPHER & VIDEOGRAPHER</span>
          <span>BASED IN INDONESIA · AVAILABLE WORLDWIDE</span>
        </div>

        <motion.div className="hero__content" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15 }}>
          <span className="eyebrow hero__eyebrow">PHOTOGRAPHY &amp; VIDEOGRAPHY · EST. 2024</span>
          <h1>Capturing Moments,<br /><em>Creating Stories.</em></h1>
          <p>Honest images. Moving pictures. A lasting feeling.</p>
          <Link className="button button--light" to="/portfolio">Explore my works <ArrowUpRight size={16} /></Link>
        </motion.div>

        <a className="hero__scroll" href="#selected"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
        <span className="hero__index">01 — 04</span>
      </section>

      <section className="section selected-section" id="selected">
        <div className="section-topline">
          <span className="eyebrow">A FEW RECENT STORIES</span>
          <span>01 / SELECTED WORK</span>
        </div>

        <div className="section-heading">
          <h2>Frames that <em>stay.</em></h2>
          <Link to="/portfolio" className="text-link">View all projects <ArrowUpRight size={15} /></Link>
        </div>

        <div className="featured-grid">
          {error ? <p className="empty-note">{error}</p> : loading ? <p className="empty-note">Loading recent stories…</p> : featured.length > 0 ? featured.map((item, index) => (
            <WorkCard key={item.id} item={item} index={index} onSelect={setSelected} />
          )) : <p className="empty-note">New stories are on their way. Check back soon.</p>}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-image-wrap">
          <div className="about-monogram" aria-label="Gustha Visuals">
            <span>G.</span>
            <small>STORY / LIGHT / MOMENT</small>
          </div>
          <span className="image-stamp">GUSTHA<br />VISUALS · 01</span>
        </div>

        <div className="about-copy">
          <span className="eyebrow">02 / THE PERSON BEHIND THE LENS</span>
          <h2>There&apos;s always<br />more <em>to the story.</em></h2>
          <p className="about-lead">I&apos;m Gustha — a photographer and videographer passionate about capturing genuine moments and preserving meaningful stories through visual documentation.</p>
          <p>From personal portraits to special events, I focus on capturing genuine moments through photography and videography, preserving the atmosphere and stories behind every occasion.</p>
          <a href="#contact" className="text-link">A little more about me <ArrowRight size={15} /></a>
        </div>
      </section>

      <section className="services-section">
        <div className="section-topline">
          <span className="eyebrow">03 / WHAT I DO</span>
          <span>MADE WITH INTENTION</span>
        </div>

        <div className="services-heading">
          <h2>Good stories<br /><em>take many forms.</em></h2>
          <p>Photography and videography to capture moments, document experiences, and preserve memories.</p>
        </div>

        <div className="services-grid">
          <article className="service-card">
            <Camera size={23} strokeWidth={1.3} />
            <span className="service-index">01</span>
            <h3>Photography</h3>
            <p>Portraits, weddings, events, and campaigns — captured with attention to detail, natural moments, and authentic expressions.</p>
            <Link to="/portfolio" aria-label="Explore photography portfolio"><MoveUpRight size={17} /></Link>
          </article>

          <article className="service-card">
            <Video size={23} strokeWidth={1.3} />
            <span className="service-index">02</span>
            <h3>Videography</h3>
            <p>Event coverage, personal projects, and short-form videos that capture meaningful moments through moving images.</p>
            <Link to="/portfolio" aria-label="Explore videography portfolio"><MoveUpRight size={17} /></Link>
          </article>

          <article className="service-card">
            <ArrowUpRight size={23} strokeWidth={1.3} />
            <span className="service-index">03</span>
            <h3>Event Documentation</h3>
            <p>Complete photo and video documentation for events, capturing every important moment from preparation to the main occasion.</p>
            <a href="#contact" aria-label="Get in touch about event documentation"><MoveUpRight size={17} /></a>
          </article>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <span className="eyebrow">04 / HAVE SOMETHING IN MIND?</span>
        <h2>Let&apos;s make<br /><em>something matter.</em></h2>
        <p>Have an event or project in mind? Let&apos;s capture something meaningful together.</p>
        <a className="button button--light" href={`mailto:${contactEmail || ''}?subject=${encodeURIComponent('Let’s create something together')}`}>
          Start a conversation <ArrowUpRight size={16} />
        </a>
        <span className="contact-side-note">GOOD THINGS START WITH A HELLO</span>
      </section>

      {selected && <Lightbox item={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
