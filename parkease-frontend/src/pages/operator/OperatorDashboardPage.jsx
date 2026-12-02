import React, { useState, useEffect } from 'react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { operatorApi } from '../../services/api';
import { 
  ShieldCheck, 
  QrCode, 
  Search, 
  LogIn, 
  LogOut, 
  Car, 
  Clock, 
  MapPin, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw, 
  User, 
  Calendar,
  AlertTriangle
} from 'lucide-react';

const OperatorDashboardPage = () => {
  const [searchRef, setSearchRef] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [scannedBooking, setScannedBooking] = useState(null);
  const [verifyError, setVerifyError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [isActionLoading, setIsActionLoading] = useState(false);

  const [activeVehicles, setActiveVehicles] = useState([]);
  const [isLoadingActive, setIsLoadingActive] = useState(false);

  // Load currently parked vehicles
  const loadActiveVehicles = async () => {
    setIsLoadingActive(true);
    try {
      const res = await operatorApi.getActiveVehicles();
      setActiveVehicles(res.data || []);
    } catch (err) {
      console.error('Failed to load active vehicles', err);
    } finally {
      setIsLoadingActive(false);
    }
  };

  useEffect(() => {
    loadActiveVehicles();
    const interval = setInterval(loadActiveVehicles, 15000); // Polling every 15s
    return () => clearInterval(interval);
  }, []);

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (!searchRef.trim()) return;

    setIsVerifying(true);
    setVerifyError('');
    setActionSuccess('');
    setScannedBooking(null);

    try {
      const res = await operatorApi.verify(searchRef.trim());
      setScannedBooking(res.data);
    } catch (err) {
      setVerifyError(err.response?.data?.message || 'Booking reference not found or invalid QR code.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleConfirmEntry = async () => {
    if (!scannedBooking) return;
    setIsActionLoading(true);
    setActionSuccess('');
    setVerifyError('');

    try {
      const res = await operatorApi.confirmEntry(scannedBooking.bookingReference);
      setActionSuccess(res.data?.message || 'Vehicle entry verified successfully!');
      // Re-fetch booking and active vehicles
      const updated = await operatorApi.verify(scannedBooking.bookingReference);
      setScannedBooking(updated.data);
      loadActiveVehicles();
    } catch (err) {
      setVerifyError(err.response?.data?.message || 'Failed to confirm entry.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmExit = async (ref = null) => {
    const targetRef = ref || scannedBooking?.bookingReference;
    if (!targetRef) return;

    setIsActionLoading(true);
    setActionSuccess('');
    setVerifyError('');

    try {
      const res = await operatorApi.confirmExit(targetRef);
      setActionSuccess(res.data?.message || 'Vehicle exit confirmed! Slot marked available.');
      if (scannedBooking && scannedBooking.bookingReference === targetRef) {
        const updated = await operatorApi.verify(targetRef);
        setScannedBooking(updated.data);
      }
      loadActiveVehicles();
    } catch (err) {
      setVerifyError(err.response?.data?.message || 'Failed to confirm exit.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const formatDateTime = (dtStr) => {
    if (!dtStr) return 'N/A';
    const d = new Date(dtStr);
    return isNaN(d.getTime()) ? dtStr : d.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-main)', color: 'var(--text-main)' }}>
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b gap-4" style={{ borderColor: 'var(--border-color)' }}>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold tracking-wider uppercase mb-2" style={{ background: 'var(--color-primary-light)', borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}>
              <ShieldCheck className="w-3.5 h-3.5" /> Security & Gate Terminal
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3" style={{ color: 'var(--text-main)' }}>
              Operator Barrier Console
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Verify QR tickets, grant physical vehicle entry, and record checkout departures in real-time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadActiveVehicles}
              disabled={isLoadingActive}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all cursor-pointer shadow-sm disabled:opacity-50"
              style={{ background: 'var(--bg-muted)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }}
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingActive ? 'animate-spin' : ''}`} style={{ color: 'var(--color-primary)' }} />
              Refresh Bay Data
            </button>
            <div className="px-4 py-2 rounded-lg border text-center" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <span className="text-xs block uppercase font-mono" style={{ color: 'var(--text-muted)' }}>Parked Inside</span>
              <span className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>{activeVehicles.length} vehicles</span>
            </div>
          </div>
        </div>

        {/* Action Alerts */}
        {actionSuccess && (
          <div className="mt-6 p-4 rounded-xl border flex items-center gap-3 shadow-lg" style={{ background: 'var(--success-bg)', borderColor: 'var(--success)', color: 'var(--success)' }}>
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <p className="font-medium text-sm">{actionSuccess}</p>
          </div>
        )}

        {verifyError && (
          <div className="mt-6 p-4 rounded-xl border flex items-center gap-3 shadow-lg" style={{ background: 'var(--danger-bg)', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="font-medium text-sm">{verifyError}</p>
          </div>
        )}

        {/* Main Grid: Left Scanner / Verifier, Right Active List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Left Column: QR / Reference Lookup & Action */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border p-6 shadow-xl backdrop-blur-md" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl border flex items-center justify-center" style={{ background: 'var(--color-primary-light)', borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}>
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold" style={{ color: 'var(--text-main)' }}>Scan or Enter Ticket</h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Enter QR Reference code (e.g. BK-20261130-XXXX)</p>
                </div>
              </div>

              <form onSubmit={handleVerify} className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    value={searchRef}
                    onChange={(e) => setSearchRef(e.target.value)}
                    placeholder="Enter Booking Reference..."
                    className="w-full border rounded-xl px-4 py-3 text-sm placeholder-slate-400 focus:outline-none uppercase font-mono tracking-wider"
                    style={{ background: 'var(--bg-muted)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }}
                  />
                  <button
                    type="submit"
                    disabled={isVerifying || !searchRef.trim()}
                    className="btn btn-primary btn-sm absolute right-2 top-2 bottom-2 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                  >
                    {isVerifying ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Search className="w-3.5 h-3.5" />
                    )}
                    Verify
                  </button>
                </div>
              </form>

              {/* Scanned Details Card */}
              {scannedBooking && (
                <div className="mt-6 pt-6 border-t space-y-4" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono px-2.5 py-1 rounded border font-bold" style={{ background: 'var(--bg-muted)', borderColor: 'var(--border-color)', color: 'var(--color-primary)' }}>
                      {scannedBooking.bookingReference}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                        scannedBooking.bookingStatus === 'CONFIRMED'
                          ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30'
                          : scannedBooking.bookingStatus === 'COMPLETED'
                          ? 'bg-blue-500/10 text-blue-500 border border-blue-500/30'
                          : 'bg-rose-500/10 text-rose-500 border border-rose-500/30'
                      }`}
                    >
                      {scannedBooking.bookingStatus}
                    </span>
                  </div>

                  <div className="space-y-3 p-4 rounded-xl border text-sm" style={{ background: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} /> Location
                      </span>
                      <span className="font-medium" style={{ color: 'var(--text-main)' }}>{scannedBooking.locationName}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <Car className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} /> Bay / Slot
                      </span>
                      <span className="font-bold font-mono px-2 py-0.5 rounded border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--color-primary)' }}>
                        {scannedBooking.slotNumber}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <Car className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} /> Vehicle No.
                      </span>
                      <span className="font-mono font-semibold" style={{ color: 'var(--text-main)' }}>{scannedBooking.vehicleNumber}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <User className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} /> Customer
                      </span>
                      <span style={{ color: 'var(--text-main)' }}>{scannedBooking.userName || 'Registered Guest'}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <Clock className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} /> Reserved Window
                      </span>
                      <span className="text-xs" style={{ color: 'var(--text-main)' }}>
                        {formatDateTime(scannedBooking.startTime)} - {formatDateTime(scannedBooking.endTime)}
                      </span>
                    </div>

                    {scannedBooking.entryTime && (
                      <div className="flex items-center justify-between pt-1 border-t" style={{ borderColor: 'var(--border-color)', color: 'var(--success)' }}>
                        <span className="flex items-center gap-2 text-xs">
                          <LogIn className="w-3.5 h-3.5" /> Barrier Entry
                        </span>
                        <span className="text-xs font-mono font-bold">
                          {formatDateTime(scannedBooking.entryTime)}
                        </span>
                      </div>
                    )}

                    {scannedBooking.exitTime && (
                      <div className="flex items-center justify-between" style={{ color: 'var(--info)' }}>
                        <span className="flex items-center gap-2 text-xs">
                          <LogOut className="w-3.5 h-3.5" /> Barrier Exit
                        </span>
                        <span className="text-xs font-mono font-bold">
                          {formatDateTime(scannedBooking.exitTime)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Barrier Controls */}
                  <div className="pt-2 grid grid-cols-2 gap-3">
                    <button
                      onClick={handleConfirmEntry}
                      disabled={
                        isActionLoading ||
                        scannedBooking.entryTime != null ||
                        scannedBooking.bookingStatus !== 'CONFIRMED'
                      }
                      className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      {scannedBooking.entryTime ? 'Checked In' : 'Confirm Entry'}
                    </button>

                    <button
                      onClick={() => handleConfirmExit()}
                      disabled={
                        isActionLoading ||
                        !scannedBooking.entryTime ||
                        scannedBooking.exitTime != null ||
                        scannedBooking.bookingStatus === 'COMPLETED'
                      }
                      className="w-full py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      {scannedBooking.exitTime ? 'Checked Out' : 'Confirm Exit'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Currently Parked Vehicles Table */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border p-6 shadow-xl backdrop-blur-md" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl border flex items-center justify-center" style={{ background: 'var(--success-bg)', borderColor: 'var(--success)', color: 'var(--success)' }}>
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: 'var(--text-main)' }}>Active Parked Vehicles</h2>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Vehicles verified at barrier currently occupying slots</p>
                  </div>
                </div>
                <span className="text-xs font-mono border px-3 py-1 rounded-full font-bold" style={{ background: 'var(--bg-muted)', borderColor: 'var(--border-color)', color: 'var(--success)' }}>
                  {activeVehicles.length} active
                </span>
              </div>

              {activeVehicles.length === 0 ? (
                <div className="text-center py-12 px-4 rounded-xl border border-dashed" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-muted)' }}>
                  <Car className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-main)' }}>No Vehicles Currently Inside</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    Vehicles will appear here once entry is verified at the gate barrier.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b text-xs font-mono uppercase tracking-wider" style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}>
                        <th className="pb-3 font-semibold">Reference</th>
                        <th className="pb-3 font-semibold">Vehicle</th>
                        <th className="pb-3 font-semibold">Slot / Bay</th>
                        <th className="pb-3 font-semibold">Location</th>
                        <th className="pb-3 font-semibold">Checked In</th>
                        <th className="pb-3 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                      {activeVehicles.map((item) => (
                        <tr key={item.id} className="hover:opacity-90 transition-opacity">
                          <td className="py-3 font-mono text-xs font-bold" style={{ color: 'var(--color-primary)' }}>
                            {item.bookingReference}
                          </td>
                          <td className="py-3 font-semibold" style={{ color: 'var(--text-main)' }}>
                            {item.vehicleNumber}
                          </td>
                          <td className="py-3">
                            <span className="font-mono text-xs px-2 py-0.5 rounded font-bold border" style={{ background: 'var(--bg-muted)', borderColor: 'var(--border-color)', color: 'var(--color-primary)' }}>
                              {item.slotNumber}
                            </span>
                          </td>
                          <td className="py-3 text-xs" style={{ color: 'var(--text-main)' }}>
                            {item.locationName}
                          </td>
                          <td className="py-3 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                            {formatDateTime(item.entryTime)}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => handleConfirmExit(item.bookingReference)}
                              disabled={isActionLoading}
                              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <LogOut className="w-3 h-3" />
                              Exit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OperatorDashboardPage;