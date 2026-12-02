import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { locationsApi, slotsApi, bookingsApi, authApi, reviewsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import Modal from '../../components/common/Modal';
import BookingReceipt from '../../components/common/BookingReceipt';
import toast from 'react-hot-toast';
import {
  MapPin, Calendar, Clock, Car, CreditCard,
  ShieldCheck, CheckCircle, ArrowLeft, Sparkles, Lock,
  Smartphone, Landmark, Star, MessageSquare, Send,
  Compass, Zap, Info
} from 'lucide-react';

/* ─── Slot Status Helpers ─── */
const getSlotColor = (slot, selectedId) => {
  if (slot.id === selectedId) return { bg: '#EFF6FF', border: '#2563EB', badgeCls: 'badge-primary', label: 'Selected' };
  if (!slot.isAvailable) {
    // distinguish occupied vs reserved by backend status field if present
    const st = (slot.slotStatus || '').toUpperCase();
    if (st === 'RESERVED') return { bg: '#FFFBEB', border: '#F59E0B', badgeCls: 'badge-warning', label: 'Reserved' };
    return { bg: '#FEF2F2', border: '#FCA5A5', badgeCls: 'badge-danger', label: 'Occupied' };
  }
  return { bg: '#ECFDF5', border: '#6EE7B7', badgeCls: 'badge-success', label: 'Available' };
};

const LEGEND = [
  { color: '#10B981', label: 'Available' },
  { color: '#EF4444', label: 'Occupied' },
  { color: '#F59E0B', label: 'Reserved' },
  { color: '#2563EB', label: 'Selected' },
];

const PAYMENT_METHODS = [
  { value: 'DEMO_UPI',   label: 'UPI',         icon: Smartphone,  hint: 'e.g. yourname@upi' },
  { value: 'DEMO_CARD',  label: 'Credit Card',  icon: CreditCard,  hint: 'Simulated card gateway' },
  { value: 'DEMO_DEBIT', label: 'Debit Card',   icon: Landmark,    hint: 'Simulated debit gateway' },
];

/* ─── Component ─── */
const ParkingDetailsPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const defaultDate = searchParams.get('date') || new Date().toISOString().split('T')[0];
  const [date, setDate]           = useState(defaultDate);
  const [entryTime, setEntryTime] = useState(searchParams.get('entryTime') || '10:00');
  const [exitTime, setExitTime]   = useState(searchParams.get('exitTime')  || '13:00');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState(searchParams.get('vehicleType') || '');

  const [location, setLocation] = useState(null);
  const [slots, setSlots]       = useState([]);
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // Review Form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  /* Modal state */
  const [selectedSlot, setSelectedSlot]     = useState(null);
  const [hoveredSlotId, setHoveredSlotId]   = useState(null);
  const [isModalOpen, setIsModalOpen]       = useState(false);
  const [vehicleNumber, setVehicleNumber]   = useState('');
  const [paymentMethod, setPaymentMethod]   = useState('DEMO_UPI');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError]     = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [showReceipt, setShowReceipt]       = useState(false);

  /* ─── Load location + slots ─── */
  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const startIso = `${date}T${entryTime}:00`;
      const endIso   = `${date}T${exitTime}:00`;
      const [locRes, slotsRes, reviewsRes] = await Promise.all([
        locationsApi.getById(id, { startTime: startIso, endTime: endIso }),
        slotsApi.getForLocation(id, {
          startTime: startIso,
          endTime:   endIso,
          vehicleType: vehicleTypeFilter || undefined,
        }),
        reviewsApi.getForLocation(id).catch(() => ({ data: [] })),
      ]);
      setLocation(locRes.data);
      setSlots(slotsRes.data);
      setReviews(reviewsRes.data || []);
    } catch {
      setError('Failed to load parking slots for this facility.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [id, date, entryTime, exitTime, vehicleTypeFilter]);

  /* Prefill vehicle number from profile */
  useEffect(() => {
    if (!isAuthenticated) return;
    authApi.getMe()
      .then(res => {
        if (res.data?.vehicles?.length > 0) {
          setVehicleNumber(res.data.vehicles[0].vehicleNumber);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  /* ─── Derived: duration + amount ─── */
  const { hours, amount } = (() => {
    if (!selectedSlot) return { hours: 0, amount: '0.00' };
    const start = new Date(`${date}T${entryTime}:00`);
    const end   = new Date(`${date}T${exitTime}:00`);
    const diff  = end - start;
    if (diff <= 0) return { hours: 0, amount: '0.00' };
    const h = Math.max(1, Math.ceil(diff / 3_600_000));
    return { hours: h, amount: (h * selectedSlot.pricePerHour).toFixed(2) };
  })();

  /* ─── Handlers ─── */
  const handleSlotClick = (slot) => {
    if (!slot.isAvailable) return;
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: { pathname: `/parking/${id}?date=${date}&entryTime=${entryTime}&exitTime=${exitTime}` } }
      });
      return;
    }
    setSelectedSlot(slot);
    setBookingError('');
    setBookingSuccess(null);
    setIsModalOpen(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) { setBookingError('Vehicle registration number is required.'); return; }
    if (hours <= 0)             { setBookingError('Exit time must be after entry time.'); return; }
    try {
      setBookingLoading(true);
      setBookingError('');
      const res = await bookingsApi.create({
        slotId:        selectedSlot.id,
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        vehicleType:   selectedSlot.vehicleType,
        startTime:     `${date}T${entryTime}:00`,
        endTime:       `${date}T${exitTime}:00`,
        paymentMethod,
      });
      setBookingSuccess(res.data);
      toast.success('Parking Slot Reserved Successfully!');
      loadData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Booking conflict or server error. Try another slot.';
      setBookingError(msg);
      toast.error(msg);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to submit a review.');
      return;
    }
    if (!newComment.trim()) {
      toast.error('Please enter a review comment.');
      return;
    }
    try {
      setSubmittingReview(true);
      await reviewsApi.addReview(id, {
        rating: newRating,
        comment: newComment.trim(),
      });
      toast.success('Thank you! Review published.');
      setNewComment('');
      // Reload reviews
      const res = await reviewsApi.getForLocation(id);
      setReviews(res.data || []);
    } catch (err) {
      toast.error('Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const availableCount = slots.filter(s => s.isAvailable).length;

  /* ─── Render ─── */
  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content" style={{ padding: '2.5rem 0 4rem' }}>
        <div className="container">
          <Link to="/find-parking" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '1.5rem' }}>
            <ArrowLeft size={16} /> Back to All Locations
          </Link>

          {error && <Alert type="error" message={error} />}

          {loading && !location ? (
            <LoadingSpinner message="Loading parking location details..." />
          ) : location ? (
            <div>

              {/* ── Location Header ── */}
              <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>{location.city}</span>
                    <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>{location.name}</h1>
                    <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.35rem' }}>
                      <MapPin size={16} color="var(--color-primary)" /> {location.address}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Starting At</span>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                      ₹{location.minPricePerHour?.toFixed(2)}
                      <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}> /hr</span>
                    </div>
                  </div>
                </div>

                <p style={{ color: 'var(--text-main)', marginTop: '1rem', lineHeight: 1.6 }}>{location.description}</p>

                {location.facilities && (
                  <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <ShieldCheck size={18} color="var(--success)" />
                    <strong>Amenities:</strong> {location.facilities}
                  </div>
                )}
              </div>

              {/* ── Time / Date Filter ── */}
              <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', background: '#F8FAFC' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--color-navy-900)' }}>
                  <Calendar size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }} />
                  Set Your Parking Interval
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                  <div>
                    <label className="form-label"><Calendar size={13} style={{ display: 'inline', marginRight: '4px' }} /> Date</label>
                    <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} />
                  </div>
                  <div>
                    <label className="form-label"><Clock size={13} style={{ display: 'inline', marginRight: '4px' }} /> Entry Time</label>
                    <input type="time" className="form-control" value={entryTime} onChange={e => setEntryTime(e.target.value)} />
                  </div>
                  <div>
                    <label className="form-label"><Clock size={13} style={{ display: 'inline', marginRight: '4px' }} /> Exit Time</label>
                    <input type="time" className="form-control" value={exitTime} onChange={e => setExitTime(e.target.value)} />
                  </div>
                  <div>
                    <label className="form-label"><Car size={13} style={{ display: 'inline', marginRight: '4px' }} /> Vehicle Filter</label>
                    <select className="form-control" value={vehicleTypeFilter} onChange={e => setVehicleTypeFilter(e.target.value)}>
                      <option value="">All Types</option>
                      <option value="CAR">Car</option>
                      <option value="SUV">SUV</option>
                      <option value="ELECTRIC">Electric (EV)</option>
                      <option value="MOTORCYCLE">Motorcycle</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ── Slot Grid Header + Legend ── */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
                  <Sparkles size={18} style={{ display: 'inline', marginRight: '6px', color: 'var(--color-primary)' }} />
                  Select a Parking Slot
                  <span style={{ marginLeft: '0.75rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--success)' }}>
                    {availableCount} available
                  </span>
                </h2>

                {/* Legend */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {LEGEND.map(({ color, label }) => (
                    <span key={label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: color, display: 'inline-block' }} />
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              {/* ── Slot Grid ── */}
              {slots.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                  <p style={{ color: 'var(--text-muted)' }}>No slots found for the selected filters.</p>
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                  gap: '0.75rem',
                  marginBottom: '2.5rem'
                }}>
                  {slots.map((slot) => {
                    const isSelected = selectedSlot?.id === slot.id;
                    const isHovered  = hoveredSlotId === slot.id;
                    const { bg, border, badgeCls, label } = getSlotColor(slot, selectedSlot?.id);

                    const cardStyle = {
                      background: bg,
                      border: `2px solid ${isHovered && slot.isAvailable ? '#2563EB' : border}`,
                      borderRadius: '12px',
                      padding: '0.9rem 0.75rem',
                      cursor: slot.isAvailable ? 'pointer' : 'not-allowed',
                      opacity: !slot.isAvailable && !isSelected ? 0.7 : 1,
                      transition: 'all 0.18s ease',
                      transform: (isSelected || (isHovered && slot.isAvailable)) ? 'translateY(-3px)' : 'none',
                      boxShadow: isSelected ? '0 4px 20px rgba(37,99,235,0.25)' : '0 1px 3px rgba(0,0,0,0.06)',
                      textAlign: 'center',
                    };

                    return (
                      <div
                        key={slot.id}
                        style={cardStyle}
                        onClick={() => handleSlotClick(slot)}
                        onMouseEnter={() => setHoveredSlotId(slot.id)}
                        onMouseLeave={() => setHoveredSlotId(null)}
                      >
                        {/* Slot Number */}
                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: isSelected ? '#1D4ED8' : 'var(--color-navy-900)', marginBottom: '0.35rem' }}>
                          {slot.slotNumber}
                        </div>

                        {/* Status Badge */}
                        <span className={`badge ${badgeCls}`} style={{ fontSize: '0.68rem', marginBottom: '0.5rem', display: 'inline-block' }}>
                          {label}
                        </span>

                        {/* Vehicle type */}
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                          <Car size={11} style={{ display: 'inline', marginRight: '3px' }} />
                          {slot.vehicleType}
                        </div>

                        {/* Price */}
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                          ₹{slot.pricePerHour?.toFixed(0)}/hr
                        </div>

                        {slot.isAvailable && (
                          <div style={{ fontSize: '0.68rem', marginTop: '0.3rem', color: '#2563eb', fontWeight: 600 }}>
                            Tap to book
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ── AI / Smart Recommendations & Alternatives ── */}
              <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', background: '#F0F9FF', border: '1px solid #BAE6FD' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Sparkles size={18} color="#0284C7" />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0369A1' }}>
                    ParkEase Smart Recommendation & Demand Intelligence
                  </h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '1rem', fontSize: '0.85rem' }}>
                  <div style={{ background: '#fff', padding: '0.85rem', borderRadius: '8px', border: '1px solid #E0F2FE' }}>
                    <div style={{ color: '#0369A1', fontWeight: 700, marginBottom: '0.2rem' }}>📊 Estimated Peak Period</div>
                    <div style={{ color: 'var(--text-main)' }}>Usually busy between <strong>11:30 AM – 03:00 PM</strong>. Booking now guarantees your assigned slot.</div>
                  </div>
                  <div style={{ background: '#fff', padding: '0.85rem', borderRadius: '8px', border: '1px solid #E0F2FE' }}>
                    <div style={{ color: '#0369A1', fontWeight: 700, marginBottom: '0.2rem' }}>⚡ Charging Availability</div>
                    <div style={{ color: 'var(--text-main)' }}>Dedicated 50kW DC fast chargers active in bays E-01 & E-02.</div>
                  </div>
                  <div style={{ background: '#fff', padding: '0.85rem', borderRadius: '8px', border: '1px solid #E0F2FE' }}>
                    <div style={{ color: '#0369A1', fontWeight: 700, marginBottom: '0.2rem' }}>🛡️ Concurrency Guarantee</div>
                    <div style={{ color: 'var(--text-main)' }}>Pessimistic DB lock engages on slot selection to prevent double reservations.</div>
                  </div>
                </div>
              </div>

              {/* ── Customer Ratings & Verified Reviews ── */}
              <div className="card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
                      Customer Reviews & Feedback ({reviews.length})
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      Real feedback from verified parking reservations at this facility.
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '1.25rem', fontWeight: 800, color: '#F59E0B' }}>
                    <Star size={24} fill="#F59E0B" /> {location.rating || 4.8} / 5.0
                  </div>
                </div>

                {/* Add Review Form */}
                {isAuthenticated ? (
                  <form onSubmit={handleReviewSubmit} style={{ background: 'var(--bg-muted)', padding: '1.25rem', borderRadius: '10px', marginBottom: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-navy-900)' }}>
                      Leave a Verified Review
                    </h4>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Rating:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={20}
                          onClick={() => setNewRating(star)}
                          fill={star <= newRating ? '#F59E0B' : 'transparent'}
                          color="#F59E0B"
                          style={{ cursor: 'pointer' }}
                        />
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Share your parking experience (cleanliness, security, easy entry)..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        required
                      />
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submittingReview}
                        style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                      >
                        <Send size={15} /> {submittingReview ? 'Posting...' : 'Post'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div style={{ background: 'var(--bg-muted)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Sign In</Link> to share a review for this parking facility.
                  </div>
                )}

                {/* Reviews List */}
                {reviews.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem' }}>
                    No reviews yet. Be the first to review this location!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {reviews.map((r) => (
                      <div key={r.id} style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                          <strong style={{ fontSize: '0.9rem', color: 'var(--color-navy-900)' }}>
                            {r.userName || 'Verified Commuter'}
                          </strong>
                          <div style={{ display: 'flex', gap: '2px' }}>
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star key={s} size={13} fill={s <= r.rating ? '#F59E0B' : 'transparent'} color="#F59E0B" />
                            ))}
                          </div>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                          {r.comment}
                        </p>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>
                          {new Date(r.createdAt || Date.now()).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </main>

      {/* ══════════════════════════════════════
          BOOKING MODAL
          ══════════════════════════════════════ */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setBookingSuccess(null); setSelectedSlot(null); }}
        title={bookingSuccess ? '🎉 Booking Confirmed!' : `Reserve Slot ${selectedSlot?.slotNumber}`}
      >
        {bookingSuccess ? (
          /* ── Success Screen inside modal ── */
          <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#d1fae5', color: '#065f46', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <CheckCircle size={32} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--color-navy-900)', marginBottom: '0.35rem' }}>Parking Slot Reserved!</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
              Reference: <strong style={{ color: 'var(--color-primary)', letterSpacing: '0.07em' }}>{bookingSuccess.bookingReference}</strong>
            </p>

            {/* Summary mini-table */}
            <div style={{ background: 'var(--bg-muted)', borderRadius: '10px', padding: '1rem', textAlign: 'left', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
              {[
                ['Location', bookingSuccess.locationName],
                ['Slot', `${bookingSuccess.slotNumber} (${bookingSuccess.vehicleType})`],
                ['Vehicle', bookingSuccess.vehicleNumber],
                ['Duration', `${bookingSuccess.totalHours} hr(s)`],
                ['Amount Paid', `₹${Number(bookingSuccess.totalAmount).toFixed(2)} (Demo)`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{k}:</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => { setIsModalOpen(false); setShowReceipt(true); }}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                View Receipt & QR Code
              </button>
              <Link to="/customer/bookings" className="btn btn-secondary" style={{ flex: 1 }}
                onClick={() => setIsModalOpen(false)}>
                My Bookings
              </Link>
            </div>
          </div>
        ) : (
          /* ── Booking Form ── */
          <form onSubmit={handleConfirmBooking}>
            {bookingError && <Alert type="error" message={bookingError} onClose={() => setBookingError('')} />}

            {/* Booking Summary */}
            <div style={{ background: 'var(--bg-muted)', borderRadius: '10px', padding: '1rem', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Location:</span>
                <strong>{location?.name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Slot:</span>
                <strong>{selectedSlot?.slotNumber} ({selectedSlot?.vehicleType})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Rate:</span>
                <strong>₹{selectedSlot?.pricePerHour?.toFixed(2)} / hr</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Time:</span>
                <strong>{date} · {entryTime} – {exitTime}</strong>
              </div>
            </div>

            {/* Vehicle Number */}
            <div className="form-group">
              <label className="form-label">Vehicle Registration Number</label>
              <div style={{ position: 'relative' }}>
                <Car size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-light)' }} />
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. TN67 AB1234"
                  value={vehicleNumber}
                  onChange={e => setVehicleNumber(e.target.value)}
                  style={{ paddingLeft: '38px', textTransform: 'uppercase' }}
                  required
                />
              </div>
            </div>

            {/* Payment Selection */}
            <div style={{ border: '1px solid #BAE6FD', background: '#F0F9FF', borderRadius: '10px', padding: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0369A1', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.6rem' }}>
                <Lock size={15} /> SIMULATED PAYMENT (Demo – No Real Charges)
              </div>
              <p style={{ fontSize: '0.75rem', color: '#0C4A6E', marginBottom: '0.75rem' }}>
                Choose a demo payment method. This is a portfolio simulation.
              </p>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => (
                  <label
                    key={value}
                    style={{
                      flex: 1,
                      minWidth: '90px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.25rem',
                      cursor: 'pointer',
                      background: paymentMethod === value ? '#DBEAFE' : '#FFFFFF',
                      padding: '0.6rem 0.4rem',
                      borderRadius: '8px',
                      border: paymentMethod === value ? '2px solid #2563EB' : '1px solid #BAE6FD',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      textAlign: 'center',
                      transition: 'all 0.15s',
                    }}
                  >
                    <input
                      type="radio"
                      name="payMethod"
                      value={value}
                      checked={paymentMethod === value}
                      onChange={e => setPaymentMethod(e.target.value)}
                      style={{ display: 'none' }}
                    />
                    <Icon size={18} color={paymentMethod === value ? '#2563EB' : '#64748B'} />
                    {label}
                  </label>
                ))}
              </div>

              {/* Charge Breakdown */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #BAE6FD', paddingTop: '0.5rem' }}>
                <span style={{ fontSize: '0.82rem', color: '#0369A1' }}>
                  {hours} hr(s) × ₹{selectedSlot?.pricePerHour?.toFixed(2)}
                </span>
                <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1D4ED8' }}>
                  Total: ₹{amount}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={bookingLoading || hours <= 0}
                className="btn btn-primary"
                style={{ flex: 2 }}
              >
                {bookingLoading ? 'Reserving with DB Lock…' : `Confirm & Pay ₹${amount}`}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* ── QR Receipt Overlay ── */}
      {showReceipt && bookingSuccess && (
        <BookingReceipt
          booking={bookingSuccess}
          onClose={() => { setShowReceipt(false); setBookingSuccess(null); }}
        />
      )}

      <Footer />
    </div>
  );
};

export default ParkingDetailsPage;
