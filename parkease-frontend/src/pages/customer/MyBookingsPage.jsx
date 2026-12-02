import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../../services/api';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import Modal from '../../components/common/Modal';
import BookingReceipt from '../../components/common/BookingReceipt';
import toast from 'react-hot-toast';
import {
  CalendarCheck,
  MapPin,
  Clock,
  Car,
  AlertTriangle,
  Receipt,
  Search,
  Filter,
  QrCode
} from 'lucide-react';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Cancel Modal Confirmation
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBookingToCancel, setSelectedBookingToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  // Receipt Modal State
  const [viewingReceipt, setViewingReceipt] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await bookingsApi.getMyBookings();
      setBookings(res.data);
    } catch (err) {
      setError('Unable to load your bookings history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const openCancelModal = (booking) => {
    setSelectedBookingToCancel(booking);
    setCancelModalOpen(true);
  };

  const confirmCancellation = async () => {
    if (!selectedBookingToCancel) return;

    try {
      setCancelling(true);
      await bookingsApi.cancel(selectedBookingToCancel.id);
      setSuccess(`Booking ${selectedBookingToCancel.bookingReference} has been cancelled successfully.`);
      setCancelModalOpen(false);
      setSelectedBookingToCancel(null);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
      setCancelModalOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter === 'ALL') return true;
    return b.bookingStatus === statusFilter;
  });

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
            My Parking Reservations
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            View and manage all past and upcoming parking reservations.
          </p>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
            >
              {st === 'ALL' ? 'All Bookings' : st}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner message="Loading your bookings..." />
        ) : filteredBookings.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <CalendarCheck size={48} style={{ color: 'var(--text-light)', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
              No Reservations Found
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: '0.5rem auto 1.5rem', maxWidth: '350px' }}>
              No reservations found under filter "{statusFilter}".
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Booking Ref</th>
                  <th>Facility & Address</th>
                  <th>Bay / Slot</th>
                  <th>Vehicle</th>
                  <th>Schedule</th>
                  <th>Duration & Fee</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((b) => {
                  const startTime = new Date(b.startTime);
                  const isUpcoming = startTime > new Date();
                  const canCancel = b.bookingStatus === 'CONFIRMED' && isUpcoming;

                  return (
                    <tr key={b.id}>
                      <td>
                        <strong style={{ color: 'var(--color-primary)', letterSpacing: '0.04em' }}>
                          {b.bookingReference}
                        </strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                          Booked on {new Date(b.createdAt).toLocaleDateString()}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 700 }}>{b.locationName}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {b.locationAddress}, {b.locationCity}
                        </div>
                      </td>

                      <td>
                        <span style={{
                          display: 'inline-block',
                          background: 'var(--bg-muted)',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          fontWeight: 700
                        }}>
                          {b.slotNumber}
                        </span>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600 }}>{b.vehicleNumber}</div>
                        <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>{b.vehicleType}</div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600 }}>{startTime.toLocaleDateString()}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td>
                        <strong style={{ color: 'var(--color-navy-900)' }}>₹{b.totalAmount?.toFixed(2)}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {b.totalHours} hr @ ₹{b.pricePerHour}/hr
                        </div>
                      </td>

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
                            style={{ padding: '0.3rem 0.6rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                            title="View QR Code & Ticket"
                          >
                            <QrCode size={14} /> Ticket
                          </button>
                          {canCancel && (
                            <button
                              onClick={() => openCancelModal(b)}
                              className="btn btn-danger btn-sm"
                              style={{ padding: '0.3rem 0.6rem' }}
                            >
                              Cancel
                            </button>
                          )}
                          {!canCancel && b.bookingStatus !== 'CONFIRMED' && (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                              {b.bookingStatus === 'CANCELLED' ? 'Cancelled' : 'Completed'}
                            </span>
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
      </main>

      {/* CANCELLATION CONFIRMATION DIALOG */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Confirm Reservation Cancellation"
      >
        <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'var(--danger-bg)',
            color: 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <AlertTriangle size={32} />
          </div>

          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-navy-900)', marginBottom: '0.5rem' }}>
            Cancel Booking {selectedBookingToCancel?.bookingReference}?
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            Are you sure you want to cancel your slot reservation at <strong>{selectedBookingToCancel?.locationName}</strong> (Bay {selectedBookingToCancel?.slotNumber})? The reserved slot will be released back to the platform immediately.
          </p>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={() => setCancelModalOpen(false)}
              className="btn btn-secondary"
              style={{ flex: 1 }}
              disabled={cancelling}
            >
              Keep Booking
            </button>
            <button
              onClick={confirmCancellation}
              className="btn btn-danger"
              style={{ flex: 1 }}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Yes, Cancel Reservation'}
            </button>
          </div>
        </div>
      </Modal>
      {/* QR RECEIPT AND TICKET OVERLAY */}
      {viewingReceipt && (
        <BookingReceipt
          booking={viewingReceipt}
          onClose={() => setViewingReceipt(null)}
        />
      )}
    </div>
  );
};

export default MyBookingsPage;
