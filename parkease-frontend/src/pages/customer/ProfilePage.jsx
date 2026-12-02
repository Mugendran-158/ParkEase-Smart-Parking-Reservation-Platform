import React, { useState, useEffect } from 'react';
import { authApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import Modal from '../../components/common/Modal';
import {
  User,
  Phone,
  Mail,
  Car,
  Lock,
  Plus,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Edit Profile Form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Change Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  // Add Vehicle Modal
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [newVehicleNumber, setNewVehicleNumber] = useState('');
  const [newVehicleType, setNewVehicleType] = useState('CAR');
  const [vehicleLoading, setVehicleLoading] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await authApi.getMe();
      setProfile(res.data);
      setFullName(res.data.fullName);
      setPhone(res.data.phone);
    } catch (err) {
      setError('Unable to load user profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Update Profile details
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      await authApi.updateProfile({
        fullName,
        phone,
      });
      setSuccess('Profile updated successfully.');
      refreshUser();
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    }
  };

  // Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    try {
      setPwLoading(true);
      setError('');
      setSuccess('');
      await authApi.updateProfile({
        fullName,
        phone,
        currentPassword,
        newPassword,
      });
      setSuccess('Password changed securely.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Current password incorrect.');
    } finally {
      setPwLoading(false);
    }
  };

  // Add Vehicle
  const handleAddVehicle = async (e) => {
    e.preventDefault();
    if (!newVehicleNumber.trim()) return;

    try {
      setVehicleLoading(true);
      setError('');
      await authApi.addVehicle({
        vehicleNumber: newVehicleNumber.trim().toUpperCase(),
        vehicleType: newVehicleType,
      });
      setSuccess('New vehicle registered successfully.');
      setIsVehicleModalOpen(false);
      setNewVehicleNumber('');
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add vehicle.');
    } finally {
      setVehicleLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
            Profile & Vehicle Settings
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Manage your account credentials, contact information, and registered vehicles.
          </p>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        {loading ? (
          <LoadingSpinner message="Loading profile..." />
        ) : (
          <div className="grid grid-cols-2" style={{ alignItems: 'start' }}>
            {/* Left Column: Personal Info & Vehicles */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Account Details Card */}
              <div className="card">
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-navy-900)', marginBottom: '1.25rem' }}>
                  Account Information
                </h3>
                <form onSubmit={handleUpdateProfile}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address (Read-only)</label>
                    <input
                      type="email"
                      className="form-control"
                      value={profile?.email || ''}
                      disabled
                      style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      className="form-control"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Save Profile Changes
                  </button>
                </form>
              </div>

              {/* Registered Vehicles Card */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
                    My Vehicles
                  </h3>
                  <button
                    onClick={() => setIsVehicleModalOpen(true)}
                    className="btn btn-secondary btn-sm"
                  >
                    <Plus size={16} /> Add Vehicle
                  </button>
                </div>

                {!profile?.vehicles || profile.vehicles.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No vehicles registered yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {profile.vehicles.map((v) => (
                      <div
                        key={v.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.85rem 1rem',
                          background: 'var(--bg-muted)',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border-color)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Car size={20} color="var(--color-primary)" />
                          <div>
                            <strong style={{ fontSize: '0.95rem', color: 'var(--color-navy-900)' }}>
                              {v.vehicleNumber}
                            </strong>
                            <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                              {v.vehicleType}
                            </div>
                          </div>
                        </div>
                        <span className="badge badge-success">Registered</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Security & Password */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <ShieldCheck size={22} color="var(--color-primary)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
                  Security & Password
                </h3>
              </div>

              <form onSubmit={handleChangePassword}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={pwLoading}
                  className="btn btn-secondary"
                  style={{ width: '100%', borderColor: 'var(--border-color)' }}
                >
                  {pwLoading ? 'Updating Password...' : 'Change Password'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* ADD VEHICLE MODAL */}
      <Modal
        isOpen={isVehicleModalOpen}
        onClose={() => setIsVehicleModalOpen(false)}
        title="Register New Vehicle"
      >
        <form onSubmit={handleAddVehicle}>
          <div className="form-group">
            <label className="form-label">Vehicle Registration Number</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. DL-01-AB-1234"
              value={newVehicleNumber}
              onChange={(e) => setNewVehicleNumber(e.target.value)}
              style={{ textTransform: 'uppercase' }}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Vehicle Type</label>
            <select
              className="form-control"
              value={newVehicleType}
              onChange={(e) => setNewVehicleType(e.target.value)}
            >
              <option value="CAR">Car</option>
              <option value="SUV">SUV</option>
              <option value="ELECTRIC">Electric (EV)</option>
              <option value="MOTORCYCLE">Motorcycle</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setIsVehicleModalOpen(false)}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={vehicleLoading}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              {vehicleLoading ? 'Registering...' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProfilePage;
