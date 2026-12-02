import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { locationsApi, slotsApi } from '../../services/api';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import Modal from '../../components/common/Modal';
import {
  Grid,
  Plus,
  Edit2,
  Trash2,
  Car,
  DollarSign,
  MapPin,
  CheckCircle2,
  XCircle
} from 'lucide-react';

const AdminSlotsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLocId = searchParams.get('locationId');

  const [locations, setLocations] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState(initialLocId || '');
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal State for Add / Edit Slot
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState(null);
  const [slotFormData, setSlotFormData] = useState({
    slotNumber: '',
    vehicleType: 'CAR',
    pricePerHour: '40.00',
    active: true,
  });
  const [submitting, setSubmitting] = useState(false);

  // Load all locations for the selector
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await locationsApi.getAll({});
        setLocations(res.data);
        if (!selectedLocationId && res.data.length > 0) {
          setSelectedLocationId(res.data[0].id.toString());
        }
      } catch (e) {
        setError('Failed to fetch parking locations.');
      }
    };
    fetchLocations();
  }, []);

  // Load slots whenever selectedLocationId changes
  const fetchSlots = async () => {
    if (!selectedLocationId) return;

    try {
      setLoading(true);
      setError('');
      const res = await slotsApi.getForLocation(selectedLocationId, {});
      setSlots(res.data);
    } catch (err) {
      setError('Failed to fetch parking slots for this location.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
    if (selectedLocationId) {
      setSearchParams({ locationId: selectedLocationId });
    }
  }, [selectedLocationId]);

  const openAddSlotModal = () => {
    setEditingSlotId(null);
    setSlotFormData({
      slotNumber: '',
      vehicleType: 'CAR',
      pricePerHour: '40.00',
      active: true,
    });
    setIsModalOpen(true);
  };

  const openEditSlotModal = (slot) => {
    setEditingSlotId(slot.id);
    setSlotFormData({
      slotNumber: slot.slotNumber,
      vehicleType: slot.vehicleType,
      pricePerHour: slot.pricePerHour.toString(),
      active: slot.active,
    });
    setIsModalOpen(true);
  };

  const handleSlotSubmit = async (e) => {
    e.preventDefault();
    if (!selectedLocationId) return;

    try {
      setSubmitting(true);
      setError('');

      const payload = {
        slotNumber: slotFormData.slotNumber.trim().toUpperCase(),
        vehicleType: slotFormData.vehicleType.toUpperCase(),
        pricePerHour: parseFloat(slotFormData.pricePerHour),
        active: slotFormData.active,
      };

      if (editingSlotId) {
        await slotsApi.update(editingSlotId, payload);
        setSuccess(`Slot ${payload.slotNumber} updated successfully.`);
      } else {
        await slotsApi.add(selectedLocationId, payload);
        setSuccess(`Slot ${payload.slotNumber} added to facility.`);
      }

      setIsModalOpen(false);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving parking slot.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivateSlot = async (slotId, slotNum) => {
    if (!window.confirm(`Deactivate slot bay ${slotNum}? Existing bookings will be preserved.`)) return;

    try {
      await slotsApi.delete(slotId);
      setSuccess(`Slot ${slotNum} deactivated successfully.`);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate slot.');
    }
  };

  const selectedLocObj = locations.find((l) => l.id.toString() === selectedLocationId);

  return (
    <div className="dashboard-layout">
      <Sidebar isAdmin={true} />

      <main className="dashboard-main">
        {/* Header */}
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
              Manage Parking Slots & Bays
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Configure physical bays, hourly tariffs, and vehicle type allocations.
            </p>
          </div>

          <button onClick={openAddSlotModal} className="btn btn-primary" disabled={!selectedLocationId}>
            <Plus size={18} /> Add Slot Bay
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        {/* Location Picker Filter */}
        <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem', background: '#F8FAFC' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <label style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-navy-900)' }}>
              <MapPin size={16} style={{ display: 'inline', marginRight: '4px' }} /> Select Facility:
            </label>
            <select
              className="form-control"
              style={{ maxWidth: '400px' }}
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} ({loc.city})
                </option>
              ))}
            </select>

            {selectedLocObj && (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Total Configured: <strong>{slots.length} Slots</strong>
              </span>
            )}
          </div>
        </div>

        {/* Slots Table */}
        {loading ? (
          <LoadingSpinner message="Loading parking slots..." />
        ) : slots.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <Grid size={48} style={{ color: 'var(--text-light)', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
              No Slots Added Yet
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: '0.5rem auto 1.5rem', maxWidth: '350px' }}>
              This facility doesn't have any parking slots configured. Add the first slot bay to enable reservations.
            </p>
            <button onClick={openAddSlotModal} className="btn btn-primary">
              <Plus size={16} /> Add Slot Bay
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Slot / Bay Number</th>
                  <th>Facility</th>
                  <th>Vehicle Type</th>
                  <th>Price Per Hour</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {slots.map((slot) => (
                  <tr key={slot.id}>
                    <td>
                      <strong style={{ color: 'var(--color-navy-900)', fontSize: '1.1rem' }}>
                        {slot.slotNumber}
                      </strong>
                    </td>
                    <td>{slot.locationName}</td>
                    <td>
                      <span className="badge badge-info">{slot.vehicleType}</span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--color-primary)' }}>
                        ₹{slot.pricePerHour?.toFixed(2)}
                      </strong>
                    </td>
                    <td>
                      <span className={`badge ${slot.active ? 'badge-success' : 'badge-danger'}`}>
                        {slot.active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          onClick={() => openEditSlotModal(slot)}
                          className="btn btn-secondary btn-sm"
                          title="Edit Slot"
                          style={{ padding: '0.3rem 0.5rem' }}
                        >
                          <Edit2 size={14} />
                        </button>
                        {slot.active && (
                          <button
                            onClick={() => handleDeactivateSlot(slot.id, slot.slotNumber)}
                            className="btn btn-danger btn-sm"
                            title="Deactivate Slot"
                            style={{ padding: '0.3rem 0.5rem' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* ADD / EDIT SLOT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSlotId ? `Edit Slot Bay` : `Add Slot to ${selectedLocObj?.name || 'Facility'}`}
      >
        <form onSubmit={handleSlotSubmit}>
          <div className="form-group">
            <label className="form-label">Slot / Bay Number</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. A-01, B-04, EV-1"
              value={slotFormData.slotNumber}
              onChange={(e) => setSlotFormData({ ...slotFormData, slotNumber: e.target.value })}
              style={{ textTransform: 'uppercase' }}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Supported Vehicle Type</label>
            <select
              className="form-control"
              value={slotFormData.vehicleType}
              onChange={(e) => setSlotFormData({ ...slotFormData, vehicleType: e.target.value })}
            >
              <option value="CAR">Car</option>
              <option value="SUV">SUV</option>
              <option value="ELECTRIC">Electric (EV)</option>
              <option value="MOTORCYCLE">Motorcycle</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Hourly Tariff (₹ / Hour)</label>
            <input
              type="number"
              step="0.01"
              min="1.00"
              className="form-control"
              value={slotFormData.pricePerHour}
              onChange={(e) => setSlotFormData({ ...slotFormData, pricePerHour: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="checkbox"
              id="slotActiveCheckbox"
              checked={slotFormData.active}
              onChange={(e) => setSlotFormData({ ...slotFormData, active: e.target.checked })}
            />
            <label htmlFor="slotActiveCheckbox" style={{ fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
              Slot is active and eligible for bookings
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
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
              disabled={submitting}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              {submitting ? 'Saving...' : editingSlotId ? 'Update Slot' : 'Create Slot'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminSlotsPage;
