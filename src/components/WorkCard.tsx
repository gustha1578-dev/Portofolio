import { ArrowUpRight, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import type { PortfolioItem } from '../types/portfolio';
import { useImageUrl } from '../hooks/useImageUrl';

interface WorkCardProps {
  item: PortfolioItem;
  index?: number;
  onSelect?: (item: PortfolioItem) => void;
}

export function WorkCard({ item, index = 0, onSelect }: WorkCardProps) {
  const image = useImageUrl(item.image_path);
  return (
    <motion.button
      className={`work-card ${item.media_type === 'videography' ? 'work-card--video' : ''}`}
      onClick={() => onSelect?.(item)}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay: Math.min(index % 3, 2) * 0.08 }}
      aria-label={`View ${item.title}`}
    >
      <div className="work-card__image">
        {image.url ? <img src={image.url} alt={item.title} loading="lazy" decoding="async" /> : <div className="image-placeholder">G.</div>}
        <div className="work-card__overlay">
          <span>{item.media_type === 'videography' ? <Play size={21} fill="currentColor" /> : <ArrowUpRight size={19} />}</span>
        </div>
        {item.media_type === 'videography' && <span className="video-label"><Play size={11} fill="currentColor" /> FILM</span>}
      </div>
      <div className="work-card__caption">
        <div><h3>{item.title}</h3><span>{item.category}</span></div>
        <time>{item.year}</time>
      </div>
    </motion.button>
  );
}
