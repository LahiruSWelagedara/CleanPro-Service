import { Link } from 'react-router-dom';

export default function ServiceCard({ service, delay = 0 }) {
  return (
    <article
      className="card animate-fadeUp"
      style={{ animationDelay: `${delay}ms`, display: 'flex', flexDirection: 'column' }}
    >
      {/* Image */}
      <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
        <img
          src={service.image}
          alt={service.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
          onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
          onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          loading="lazy"
        />
        {/* Overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26,20,16,0.5), transparent)' }} />
        {/* Icon */}
        <div style={{
          position: 'absolute', top: '1rem', left: '1rem',
          background: 'rgba(245,240,232,0.95)', width: 40, height: 40,
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.2rem', boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        }}>
          {service.icon}
        </div>
        {service.popular && (
          <div style={{
            position: 'absolute', top: '1rem', right: '1rem',
          }}>
            <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}>⭐ Popular</span>
          </div>
        )}
        {/* Price on image */}
        <div style={{
          position: 'absolute', bottom: '1rem', right: '1rem',
          background: 'var(--sage)', color: 'white',
          padding: '0.3rem 0.75rem', borderRadius: '4px',
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem',
        }}>
          ${service.price}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '1.5rem 1.5rem 0.85rem 1.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <h3 style={{ fontSize: '1.2rem', lineHeight: 1.3 }}>{service.name}</h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-light)', background: 'var(--cream)', padding: '0.2rem 0.6rem', borderRadius: '100px', whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>
            ⏱ {service.duration}
          </span>
        </div>
        <p style={{ color: 'var(--ink-light)', fontSize: '0.88rem', lineHeight: 1.7 }}>
          {service.description}
        </p>

        {/* Features */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {service.features?.slice(0, 3).map(f => (
            <span key={f} className="badge badge-sage" style={{ fontSize: '0.72rem' }}>✓ {f}</span>
          ))}
          {service.features?.length > 3 && (
            <span className="badge" style={{ background: 'var(--cream-dark)', color: 'var(--ink-light)', fontSize: '0.72rem' }}>
              +{service.features.length - 3} more
            </span>
          )}
        </div>

        <Link
          to={`/booking?service=${service._id}`}
          className="btn btn-primary"
          style={{ justifyContent: 'center', marginTop: 'auto', width: '100%' }}
        >
          Book This Service →
        </Link>
      </div>
    </article>
  );
}
