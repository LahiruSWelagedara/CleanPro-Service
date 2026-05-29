import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.jsx';

export default function AuthPage({ mode = 'login' }) {
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login, register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    setIsLogin(mode === 'login');
    setErrors({});
    setAuthError('');
    setForm({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  }, [mode]);

  const set = (k, v) => {
    setForm(p => ({ ...p, [k]: v }));
    setErrors(p => { const e = { ...p }; delete e[k]; return e; });
  };

  const validate = () => {
    const e = {};
    if (!isLogin && !form.name.trim()) e.name = 'Full name required';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || form.password.length < 6) e.password = 'Min 6 characters';
    if (!isLogin && form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setAuthError('');
    try {
      let loggedUser;
      if (isLogin) {
        loggedUser = await login(form.email, form.password);
        toast.success(`Welcome back, ${loggedUser.name.split(' ')[0]}! 👋`);
      } else {
        loggedUser = await register({ name: form.name, email: form.email, password: form.password, phone: form.phone });
        toast.success(`Account created! Welcome, ${loggedUser.name.split(' ')[0]}! 🎉`);
      }
      navigate(loggedUser.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Something went wrong';
      // Show inline error + shake the form
      if (isLogin) {
        if (msg.toLowerCase().includes('credential') || msg.toLowerCase().includes('invalid') || err.response?.status === 401) {
          setAuthError('Incorrect email or password. Please try again.');
          setErrors({ email: ' ', password: ' ' }); // highlight both fields
        } else if (msg.toLowerCase().includes('email')) {
          setAuthError(msg);
          setErrors({ email: ' ' });
        } else {
          setAuthError(msg);
        }
      } else {
        setAuthError(msg);
        if (msg.toLowerCase().includes('email')) setErrors({ email: ' ' });
      }
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (email, password) => {
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      toast.success(`Logged in as ${loggedUser.role} 🚀`);
      navigate(loggedUser.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch {
      toast.error('Demo login failed — run npm run seed first');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', background: '#1A1410' }}>
      {/* Left panel — brand */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: '3rem',
      }}>
        {/* BG image */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=900&q=70)',
          backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.18,
        }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(26,20,16,.95) 0%, rgba(74,124,89,.25) 100%)' }} />

        {/* Rings */}
        <div style={{ position: 'absolute', bottom: '-10%', right: '-15%', width: 500, height: 500, border: '1px solid rgba(74,124,89,.15)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '0%', right: '-5%', width: 350, height: 350, border: '1px solid rgba(74,124,89,.08)', borderRadius: '50%' }} />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
            <img src="/logo.png" alt="" style={{ width: 75, height: 75, borderRadius: '50%', objectFit: 'contain' }} />
            <div>
              <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.6rem', color: '#F5F0E8', lineHeight: 1 }}>
                Clean<span style={{ color: '#6B9E7A' }}>Pro</span>
              </div>
              <div style={{ fontSize: '.6rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'rgba(245,240,232,.4)' }}>Premium Cleaning</div>
            </div>
          </div>
        </div>

        {/* Center content */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem', background: 'rgba(74,124,89,.18)', color: '#6B9E7A', border: '.5px solid rgba(107,158,122,.3)', padding: '.3rem 1rem', borderRadius: '100px', fontSize: '.75rem', fontWeight: 500, letterSpacing: '.06em', marginBottom: '1.5rem' }}>
            Sri Lanka's #1 Cleaning Service
          </div>
          <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 'clamp(2rem,4vw,3.2rem)', color: '#F5F0E8', lineHeight: 1.1, marginBottom: '1rem' }}>
            Spotless Spaces,<br /><em style={{ color: '#6B9E7A', fontStyle: 'italic' }}>Delivered</em>
          </h1>
          <p style={{ color: 'rgba(245,240,232,.6)', fontSize: '.95rem', lineHeight: 1.8, maxWidth: '380px', fontWeight: 300 }}>
            Book professional cleaning services in minutes. Trusted by 2,400+ homes and offices across Sri Lanka.
          </p>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid rgba(245,240,232,.08)' }}>
            {[['2,400+', 'Homes Cleaned'], ['98%', 'Satisfaction'], ['8+ Years', 'Experience']].map(([v, l]) => (
              <div key={l}>
                <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.6rem', color: '#6B9E7A' }}>{v}</div>
                <div style={{ fontSize: '.72rem', color: 'rgba(245,240,232,.4)', letterSpacing: '.08em', textTransform: 'uppercase', marginTop: '.2rem' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom quote */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ background: 'rgba(245,240,232,.05)', border: '.5px solid rgba(245,240,232,.1)', borderRadius: 8, padding: '1.25rem' }}>
            <p style={{ color: 'rgba(245,240,232,.7)', fontSize: '.85rem', fontStyle: 'italic', lineHeight: 1.7, marginBottom: '.75rem' }}>
              "CleanPro transformed my home. The team was professional, thorough, and worth every cent."
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.75rem', fontWeight: 700, color: '#fff' }}>AS</div>
              <div>
                <div style={{ color: '#F5F0E8', fontSize: '.82rem', fontWeight: 500 }}>Amara S.</div>
                <div style={{ color: 'rgba(245,240,232,.4)', fontSize: '.72rem' }}>Colombo, Homeowner</div>
              </div>
              <div style={{ marginLeft: 'auto', color: '#C9A84C', fontSize: '.9rem' }}>★★★★★</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel form */}
      <div style={{ background: '#F5F0E8', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'clamp(2rem,5vw,4rem)', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
            <img
                src="/logo.png"
                alt="Logo"
                style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'contain' }}
            />
        </div>
        <div style={{ maxWidth: 420, width: '100%', margin: '0 auto' }} className="anim-up">
          {/* Tab toggle */}
            <div style={{ display: 'flex', background: '#EDE5D4', borderRadius: 6, padding: 4, marginBottom: '2rem' }}>
            {[['login', 'Sign In'], ['register', 'Create Account']].map(([k, label]) => (
              <button key={k} onClick={() => { setIsLogin(k === 'login'); setErrors({}); setAuthError(''); }}
                style={{
                  flex: 1, padding: '.65rem', border: 'none', cursor: 'pointer', borderRadius: 4,
                  fontFamily: 'var(--font-b)', fontSize: '.85rem', fontWeight: 500, transition: 'var(--t)',
                  background: (k === 'login') === isLogin ? '#fff' : 'transparent',
                  color: (k === 'login') === isLogin ? 'var(--ink)' : 'var(--ink-light)',
                  boxShadow: (k === 'login') === isLogin ? 'var(--shadow-sm)' : 'none',
                }}>
                {label}
              </button>
            ))}
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-d)', fontSize: '1.8rem', marginBottom: '.3rem' }}>
              {isLogin ? 'Welcome back' : 'Join CleanPro'}
            </h2>
            <p style={{ color: 'var(--ink-light)', fontSize: '.88rem' }}>
              {isLogin ? 'Sign in to manage your bookings' : 'Create a free account to book services'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {!isLogin && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className={`form-input${errors.name ? ' err' : ''}`} value={form.name}
                  onChange={e => set('name', e.target.value)} placeholder="Amara Silva" />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className={`form-input${errors.email ? ' err' : ''}`} value={form.email}
                onChange={e => set('email', e.target.value)} placeholder="you@example.com" />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            {!isLogin && (
              <div className="form-group">
                <label className="form-label">Phone Number <span style={{ color: 'var(--ink-light)', fontWeight: 400 }}>(optional)</span></label>
                <input className="form-input" value={form.phone}
                  onChange={e => set('phone', e.target.value)} placeholder="+94 77 123 4567" />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} className={`form-input${errors.password ? ' err' : ''}`}
                  value={form.password} onChange={e => set('password', e.target.value)}
                  placeholder={isLogin ? '••••••••' : 'At least 6 characters'} style={{ paddingRight: '3rem' }} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: '0.9rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '.9rem', color: 'var(--ink-light)' }}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            {!isLogin && (
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input type="password" className={`form-input${errors.confirmPassword ? ' err' : ''}`}
                  value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} placeholder="••••••••" />
                {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
              </div>
            )}

            {/* Inline auth error banner */}
        {authError && (
        <div
            role="alert"
            aria-live="assertive"
            style={{
            borderRadius: 8,
            overflow: 'hidden',
            border: '2px solid #EF4444',
            boxShadow: '0 4px 20px rgba(239,68,68,.2)',
            animation: 'shake .25s cubic-bezier(.36,.07,.19,.97)',
            animationFillMode: 'none', // keeps it visible after animation
            }}
        >
            {/* Red header bar */}
            <div
            style={{
                background: '#EF4444',
                padding: '.6rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}
            >
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                <span style={{ fontSize: '1rem' }}>🚫</span>
                <span
                style={{
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '.88rem',
                    letterSpacing: '.03em',
                }}
                >
                {isLogin ? 'Sign In Failed' : 'Registration Failed'}
                </span>
            </div>
            <button
                onClick={() => setAuthError('')}
                type="button"
                style={{
                background: 'rgba(255,255,255,.25)',
                border: 'none',
                cursor: 'pointer',
                color: '#fff',
                fontWeight: 700,
                fontSize: '1rem',
                width: 22,
                height: 22,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
                padding: 0,
                }}
            >
                ×
            </button>
            </div>

            {/* Message body */}
            <div
            style={{
                background: '#FFF5F5',
                padding: '.85rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '.75rem',
            }}
            >
            <div
                style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: '#FEE2E2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.1rem',
                flexShrink: 0,
                }}
            >
                🔒
            </div>
            <div>
                <div
                style={{
                    fontWeight: 700,
                    fontSize: '.92rem',
                    color: '#7F1D1D',
                    marginBottom: '.2rem',
                }}
                >
                {isLogin ? 'Incorrect email or password' : authError}
                </div>
                <div style={{ fontSize: '.8rem', color: '#B91C1C', lineHeight: 1.5 }}>
                {isLogin
                    ? 'Please check your credentials and try again. Make sure Caps Lock is off.'
                    : 'Please fix the issue above and try again.'}
                </div>
            </div>
            </div>
        </div>
        )}


            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{
                width: '100%', justifyContent: 'center', padding: '1rem',
                background: authError ? '#EF4444' : undefined,
                boxShadow: authError ? '0 4px 14px rgba(239,68,68,.35)' : undefined,
                transition: 'all .3s',
              }}>
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite', display: 'inline-block' }} />
                    Please wait...
                  </span>
                : isLogin ? 'Sign In →' : 'Create Account →'}
            </button>

            <style>{`
              @keyframes shake {
                0%   { transform: translateX(0); }
                15%  { transform: translateX(-8px); }
                30%  { transform: translateX(7px); }
                45%  { transform: translateX(-6px); }
                60%  { transform: translateX(5px); }
                75%  { transform: translateX(-3px); }
                90%  { transform: translateX(2px); }
                100% { transform: translateX(0); }
              }
              @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.5rem 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>


          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '.8rem', color: 'var(--ink-light)' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setIsLogin(!isLogin); setErrors({}); setAuthError(''); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--sage)', fontWeight: 600, fontSize: '.8rem' }}>
              {isLogin ? 'Sign up free' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}