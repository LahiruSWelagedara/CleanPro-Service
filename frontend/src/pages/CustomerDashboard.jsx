import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.jsx';
import { servicesAPI, bookingsAPI, authAPI, reviewsAPI } from '../utils/api';
import Footer from '../components/Footer.jsx';

const TIME_SLOTS = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];
const STATUS_STYLE = {
  pending: { bg: '#fef3c7', color: '#92400e', label: 'Pending' },
  confirmed: { bg: '#d1fae5', color: '#065f46', label: 'Confirmed' },
  'in-progress': { bg: '#dbeafe', color: '#1e40af', label: 'In Progress' },
  completed: { bg: '#ede9fe', color: '#5b21b6', label: 'Completed' },
  cancelled: { bg: '#fee2e2', color: '#991b1b', label: 'Cancelled' },
};

function NavItem({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%',
      padding: '0.75rem 1.25rem', border: 'none', cursor: 'pointer',
      borderRadius: '6px', fontFamily: 'var(--font-b)', fontSize: '0.88rem', fontWeight: 500,
      background: active ? 'var(--sage-pale)' : 'transparent',
      color: active ? 'var(--sage)' : 'var(--ink-light)',
      transition: 'var(--t)',
    }}>
      <span style={{ fontSize: '1.1rem' }}>{icon}</span> {label}
    </button>
  );
}

