import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';

export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const close = () => setOpen(false);

  return (
    <header className={`site-header ${location.pathname === '/' ? 'site-header--home' : ''}`}>
      <Link to="/" className="brand-mark" onClick={close} aria-label="Gustha Visuals home">
        <span className="brand-monogram">G.</span>
        <span className="brand-name">GUSTHA <i>VISUALS</i></span>
      </Link>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>
        {open ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav className={`main-nav ${open ? 'main-nav--open' : ''}`}>
        <NavLink to="/" onClick={close}>Home</NavLink>
        <NavLink to="/portfolio" onClick={close}>Portfolio</NavLink>
        <a href="/#about" onClick={close}>About</a>
        <a href="/#contact" className="nav-contact" onClick={close}>Let&apos;s talk <ArrowUpRight size={14} /></a>
      </nav>
    </header>
  );
}
