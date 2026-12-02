import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import {
  Users,
  Search,
  CheckCircle2,
  XCircle,
  Car,
  Mail,
  Phone,
  Calendar
} from 'lucide-react';

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getCustomers({ search: search || undefined });
      setCustomers(res.data);
    } catch (err) {
      setError('Failed to fetch registered customers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCustomers();
  };

  const handleToggleStatus = async (customer) => {
    const newStatus = !customer.active;
    const action = newStatus ? 'activate' : 'deactivate';

    if (!window.confirm(`Are you sure you want to ${action} account for ${customer.fullName}?`)) return;

    try {
      await adminApi.updateCustomerStatus(customer.id, newStatus);
      setSuccess(`Account for ${customer.fullName} has been ${action}d.`);
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} customer.`);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar isAdmin={true} />

      <main className="dashboard-main">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
            Registered Customers
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            View verified driver accounts, registered vehicles, and manage account authorization status.
          </p>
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
                placeholder="Search by customer name, email address, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '38px' }}
              />
            </div>
            <button type="submit" className="btn btn-secondary">
              Search
            </button>
          </form>
        </div>

        {/* Customer Table */}
        {loading ? (
          <LoadingSpinner message="Loading customer directory..." />
        ) : customers.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <Users size={48} style={{ color: 'var(--text-light)', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
              No Customers Found
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: '0.5rem auto 1.5rem' }}>
              No customer records matched your query.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Contact Info</th>
                  <th>Registered Vehicles</th>
                  <th>Joined Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong style={{ color: 'var(--color-navy-900)', fontSize: '0.95rem' }}>
                        {c.fullName}
                      </strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID #{c.id}</div>
                    </td>

                    <td>
                      <div style={{ fontSize: '0.85rem' }}>{c.email}</div>
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>{c.phone}</div>
                    </td>

                    <td>
                      {!c.vehicles || c.vehicles.length === 0 ? (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No vehicles</span>
                      ) : (
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          {c.vehicles.map((v) => (
                            <span
                              key={v.id}
                              style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                background: 'var(--bg-muted)',
                                padding: '0.2rem 0.45rem',
                                borderRadius: '4px',
                                border: '1px solid var(--border-color)'
                              }}
                            >
                              {v.vehicleNumber} ({v.vehicleType})
                            </span>
                          ))}
                        </div>
                      )}
                    </td>

                    <td>
                      <div style={{ fontSize: '0.85rem' }}>
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>

                    <td>
                      <span className={`badge ${c.active ? 'badge-success' : 'badge-danger'}`}>
                        {c.active ? 'Active' : 'Suspended'}
                      </span>
                    </td>

                    <td>
                      <button
                        onClick={() => handleToggleStatus(c)}
                        className={`btn btn-sm ${c.active ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ padding: '0.3rem 0.75rem' }}
                      >
                        {c.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminCustomersPage;