export default function CustomerDashboard() {
  const { user, logout, updateUser } = useAuth();
  const [tab, setTab] = useState('home');
  const [services, setServices] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loadingSvc, setLoadingSvc] = useState(true);
  const [loadingBook, setLoadingBook] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [bookingService, setBookingService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingRev, setLoadingRev] = useState(true);
  const [reviewForm, setReviewForm] = useState({ booking: null, rating: 5, comment: '', photos: [] });
  const [newPhoto, setNewPhoto] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Profile form
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  // Booking form
  const [bookForm, setBookForm] = useState({
    address: { street: '', city: '', postalCode: '' },
    scheduledDate: '', scheduledTime: '', notes: '', phone: user?.phone || '',
  });
  const [bookStep, setBookStep] = useState(1);
  const [bookErrors, setBookErrors] = useState({});
  const [booking, setBooking] = useState(false);
  const [bookSuccess, setBookSuccess] = useState(null);

  useEffect(() => {
    servicesAPI.getAll().then(r => setServices(r.data.data)).catch(() => { }).finally(() => setLoadingSvc(false));
    fetchMyBookings();
    fetchReviews();
  }, []);

  const fetchReviews = useCallback(() => {
    setLoadingRev(true);
    reviewsAPI.getAll().then(r => setReviews(r.data.data)).catch(() => { }).finally(() => setLoadingRev(false));
  }, []);

  const fetchMyBookings = useCallback(() => {
    setLoadingBook(true);
    bookingsAPI.getMyBookings().then(r => setMyBookings(r.data.data)).catch(() => { }).finally(() => setLoadingBook(false));
  }, []);

  const startBooking = (svc) => { setBookingService(svc); setBookStep(1); setBookSuccess(null); setBookForm({ address: { street: '', city: '', postalCode: '' }, scheduledDate: '', scheduledTime: '', notes: '', phone: user?.phone || '' }); setTab('book'); };

  const bSet = (path, val) => {
    setBookErrors(p => { const e = { ...p }; delete e[path]; return e; });
    if (path.includes('.')) {
      const [s, f] = path.split('.');
      setBookForm(p => ({ ...p, [s]: { ...p[s], [f]: val } }));
    } else {
      setBookForm(p => ({ ...p, [path]: val }));
    }
  };

  const submitBooking = async () => {
    const e = {};
    if (!bookForm.address.street.trim()) e['address.street'] = 'Required';
    if (!bookForm.address.city.trim()) e['address.city'] = 'Required';
    if (!bookForm.address.postalCode.trim()) e['address.postalCode'] = 'Required';
    if (!bookForm.scheduledDate) e.scheduledDate = 'Required';
    if (!bookForm.scheduledTime) e.scheduledTime = 'Required';
    if (Object.keys(e).length) { setBookErrors(e); return; }
    setBooking(true);
    try {
      const res = await bookingsAPI.create({ serviceId: bookingService._id, ...bookForm });
      setBookSuccess(res.data.data);
      fetchMyBookings();
      toast.success('Booking confirmed! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await authAPI.updateProfile(profile);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSavingProfile(false); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) return toast.error('Please add a comment');
    setSubmittingRev(true);
    try {
      await reviewsAPI.create({
        booking: reviewForm.booking._id,
        service: reviewForm.booking.service,
        serviceName: reviewForm.booking.serviceName,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        photos: reviewForm.photos,
      });
      toast.success('Review submitted! Thank you for your feedback. ✨');
      setReviewForm({ booking: null, rating: 5, comment: '', photos: [] });
      setNewPhoto('');
      fetchReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingRev(false);
    }
  };

  const filtered = activeCategory === 'all' ? services : services.filter(s => s.category === activeCategory);
  const today = new Date().toISOString().split('T')[0];

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F0EDE8' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240, background: '#fff', borderRight: '1px solid var(--border)',
        position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100,
        display: 'flex', flexDirection: 'column', padding: '0',
        transform: mobileMenu ? 'translateX(0)' : undefined,
      }}>
        {/* Logo */}
        <div style={{ padding: '1.5rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <img src="/logo.png" alt="" style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'contain' }} />
            <div>
              <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.2rem', lineHeight: 1 }}>
                Clean<span style={{ color: 'var(--sage)' }}>Pro</span>
              </div>
              <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-light)', opacity: 0.7 }}>Customer Portal</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div style={{ padding: '1rem 1.25rem', background: 'var(--sage-pale)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-d)', fontWeight: 700, color: '#fff', fontSize: '0.9rem', flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-light)' }}>Customer</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <NavItem icon="🏠" label="Home" active={tab === 'home'} onClick={() => setTab('home')} />
          <NavItem icon="✨" label="Our Services" active={tab === 'services'} onClick={() => setTab('services')} />
          <NavItem icon="📅" label="Book a Service" active={tab === 'book'} onClick={() => setTab('book')} />
          <NavItem icon="📋" label="My Bookings" active={tab === 'mybookings'} onClick={() => { setTab('mybookings'); fetchMyBookings(); }} />
          <NavItem icon="⭐" label="Reviews" active={tab === 'reviews'} onClick={() => { setTab('reviews'); fetchReviews(); }} />
          <NavItem icon="👤" label="My Profile" active={tab === 'profile'} onClick={() => setTab('profile')} />
        </nav>

        <div style={{ padding: '1rem 0.75rem', borderTop: '1px solid var(--border)' }}>
          <button onClick={logout} className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'center', gap: '0.5rem' }}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: 240, flex: 1, minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '1.2rem' }}>
              {tab === 'home' && 'Welcome back'}
              {tab === 'services' && 'Our Services'}
              {tab === 'book' && 'Book a Service'}
              {tab === 'mybookings' && 'My Bookings'}
              {tab === 'reviews' && 'Customer Reviews'}
              {tab === 'about' && 'About CleanPro'}
              {tab === 'profile' && 'My Profile'}
            </h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => { setTab('book'); }} className="btn btn-primary btn-sm">+ New Booking</button>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.85rem' }}>{initials}</div>
          </div>
        </div>

        <div style={{ padding: '2rem' }}>

          {/*  HOME TAB  */}
          {tab === 'home' && (
            <div className="anim-in">
              {/* Hero card */}
              <div style={{
                borderRadius: 12, padding: '2.5rem', marginBottom: '2rem',
                position: 'relative', overflow: 'hidden', minHeight: 220,
              }}>
                {/* Background image */}
                <div style={{
                  position: 'absolute', inset: 0, borderRadius: 12,
                  backgroundImage: 'url(/bg.png)',
                  backgroundSize: 'cover', backgroundPosition: 'center',
                }} />
                {/* Dark gradient overlay */}
                <div style={{
                  position: 'absolute', inset: 0, borderRadius: 12,
                  background: 'linear-gradient(110deg, rgba(26,20,16,.88) 45%, rgba(74,124,89,.55) 100%)',
                }} />
                {/* Decorative rings */}
                <div style={{ position: 'absolute', right: '-40px', top: '-40px', width: 280, height: 280, border: '1px solid rgba(255,255,255,.08)', borderRadius: '50%' }} />
                <div style={{ position: 'absolute', right: '20px', bottom: '-60px', width: 180, height: 180, border: '1px solid rgba(74,124,89,.15)', borderRadius: '50%' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 'clamp(1.5rem,3vw,2.2rem)', color: '#F5F0E8', marginBottom: '0.5rem' }}>
                    Hello, {user?.name?.split(' ')[0]}! 👋
                  </div>
                  <p style={{ color: 'rgba(245,240,232,.65)', fontSize: '0.95rem', marginBottom: '1.5rem', maxWidth: 400 }}>
                    Ready for a spotless space? Browse our services and book in under 2 minutes.
                  </p>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => setTab('services')} className="btn btn-primary">
                      Browse Services →
                    </button>
                    <button onClick={() => setTab('about')} className="btn btn-outline" style={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }}>
                      About Us
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                {[
                  { icon: '📋', label: 'Total Bookings', value: myBookings.length },
                  { icon: '⏳', label: 'Pending', value: myBookings.filter(b => b.status === 'pending').length },
                  { icon: '✅', label: 'Completed', value: myBookings.filter(b => b.status === 'completed').length },
                ].map(s => (
                  <div key={s.label} style={{ background: '#fff', borderRadius: 8, padding: '1.25rem', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.8rem' }}>{s.icon}</span>
                    <div>
                      <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.8rem', lineHeight: 1 }}>{s.value}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--ink-light)', letterSpacing: '0.05em', marginTop: '0.2rem' }}>{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent bookings */}
              <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1rem' }}>Recent Bookings</h4>
                  <button onClick={() => setTab('mybookings')} className="btn btn-ghost btn-sm">View all →</button>
                </div>
                {myBookings.slice(0, 3).map(b => (
                  <div key={b._id} style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.3rem' }}>{b.service?.icon || '✨'}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{b.serviceName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-light)' }}>
                          {new Date(b.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {b.scheduledTime}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontFamily: 'var(--font-d)', fontWeight: 700, color: 'var(--sage)' }}>${b.servicePrice}</span>
                      <span style={{ ...STATUS_STYLE[b.status], padding: '0.2rem 0.65rem', borderRadius: '100px', fontSize: '0.72rem', fontWeight: 600 }}>
                        {STATUS_STYLE[b.status]?.label}
                      </span>
                    </div>
                  </div>
                ))}
                {myBookings.length === 0 && (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ink-light)', fontSize: '0.9rem' }}>
                    No bookings yet. <button onClick={() => setTab('services')} style={{ background: 'none', border: 'none', color: 'var(--sage)', cursor: 'pointer', fontWeight: 600 }}>Book your first service →</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/*  SERVICES TAB  */}
          {tab === 'services' && (
            <div className="anim-in">
              <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {['all', 'residential', 'commercial', 'specialty'].map(c => (
                  <button key={c} onClick={() => setActiveCategory(c)} className="btn btn-sm"
                    style={{ background: activeCategory === c ? 'var(--sage)' : '#fff', color: activeCategory === c ? '#fff' : 'var(--ink)', border: '1px solid var(--border)', boxShadow: 'none', textTransform: 'capitalize' }}>
                    {c}
                  </button>
                ))}
              </div>
              {loadingSvc ? <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
                  {filtered.map(svc => (
                    <div key={svc._id} className="card">
                      <div style={{ height: 180, position: 'relative', overflow: 'hidden' }}>
                        <img src={svc.image} alt={svc.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }} loading="lazy"
                          onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
                          onMouseLeave={e => e.target.style.transform = 'scale(1)'} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26,20,16,.5), transparent)' }} />
                        <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(245,240,232,.95)', width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>{svc.icon}</div>
                        {svc.popular && <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(201,168,76,.9)', color: '#5C3E0A', padding: '2px 8px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 600 }}>⭐ Popular</div>}
                        <div style={{ position: 'absolute', bottom: 10, right: 10, background: 'var(--sage)', color: '#fff', padding: '3px 10px', borderRadius: 3, fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: '1.1rem' }}>${svc.price}</div>
                      </div>
                      <div style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                          <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '1.1rem' }}>{svc.name}</h3>
                          <span style={{ fontSize: '0.72rem', color: 'var(--ink-light)', background: 'var(--cream)', padding: '0.15rem 0.5rem', borderRadius: '100px', whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>⏱ {svc.duration}</span>
                        </div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--ink-light)', lineHeight: 1.6, marginBottom: '0.75rem' }}>{svc.description}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginBottom: '0.75rem' }}>
                          {svc.features?.slice(0, 3).map(f => <span key={f} style={{ background: 'var(--sage-pale)', color: 'var(--sage)', padding: '0.18rem 0.6rem', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 500 }}>✓ {f}</span>)}
                        </div>
                        <button onClick={() => startBooking(svc)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.65rem' }}>
                          Book This Service →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/*  BOOK TAB  */}
          {tab === 'book' && (
            <div className="anim-in">
              {bookSuccess ? (
                <div style={{ maxWidth: 480, margin: '3rem auto', textAlign: 'center' }}>
                  <div style={{ width: 80, height: 80, background: 'var(--sage)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: '#fff', margin: '0 auto 1.5rem', boxShadow: '0 8px 32px rgba(74,124,89,.3)' }}>✓</div>
                  <h2 style={{ marginBottom: '0.75rem' }}>Booking Confirmed!</h2>
                  <p style={{ color: 'var(--ink-light)', marginBottom: '1.5rem' }}>We'll contact you within 2 hours to confirm your appointment.</p>
                  <div style={{ background: '#fff', border: '2px solid var(--sage)', borderRadius: 8, padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <div style={{ fontSize: '0.72rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--ink-light)', marginBottom: '0.3rem' }}>Booking Reference</div>
                    <div style={{ fontFamily: 'var(--font-d)', fontSize: '1.8rem', fontWeight: 900, color: 'var(--sage)' }}>{bookSuccess.bookingRef}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                    <button onClick={() => { setBookSuccess(null); setBookingService(null); }} className="btn btn-outline">Book Another</button>
                    <button onClick={() => { setBookSuccess(null); setTab('mybookings'); }} className="btn btn-primary">View My Bookings</button>
                  </div>
                </div>
              ) : !bookingService ? (
                <div>
                  <p style={{ color: 'var(--ink-light)', marginBottom: '1.5rem' }}>Choose a service to book:</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                    {services.map(svc => (
                      <button key={svc._id} onClick={() => startBooking(svc)} style={{
                        background: '#fff', border: '1px solid var(--border)', borderRadius: 8,
                        padding: '1.25rem', cursor: 'pointer', text: 'left', transition: 'var(--t)',
                        display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left',
                      }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--sage)'; e.currentTarget.style.background = 'var(--sage-pale)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = '#fff'; }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <span style={{ fontSize: '1.6rem' }}>{svc.icon}</span>
                          <div style={{ fontSize: '0.75rem', color: 'var(--ink-light)', background: 'var(--cream)', padding: '0.2rem 0.6rem', borderRadius: '100px' }}>⏱ {svc.duration}</div>
                        </div>
                        <div style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: '1.1rem', marginTop: '0.5rem' }}>{svc.name}</div>
                        
                        <p style={{ color: 'var(--ink-light)', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '0.5rem', flex: 1 }}>{svc.description}</p>
                        
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
                          {svc.features?.slice(0, 3).map(f => (
                            <span key={f} className="badge badge-sage" style={{ fontSize: '0.7rem' }}>✓ {f}</span>
                          ))}
                        </div>

                        <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.25rem', color: 'var(--sage)', marginTop: '0.5rem' }}>${svc.price}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1.5rem', alignItems: 'start' }}>
                  <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '1.5rem' }}>
                    {/* Steps */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                      {[1, 2].map((s, i) => (
                        <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: i < 1 ? 1 : 'none' }}>
                          <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.82rem', fontWeight: 600, background: bookStep >= s ? 'var(--sage)' : 'var(--cream-dark)', color: bookStep >= s ? '#fff' : 'var(--ink-light)', transition: 'var(--t)' }}>{bookStep > s ? '✓' : s}</div>
                          <span style={{ fontSize: '0.82rem', fontWeight: 500, color: bookStep === s ? 'var(--ink)' : 'var(--ink-light)' }}>{['Your Address', 'Date & Time'][s - 1]}</span>
                          {i < 1 && <div style={{ flex: 1, height: 1, background: bookStep > s ? 'var(--sage)' : 'var(--border)', margin: '0 0.25rem' }} />}
                        </div>
                      ))}
                    </div>

                    {bookStep === 1 && (
                      <div>
                        <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '1.1rem', marginBottom: '1rem' }}>Service Address</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                          <div className="form-group">
                            <label className="form-label">Phone Number</label>
                            <input className="form-input" value={bookForm.phone} onChange={e => bSet('phone', e.target.value)} placeholder="+94 77 123 4567" />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Street Address *</label>
                            <input className={`form-input${bookErrors['address.street'] ? ' err' : ''}`} value={bookForm.address.street} onChange={e => bSet('address.street', e.target.value)} placeholder="42 Lotus Lane" />
                            {bookErrors['address.street'] && <span className="form-error">{bookErrors['address.street']}</span>}
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <div className="form-group">
                              <label className="form-label">City *</label>
                              <input className={`form-input${bookErrors['address.city'] ? ' err' : ''}`} value={bookForm.address.city} onChange={e => bSet('address.city', e.target.value)} placeholder="Colombo" />
                              {bookErrors['address.city'] && <span className="form-error">{bookErrors['address.city']}</span>}
                            </div>
                            <div className="form-group">
                              <label className="form-label">Postal Code *</label>
                              <input className={`form-input${bookErrors['address.postalCode'] ? ' err' : ''}`} value={bookForm.address.postalCode} onChange={e => bSet('address.postalCode', e.target.value)} placeholder="00300" />
                              {bookErrors['address.postalCode'] && <span className="form-error">{bookErrors['address.postalCode']}</span>}
                            </div>
                          </div>
                          <div className="form-group">
                            <label className="form-label">Special Instructions</label>
                            <textarea className="form-textarea" value={bookForm.notes} onChange={e => bSet('notes', e.target.value)} placeholder="Pets, allergies, access notes..." style={{ minHeight: 70 }} />
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                          <button onClick={() => setBookingService(null)} className="btn btn-ghost btn-sm">← Change Service</button>
                          <button onClick={() => {
                            const e = {};
                            if (!bookForm.address.street.trim()) e['address.street'] = 'Required';
                            if (!bookForm.address.city.trim()) e['address.city'] = 'Required';
                            if (!bookForm.address.postalCode.trim()) e['address.postalCode'] = 'Required';
                            if (Object.keys(e).length) { setBookErrors(e); return; }
                            setBookStep(2);
                          }} className="btn btn-primary btn-sm">Continue →</button>
                        </div>
                      </div>
                    )}

                    {bookStep === 2 && (
                      <div>
                        <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '1.1rem', marginBottom: '1rem' }}>Choose Date & Time</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                          <div className="form-group">
                            <label className="form-label">Date *</label>
                            <input type="date" className={`form-input${bookErrors.scheduledDate ? ' err' : ''}`} min={today} value={bookForm.scheduledDate} onChange={e => bSet('scheduledDate', e.target.value)} />
                            {bookErrors.scheduledDate && <span className="form-error">{bookErrors.scheduledDate}</span>}
                          </div>
                          <div className="form-group">
                            <label className="form-label">Time *</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.4rem' }}>
                              {TIME_SLOTS.map(t => (
                                <button key={t} type="button" onClick={() => bSet('scheduledTime', t)}
                                  style={{ padding: '0.5rem 0.25rem', border: `1.5px solid ${bookForm.scheduledTime === t ? 'var(--sage)' : 'var(--border)'}`, borderRadius: 3, fontSize: '0.72rem', cursor: 'pointer', background: bookForm.scheduledTime === t ? 'var(--sage)' : '#fff', color: bookForm.scheduledTime === t ? '#fff' : 'var(--ink)', transition: 'var(--t)', textAlign: 'center' }}>
                                  {t}
                                </button>
                              ))}
                            </div>
                            {bookErrors.scheduledTime && <span className="form-error">{bookErrors.scheduledTime}</span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                          <button onClick={() => setBookStep(1)} className="btn btn-ghost btn-sm">← Back</button>
                          <button onClick={submitBooking} disabled={booking} className="btn btn-primary">
                            {booking ? '⏳ Confirming...' : '✓ Confirm Booking'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Summary */}
                  <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden', position: 'sticky', top: '5rem' }}>
                    <div style={{ background: 'var(--sage)', padding: '1.25rem' }}>
                      <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,.7)', marginBottom: '0.25rem' }}>Booking Summary</div>
                      <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.2rem', color: '#fff' }}>{bookingService.name}</div>
                    </div>
                    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      {[['Duration', bookingService.duration], ['Price', `$${bookingService.price}`], ...(bookForm.scheduledDate ? [['Date', new Date(bookForm.scheduledDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })]] : []), ...(bookForm.scheduledTime ? [['Time', bookForm.scheduledTime]] : [])].map(([k, v]) => (
                        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span style={{ color: 'var(--ink-light)' }}>{k}</span>
                          <span style={{ fontWeight: k === 'Price' ? 900 : 500, fontFamily: k === 'Price' ? 'var(--font-d)' : 'var(--font-b)', color: k === 'Price' ? 'var(--sage)' : 'var(--ink)', fontSize: k === 'Price' ? '1.3rem' : '0.85rem' }}>{v}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ borderTop: '1px solid var(--border)', padding: '0.9rem 1.25rem' }}>
                      {['✓ Free cancellation 24h before', '✓ Insured professionals', '✓ Satisfaction guaranteed'].map(t => (
                        <div key={t} style={{ fontSize: '0.75rem', color: 'var(--sage)', fontWeight: 500, marginBottom: '0.35rem' }}>{t}</div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/*  MY BOOKINGS TAB  */}
          {tab === 'mybookings' && (
            <div className="anim-in">
              {loadingBook ? <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : myBookings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem', background: '#fff', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>📭</div>
                  <h3 style={{ fontFamily: 'var(--font-d)', marginBottom: '0.5rem' }}>No bookings yet</h3>
                  <p style={{ color: 'var(--ink-light)', marginBottom: '1.25rem', fontSize: '0.9rem' }}>Book your first cleaning service today</p>
                  <button onClick={() => setTab('services')} className="btn btn-primary">Browse Services →</button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {myBookings.map(b => (
                    <div key={b._id} style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: 48, height: 48, borderRadius: 6, background: 'var(--sage-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>{b.service?.icon || '✨'}</div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.2rem' }}>{b.serviceName}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-light)' }}>
                            📅 {new Date(b.scheduledDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} · {b.scheduledTime}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--ink-light)', marginTop: '0.1rem', fontFamily: 'monospace' }}>Ref: {b.bookingRef}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.2rem', color: 'var(--sage)' }}>${b.servicePrice}</span>
                        <span style={{ ...STATUS_STYLE[b.status], padding: '0.3rem 0.8rem', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600 }}>
                          {STATUS_STYLE[b.status]?.label}
                        </span>
                        {b.status === 'completed' && (
                          <button onClick={() => setReviewForm(p => ({ ...p, booking: b }))} className="btn btn-sm" style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem', background: 'var(--sage)', color: '#fff' }}>
                            ⭐ Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/*  REVIEWS TAB  */}
          {tab === 'reviews' && (
            <div className="anim-in">
              <div style={{ marginBottom: '3rem' }}>
                <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1.2rem', marginBottom: '1.5rem' }}>Our Work Gallery</h4>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                  gap: '1rem',
                }}>
                  {[
                    'https://images.unsplash.com/photo-1581578731548-c64695cc6954?w=600&q=80',
                    'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80',
                    'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=600&q=80',
                    'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=600&q=80',
                    'https://images.unsplash.com/photo-1556911220-e15024d275d9?w=600&q=80',
                    'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&q=80',
                    'https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?w=600&q=80',
                    'https://images.unsplash.com/photo-1507652313519-d4c9174996dd?w=600&q=80',
                  ].map((img, i) => (
                    <div key={i} style={{ height: 200, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <img src={img} alt={`Clean space ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1.2rem' }}>Client Testimonials</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--gold)', fontSize: '1.2rem' }}>★★★★★</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>4.9/5 Average Rating</span>
                  </div>
                </div>

                {loadingRev ? (
                  <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
                ) : reviews.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '4rem', background: '#fff', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>💬</div>
                    <p style={{ color: 'var(--ink-light)' }}>No reviews yet. Be the first to share your experience!</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {reviews.map(rev => (
                      <div key={rev._id} style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                          <div style={{ color: 'var(--gold)', fontSize: '0.9rem' }}>{'★'.repeat(rev.rating)}</div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--ink-light)' }}>{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--ink)', fontStyle: 'italic', marginBottom: '1.25rem' }}>"{rev.comment}"</p>

                        {rev.photos?.length > 0 && (
                          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                            {rev.photos.map((p, i) => (
                              <img key={i} src={p} alt="" style={{ width: 80, height: 80, borderRadius: 6, objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border)' }} />
                            ))}
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: rev.adminReply ? '1.25rem' : 0 }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--sage-pale)', color: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>
                            {rev.customerName?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{rev.customerName}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--ink-light)' }}>{rev.serviceName} Customer</div>
                          </div>
                        </div>

                        {rev.adminReply && (
                          <div style={{ background: 'var(--cream)', borderRadius: 8, padding: '1rem', borderLeft: '3px solid var(--sage)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--sage)', marginBottom: '0.25rem' }}>Staff Response:</div>
                            <p style={{ fontSize: '0.82rem', color: 'var(--ink-light)', lineHeight: 1.6 }}>{rev.adminReply}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/*  ABOUT US TAB  */}
          {tab === 'about' && (
            <div className="anim-in">
              <div style={{
                position: 'relative',
                borderRadius: 12,
                overflow: 'hidden',
                marginBottom: '2rem',
                minHeight: 400,
                display: 'flex',
                alignItems: 'center',
                padding: '3rem'
              }}>
                <div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: 'url(https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=1200&q=80)',
                  backgroundSize: 'cover', backgroundPosition: 'center',
                  opacity: 1
                }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, #fff 40%, transparent 100%)', zIndex: 1 }} />

                <div style={{ position: 'relative', zIndex: 2, maxWidth: 500 }}>
                  <span style={{ background: 'var(--sage-pale)', color: 'var(--sage)', padding: '0.25rem 0.75rem', borderRadius: 100, fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '1rem', display: 'inline-block' }}>Our Mission</span>
                  <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '2rem', marginBottom: '1rem', color: 'var(--ink)' }}>Cleaning Standards<br /><em style={{ color: 'var(--sage)' }}>Without Compromise</em></h3>
                  <p style={{ color: 'var(--ink-light)', lineHeight: 1.7, fontSize: '0.95rem' }}>
                    We believe that a clean environment is the foundation of a healthy life. Our certified specialists follow a proprietary 62-point checklist to ensure every space is perfectly rejuvenated.
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div style={{ background: '#fff', padding: '2rem', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1.2rem', marginBottom: '1rem' }}>Team Expertise</h4>
                  <p style={{ color: 'var(--ink-light)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                    Each CleanPro member undergoes 40+ hours of training and rigorous background checks. We bring 8+ years of technical expertise to every task.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                    {['Certified', 'Background Checked', 'Insured'].map(tag => (
                      <span key={tag} style={{ background: 'var(--sage-pale)', color: 'var(--sage)', padding: '0.25rem 0.75rem', borderRadius: 100, fontSize: '0.75rem', fontWeight: 600 }}>✓ {tag}</span>
                    ))}
                  </div>
                </div>
                <div style={{ background: '#fff', padding: '2rem', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1.2rem', marginBottom: '1rem' }}>Gold Standards</h4>
                  <p style={{ color: 'var(--ink-light)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                    We use hospital-grade, eco-friendly solutions safe for children and pets. Our satisfaction guarantee ensures you're happy every time.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                    {['Eco-Safe', '62-Point Checklist', 'Guaranteed'].map(tag => (
                      <span key={tag} style={{ background: 'var(--sage-pale)', color: 'var(--sage)', padding: '0.25rem 0.75rem', borderRadius: 100, fontSize: '0.75rem', fontWeight: 600 }}>✓ {tag}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '2rem', background: 'var(--cream)', borderRadius: 12, padding: '2rem' }}>
                <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1.2rem', marginBottom: '1.5rem', textAlign: 'center' }}>Our Detailed Cleaning Process</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                  {[
                    { area: 'Kitchen', tasks: ['Degrease surfaces', 'Inside microwave', 'Polish appliances', 'Sanitize sink'] },
                    { area: 'Living Areas', tasks: ['Dust all surfaces', 'Vacuum carpets', 'Baseboard cleaning', 'Window sills'] },
                    { area: 'Bathrooms', tasks: ['Disinfect toilets', 'Scrub tub/shower', 'Clean mirrors', 'Tile grout scrub'] },
                    { area: 'Bedrooms', tasks: ['Dust furniture', 'Vacuum under bed', 'Change linens', 'Mirror cleaning'] },
                  ].map(p => (
                    <div key={p.area}>
                      <h5 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--sage)' }}>{p.area}</h5>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {p.tasks.map(t => (
                          <li key={t} style={{ fontSize: '0.82rem', color: 'var(--ink-light)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ color: 'var(--sage)', fontWeight: 700 }}>•</span> {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/*  PROFILE TAB  */}
          {tab === 'profile' && (
            <div className="anim-in" style={{ maxWidth: 540 }}>
              <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '2rem', marginBottom: '1.25rem' }}>
                {/* Avatar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: '1.5rem', color: '#fff' }}>{initials}</div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: '1.3rem' }}>{user?.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--ink-light)' }}>{user?.email}</div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'var(--sage-pale)', color: 'var(--sage)', padding: '0.2rem 0.7rem', borderRadius: '100px', fontSize: '0.72rem', fontWeight: 600, marginTop: '0.35rem' }}>
                      ✓ Customer Account
                    </div>
                  </div>
                </div>

                <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1rem', marginBottom: '1rem' }}>Edit Profile</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-input" value={user?.email} disabled style={{ opacity: 0.6 }} />
                    <span style={{ fontSize: '0.72rem', color: 'var(--ink-light)' }}>Email cannot be changed</span>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input className="form-input" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+94 77 123 4567" />
                  </div>
                  <button onClick={saveProfile} disabled={savingProfile} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                    {savingProfile ? '⏳ Saving...' : '✓ Save Changes'}
                  </button>
                </div>
              </div>

              <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.2rem' }}>Sign Out</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-light)' }}>Log out of your account</div>
                </div>
                <button onClick={logout} className="btn btn-danger btn-sm">Sign Out</button>
              </div>
            </div>
          )}
        </div>
        {(tab === 'home' || tab === 'services' || tab === 'reviews') && <Footer />}
      </main>

      {/* Review Modal */}
      {reviewForm.booking && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(26,20,16,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => e.target === e.currentTarget && setReviewForm(p => ({ ...p, booking: null }))}>
          <div className="anim-up" style={{ background: '#fff', borderRadius: 12, padding: '2rem', width: '100%', maxWidth: 450, boxShadow: 'var(--shadow-lg)' }}>
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '1.25rem', marginBottom: '0.5rem' }}>Rate your experience</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-light)', marginBottom: '1.5rem' }}>How was your {reviewForm.booking.serviceName}?</p>

            <form onSubmit={submitReview}>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Your Rating</label>
                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '1.5rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button key={star} type="button" onClick={() => setReviewForm(p => ({ ...p, rating: star }))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: star <= reviewForm.rating ? 'var(--gold)' : '#ddd' }}>
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Your Comments</label>
                <textarea className="form-textarea" rows="4" value={reviewForm.comment}
                  onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))}
                  placeholder="Tell us what you loved or how we can improve..." required />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Add Photos (Optional)</label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <input className="form-input" value={newPhoto} onChange={e => setNewPhoto(e.target.value)} placeholder="Image" />
                  <button type="button" onClick={() => { if (newPhoto) { setReviewForm(p => ({ ...p, photos: [...p.photos, newPhoto] })); setNewPhoto(''); } }} className="btn btn-primary btn-sm" style={{ padding: '0 1rem' }}>+</button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {reviewForm.photos.map((p, i) => (
                    <div key={i} style={{ position: 'relative', width: 60, height: 60, borderRadius: 4, overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <img src={p} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button type="button" onClick={() => setReviewForm(prev => ({ ...prev, photos: prev.photos.filter((_, idx) => idx !== i) }))} style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(0,0,0,.5)', color: '#fff', border: 'none', width: 18, height: 18, fontSize: '0.7rem', cursor: 'pointer' }}>×</button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" onClick={() => setReviewForm(p => ({ ...p, booking: null }))} className="btn btn-ghost" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" disabled={submittingRev} className="btn btn-primary" style={{ flex: 1 }}>
                  {submittingRev ? 'Submitting...' : 'Post Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}