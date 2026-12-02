import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { authApi, bookingsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/layout/Sidebar';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import BookingReceipt from '../../components/common/BookingReceipt';
import {
  CalendarCheck,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  ArrowRight,
  ShieldCheck,
  Car,
  IndianRupee,
  QrCode
} from 'lucide-react';

const CustomerDashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [viewingReceipt, setViewingReceipt] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await authApi.getCustomerDashboardStats();
      setStats(res.data);
    } catch (err) {
      setError('Unable to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation? The slot will be released immediately.')) return;

    try {
      await bookingsApi.cancel(bookingId);
      setActionSuccess('Booking cancelled successfully.');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        {/* Welcome Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
              Welcome back, {user?.fullName}!
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Here is an overview of your current parking reservations, spending, and vehicle activity.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/customer/bookings" className="btn btn-secondary">
              <CalendarCheck size={18} /> My Bookings
            </Link>
            <Link to="/find-parking" className="btn btn-primary">
              <Search size={18} /> Book Parking Now
            </Link>
          </div>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {actionSuccess && <Alert type="success" message={actionSuccess} onClose={() => setActionSuccess('')} />}

        {loading ? (
          <LoadingSpinner message="Retrieving real reservation stats..." />
        ) : (
          <>
            {/* Stat Cards Grid (Live DB values) */}
            <div className="grid grid-cols-5" style={{ marginBottom: '2.5rem', gap: '1rem' }}>
              <StatCard
                title="Total Bookings"
                value={stats?.totalBookings || 0}
                icon={<CalendarCheck size={24} />}
                color="var(--color-primary)"
              />
              <StatCard
                title="Upcoming Active"
                value={stats?.upcomingBookings || 0}
                icon={<Clock size={24} />}
                color="var(--info)"
              />
              <StatCard
                title="Completed"
                value={stats?.completedBookings || 0}
                icon={<CheckCircle size={24} />}
                color="var(--success)"
              />
              <StatCard
                title="Cancelled"
                value={stats?.cancelledBookings || 0}
                icon={<XCircle size={24} />}
                color="var(--danger)"
              />
              <StatCard
                title="Total Spent"
                value={`₹${(stats?.totalSpent || 0).toFixed(2)}`}
                icon={<IndianRupee size={24} />}
                color="#00C7D9"
              />
            </div>

            {/* Recent Bookings Section */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
                  Recent Reservations
                </h3>
                <Link to="/customer/bookings" style={{ color: 'var(--color-primary)', fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  View All History <ArrowRight size={14} />
                </Link>
              </div>

              {!stats?.recentBookings || stats.recentBookings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                  <Car size={36} style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
                  <p>You have no recent parking reservations yet.</p>
                  <Link to="/find-parking" className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }}>
                    Find & Reserve a Spot
                  </Link>
                </div>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Facility & Bay</th>
                        <th>Vehicle</th>
                        <th>Interval</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentBookings.map((b) => {
                        const canCancel = b.bookingStatus === 'CONFIRMED' && new Date(b.startTime) > new Date();

                        return (
                          <tr key={b.id}>
                            <td>
                              <strong style={{ color: 'var(--color-primary)' }}>{b.bookingReference}</strong>
                            </td>
                            <td>
                              <div><strong>{b.locationName}</strong></div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                Bay {b.slotNumber} • {b.locationCity}
                              </div>
                            </td>
                            <td>{b.vehicleNumber} ({b.vehicleType})</td>
                            <td>
                              <div>{new Date(b.startTime).toLocaleDateString()}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                {new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </td>
                            <td><strong>₹{b.totalAmount?.toFixed(2)}</strong></td>
                            <td>
                              <span className={`badge ${
                                b.bookingStatus === 'CONFIRMED' ? 'badge-success' :
                                b.bookingStatus === 'COMPLETED' ? 'badge-info' : 'badge-danger'
                              }`}>
                                {b.bookingStatus}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                <button
                                  onClick={() => setViewingReceipt(b)}
                                  className="btn btn-secondary btn-sm"
                                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                  title="View QR Ticket & Pass"
                                >
                                  <QrCode size={13} /> Ticket
                                </button>
                                {canCancel && (
                                  <button
                                    onClick={() => handleCancelBooking(b.id)}
                                    className="btn btn-danger btn-sm"
                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* QR Ticket Modal */}
      {viewingReceipt && (
        <BookingReceipt
          booking={viewingReceipt}
          onClose={() => setViewingReceipt(null)}
        />
      )}
    </div>
  );
};

export default CustomerDashboardPage;
