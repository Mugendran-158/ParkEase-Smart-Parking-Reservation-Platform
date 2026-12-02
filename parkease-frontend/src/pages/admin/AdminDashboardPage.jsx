import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import Sidebar from '../../components/layout/Sidebar';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import {
  Users,
  MapPin,
  Grid,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle,
  XCircle,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getStats();
      setStats(res.data);
    } catch (err) {
      setError('Failed to fetch administrator statistics from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar isAdmin={true} />

      <main className="dashboard-main">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#DC2626' }}>
              Admin Console
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
            System Performance Overview
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Real-time platform metrics, revenue tracking, and occupancy analytics.
          </p>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        {loading ? (
          <LoadingSpinner message="Calculating database statistics..." />
        ) : (
          <>
            {/* Primary KPI Cards */}
            <div className="grid grid-cols-4" style={{ marginBottom: '1.5rem' }}>
              <StatCard
                title="Total Platform Revenue"
                value={`₹${stats?.totalRevenue ? stats.totalRevenue.toFixed(2) : '0.00'}`}
                icon={<DollarSign size={24} />}
                color="var(--success)"
                subtitle="From confirmed & completed bookings"
              />
              <StatCard
                title="Active Customers"
                value={stats?.totalCustomers || 0}
                icon={<Users size={24} />}
                color="var(--color-primary)"
              />
              <StatCard
                title="Parking Facilities"
                value={stats?.totalLocations || 0}
                icon={<MapPin size={24} />}
                color="var(--warning)"
              />
              <StatCard
                title="Active Parking Slots"
                value={stats?.totalSlots || 0}
                icon={<Grid size={24} />}
                color="var(--info)"
              />
            </div>

            {/* Secondary Booking KPI Cards */}
            <div className="grid grid-cols-4" style={{ marginBottom: '2.5rem' }}>
              <StatCard
                title="Total Bookings"
                value={stats?.totalBookings || 0}
                icon={<CalendarCheck size={24} />}
                color="var(--color-navy-700)"
              />
              <StatCard
                title="Confirmed Reservations"
                value={stats?.confirmedBookings || 0}
                icon={<Clock size={24} />}
                color="var(--color-primary)"
              />
              <StatCard
                title="Completed Bookings"
                value={stats?.completedBookings || 0}
                icon={<CheckCircle size={24} />}
                color="var(--success)"
              />
              <StatCard
                title="Cancelled Bookings"
                value={stats?.cancelledBookings || 0}
                icon={<XCircle size={24} />}
                color="var(--danger)"
              />
            </div>

            {/* Occupancy Analytics & Recent Activity */}
            <div className="grid grid-cols-2" style={{ alignItems: 'start' }}>
              {/* Location Occupancy Meter */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
                    Current Facility Occupancy
                  </h3>
                  <Link to="/admin/locations" style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600 }}>
                    Manage Locations →
                  </Link>
                </div>

                {!stats?.locationOccupancy || stats.locationOccupancy.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No facility occupancy data available.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {stats.locationOccupancy.map((loc) => {
                      const total = loc.totalSlots || 1;
                      const booked = loc.bookedSlots || 0;
                      const percent = Math.min(100, Math.round((booked / total) * 100));

                      return (
                        <div key={loc.locationId}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.35rem' }}>
                            <div>
                              <strong style={{ color: 'var(--color-navy-900)' }}>{loc.name}</strong>
                              <span style={{ color: 'var(--text-light)', marginLeft: '6px' }}>({loc.city})</span>
                            </div>
                            <span style={{ fontWeight: 700, color: percent > 80 ? 'var(--danger)' : 'var(--color-primary)' }}>
                              {percent}% Occupied ({booked}/{total} bays)
                            </span>
                          </div>

                          {/* Progress bar meter */}
                          <div style={{
                            width: '100%',
                            height: '8px',
                            background: 'var(--bg-muted)',
                            borderRadius: '4px',
                            overflow: 'hidden'
                          }}>
                            <div style={{
                              width: `${percent}%`,
                              height: '100%',
                              background: percent > 80 ? 'var(--danger)' : 'var(--color-primary)',
                              borderRadius: '4px',
                              transition: 'width 0.5s ease'
                            }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent Bookings Feed */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
                    Recent Reservations
                  </h3>
                  <Link to="/admin/bookings" style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600 }}>
                    All Bookings →
                  </Link>
                </div>

                {!stats?.recentBookings || stats.recentBookings.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No bookings recorded yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {stats.recentBookings.map((b) => (
                      <div
                        key={b.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.75rem',
                          background: 'var(--bg-muted)',
                          borderRadius: 'var(--radius-md)'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <strong style={{ color: 'var(--color-navy-900)', fontSize: '0.9rem' }}>
                              {b.bookingReference}
                            </strong>
                            <span className={`badge ${
                              b.bookingStatus === 'CONFIRMED' ? 'badge-success' :
                              b.bookingStatus === 'COMPLETED' ? 'badge-info' : 'badge-danger'
                            }`} style={{ fontSize: '0.65rem' }}>
                              {b.bookingStatus}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                            {b.customerName} • {b.locationName} (Bay {b.slotNumber})
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <strong style={{ color: 'var(--color-navy-900)', fontSize: '0.95rem' }}>
                            ₹{b.totalAmount?.toFixed(2)}
                          </strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                            {new Date(b.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Revenue Report Card ── */}
              <div className="card" style={{ marginTop: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-navy-900)', marginBottom: '1rem' }}>
                  📊 Revenue & Bookings Summary
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
                  {[
                    { label: 'Total Revenue', value: `₹${(stats?.totalRevenue || 0).toFixed(2)}`, color: 'var(--success)', icon: '💰' },
                    { label: 'Confirmed Bookings', value: stats?.confirmedBookings ?? 0, color: 'var(--color-primary)', icon: '✅' },
                    { label: 'Completed Bookings', value: stats?.completedBookings ?? 0, color: 'var(--info)', icon: '🏁' },
                    { label: 'Cancelled Bookings', value: stats?.cancelledBookings ?? 0, color: 'var(--danger)', icon: '❌' },
                    { label: 'Total Bookings', value: stats?.totalBookings ?? 0, color: 'var(--color-navy-700)', icon: '📋' },
                    { label: 'Avg Revenue/Booking', value: stats?.totalBookings > 0 ? `₹${((stats.totalRevenue || 0) / stats.totalBookings).toFixed(2)}` : '—', color: '#8B5CF6', icon: '📈' },
                  ].map(({ label, value, color, icon }) => (
                    <div key={label} style={{
                      background: 'var(--bg-muted)', borderRadius: '10px', padding: '1rem',
                      borderLeft: `4px solid ${color}`, textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '1.4rem', marginBottom: '0.3rem' }}>{icon}</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color }}>{value}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboardPage;
