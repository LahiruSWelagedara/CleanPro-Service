import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [location]);

  const navLinks = [
    { label: 'Services', href: '#services' },
    { label: 'About Us', href: '#about' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        background: scrolled ? 'rgba(245,240,232,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(26,20,16,0.08)' : 'none',
        transition: 'all 0.4s cubic-bezier(0.4,0,0.2,1)',
        padding: scrolled ? '0.75rem 0' : '1.5rem 0',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <img src="/logo.png" alt="" style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'contain' }} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1 }}>
                Clean<span style={{ color: 'var(--sage)' }}>Pro</span>
              </div>
              <div style={{ fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--ink-light)', lineHeight: 1 }}>
                Premium Cleaning
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
            {navLinks.map(link => (
              <a key={link.label} href={link.href} style={{
                fontSize: '0.85rem', fontWeight: 500, letterSpacing: '0.06em',
                textTransform: 'uppercase', color: 'var(--ink-light)',
                transition: 'color 0.2s', position: 'relative',
              }}
              onMouseEnter={e => e.target.style.color = 'var(--sage)'}
              onMouseLeave={e => e.target.style.color = 'var(--ink-light)'}
              >{link.label}</a>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/booking" className="btn btn-primary hide-mobile" style={{ padding: '0.65rem 1.5rem', fontSize: '0.8rem' }}>
              Book Now
            </Link>
            {/* Hamburger */}
            <button
              className="hide-desktop"
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '5px' }}
            >
              <span style={{ display: 'block', width: 24, height: 2, background: 'var(--ink)', transition: 'var(--transition)', transform: menuOpen ? 'rotate(45deg) translateY(7px)' : 'none' }} />
              <span style={{ display: 'block', width: 24, height: 2, background: 'var(--ink)', opacity: menuOpen ? 0 : 1, transition: 'var(--transition)' }} />
              <span style={{ display: 'block', width: 24, height: 2, background: 'var(--ink)', transition: 'var(--transition)', transform: menuOpen ? 'rotate(-45deg) translateY(-7px)' : 'none' }} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999,
        background: 'var(--cream)', display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center', gap: '2rem',
        transform: menuOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1)',
      }}>
        {navLinks.map(link => (
          <a key={link.label} href={link.href} style={{
            fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700,
          }}>{link.label}</a>
        ))}
        <Link to="/booking" className="btn btn-primary btn-lg">Book Now</Link>
      </div>
    </>
  );
}
