import React, { useState, useEffect } from 'react';
import { locationsApi } from '../../services/api';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import Modal from '../../components/common/Modal';
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  XCircle,
  Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminLocationsPage = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    description: '',
    contactNumber: '',
    facilities: '',
    active: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await locationsApi.getAll({ search: searchTerm || undefined });
      setLocations(res.data);
    } catch (err) {
      setError('Failed to fetch parking locations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLocations();
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      name: '',
      address: '',
      city: '',
      description: '',
      contactNumber: '',
      facilities: 'CCTV, 24/7 Security, EV Fast Charging, Covered Bay',
      active: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (loc) => {
    setEditingId(loc.id);
    setFormData({
      name: loc.name,
      address: loc.address,
      city: loc.city,
      description: loc.description || '',
      contactNumber: loc.contactNumber || '',
      facilities: loc.facilities || '',
      active: loc.active,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');

      if (editingId) {
        await locationsApi.update(editingId, formData);
        setSuccess('Parking location updated successfully.');
      } else {
        await locationsApi.create(formData);
        setSuccess('New parking location created successfully.');
      }

      setIsModalOpen(false);
      fetchLocations();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving location.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate "${name}"? Active bookings will remain intact, but new reservations will be disabled.`)) return;

    try {
      await locationsApi.delete(id);
      setSuccess(`Location "${name}" deactivated successfully.`);
      fetchLocations();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate location.');
    }
  };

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
              Manage Parking Locations
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Add, update, or deactivate smart parking facilities across cities.
            </p>
          </div>

          <button onClick={openCreateModal} className="btn btn-primary">
            <Plus size={18} /> Add Parking Location
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        {/* Search Bar */}
        <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }} />
              <input
                type="text"
                className="form-control"
                placeholder="Search by facility name, address, or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '38px' }}
              />
            </div>
            <button type="submit" className="btn btn-secondary">
              Search
            </button>
          </form>
        </div>

        {/* Locations Table */}
        {loading ? (
          <LoadingSpinner message="Loading parking locations..." />
        ) : locations.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>No parking locations found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Facility Name</th>
                  <th>City</th>
                  <th>Address & Contact</th>
                  <th>Total Slots</th>
                  <th>Facilities</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {locations.map((loc) => (
                  <tr key={loc.id}>
                    <td>
                      <strong style={{ color: 'var(--color-navy-900)', fontSize: '0.95rem' }}>
                        {loc.name}
                      </strong>
                    </td>
                    <td>
                      <span className="badge badge-info">{loc.city}</span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.875rem' }}>{loc.address}</div>
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                        {loc.contactNumber || 'No contact provided'}
                      </div>
                    </td>
                    <td>
                      <Link
                        to={`/admin/slots?locationId=${loc.id}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          color: 'var(--color-primary)',
                          fontWeight: 700
                        }}
                      >
                        {loc.totalSlots} Bays <Eye size={14} />
                      </Link>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '220px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={loc.facilities}>
                        {loc.facilities || 'N/A'}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${loc.active ? 'badge-success' : 'badge-danger'}`}>
                        {loc.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          onClick={() => openEditModal(loc)}
                          className="btn btn-secondary btn-sm"
                          title="Edit Location"
                          style={{ padding: '0.3rem 0.5rem' }}
                        >
                          <Edit2 size={14} />
                        </button>
                        {loc.active && (
                          <button
                            onClick={() => handleDeactivate(loc.id, loc.name)}
                            className="btn btn-danger btn-sm"
                            title="Deactivate Location"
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

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Parking Facility' : 'Add New Parking Facility'}
        maxWidth="600px"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Facility Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Metro Center Parking Plaza"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Bengaluru"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input
                type="text"
                className="form-control"
                placeholder="+91 98765 43210"
                value={formData.contactNumber}
                onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Complete Address</label>
            <input
              type="text"
              className="form-control"
              placeholder="Street, Landmark, Sector"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="Describe facility amenities, security, elevator connectivity, etc."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Amenities / Facilities (Comma-separated)</label>
            <input
              type="text"
              className="form-control"
              placeholder="CCTV, 24/7 Security, EV Fast Charging, Elevators"
              value={formData.facilities}
              onChange={(e) => setFormData({ ...formData, facilities: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="checkbox"
              id="activeCheckbox"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
            />
            <label htmlFor="activeCheckbox" style={{ fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
              Facility is active and accepting bookings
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
              {submitting ? 'Saving...' : editingId ? 'Update Location' : 'Create Location'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminLocationsPage;
