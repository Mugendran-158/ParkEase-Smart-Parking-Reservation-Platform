import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle,
  MapPin,
  Clock,
  Car,
  CreditCard,
  Download,
  Printer,
  X
} from 'lucide-react';

/**
 * BookingReceipt
 * Props:
 *   booking  – BookingResponse object from backend
 *   onClose  – callback to close the receipt
 */
const BookingReceipt = ({ booking, onClose }) => {
  const printRef = useRef(null);

  if (!booking) return null;

  // Build QR payload
  const qrData = JSON.stringify({
    ref: booking.bookingReference,
    slot: booking.slotNumber,
    location: booking.locationName,
    vehicle: booking.vehicleNumber,
    from: booking.startTime,
    to: booking.endTime,
    amount: booking.totalAmount,
    status: booking.bookingStatus,
  });

  const formatDT = (dt) => {
    if (!dt) return '—';
    return dt.replace('T', ' ').substring(0, 16);
  };

  const handlePrint = () => {
    const el = printRef.current;
    if (!el) return;
    const clone = el.cloneNode(true);
    const win = window.open('', '_blank');
    win.document.write(`
      <html>
        <head>
          <title>ParkEase Receipt – ${booking.bookingReference}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Segoe UI', sans-serif; padding: 32px; color: #0f172a; background: #fff; }
            .receipt-wrapper { max-width: 480px; margin: auto; border: 2px solid #e2e8f0; border-radius: 16px; padding: 32px; }
            .receipt-title { font-size: 1.4rem; font-weight: 800; color: #2563eb; margin-bottom: 4px; }
            .receipt-ref { font-size: 0.85rem; color: #64748b; margin-bottom: 20px; }
            .row { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.875rem; }
            .row span:first-child { color: #64748b; }
            .row strong { color: #0f172a; }
            .total { font-size: 1.1rem; font-weight: 800; color: #10b981; }
            .qr-box { text-align: center; margin: 24px 0 12px; }
            .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 700; background: #d1fae5; color: #065f46; }
            .footer-note { font-size: 0.75rem; color: #94a3b8; text-align: center; margin-top: 16px; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>${clone.innerHTML}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  const handleDownloadSVG = () => {
    const svgEl = printRef.current?.querySelector('svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ParkEase-QR-${booking.bookingReference}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)',
      zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem', overflowY: 'auto'
    }}>
      <div style={{
        background: '#fff', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        maxWidth: '520px', width: '100%', padding: '2rem', position: 'relative'
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '1rem', right: '1rem',
            background: 'var(--bg-muted)', border: 'none', cursor: 'pointer',
            borderRadius: '50%', width: '32px', height: '32px',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
          title="Close"
        >
          <X size={16} />
        </button>

        {/* Success Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%',
            background: '#d1fae5', color: '#065f46',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 0.75rem'
          }}>
            <CheckCircle size={30} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>Booking Confirmed!</h2>
          <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Your parking slot has been reserved
          </p>
        </div>

        {/* Printable Area */}
        <div ref={printRef} className="receipt-wrapper" style={{ border: '2px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem' }}>
          {/* Receipt Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#2563eb' }} className="receipt-title">ParkEase</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }} className="receipt-ref">
                Booking Ref: <strong style={{ letterSpacing: '0.08em', color: '#0f172a' }}>{booking.bookingReference}</strong>
              </div>
            </div>
            <span className="badge" style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: '#d1fae5', color: '#065f46' }}>
              {booking.bookingStatus}
            </span>
          </div>

          {/* Details Rows */}
          {[
            { label: 'Location', value: booking.locationName, icon: <MapPin size={13} /> },
            { label: 'Slot', value: `${booking.slotNumber} (${booking.vehicleType})`, icon: <Car size={13} /> },
            { label: 'Vehicle No.', value: booking.vehicleNumber },
            { label: 'Entry', value: formatDT(booking.startTime), icon: <Clock size={13} /> },
            { label: 'Exit', value: formatDT(booking.endTime), icon: <Clock size={13} /> },
            { label: 'Duration', value: `${booking.totalHours} hour(s)` },
            { label: 'Payment Method', value: booking.paymentMethod || '—', icon: <CreditCard size={13} /> },
          ].map(({ label, value, icon }) => (
            <div key={label} className="row" style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.875rem' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                {icon}{label}
              </span>
              <strong style={{ color: '#0f172a' }}>{value}</strong>
            </div>
          ))}

          {/* Total */}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 6px', borderTop: '2px solid #2563eb', marginTop: '8px' }}>
            <span style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Total Paid (Demo)</span>
            <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981' }}>
              ₹{Number(booking.totalAmount || 0).toFixed(2)}
            </span>
          </div>

          {/* QR Code */}
          <div style={{ textAlign: 'center', margin: '1.25rem 0 0.5rem' }} className="qr-box">
            <QRCodeSVG
              value={qrData}
              size={150}
              bgColor="#ffffff"
              fgColor="#0B132B"
              level="H"
              includeMargin={true}
            />
            <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '6px' }} className="footer-note">
              Scan at parking entrance for verification
            </p>
          </div>

          <p style={{ fontSize: '0.72rem', color: '#94a3b8', textAlign: 'center', marginTop: '8px' }} className="footer-note">
            This is a simulated payment for demo purposes. No real charges were made.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
          <button
            onClick={handlePrint}
            className="btn btn-secondary"
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
          >
            <Printer size={16} /> Print Receipt
          </button>
          <button
            onClick={handleDownloadSVG}
            className="btn btn-secondary"
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
          >
            <Download size={16} /> Download QR
          </button>
          <button
            onClick={onClose}
            className="btn btn-primary"
            style={{ flex: 1 }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingReceipt;
