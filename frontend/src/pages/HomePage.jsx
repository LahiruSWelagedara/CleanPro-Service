import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { servicesAPI } from '../utils/api';
import ServiceCard from '../components/ServiceCard.jsx';
import Footer from '../components/Footer.jsx';

const GALLERY_IMAGES = [
  { src: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80', alt: 'Spotless living room' },
  { src: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80', alt: 'Clean modern kitchen' },
  { src: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80', alt: 'Sparkling bathroom' },
  { src: 'https://images.unsplash.com/photo-1523755231516-e43fd2e8dca5?w=600&q=80', alt: 'Pristine bedroom' },
  { src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80', alt: 'Clean office space' },
  { src: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&q=80', alt: 'Fresh home exterior' },
  { src: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&q=80', alt: 'Polished floors' },
  { src: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80', alt: 'Luxury clean home' },
];

const REVIEWS = [
  { name: 'Amara S.', role: 'Homeowner', rating: 5, text: 'CleanPro transformed my home! The deep clean service was absolutely thorough — they got places I\'d forgotten existed. Worth every penny.', avatar: 'AS' },
  { name: 'Rajiv M.', role: 'Office Manager', rating: 5, text: 'We use CleanPro weekly for our office. Professional, punctual, and the results are consistently excellent. Our team loves coming in on Mondays now!', avatar: 'RM' },
  { name: 'Priya N.', role: 'Apartment Resident', rating: 5, text: 'The sofa cleaning service was a revelation. Removed a two-year-old stain I thought was permanent. Highly recommend!', avatar: 'PN' },
  { name: 'David K.', role: 'Property Manager', rating: 5, text: 'Used CleanPro for move-out cleaning on 5 units. Every single inspection passed first time. That\'s the standard I need.', avatar: 'DK' },
];

const STATS = [
  { value: '2,400+', label: 'Homes Cleaned' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '8+', label: 'Years Experience' },
  { value: '50+', label: 'Pro Cleaners' },
];

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    servicesAPI.getAll()
      .then(res => setServices(res.data.data))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const categories = ['all', 'residential', 'commercial', 'specialty'];
  const filtered = activeCategory === 'all' ? services : services.filter(s => s.category === activeCategory);

  return (
    <main>
      {/*  HERO  */}
      <section style={{
        minHeight: '100vh', position: 'relative', display: 'flex', alignItems: 'center',
        background: 'var(--ink)', overflow: 'hidden',
        paddingTop: '6rem',
      }}>
        {/* Background image */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1563453392212-326f5e854473?w=1600&q=80)',
          backgroundSize: 'cover', backgroundPosition: 'center',
          opacity: 0.2,
        }} />
        {/* Gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'linear-gradient(135deg, rgba(26,20,16,0.97) 40%, rgba(74,124,89,0.3) 100%)' }} />

        {/* Decorative circle */}
        <div style={{
          position: 'absolute', right: '-10vw', top: '50%', transform: 'translateY(-50%)',
          width: 'clamp(400px, 60vw, 800px)', height: 'clamp(400px, 60vw, 800px)',
          border: '1px solid rgba(74,124,89,0.2)', borderRadius: '50%', zIndex: 1,
        }} />
        <div style={{
          position: 'absolute', right: '-5vw', top: '50%', transform: 'translateY(-50%)',
          width: 'clamp(300px, 45vw, 600px)', height: 'clamp(300px, 45vw, 600px)',
          border: '1px solid rgba(74,124,89,0.1)', borderRadius: '50%', zIndex: 1,
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: '4rem', paddingBottom: '6rem' }}>
          <div style={{ maxWidth: '680px' }}>
            <div className="animate-fadeUp" style={{ animationDelay: '0ms' }}>
              <span className="badge badge-sage" style={{ marginBottom: '2rem', display: 'inline-flex' }}>
              Sri Lanka's #1 Cleaning Service
              </span>
            </div>
            <h1 className="animate-fadeUp" style={{ color: 'var(--cream)', marginBottom: '1.5rem', animationDelay: '100ms', lineHeight: 1.1 }}>
              Spotless Homes,<br />
              <em style={{ color: 'var(--sage-light)', fontStyle: 'italic' }}>Stress-Free</em> Life
            </h1>
            <p className="animate-fadeUp" style={{ color: 'rgba(245,240,232,0.7)', fontSize: '1.1rem', lineHeight: 1.8, marginBottom: '2.5rem', animationDelay: '200ms', maxWidth: '520px' }}>
              Professional cleaning tailored to your schedule. Our certified experts deliver impeccable results — every time, guaranteed.
            </p>
            <div className="animate-fadeUp" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', animationDelay: '300ms' }}>
              <Link to="/booking" className="btn btn-primary btn-lg">
                Book Now — It's Easy →
              </Link>
              <a href="#services" className="btn btn-lg" style={{ background: 'rgba(245,240,232,0.1)', color: 'var(--cream)', backdropFilter: 'blur(8px)', border: '1px solid rgba(245,240,232,0.2)' }}>
                See Services
              </a>
              <a href="#about" className="btn btn-lg" style={{ border: '1px solid var(--sage)', color: 'var(--sage-light)' }}>
                About Us
              </a>
            </div>
          </div>

          {/* Stats row */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem',
            marginTop: '5rem', paddingTop: '3rem',
            borderTop: '1px solid rgba(245,240,232,0.12)',
          }} className="animate-fadeUp" style={{ animationDelay: '400ms' }}>
            {STATS.map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', color: 'var(--sage-light)' }}>
                  {stat.value}
                </div>
                <div style={{ color: 'rgba(245,240,232,0.5)', fontSize: '0.8rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '0.25rem' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/*  ABOUT  */}
      <section id="about" style={{
        position: 'relative',
        padding: 'clamp(5rem,12vw,10rem) 0',
        background: 'var(--ink)',
        color: 'var(--cream)',
        overflow: 'hidden'
      }}>
        {/* Background Image with Parallax-like effect */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=1600&q=80)',
          backgroundSize: 'cover', backgroundPosition: 'center',
          opacity: 0.15, zIndex: 0
        }} />
        {/* Gradient Overlay */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'linear-gradient(to right, var(--ink) 30%, transparent 100%)' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '5rem', alignItems: 'center' }}>
            <div>
              <span className="badge badge-sage" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>About Our Mission</span>
              <h2 style={{ color: 'var(--cream)', marginBottom: '1.5rem' }}>Cleaning Standards<br /><em style={{ color: 'var(--sage-light)' }}>Without Compromise</em></h2>
              <div className="divider" style={{ marginBottom: '2rem', background: 'var(--sage)' }} />

              <div style={{ marginBottom: '2.5rem' }}>
                <h4 style={{ color: 'var(--sage-light)', marginBottom: '0.75rem', fontSize: '1.1rem' }}>Our Gold Standards</h4>
                <p style={{ color: 'rgba(245,240,232,0.7)', lineHeight: 1.8 }}>
                  We believe that a clean environment is the foundation of a healthy life. Our <strong>proprietary 62-point cleaning checklist</strong> and hospital-grade, eco-friendly solutions ensure that every surface is sanitized, every corner is dusted, and your space is truly rejuvenated.
                </p>
              </div>

              <div style={{ marginBottom: '2.5rem' }}>
                <h4 style={{ color: 'var(--sage-light)', marginBottom: '0.75rem', fontSize: '1.1rem' }}>Team Expertise</h4>
                <p style={{ color: 'rgba(245,240,232,0.7)', lineHeight: 1.8 }}>
                  Our team isn't just staff; they are <strong>certified cleaning specialists</strong>. Each member undergoes 40+ hours of rigorous training and thorough background checks. With over 8 years of experience, we bring unmatched technical expertise to every home and office.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                {['Certified Specialists', 'Eco-Safe Certified', 'Fully Insured', 'Background Checked', '24/7 Support', 'Satisfaction Guaranteed'].map(tag => (
                  <span key={tag} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--sage-light)' }}>
                    <span style={{ fontSize: '1.2rem' }}>✓</span> {tag}
                  </span>
                ))}
              </div>

              <div style={{ marginTop: '3rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div>
                  <h5 style={{ color: 'var(--sage-light)', marginBottom: '0.5rem' }}>Our Core Values</h5>
                  <p style={{ color: 'rgba(245,240,232,0.6)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                    Integrity, Excellence, and Reliability. We treat every home as our own and every client as family.
                  </p>
                </div>
                <div>
                  <h5 style={{ color: 'var(--sage-light)', marginBottom: '0.5rem' }}>Service Area</h5>
                  <p style={{ color: 'rgba(245,240,232,0.6)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                    Proudly serving Colombo and greater suburbs with a fleet of 15+ specialized cleaning vehicles.
                  </p>
                </div>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'relative',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
              }}>
                <img
                  src="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80"
                  alt="Team at work"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
              {/* Experience Card */}
              <div style={{
                position: 'absolute', top: '-2rem', right: '-1rem',
                background: 'var(--sage)', color: 'white', padding: '2rem',
                borderRadius: '8px', boxShadow: 'var(--shadow-lg)',
                textAlign: 'center', zIndex: 3
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '2.8rem', lineHeight: 1 }}>8+</div>
                <div style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: '0.4rem', fontWeight: 700 }}>Years of<br />Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/*  SERVICES  */}
      <section id="services" style={{ padding: 'clamp(4rem,10vw,8rem) 0', background: 'var(--cream-dark)' }}>
        <div className="container">
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="badge badge-sage" style={{ marginBottom: '1rem', display: 'inline-flex' }}>Our Services</span>
            <h2 style={{ marginBottom: '1rem' }}>What We Do Best</h2>
            <div className="divider divider-center" style={{ marginBottom: '1rem' }} />
            <p style={{ color: 'var(--ink-light)', maxWidth: '500px', margin: '0 auto', lineHeight: 1.8 }}>
              From quick touch-ups to complete deep cleans, we have a service perfectly matched to your needs and budget.
            </p>
          </div>

          {/* Category Filter */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                className="btn btn-sm"
                style={{
                  background: activeCategory === cat ? 'var(--sage)' : 'var(--white)',
                  color: activeCategory === cat ? 'white' : 'var(--ink)',
                  border: activeCategory === cat ? 'none' : '1px solid var(--border)',
                  boxShadow: 'none',
                }}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem' }}>
              <div className="spinner" style={{ margin: '0 auto' }} />
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map((service, i) => (
                <ServiceCard key={service._id} service={service} delay={i * 80} />
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--ink-light)', padding: '4rem' }}>
              No services found in this category.
            </p>
          )}

          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/booking" className="btn btn-primary btn-lg">
              Book Any Service →
            </Link>
          </div>
        </div>
      </section>

      {/*  HOW IT WORKS  */}
      <section style={{ padding: 'clamp(4rem,10vw,8rem) 0', background: 'var(--sage)', color: 'var(--white)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', marginBottom: '1rem', display: 'inline-flex' }}>Process</span>
            <h2 style={{ color: 'white' }}>How It Works</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', position: 'relative' }}>
            {[
              { step: '01', icon: '🔍', title: 'Choose Service', desc: 'Browse our services and pick the one that fits your needs.' },
              { step: '02', icon: '📅', title: 'Book Online', desc: 'Fill in your details and schedule at a time that suits you.' },
              { step: '03', icon: '✅', title: 'We Confirm', desc: 'Our team reviews and confirms your booking within 2 hours.' },
              { step: '04', icon: '✨', title: 'Enjoy Clean!', desc: 'Relax while our professionals make your space spotless.' },
            ].map((step, i) => (
              <div key={step.step} style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{
                  fontSize: '2.5rem', marginBottom: '1rem',
                  background: 'rgba(255,255,255,0.15)', width: 72, height: 72,
                  borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1rem',
                }}>
                  {step.icon}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: '0.12em', marginBottom: '0.5rem' }}>
                  STEP {step.step}
                </div>
                <h3 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '0.75rem' }}>{step.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem', lineHeight: 1.7 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/*  GALLERY  */}
      <section id="gallery" style={{ padding: 'clamp(4rem,10vw,8rem) 0', background: 'var(--cream)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="badge badge-sage" style={{ marginBottom: '1rem', display: 'inline-flex' }}>Gallery</span>
            <h2>Spaces We've<br /><em>Transformed</em></h2>
            <div className="divider divider-center" style={{ margin: '1rem auto' }} />
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridTemplateRows: 'auto',
            gap: '1rem',
          }}>
            {GALLERY_IMAGES.map((img, i) => (
              <div key={i} style={{
                gridColumn: i === 0 ? 'span 2' : 'span 1',
                gridRow: i === 0 ? 'span 2' : 'span 1',
                overflow: 'hidden', borderRadius: '8px',
                aspectRatio: i === 0 ? 'auto' : '4/3',
                height: i === 0 ? '380px' : '180px',
              }}>
                <img
                  src={img.src} alt={img.alt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease', display: 'block' }}
                  onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
                  onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/*  REVIEWS  */}
      <section id="reviews" style={{ padding: 'clamp(4rem,10vw,8rem) 0', background: 'var(--ink)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="badge" style={{ background: 'rgba(74,124,89,0.2)', color: 'var(--sage-light)', marginBottom: '1rem', display: 'inline-flex' }}>Reviews</span>
            <h2 style={{ color: 'var(--cream)' }}>What Our Clients Say</h2>
            <div className="divider divider-center" style={{ margin: '1rem auto', background: 'var(--sage-light)' }} />
          </div>
          <div className="grid-2">
            {REVIEWS.map((review, i) => (
              <article key={i} style={{
                background: 'rgba(245,240,232,0.05)', border: '1px solid rgba(245,240,232,0.1)',
                borderRadius: '8px', padding: '2rem', position: 'relative',
              }}>
                <div style={{ fontSize: '2rem', color: 'var(--sage-light)', marginBottom: '1rem', lineHeight: 1 }}>"</div>
                <p style={{ color: 'rgba(245,240,232,0.8)', lineHeight: 1.8, marginBottom: '1.5rem', fontStyle: 'italic' }}>
                  {review.text}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%', background: 'var(--sage)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-display)', fontWeight: 700, color: 'white', fontSize: '0.9rem',
                  }}>
                    {review.avatar}
                  </div>
                  <div>
                    <div style={{ color: 'var(--cream)', fontWeight: 600, fontSize: '0.9rem' }}>{review.name}</div>
                    <div style={{ color: 'rgba(245,240,232,0.5)', fontSize: '0.8rem' }}>{review.role}</div>
                  </div>
                  <div style={{ marginLeft: 'auto', color: 'var(--gold)', fontSize: '0.9rem' }}>
                    {'★'.repeat(review.rating)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/*  CTA BANNER  */}
      <section style={{
        padding: 'clamp(4rem,8vw,6rem) 0',
        background: 'linear-gradient(135deg, var(--sage) 0%, #2D5E3F 100%)',
        textAlign: 'center',
      }}>
        <div className="container">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>Ready for a Spotless Home?</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', marginBottom: '2.5rem', maxWidth: '500px', margin: '0 auto 2.5rem' }}>
            Book today and get 10% off your first cleaning service.
          </p>
          <Link to="/booking" className="btn btn-gold btn-lg">
            Book Your Cleaning Now →
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
