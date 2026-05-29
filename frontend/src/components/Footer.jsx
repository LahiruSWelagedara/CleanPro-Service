import { Link } from 'react-router-dom';

const WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMBER || '+94771234567';
const MAPS_EMBED = import.meta.env.VITE_GOOGLE_MAPS_EMBED || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126743.58585973792!2d79.7738031535451!3d6.921833527299047!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae253d10f7a7003%3A0x320b2e4d32d3838d!2sColombo!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk';

export default function Footer() {
  return (
    <footer id="contact" style={{ background: 'var(--ink)', color: 'var(--cream)', padding: '4rem 0 0' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem', paddingBottom: '3rem', borderBottom: '1px solid rgba(245,240,232,0.12)' }}>

          {/* Contact Details & WhatsApp */}
          <div>
            <h4 style={{ color: 'var(--cream)', marginBottom: '1.5rem', fontSize: '1rem', letterSpacing: '0.05em' }}>Contact Information</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.2rem', marginTop: '0.1rem' }}>📍</span>
                <span style={{ color: 'rgba(245,240,232,0.8)', fontSize: '0.95rem' }}>42 Lotus Lane, Colombo 03, Sri Lanka</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ fontSize: '1.2rem' }}>📞</span>
                <span style={{ color: 'rgba(245,240,232,0.8)', fontSize: '0.95rem' }}>+94 77 123 4567</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ fontSize: '1.2rem' }}>✉️</span>
                <span style={{ color: 'rgba(245,240,232,0.8)', fontSize: '0.95rem' }}>hello@cleanpro.lk</span>
              </div>
            </div>


          </div>

          {/* Map */}
          <div>
            <h4 style={{ color: 'var(--cream)', marginBottom: '1.5rem', fontSize: '1rem', letterSpacing: '0.05em' }}>Find Us</h4>
            <div style={{ borderRadius: '8px', overflow: 'hidden', height: '220px', background: 'rgba(255,255,255,0.05)' }}>
              <iframe
                src={MAPS_EMBED}
                width="100%" height="100%" style={{ border: 0 }}
                allowFullScreen loading="lazy"
                title="CleanPro Location"
              />
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div style={{ padding: '1.5rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '0.82rem' }}>
            © {new Date().getFullYear()} CleanPro. All rights reserved.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP.replace(/\D/g, '')}`}
            target="_blank" rel="noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              background: '#25D366', color: 'white',
              padding: '0.75rem 1.5rem', borderRadius: '4px',
              fontSize: '0.95rem', fontWeight: 600,
              transition: 'opacity 0.2s', textDecoration: 'none'
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            <span style={{ fontSize: '1.2rem' }}>💬</span>
            Chat on WhatsApp
          </a>
        </div>

      </div>
    </footer>
  );
}
