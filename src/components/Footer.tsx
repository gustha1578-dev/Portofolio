import { ArrowUpRight, Instagram } from 'lucide-react';

const instagram = import.meta.env.VITE_INSTAGRAM_URL as string | undefined;

export function Footer() {
  return (
    <footer className="site-footer">
      <a href="/" className="footer-wordmark">GUSTHA <i>VISUALS</i></a>
      <span>Independent photographer &amp; filmmaker · Indonesia</span>
      {instagram && <a href={instagram} target="_blank" rel="noreferrer" className="footer-social">
        <Instagram size={15} /> Instagram <ArrowUpRight size={13} />
      </a>}
      <small>© {new Date().getFullYear()} Gustha Visuals</small>
    </footer>
  );
}
