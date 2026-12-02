import React, { useState, useEffect } from 'react';
import { bookingsApi, locationsApi } from '../../services/api';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';
import {
  CalendarCheck,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Car,
  User,
  MapPin,
  QrCode,
  ShieldCheck,
  CheckCheck
} from 'lucide-react';

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [locationId, setLocationId] = useState('');

  // QR Code Scanner / Verification Modal
  const [scannerModalOpen, setScannerModalOpen] = useState(false);
  const [scannedRef, setScannedRef] = useState('');
  const [verifiedBooking, setVerifiedBooking] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState(null);

  const fetchLocations = async () => {
    try {
      const res = await locationsApi.getAll({});
      setLocations(res.data);
    } catch (e) {
      // ignore
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        search: search || undefined,
        status: status || undefined,
        locationId: locationId || undefined,
      };
      const res = await bookingsApi.getAllAdmin(params);
      setBookings(res.data);
    } catch (err) {
      setError('Failed to load system bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
    fetchBookings();
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchBookings();
  };

  const handleVerifyBooking = async (e) => {
    if (e) e.preventDefault();
    let refToSearch = scannedRef.trim();
    if (!refToSearch) return;

    // Check if input is a raw JSON payload from scanned QR code
    try {
      const parsed = JSON.parse(refToSearch);
      if (parsed.ref) refToSearch = parsed.ref;
    } catch (err) {
      // Not JSON, treat as raw ref
    }

    try {
      setVerifying(true);
      setVerifyMsg(null);
      setVerifiedBooking(null);

      const res = await bookingsApi.getAllAdmin({ search: refToSearch });
      const found = res.data?.find(b => b.bookingReference.toUpperCase() === refToSearch.toUpperCase());
      
      if (found) {
        setVerifiedBooking(found);
        if (found.bookingStatus === 'CONFIRMED') {
          setVerifyMsg({ type: 'success', text: `VALID PASS: ${found.customerName} - Bay ${found.slotNumber} (${found.locationName})` });
          toast.success('Valid Parking Reservation Found!');
        } else if (found.bookingStatus === 'CANCELLED') {
          setVerifyMsg({ type: 'error', text: 'INVALID / CANCELLED PASS: This booking was cancelled.' });
          toast.error('Booking has been cancelled.');
        } else {
          setVerifyMsg({ type: 'warning', text: `Booking is already marked ${found.bookingStatus}` });
        }
      } else {
        setVerifyMsg({ type: 'error', text: `No booking found with reference "${refToSearch}".` });
        toast.error('Booking reference not found in database.');
      }
    } catch (err) {
      setVerifyMsg({ type: 'error', text: 'Failed to verify booking reference.' });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar isAdmin={true} />

      <main className="dashboard-main">
        {/* Header */}
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
              System-Wide Reservations
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Inspect, filter, and audit all customer parking reservations across facilities.
            </p>
          </div>
          <button
            onClick={() => {
              setScannerModalOpen(true);
              setScannedRef('');
              setVerifiedBooking(null);
              setVerifyMsg(null);
            }}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <QrCode size={18} /> Verify / Scan QR Ticket
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        {/* Filters Bar */}
        <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
          <form onSubmit={handleFilterSubmit} style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            alignItems: 'end'
          }}>
            <div>
              <label className="form-label">
                <Search size={14} style={{ display: 'inline', marginRight: '4px' }} /> Search Reference / Customer
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="BK-Ref, Name, Email, Vehicle"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">
                <Filter size={14} style={{ display: 'inline', marginRight: '4px' }} /> Booking Status
              </label>
              <select
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>

            <div>
              <label className="form-label">
                <MapPin size={14} style={{ display: 'inline', marginRight: '4px' }} /> Facility
              </label>
              <select
                className="form-control"
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
              >
                <option value="">All Facilities</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>{l.name} ({l.city})</option>
                ))}
              </select>
            </div>

            <div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '42px' }}>
                Filter Bookings
              </button>
            </div>
          </form>
        </div>

        {/* Bookings Table */}
        {loading ? (
          <LoadingSpinner message="Querying platform bookings..." />
        ) : bookings.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <CalendarCheck size={48} style={{ color: 'var(--text-light)', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
              No Reservations Found
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: '0.5rem auto 1.5rem', maxWidth: '350px' }}>
              No bookings matched your search parameters. Try adjusting the filter criteria.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Facility & Bay</th>
                  <th>Vehicle</th>
                  <th>Reservation Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong style={{ color: 'var(--color-primary)' }}>{b.bookingReference}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(b.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>{b.customerEmail}</div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600 }}>{b.locationName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Bay {b.slotNumber} • {b.locationCity}
                      </div>
                    </td>

                    <td>
                      <div><strong>{b.vehicleNumber}</strong></div>
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>{b.vehicleType}</div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600 }}>{new Date(b.startTime).toLocaleDateString()}</div>
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                        {new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({b.totalHours} hrs)
                      </div>
                    </td>

                    <td>
                      <strong style={{ color: 'var(--color-navy-900)' }}>₹{b.totalAmount?.toFixed(2)}</strong>
                    </td>

                    <td>
                      <span className={`badge ${
                        b.bookingStatus === 'CONFIRMED' ? 'badge-success' :
                        b.bookingStatus === 'COMPLETED' ? 'badge-info' : 'badge-danger'
                      }`}>
                        {b.bookingStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* QR SCAN & VERIFY OPERATOR MODAL */}
      <Modal
        isOpen={scannerModalOpen}
        onClose={() => setScannerModalOpen(false)}
        title="Operator Pass & QR Code Verification"
      >
        <div style={{ padding: '0.5rem 0' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
            Scan the customer's QR code using a handheld barcode reader, or manually paste the Booking Reference or raw QR JSON payload.
          </p>

          <form onSubmit={handleVerifyBooking} style={{ marginBottom: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Booking Reference or QR Payload</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. BK-08E00241 or paste scanned text"
                  value={scannedRef}
                  onChange={(e) => setScannedRef(e.target.value)}
                  autoFocus
                  required
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={verifying}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {verifying ? 'Verifying...' : 'Verify Pass'}
                </button>
              </div>
            </div>
          </form>

          {verifyMsg && (
            <Alert
              type={verifyMsg.type}
              message={verifyMsg.text}
              onClose={() => setVerifyMsg(null)}
            />
          )}

          {verifiedBooking && (
            <div style={{
              background: 'var(--bg-muted)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
              marginTop: '1rem',
              fontSize: '0.875rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <strong style={{ fontSize: '1rem', color: 'var(--color-primary)' }}>{verifiedBooking.bookingReference}</strong>
                <span className={`badge ${
                  verifiedBooking.bookingStatus === 'CONFIRMED' ? 'badge-success' :
                  verifiedBooking.bookingStatus === 'COMPLETED' ? 'badge-info' : 'badge-danger'
                }`}>
                  {verifiedBooking.bookingStatus}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Customer:</span> <strong>{verifiedBooking.customerName}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Contact:</span> <strong>{verifiedBooking.customerPhone || verifiedBooking.customerEmail}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Facility:</span> <strong>{verifiedBooking.locationName}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Assigned Bay:</span> <strong style={{ color: 'var(--color-primary)' }}>{verifiedBooking.slotNumber} ({verifiedBooking.vehicleType})</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Vehicle Reg:</span> <strong>{verifiedBooking.vehicleNumber}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Amount Paid:</span> <strong>₹{verifiedBooking.totalAmount?.toFixed(2)}</strong></div>
              </div>
              <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Schedule: {new Date(verifiedBooking.startTime).toLocaleString()} to {new Date(verifiedBooking.endTime).toLocaleString()}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default AdminBookingsPage;
