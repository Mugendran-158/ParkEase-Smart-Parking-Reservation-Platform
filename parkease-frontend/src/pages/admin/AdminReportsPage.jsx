import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { adminApi, bookingsApi } from '../../services/api';
import Sidebar from '../../components/layout/Sidebar';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import toast from 'react-hot-toast';
import {
  TrendingUp, DollarSign, Users, CalendarCheck, BarChart2,
  PieChart as PieIcon, Download, FileSpreadsheet, Printer
} from 'lucide-react';

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

/* ── Animated number counter ── */
const CountUp = ({ end, prefix = '', suffix = '' }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!end) return;
    let start = 0;
    const target = Number(end);
    const duration = 1200;
    const stepTime = 20;
    const steps = Math.ceil(duration / stepTime);
    const increment = target / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) { setVal(target); clearInterval(timer); } else { setVal(Math.floor(start)); }
    }, stepTime);
    return () => clearInterval(timer);
  }, [end]);
  return <span>{prefix}{val.toLocaleString('en-IN')}{suffix}</span>;
};

const AdminReportsPage = () => {
  const [stats, setStats]       = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // Export CSV / Excel
  const handleExportCSV = () => {
    if (bookings.length === 0) {
      toast.error('No booking records to export.');
      return;
    }
    const headers = ['Booking Ref,Customer,Facility,Slot,Vehicle,Start,End,Amount,Status'];
    const rows = bookings.map(b =>
      `"${b.bookingReference}","${b.customerName || ''}","${b.locationName || ''}","${b.slotNumber || ''}","${b.vehicleNumber || ''}","${b.startTime || ''}","${b.endTime || ''}","${b.totalAmount || 0}","${b.bookingStatus || ''}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ParkEase-Bookings-Report-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Excel CSV Report downloaded!');
  };

  const handlePrintPDF = () => {
    window.print();
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [statsRes, bookRes] = await Promise.all([
          adminApi.getStats(),
          bookingsApi.getAllAdmin({ size: 100 }),
        ]);
        setStats(statsRes.data);
        setBookings(bookRes.data?.content || bookRes.data || []);
      } catch {
        setError('Failed to load analytics data from backend.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /* ── Derived chart data ── */
  const statusPieData = stats ? [
    { name: 'Confirmed', value: stats.confirmedBookings || 0 },
    { name: 'Completed', value: stats.completedBookings || 0 },
    { name: 'Cancelled', value: stats.cancelledBookings || 0 },
  ] : [];

  // Group bookings by date (last 14 days)
  const dailyMap = {};
  bookings.forEach(b => {
    const day = (b.createdAt || b.startTime || '').substring(0, 10);
    if (!day) return;
    if (!dailyMap[day]) dailyMap[day] = { date: day, bookings: 0, revenue: 0 };
    dailyMap[day].bookings += 1;
    dailyMap[day].revenue  += Number(b.totalAmount || 0);
  });
  const dailyData = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date)).slice(-14);

  // Location occupancy from stats
  const occupancyData = (stats?.locationOccupancy || []).map(l => ({
    name: (l.locationName || '').substring(0, 15),
    total: l.totalSlots || 0,
    occupied: l.occupiedSlots || 0,
    pct: l.totalSlots ? Math.round(((l.occupiedSlots || 0) / l.totalSlots) * 100) : 0,
  }));

  // Vehicle type distribution
  const vehicleMap = {};
  bookings.forEach(b => { const vt = b.vehicleType || 'Unknown'; vehicleMap[vt] = (vehicleMap[vt] || 0) + 1; });
  const vehicleData = Object.entries(vehicleMap).map(([name, value]) => ({ name, value }));

  const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="dashboard-layout">
      <Sidebar isAdmin />

      <main className="dashboard-main">
        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.1 } } }}>
          {/* Header */}
          <motion.div variants={fadeUp} style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge" style={{ background: 'rgba(139,92,246,0.1)', color: '#7C3AED', marginBottom: '0.4rem' }}>Analytics & Reports</span>
              <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>Platform Reports</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Live revenue, occupancy and booking trend analytics</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={handleExportCSV}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <FileSpreadsheet size={15} /> Export CSV / Excel
              </button>
              <button
                onClick={handlePrintPDF}
                className="btn btn-primary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Printer size={15} /> Print Report / PDF
              </button>
            </div>
          </motion.div>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}

          {loading ? <LoadingSpinner message="Loading analytics data..." /> : (
            <>
              {/* KPI Cards */}
              <motion.div variants={fadeUp} className="grid grid-cols-4" style={{ marginBottom: '1.5rem' }}>
                <StatCard title="Total Revenue" value={<CountUp end={stats?.totalRevenue || 0} prefix="₹" />} icon={<DollarSign size={22} />} color="var(--success)" subtitle="From all paid bookings" />
                <StatCard title="Total Bookings" value={<CountUp end={stats?.totalBookings || 0} />} icon={<CalendarCheck size={22} />} color="var(--color-primary)" subtitle="All time" />
                <StatCard title="Active Customers" value={<CountUp end={stats?.totalCustomers || 0} />} icon={<Users size={22} />} color="#8B5CF6" subtitle="Registered accounts" />
                <StatCard title="Cancellation Rate" value={<CountUp end={stats?.totalBookings > 0 ? Math.round((stats.cancelledBookings / stats.totalBookings) * 100) : 0} suffix="%" />} icon={<TrendingUp size={22} />} color="var(--warning)" subtitle="Cancelled vs total" />
              </motion.div>

              <div className="grid grid-cols-2" style={{ gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Daily Revenue Area Chart */}
                <motion.div variants={fadeUp} className="card">
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-navy-900)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <BarChart2 size={18} color="var(--color-primary)" /> Daily Bookings & Revenue (last 14 days)
                  </h3>
                  {dailyData.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No booking data yet</p>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={dailyData}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0}   />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.substring(5)} />
                        <YAxis yAxisId="left"  tick={{ fontSize: 11 }} />
                        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v, n) => [n === 'revenue' ? `₹${v.toFixed(2)}` : v, n === 'revenue' ? 'Revenue' : 'Bookings']} />
                        <Legend />
                        <Area yAxisId="left"  type="monotone" dataKey="bookings" stroke="#10B981"  fill="none" strokeWidth={2} dot={{ r: 3 }} name="Bookings" />
                        <Area yAxisId="right" type="monotone" dataKey="revenue"  stroke="#2563EB"  fill="url(#revGrad)" strokeWidth={2} dot={{ r: 3 }} name="Revenue (₹)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </motion.div>

                {/* Status Pie */}
                <motion.div variants={fadeUp} className="card">
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-navy-900)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <PieIcon size={18} color="var(--color-primary)" /> Booking Status Distribution
                  </h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={statusPieData} cx="50%" cy="50%" outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {statusPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={v => [v, 'Bookings']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </motion.div>
              </div>

              <div className="grid grid-cols-2" style={{ gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Occupancy Bar Chart */}
                <motion.div variants={fadeUp} className="card">
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-navy-900)', marginBottom: '1.25rem' }}>
                    📍 Location Occupancy
                  </h3>
                  {occupancyData.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No occupancy data</p>
                  ) : (
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={occupancyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="total"    fill="#93C5FD" name="Total Slots"    radius={[4,4,0,0]} />
                        <Bar dataKey="occupied" fill="#2563EB" name="Occupied Slots" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </motion.div>

                {/* Vehicle Type Pie */}
                <motion.div variants={fadeUp} className="card">
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-navy-900)', marginBottom: '1.25rem' }}>
                    🚗 Vehicle Category Split
                  </h3>
                  {vehicleData.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No booking data yet</p>
                  ) : (
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie data={vehicleData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                          {vehicleData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={v => [v, 'Bookings']} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </motion.div>
              </div>

              {/* Revenue Summary Table */}
              <motion.div variants={fadeUp} className="card">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-navy-900)', marginBottom: '1rem' }}>
                  💰 Revenue Summary by Status
                </h3>
                <div className="grid grid-cols-3" style={{ gap: '1rem' }}>
                  {[
                    { label: 'Gross Revenue (All)',   value: stats?.totalRevenue || 0, color: 'var(--success)',         icon: '💰' },
                    { label: 'Confirmed Bookings',    value: stats?.confirmedBookings || 0, color: 'var(--color-primary)', icon: '✅', isCount: true },
                    { label: 'Avg Revenue / Booking', value: stats?.totalBookings > 0 ? (stats.totalRevenue / stats.totalBookings) : 0, color: '#8B5CF6', icon: '📈' },
                  ].map(({ label, value, color, icon, isCount }) => (
                    <div key={label} style={{ background: 'var(--bg-muted)', borderRadius: '12px', padding: '1.25rem', textAlign: 'center', borderLeft: `4px solid ${color}` }}>
                      <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>{icon}</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color }}>
                        {isCount ? value : `₹${Number(value).toFixed(2)}`}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default AdminReportsPage;
