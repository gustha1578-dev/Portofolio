import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { PortfolioItem } from '../types/portfolio';
import { useImageUrl } from '../hooks/useImageUrl';
import { getEmbedUrl } from '../utils/video';

export function Lightbox({ item, onClose }: { item: PortfolioItem; onClose: () => void }) {
  const image = useImageUrl(item.image_path);
  const videoSource = item.video_src || item.video_url;
  const embedUrl = videoSource ? getEmbedUrl(videoSource) : null;
  const directVideo = videoSource && (videoSource.startsWith('blob:') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(videoSource));
  const dateLabel = item.media_type === 'photography' && item.captured_on
    ? new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(`${item.captured_on}T12:00:00`))
    : item.year;

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title} onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <button className="lightbox__close" onClick={onClose} aria-label="Close preview"><X size={22} /></button>
      <div className="lightbox__content">
        {item.media_type === 'photography' && image.url && <img className="lightbox__image" src={image.url} alt={item.title} />}
        {item.media_type === 'photography' && image.error && <p className="image-load-error">This image could not be loaded.</p>}
        {item.media_type === 'videography' && embedUrl && (
          <iframe className="lightbox__video" src={embedUrl} title={item.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        )}
        {item.media_type === 'videography' && directVideo && (
          <video className="lightbox__video" src={videoSource!} controls autoPlay playsInline />
        )}
        {item.media_type === 'videography' && !embedUrl && !directVideo && videoSource && (
          <a className="external-video" href={videoSource} target="_blank" rel="noreferrer">
            Watch film on its original platform <ArrowUpRight size={18} />
          </a>
        )}
        <div className="lightbox__caption">
          <div><span className="eyebrow">{item.category} · {dateLabel}</span><h2>{item.title}</h2></div>
          <p>{item.description}</p>
        </div>
      </div>
    </div>
  );
}
