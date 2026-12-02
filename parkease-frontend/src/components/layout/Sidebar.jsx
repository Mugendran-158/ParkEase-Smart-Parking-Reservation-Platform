import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  MapPin,
  Grid,
  CalendarCheck,
  Users,
  User,
  LogOut,
  Search,
  ExternalLink,
  QrCode
} from 'lucide-react';

const Sidebar = ({ isAdmin = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const customerLinks = [
    { to: '/customer/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { to: '/find-parking', label: 'Find Parking', icon: <Search size={18} /> },
    { to: '/customer/bookings', label: 'My Bookings', icon: <CalendarCheck size={18} /> },
    { to: '/customer/profile', label: 'Profile & Vehicles', icon: <User size={18} /> },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { to: '/admin/locations', label: 'Locations', icon: <MapPin size={18} /> },
    { to: '/admin/slots', label: 'Parking Slots', icon: <Grid size={18} /> },
    { to: '/admin/bookings', label: 'All Reservations', icon: <CalendarCheck size={18} /> },
    { to: '/operator/dashboard', label: 'Gate Terminal', icon: <QrCode size={18} /> },
    { to: '/admin/customers', label: 'Customers', icon: <Users size={18} /> },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: <ExternalLink size={18} /> },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  return (
    <aside className="dashboard-sidebar">
      {/* Sidebar Header */}
      <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div className="brand-badge" style={{ background: 'var(--color-primary)' }}>P</div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
            ParkEase
          </span>
          {isAdmin && (
            <span style={{
              fontSize: '0.65rem',
              fontWeight: 700,
              background: 'rgba(239, 68, 68, 0.2)',
              color: '#F87171',
              padding: '0.15rem 0.4rem',
              borderRadius: '4px',
              textTransform: 'uppercase',
              marginLeft: 'auto'
            }}>
              Admin
            </span>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav style={{ padding: '1.25rem 0.85rem', flex: 1 }}>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  color: isActive ? '#FFFFFF' : '#94A3B8',
                  background: isActive ? 'var(--color-primary)' : 'transparent',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.9rem',
                  transition: 'all 0.15s ease',
                  textDecoration: 'none'
                })}
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            </li>
          ))}
          
          <li style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <NavLink
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                color: '#94A3B8',
                fontWeight: 500,
                fontSize: '0.9rem',
                textDecoration: 'none'
              }}
            >
              <ExternalLink size={18} />
              <span>Visit Public Site</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* User Info & Logout Footer */}
      <div style={{
        padding: '1.25rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        background: 'rgba(0, 0, 0, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ overflow: 'hidden' }}>
          <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {user?.fullName || 'User'}
          </p>
          <p style={{ fontSize: '0.75rem', color: '#94A3B8', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {user?.email}
          </p>
        </div>
        <button
          onClick={handleLogout}
          title="Sign Out"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#EF4444',
            padding: '0.4rem',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
