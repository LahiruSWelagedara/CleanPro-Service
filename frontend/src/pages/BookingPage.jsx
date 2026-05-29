import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { servicesAPI, bookingsAPI } from '../utils/api';

const TIME_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM',
];

const initialForm = {
  serviceId: '',
  customer: { name: '', email: '', phone: '' },
  address: { street: '', city: '', postalCode: '' },
  scheduledDate: '',
  scheduledTime: '',
  notes: '',
};

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ ...initialForm, serviceId: searchParams.get('service') || '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [step, setStep] = useState(1);

  const selectedService = services.find(s => s._id === form.serviceId);

  useEffect(() => {
    servicesAPI.getAll().then(res => setServices(res.data.data)).catch(() => {});
  }, []);

  const setField = (path, value) => {
    setErrors(prev => {
      const e = { ...prev };
      delete e[path];
      return e;
    });
    if (path.includes('.')) {
      const [section, field] = path.split('.');
      setForm(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    } else {
      setForm(prev => ({ ...prev, [path]: value }));
    }
  };

  const validate = () => {
    const e = {};
    if (!form.serviceId) e.serviceId = 'Please select a service';
    if (!form.customer.name.trim()) e['customer.name'] = 'Name is required';
    if (!form.customer.email.trim() || !/\S+@\S+\.\S+/.test(form.customer.email)) e['customer.email'] = 'Valid email required';
    if (!form.customer.phone.trim()) e['customer.phone'] = 'Phone is required';
    if (!form.address.street.trim()) e['address.street'] = 'Street address required';
    if (!form.address.city.trim()) e['address.city'] = 'City required';
    if (!form.address.postalCode.trim()) e['address.postalCode'] = 'Postal code required';
    if (!form.scheduledDate) e.scheduledDate = 'Date is required';
    if (!form.scheduledTime) e.scheduledTime = 'Time is required';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const res = await bookingsAPI.create(form);
      setSuccess(res.data.data);
      toast.success('Booking confirmed! 🎉');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  if (success) return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8rem 1rem 4rem' }}>
      <div style={{ maxWidth: 520, width: '100%', textAlign: 'center' }}>
        <div style={{
          width: 88, height: 88, background: 'var(--sage)', borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2.5rem', margin: '0 auto 2rem',
          boxShadow: '0 8px 32px rgba(74,124,89,0.35)',
        }}>✓</div>
        <h2 style={{ marginBottom: '1rem' }}>Booking Confirmed!</h2>
        <p style={{ color: 'var(--ink-light)', marginBottom: '2rem', lineHeight: 1.8 }}>
          Your booking reference is ready. We'll contact you within 2 hours to confirm the appointment.
        </p>
        <div style={{ background: 'var(--white)', border: '2px solid var(--sage)', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--ink-light)', marginBottom: '0.5rem' }}>Booking Reference</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, color: 'var(--sage)', letterSpacing: '0.05em' }}>
            {success.bookingRef}
          </div>
          <div className="badge badge-sage" style={{ marginTop: '0.5rem' }}>Status: Pending Confirmation</div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button className="btn btn-outline" onClick={() => { setSuccess(null); setForm({ ...initialForm }); setStep(1); }}>
            Book Again
          </button>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: '5rem' }}>
      {/* Page Header */}
      <div style={{ background: 'var(--ink)', padding: '4rem 0 3rem', marginBottom: '3rem' }}>
        <div className="container">
          <span className="badge" style={{ background: 'rgba(74,124,89,0.2)', color: 'var(--sage-light)', marginBottom: '1rem', display: 'inline-flex' }}>Booking</span>
          <h1 style={{ color: 'var(--cream)', fontSize: 'clamp(2rem,5vw,3.5rem)' }}>Book a Cleaning</h1>
          <p style={{ color: 'rgba(245,240,232,0.65)', marginTop: '0.5rem' }}>Quick, easy, and confirmed within 2 hours.</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: '3rem', alignItems: 'start' }}>
          {/* Form */}
          <div>
            {/* Steps indicator */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2.5rem' }}>
              {[1, 2, 3].map(s => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: s < 3 ? '1' : 'none' }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: step >= s ? 'var(--sage)' : 'var(--cream-dark)',
                    color: step >= s ? 'white' : 'var(--ink-light)',
                    fontSize: '0.85rem', fontWeight: 600, flexShrink: 0,
                    transition: 'var(--transition)',
                  }}>{s}</div>
                  <span style={{ fontSize: '0.82rem', fontWeight: 500, color: step === s ? 'var(--ink)' : 'var(--ink-light)' }}>
                    {['Select Service', 'Your Details', 'Schedule'][s - 1]}
                  </span>
                  {s < 3 && <div style={{ flex: 1, height: 1, background: step > s ? 'var(--sage)' : 'var(--border)', margin: '0 0.5rem' }} />}
                </div>
              ))}
            </div>

            {/* Step 1: Service */}
            {step === 1 && (
              <div style={{ animation: 'fadeUp 0.4s ease both' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Select a Service</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                  {services.map(service => (
                    <label key={service._id} style={{
                      display: 'flex', flexDirection: 'column', gap: '0.5rem',
                      padding: '1.25rem', border: '2px solid',
                      borderColor: form.serviceId === service._id ? 'var(--sage)' : 'var(--border)',
                      borderRadius: '8px', cursor: 'pointer',
                      background: form.serviceId === service._id ? 'var(--sage-pale)' : 'var(--white)',
                      transition: 'var(--transition)',
                    }}>
                      <input type="radio" name="service" value={service._id} checked={form.serviceId === service._id}
                        onChange={e => setField('serviceId', e.target.value)} style={{ display: 'none' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '1.5rem' }}>{service.icon}</span>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--sage)', fontSize: '1.1rem' }}>${service.price}</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{service.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-light)' }}>⏱ {service.duration}</div>
                    </label>
                  ))}
                </div>
                {errors.serviceId && <p className="form-error" style={{ marginBottom: '1rem' }}>{errors.serviceId}</p>}
                <button className="btn btn-primary" onClick={() => { if (!form.serviceId) { setErrors({ serviceId: 'Please select a service' }); return; } setStep(2); }}>
                  Continue →
                </button>
              </div>
            )}

            {/* Step 2: Customer Details */}
            {step === 2 && (
              <div style={{ animation: 'fadeUp 0.4s ease both' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Your Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Full Name *</label>
                    <input className={`form-input${errors['customer.name'] ? ' error' : ''}`} value={form.customer.name}
                      onChange={e => setField('customer.name', e.target.value)} placeholder="John Smith" />
                    {errors['customer.name'] && <span className="form-error">{errors['customer.name']}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input type="email" className={`form-input${errors['customer.email'] ? ' error' : ''}`} value={form.customer.email}
                      onChange={e => setField('customer.email', e.target.value)} placeholder="john@email.com" />
                    {errors['customer.email'] && <span className="form-error">{errors['customer.email']}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input className={`form-input${errors['customer.phone'] ? ' error' : ''}`} value={form.customer.phone}
                      onChange={e => setField('customer.phone', e.target.value)} placeholder="+94 77 123 4567" />
                    {errors['customer.phone'] && <span className="form-error">{errors['customer.phone']}</span>}
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Street Address *</label>
                    <input className={`form-input${errors['address.street'] ? ' error' : ''}`} value={form.address.street}
                      onChange={e => setField('address.street', e.target.value)} placeholder="42 Main Street" />
                    {errors['address.street'] && <span className="form-error">{errors['address.street']}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input className={`form-input${errors['address.city'] ? ' error' : ''}`} value={form.address.city}
                      onChange={e => setField('address.city', e.target.value)} placeholder="Colombo" />
                    {errors['address.city'] && <span className="form-error">{errors['address.city']}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Postal Code *</label>
                    <input className={`form-input${errors['address.postalCode'] ? ' error' : ''}`} value={form.address.postalCode}
                      onChange={e => setField('address.postalCode', e.target.value)} placeholder="00300" />
                    {errors['address.postalCode'] && <span className="form-error">{errors['address.postalCode']}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-primary" onClick={() => {
                    const e = {};
                    if (!form.customer.name.trim()) e['customer.name'] = 'Required';
                    if (!form.customer.email.trim() || !/\S+@\S+\.\S+/.test(form.customer.email)) e['customer.email'] = 'Valid email required';
                    if (!form.customer.phone.trim()) e['customer.phone'] = 'Required';
                    if (!form.address.street.trim()) e['address.street'] = 'Required';
                    if (!form.address.city.trim()) e['address.city'] = 'Required';
                    if (!form.address.postalCode.trim()) e['address.postalCode'] = 'Required';
                    if (Object.keys(e).length > 0) { setErrors(e); return; }
                    setStep(3);
                  }}>Continue →</button>
                </div>
              </div>
            )}

            {/* Step 3: Schedule */}
            {step === 3 && (
              <div style={{ animation: 'fadeUp 0.4s ease both' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Choose Date & Time</h3>
                <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div className="form-group">
                    <label className="form-label">Preferred Date *</label>
                    <input type="date" className={`form-input${errors.scheduledDate ? ' error' : ''}`}
                      value={form.scheduledDate} min={today}
                      onChange={e => setField('scheduledDate', e.target.value)} />
                    {errors.scheduledDate && <span className="form-error">{errors.scheduledDate}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Preferred Time *</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.5rem' }}>
                      {TIME_SLOTS.map(slot => (
                        <button key={slot} type="button"
                          onClick={() => setField('scheduledTime', slot)}
                          className="btn btn-sm"
                          style={{
                            background: form.scheduledTime === slot ? 'var(--sage)' : 'var(--white)',
                            color: form.scheduledTime === slot ? 'white' : 'var(--ink)',
                            border: form.scheduledTime === slot ? 'none' : '1px solid var(--border)',
                            boxShadow: 'none',
                          }}>{slot}</button>
                      ))}
                    </div>
                    {errors.scheduledTime && <span className="form-error" style={{ marginTop: '0.25rem', display: 'block' }}>{errors.scheduledTime}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Special Instructions (optional)</label>
                    <textarea className="form-textarea" value={form.notes}
                      onChange={e => setField('notes', e.target.value)}
                      placeholder="Allergies, pets, access instructions, specific areas to focus on..." />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
                  <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={loading}>
                    {loading ? '⏳ Confirming...' : '✓ Confirm Booking'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Summary */}
          <div style={{ position: 'sticky', top: '6rem' }}>
            <div style={{ background: 'var(--white)', borderRadius: '8px', border: '1px solid var(--border)', overflow: 'hidden' }}>
              <div style={{ background: 'var(--sage)', padding: '1.5rem', color: 'white' }}>
                <div style={{ fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.8, marginBottom: '0.25rem' }}>Booking Summary</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.5rem' }}>
                  {selectedService?.name || 'Select a service'}
                </div>
              </div>
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {selectedService && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--ink-light)' }}>Service</span>
                      <span style={{ fontWeight: 600 }}>{selectedService.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--ink-light)' }}>Duration</span>
                      <span style={{ fontWeight: 600 }}>{selectedService.duration}</span>
                    </div>
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600 }}>Price</span>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.5rem', color: 'var(--sage)' }}>
                        ${selectedService.price}
                      </span>
                    </div>
                  </>
                )}
                {form.scheduledDate && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--ink-light)' }}>Date</span>
                    <span style={{ fontWeight: 600 }}>{new Date(form.scheduledDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                  </div>
                )}
                {form.scheduledTime && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--ink-light)' }}>Time</span>
                    <span style={{ fontWeight: 600 }}>{form.scheduledTime}</span>
                  </div>
                )}
                {!selectedService && (
                  <p style={{ color: 'var(--ink-light)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>
                    Select a service to see the summary
                  </p>
                )}
              </div>
              {/* Trust badges */}
              <div style={{ borderTop: '1px solid var(--border)', padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {['✓ Free cancellation 24h before', '✓ Satisfaction guaranteed', '✓ Insured cleaners'].map(t => (
                  <div key={t} style={{ fontSize: '0.8rem', color: 'var(--sage)', fontWeight: 500 }}>{t}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
