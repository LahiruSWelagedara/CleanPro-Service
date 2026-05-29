import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { bookingsAPI, servicesAPI, usersAPI, reviewsAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth.jsx';

const STATUS_CFG = {
  pending: { label: 'Pending', bg: '#fef3c7', color: '#92400e' },
  confirmed: { label: 'Confirmed', bg: '#d1fae5', color: '#065f46' },
  'in-progress': { label: 'In Progress', bg: '#dbeafe', color: '#1e40af' },
  completed: { label: 'Completed', bg: '#ede9fe', color: '#5b21b6' },
  cancelled: { label: 'Cancelled', bg: '#fee2e2', color: '#991b1b' },
};

function SideNavItem({ icon, label, active, badge, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%',
      padding: '0.75rem 1.25rem', border: 'none', cursor: 'pointer',
      background: active ? 'rgba(74,124,89,.15)' : 'transparent',
      color: active ? '#F5F0E8' : 'rgba(245,240,232,.5)',
      borderRight: `3px solid ${active ? '#4A7C59' : 'transparent'}`,
      fontFamily: 'var(--font-b)', fontSize: '0.88rem', fontWeight: 500,
      transition: 'var(--t)', justifyContent: 'flex-start',
    }}>
      <span style={{ fontSize: '1.1rem' }}>{icon}</span>
      <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>
      {badge > 0 && <span style={{ background: '#C4623A', color: '#fff', borderRadius: '100px', padding: '1px 7px', fontSize: '0.7rem', fontWeight: 700 }}>{badge}</span>}
    </button>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const [svcForm, setSvcForm] = useState({ name: '', description: '', price: '', duration: '', category: 'residential', icon: '✨', image: '', features: '', popular: false });
  const [savingSvc, setSavingSvc] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, sRes, stRes, uRes, rRes] = await Promise.all([
        bookingsAPI.getAll({ status: filterStatus }),
        servicesAPI.getAll(),
        bookingsAPI.getStats(),
        usersAPI.getAll(),
        reviewsAPI.getAll(),
      ]);
      setBookings(bRes.data.data);
      setServices(sRes.data.data);
      setStats(stRes.data.data);
      setUsers(uRes.data.data);
      setReviews(rRes.data.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  }, [filterStatus]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const updateStatus = async (id, status) => {
    try {
      await bookingsAPI.updateStatus(id, status);
      toast.success(`Marked as ${status}`);
      fetchAll(); setSelected(null);
    } catch { toast.error('Failed to update'); }
  };

  const deleteBooking = async (id) => {
    if (!confirm('Delete this booking permanently?')) return;
    try { await bookingsAPI.delete(id); toast.success('Deleted'); fetchAll(); setSelected(null); }
    catch { toast.error('Failed to delete'); }
  };

  const toggleUser = async (id) => {
    try { await usersAPI.toggleActive(id); toast.success('User status updated'); fetchAll(); }
    catch { toast.error('Failed'); }
  };

  const createService = async () => {
    if (!svcForm.name || !svcForm.price || !svcForm.image) { toast.error('Fill required fields'); return; }
    setSavingSvc(true);
    try {
      await servicesAPI.create({ ...svcForm, price: Number(svcForm.price), features: svcForm.features.split(',').map(f => f.trim()).filter(Boolean) });
      toast.success('Service created!');
      setSvcForm({ name: '', description: '', price: '', duration: '', category: 'residential', icon: '✨', image: '', features: '', popular: false });
      fetchAll();
    } catch { toast.error('Failed to create service'); }
    finally { setSavingSvc(false); }
  };

  const deactivateService = async (id) => {
    if (!confirm('Deactivate this service?')) return;
    try { await servicesAPI.deactivate(id); toast.success('Service deactivated'); fetchAll(); }
    catch { toast.error('Failed'); }
  };

  const toggleReviewApproval = async (id) => {
    try {
      await reviewsAPI.toggleApproval(id);
      toast.success('Approval status updated');
      fetchAll();
    } catch { toast.error('Failed to update approval'); }
  };

  const submitReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSavingReply(true);
    try {
      await reviewsAPI.reply(replyingTo._id, replyText);
      toast.success('Reply posted!');
      setReplyingTo(null);
      setReplyText('');
      fetchAll();
    } catch { toast.error('Failed to post reply'); }
    finally { setSavingReply(false); }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'A';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F0EDE8' }}>
      {/* Sidebar */}
      <aside style={{ width: 220, background: '#1A1410', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem 1.25rem', borderBottom: '1px solid rgba(245,240,232,.08)' }}>
          <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.4rem', color: '#F5F0E8', lineHeight: 1 }}>
            Clean<span style={{ color: '#6B9E7A' }}>Pro</span>
          </div>
          <div style={{ fontSize: '0.6rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'rgba(245,240,232,.35)', marginTop: '.2rem' }}>Admin Dashboard</div>
        </div>
        <nav style={{ flex: 1, padding: '0.75rem 0', display: 'flex', flexDirection: 'column', gap: '.1rem' }}>
          <SideNavItem icon="📊" label="Overview" active={tab === 'overview'} onClick={() => setTab('overview')} />
          <SideNavItem icon="📋" label="Bookings" active={tab === 'bookings'} badge={stats?.pending || 0} onClick={() => setTab('bookings')} />
          <SideNavItem icon="✨" label="Services" active={tab === 'services'} onClick={() => setTab('services')} />
          <SideNavItem icon="💬" label="Feedbacks" active={tab === 'feedbacks'} badge={reviews.length} onClick={() => setTab('feedbacks')} />
          <SideNavItem icon="👥" label="Customers" active={tab === 'customers'} onClick={() => setTab('customers')} />
        </nav>
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid rgba(245,240,232,.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.7rem', marginBottom: '.75rem' }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#4A7C59', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '.85rem', color: '#fff', flexShrink: 0 }}>{initials}</div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ color: '#F5F0E8', fontSize: '.82rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ color: 'rgba(245,240,232,.35)', fontSize: '.68rem' }}>Administrator</div>
            </div>
          </div>
          <button onClick={logout} style={{ width: '100%', padding: '.45rem', background: 'rgba(245,240,232,.06)', border: '.5px solid rgba(245,240,232,.1)', borderRadius: 4, color: 'rgba(245,240,232,.5)', fontSize: '.78rem', cursor: 'pointer' }}>Sign Out</button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ marginLeft: 220, flex: 1, minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '.9rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50 }}>
          <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '1.15rem' }}>
            {tab === 'overview' && 'Dashboard Overview'}
            {tab === 'bookings' && 'All Bookings'}
            {tab === 'services' && 'Manage Services'}
            {tab === 'feedbacks' && 'Customer Feedbacks'}
            {tab === 'customers' && 'Customers'}
          </h3>
          <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center' }}>
            <button onClick={fetchAll} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 4, padding: '.4rem .75rem', fontSize: '.8rem', cursor: 'pointer' }}>↻ Refresh</button>
          </div>
        </div>

        <div style={{ padding: '1.5rem 2rem' }}>

          {/*  OVERVIEW  */}
          {tab === 'overview' && (
            <div className="anim-in">
              {stats && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                    {[
                      { label: 'Total Bookings', value: stats.total, icon: '📋', color: '#1e40af' },
                      { label: 'Pending', value: stats.pending, icon: '⏳', color: '#92400e' },
                      { label: 'Confirmed', value: stats.confirmed, icon: '✅', color: '#065f46' },
                      { label: 'In Progress', value: stats.inProgress, icon: '🔄', color: '#1e40af' },
                      { label: 'Completed', value: stats.completed, icon: '⭐', color: '#5b21b6' },
                      { label: 'Revenue', value: `$${stats.revenue.toLocaleString()}`, icon: '💰', color: '#065f46' },
                    ].map(s => (
                      <div key={s.label} style={{ background: '#fff', borderRadius: 8, padding: '1.1rem', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ink-light)', marginBottom: '.3rem' }}>{s.label}</div>
                          <span style={{ fontSize: '1.2rem' }}>{s.icon}</span>
                        </div>
                        <div style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: '1.8rem', color: s.color }}>{s.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Recent bookings preview */}
                  <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden' }}>
                    <div style={{ padding: '.9rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1rem' }}>Recent Bookings</h4>
                      <button onClick={() => setTab('bookings')} className="btn btn-ghost btn-sm">View all →</button>
                    </div>
                    {bookings.slice(0, 5).map((b, i) => (
                      <div key={b._id} onClick={() => setSelected(b)} style={{ padding: '.85rem 1.25rem', borderBottom: i < 4 ? '1px solid var(--border)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', transition: 'background .15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f9f7f4'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
                            <span style={{ fontFamily: 'monospace', fontSize: '.72rem', color: 'var(--sage)', fontWeight: 700 }}>{b.bookingRef}</span>
                            <span style={{ fontWeight: 600, fontSize: '.88rem' }}>{b.serviceName}</span>
                          </div>
                          <div style={{ fontSize: '.75rem', color: 'var(--ink-light)', marginTop: '.15rem' }}>{b.customer?.name} · {new Date(b.scheduledDate).toLocaleDateString()}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
                          <span style={{ fontFamily: 'var(--font-d)', fontWeight: 700, color: 'var(--sage)' }}>${b.servicePrice}</span>
                          <span style={{ ...STATUS_CFG[b.status], padding: '.2rem .65rem', borderRadius: '100px', fontSize: '.72rem', fontWeight: 600 }}>{STATUS_CFG[b.status]?.label}</span>
                          {b.status === 'pending' && (
                            <button onClick={e => { e.stopPropagation(); updateStatus(b._id, 'confirmed'); }}
                              style={{ padding: '.2rem .6rem', fontSize: '.7rem', background: '#d1fae5', color: '#065f46', border: 'none', borderRadius: 3, cursor: 'pointer', fontWeight: 600 }}>
                              ✓ Confirm
                            </button>
                          )}
                          {b.status === 'confirmed' && (
                            <button onClick={e => { e.stopPropagation(); updateStatus(b._id, 'cancelled'); }}
                              style={{ padding: '.2rem .6rem', fontSize: '.7rem', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: 3, cursor: 'pointer', fontWeight: 600 }}>
                              ✕ Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* BOOKINGS  */}
          {tab === 'bookings' && (
            <div className="anim-in">
              <div style={{ background: '#fff', borderRadius: 8, padding: '.75rem 1.25rem', marginBottom: '1rem', display: 'flex', gap: '.5rem', flexWrap: 'wrap', border: '1px solid var(--border)', alignItems: 'center' }}>
                <span style={{ fontSize: '.78rem', color: 'var(--ink-light)' }}>Filter:</span>
                {['', 'pending', 'confirmed', 'in-progress', 'completed', 'cancelled'].map(s => (
                  <button key={s} onClick={() => setFilterStatus(s)} className="btn btn-sm"
                    style={{ background: filterStatus === s ? 'var(--sage)' : 'var(--cream)', color: filterStatus === s ? '#fff' : 'var(--ink)', border: '1px solid var(--border)', boxShadow: 'none', textTransform: s ? 'capitalize' : 'none' }}>
                    {s || 'All'}
                  </button>
                ))}
              </div>
              {loading ? <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
                <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden' }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.85rem' }}>
                      <thead style={{ background: '#F8F6F2' }}>
                        <tr>
                          {['Ref', 'Service', 'Customer', 'Scheduled', 'Status', 'Actions'].map(h => (
                            <th key={h} style={{ padding: '.75rem 1rem', textAlign: 'left', fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ink-light)', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b, i) => (
                          <tr key={b._id} style={{ borderBottom: '1px solid var(--border)', transition: 'background .15s' }}
                            onMouseEnter={e => e.currentTarget.style.background = '#F9F7F4'}
                            onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#fff' : '#FDFCFA'}>
                            <td style={{ padding: '.75rem 1rem' }}><span style={{ fontFamily: 'monospace', fontSize: '.72rem', color: 'var(--sage)', fontWeight: 700 }}>{b.bookingRef}</span></td>
                            <td style={{ padding: '.75rem 1rem' }}><div style={{ fontWeight: 600 }}>{b.serviceName}</div><div style={{ fontSize: '.72rem', color: 'var(--ink-light)' }}>${b.servicePrice}</div></td>
                            <td style={{ padding: '.75rem 1rem' }}><div style={{ fontWeight: 600 }}>{b.customer?.name}</div><div style={{ fontSize: '.72rem', color: 'var(--ink-light)' }}>{b.customer?.email}</div></td>
                            <td style={{ padding: '.75rem 1rem', whiteSpace: 'nowrap' }}><div style={{ fontWeight: 600 }}>{new Date(b.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div><div style={{ fontSize: '.72rem', color: 'var(--ink-light)' }}>{b.scheduledTime}</div></td>
                            <td style={{ padding: '.75rem 1rem' }}><span style={{ ...STATUS_CFG[b.status], padding: '.25rem .65rem', borderRadius: '100px', fontSize: '.72rem', fontWeight: 600 }}>{STATUS_CFG[b.status]?.label}</span></td>
                            <td style={{ padding: '.75rem 1rem' }}>
                              <div style={{ display: 'flex', gap: '.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                {/* View — always visible */}
                                <button onClick={() => setSelected(b)}
                                  style={{ padding: '.3rem .7rem', fontSize: '.72rem', background: 'var(--cream)', color: 'var(--ink)', border: '1px solid var(--border)', borderRadius: 3, cursor: 'pointer', fontWeight: 500 }}>
                                  👁 View
                                </button>

                                  {b.status === 'pending' && (
                                  <button onClick={() => updateStatus(b._id, 'confirmed')}
                                    style={{ padding: '.3rem .7rem', fontSize: '.72rem', background: '#d1fae5', color: '#065f46', border: 'none', borderRadius: 3, cursor: 'pointer', fontWeight: 600 }}>
                                    ✓ Confirm
                                  </button>
                                )}

                     
                                {b.status === 'confirmed' && (
                                  <button onClick={() => updateStatus(b._id, 'cancelled')}
                                    style={{ padding: '.3rem .7rem', fontSize: '.72rem', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: 3, cursor: 'pointer', fontWeight: 600 }}>
                                    ✕ Cancel
                                  </button>
                                )}

                                {b.status === 'in-progress' && (
                                  <button onClick={() => updateStatus(b._id, 'completed')}
                                    style={{ padding: '.3rem .7rem', fontSize: '.72rem', background: '#ede9fe', color: '#5b21b6', border: 'none', borderRadius: 3, cursor: 'pointer', fontWeight: 600 }}>
                                    ⭐ Complete
                                  </button>
                                )}

                                <button onClick={() => deleteBooking(b._id)}
                                  style={{ padding: '.3rem .6rem', fontSize: '.72rem', background: 'transparent', color: '#991b1b', border: '1px solid #fecaca', borderRadius: 3, cursor: 'pointer' }}>
                                  🗑
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {bookings.length === 0 && <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--ink-light)' }}>No bookings found</div>}
                  </div>
                </div>
              )}
            </div>
          )}

          {/*  SERVICES  */}
          {tab === 'services' && (
            <div className="anim-in">
              {/* Add new */}
              <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '1.5rem', marginBottom: '1.5rem' }}>
                <h4 style={{ fontFamily: 'var(--font-d)', fontSize: '1rem', marginBottom: '1rem' }}>Add New Service</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: '.75rem' }}>
                  {[['name', 'Service Name *', 'text', 'Deep Clean'], ['price', 'Price ($) *', 'number', '149'], ['duration', 'Duration', 'text', '4-6 hours'], ['icon', 'Icon (emoji)', 'text', '🧹']].map(([k, label, type, ph]) => (
                    <div key={k} className="form-group">
                      <label className="form-label">{label}</label>
                      <input type={type} className="form-input" value={svcForm[k]} onChange={e => setSvcForm(p => ({ ...p, [k]: e.target.value }))} placeholder={ph} />
                    </div>
                  ))}
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={svcForm.category} onChange={e => setSvcForm(p => ({ ...p, category: e.target.value }))}>
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                      <option value="specialty">Specialty</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Image*</label>
                    <input className="form-input" value={svcForm.image} onChange={e => setSvcForm(p => ({ ...p, image: e.target.value }))} placeholder="Image Link" />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" value={svcForm.description} onChange={e => setSvcForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe the service..." style={{ minHeight: 60 }} />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Features (comma separated)</label>
                    <input className="form-input" value={svcForm.features} onChange={e => setSvcForm(p => ({ ...p, features: e.target.value }))} placeholder="Dusting, Mopping, Windows..." />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <input type="checkbox" checked={svcForm.popular} onChange={e => setSvcForm(p => ({ ...p, popular: e.target.checked }))} id="popular" />
                    <label htmlFor="popular" style={{ fontSize: '.85rem', fontWeight: 500 }}>Mark as popular</label>
                  </div>
                </div>
                <button onClick={createService} disabled={savingSvc} className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                  {savingSvc ? '⏳ Saving...' : '+ Add Service'}
                </button>
              </div>

              {/* Services list */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: '1rem' }}>
                {services.map(svc => (
                  <div key={svc._id} style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden' }}>
                    <div style={{ height: 140, position: 'relative', overflow: 'hidden' }}>
                      <img src={svc.image} alt={svc.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26,20,16,.5), transparent)' }} />
                      <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(245,240,232,.95)', width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>{svc.icon}</div>
                      <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'var(--sage)', color: '#fff', padding: '2px 8px', borderRadius: 3, fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: '1rem' }}>${svc.price}</div>
                    </div>
                    <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '.35rem' }}>
                        <div style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: '1rem' }}>{svc.name}</div>
                        {svc.popular && <span style={{ background: 'rgba(201,168,76,.15)', color: '#8B6914', padding: '.15rem .5rem', borderRadius: '100px', fontSize: '.68rem', fontWeight: 600 }}>Popular</span>}
                      </div>
                      <div style={{ fontSize: '.78rem', color: 'var(--ink-light)', marginBottom: '.75rem' }}>⏱ {svc.duration} · {svc.category}</div>
                      
                      <p style={{ color: 'var(--ink-light)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: '0.75rem', flex: 1 }}>{svc.description}</p>
                      
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
                        {svc.features?.slice(0, 3).map(f => (
                          <span key={f} className="badge badge-sage" style={{ fontSize: '0.72rem' }}>✓ {f}</span>
                        ))}
                        {svc.features?.length > 3 && (
                          <span className="badge" style={{ background: 'var(--cream-dark)', color: 'var(--ink-light)', fontSize: '0.72rem' }}>
                            +{svc.features.length - 3} more
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '.75rem' }}>
                        <span style={{ fontSize: '.75rem', color: svc.active ? '#065f46' : '#991b1b', fontWeight: 600 }}>{svc.active ? '● Active' : '○ Inactive'}</span>
                        <button onClick={() => deactivateService(svc._id)} disabled={!svc.active} style={{ background: 'none', border: 'none', color: '#991b1b', fontSize: '.75rem', cursor: svc.active ? 'pointer' : 'not-allowed', opacity: svc.active ? 1 : 0.5 }}>Deactivate</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/*  FEEDBACKS  */}
          {tab === 'feedbacks' && (
            <div className="anim-in">
              <div style={{ display: 'grid', gap: '1rem' }}>
                {reviews.map(rev => (
                  <div key={rev._id} style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--sage)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                          {rev.customerName?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{rev.customerName}</div>
                          <div style={{ fontSize: '.75rem', color: 'var(--ink-light)' }}>{new Date(rev.createdAt).toLocaleDateString()} · {rev.serviceName}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: 'var(--gold)', marginBottom: '.25rem' }}>{'★'.repeat(rev.rating)}</div>
                        <button onClick={() => toggleReviewApproval(rev._id)}
                          style={{ fontSize: '.7rem', background: rev.approved ? '#d1fae5' : '#fee2e2', color: rev.approved ? '#065f46' : '#991b1b', border: 'none', padding: '.2rem .6rem', borderRadius: 100, cursor: 'pointer', fontWeight: 600 }}>
                          {rev.approved ? '✓ Approved' : '✕ Hidden'}
                        </button>
                      </div>
                    </div>
                    
                    <p style={{ fontSize: '.9rem', color: 'var(--ink)', lineHeight: 1.6, marginBottom: '1rem', fontStyle: 'italic' }}>"{rev.comment}"</p>
                    
                    {rev.photos?.length > 0 && (
                      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem', overflowX: 'auto', paddingBottom: '.5rem' }}>
                        {rev.photos.map((p, i) => (
                          <img key={i} src={p} alt="" style={{ width: 60, height: 60, borderRadius: 4, objectFit: 'cover', border: '1px solid var(--border)' }} />
                        ))}
                      </div>
                    )}

                    {rev.adminReply ? (
                      <div style={{ background: 'var(--cream)', borderRadius: 6, padding: '1rem', borderLeft: '3px solid var(--sage)' }}>
                        <div style={{ fontSize: '.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--sage)', marginBottom: '.3rem' }}>Our Reply:</div>
                        <p style={{ fontSize: '.85rem', color: 'var(--ink-light)' }}>{rev.adminReply}</p>
                        <button onClick={() => { setReplyingTo(rev); setReplyText(rev.adminReply); }} style={{ background: 'none', border: 'none', color: 'var(--sage)', fontSize: '.75rem', fontWeight: 600, cursor: 'pointer', marginTop: '.5rem', padding: 0 }}>Edit Reply</button>
                      </div>
                    ) : (
                      <button onClick={() => { setReplyingTo(rev); setReplyText(''); }} className="btn btn-ghost btn-sm" style={{ gap: '.4rem' }}>
                        <span>💬</span> Reply to Customer
                      </button>
                    )}
                  </div>
                ))}
                {reviews.length === 0 && <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--ink-light)' }}>No feedbacks received yet</div>}
              </div>
            </div>
          )}
          {tab === 'customers' && (
            <div className="anim-in">
              <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.85rem' }}>
                  <thead style={{ background: '#F8F6F2' }}>
                    <tr>
                      {['Customer', 'Email', 'Phone', 'Joined', 'Status', 'Actions'].map(h => (
                        <th key={h} style={{ padding: '.75rem 1rem', textAlign: 'left', fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ink-light)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => {
                      const ini = u.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
                      return (
                        <tr key={u._id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? '#fff' : '#FDFCFA' }}>
                          <td style={{ padding: '.75rem 1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem' }}>
                              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '.8rem', color: '#fff', flexShrink: 0 }}>{ini}</div>
                              <span style={{ fontWeight: 600 }}>{u.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: '.75rem 1rem', color: 'var(--ink-light)' }}>{u.email}</td>
                          <td style={{ padding: '.75rem 1rem', color: 'var(--ink-light)' }}>{u.phone || '—'}</td>
                          <td style={{ padding: '.75rem 1rem', color: 'var(--ink-light)', fontSize: '.78rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td style={{ padding: '.75rem 1rem' }}>
                            <span style={{ background: u.active ? '#d1fae5' : '#fee2e2', color: u.active ? '#065f46' : '#991b1b', padding: '.2rem .65rem', borderRadius: '100px', fontSize: '.72rem', fontWeight: 600 }}>
                              {u.active ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td style={{ padding: '.75rem 1rem' }}>
                            <button onClick={() => toggleUser(u._id)} style={{ padding: '.3rem .75rem', fontSize: '.72rem', background: u.active ? '#fee2e2' : '#d1fae5', color: u.active ? '#991b1b' : '#065f46', border: 'none', borderRadius: 3, cursor: 'pointer' }}>
                              {u.active ? 'Suspend' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {users.length === 0 && <tr><td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--ink-light)' }}>No customers yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Booking Detail Modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(26,20,16,.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div style={{ background: '#fff', borderRadius: 12, padding: '2rem', width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ fontFamily: 'monospace', fontSize: '.82rem', color: 'var(--sage)', fontWeight: 700, marginBottom: '.25rem' }}>{selected.bookingRef}</div>
                <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '1.3rem' }}>{selected.serviceName}</h3>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--ink-light)', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ display: 'grid', gap: '.85rem', marginBottom: '1.25rem' }}>
              {[['Customer', selected.customer?.name], ['Email', selected.customer?.email], ['Phone', selected.customer?.phone], ['Address', `${selected.address?.street}, ${selected.address?.city} ${selected.address?.postalCode}`], ['Scheduled', `${new Date(selected.scheduledDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} at ${selected.scheduledTime}`], ['Price', `$${selected.servicePrice}`], ['Booked on', new Date(selected.createdAt).toLocaleString()], ...(selected.notes ? [['Notes', selected.notes]] : [])].map(([k, v]) => (
                <div key={k} style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '.5rem', alignItems: 'start' }}>
                  <span style={{ fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ink-light)', paddingTop: '.1rem' }}>{k}</span>
                  <span style={{ fontSize: '.88rem' }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ background: 'var(--cream)', borderRadius: 6, padding: '1rem', marginBottom: '1rem' }}>
              <div style={{ fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ink-light)', marginBottom: '.65rem' }}>Update Status</div>
              <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap' }}>
                {Object.entries(STATUS_CFG).map(([s, cfg]) => (
                  <button key={s} onClick={() => updateStatus(selected._id, s)}
                    style={{ padding: '.3rem .85rem', borderRadius: '100px', fontSize: '.75rem', fontWeight: 600, cursor: 'pointer', border: `2px solid ${selected.status === s ? cfg.color : 'transparent'}`, background: cfg.bg, color: cfg.color }}>
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => deleteBooking(selected._id)} className="btn btn-danger btn-sm">🗑 Delete</button>
            </div>
          </div>
        </div>
      )}
      {/* Reply Modal */}
      {replyingTo && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(26,20,16,.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => e.target === e.currentTarget && setReplyingTo(null)}>
          <div style={{ background: '#fff', borderRadius: 12, padding: '2rem', width: '100%', maxWidth: 450, boxShadow: 'var(--shadow-lg)' }}>
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: '1.25rem', marginBottom: '0.5rem' }}>Reply to Feedback</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--ink-light)', marginBottom: '1.5rem' }}>Replying to: <strong>{replyingTo.customerName}</strong></p>
            
            <form onSubmit={submitReply}>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Your Response</label>
                <textarea className="form-textarea" rows="5" value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Write your reply here..." required />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" onClick={() => setReplyingTo(null)} className="btn btn-ghost" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" disabled={savingReply} className="btn btn-primary" style={{ flex: 1 }}>
                  {savingReply ? '⏳ Posting...' : 'Post Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}