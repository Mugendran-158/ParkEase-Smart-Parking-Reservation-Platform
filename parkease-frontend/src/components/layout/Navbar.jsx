import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { notificationsApi } from '../../services/api';
import {
  Compass, LogOut, ShieldCheck, User as UserIcon,
  CalendarCheck, Bell, BellDot, CheckCheck, X,
  Sun, Moon, Menu, QrCode
} from 'lucide-react';

/* ─── Notification Bell with Dropdown ─── */
const NotificationBell = () => {
  const [count, setCount]           = useState(0);
  const [notifications, setNotifs]  = useState([]);
  const [open, setOpen]             = useState(false);
  const [loading, setLoading]       = useState(false);
  const dropRef = useRef(null);

  const fetchCount = async () => {
    try {
      const res = await notificationsApi.getUnreadCount();
      setCount(res.data.count || 0);
    } catch {}
  };

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await notificationsApi.getAll();
      setNotifs(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, 30_000);
    return () => clearInterval(interval);
  }, []);

  /* Close on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleOpen = () => {
    if (!open) fetchAll();
    setOpen(o => !o);
  };

  const handleMarkAll = async () => {
    try {
      await notificationsApi.markAllRead();
      setCount(0);
      setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    } catch {}
  };

  const handleMarkOne = async (id) => {
    try {
      await notificationsApi.markRead(id);
      setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setCount(c => Math.max(0, c - 1));
    } catch {}
  };

  const typeColors = {
    BOOKING_CONFIRMATION: '#10B981',
    BOOKING_CANCELLATION: '#EF4444',
    PAYMENT_CONFIRMATION: '#2563EB',
    UPCOMING_REMINDER:    '#F59E0B',
    ACCOUNT_ALERT:        '#8B5CF6',
  };

  const formatTime = (dt) => {
    if (!dt) return '';
    const d = new Date(dt);
    return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div ref={dropRef} style={{ position: 'relative' }}>
      <button
        onClick={handleOpen}
        title="Notifications"
        style={{
          position: 'relative',
          background: 'var(--bg-muted)',
          border: 'none',
          cursor: 'pointer',
          borderRadius: '50%',
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {count > 0 ? <BellDot size={18} color="var(--danger)" /> : <Bell size={18} color="var(--text-muted)" />}
        {count > 0 && (
          <span style={{
            position: 'absolute',
            top: '0',
            right: '0',
            background: 'var(--danger)',
            color: '#fff',
            borderRadius: '999px',
            fontSize: '0.6rem',
            fontWeight: 700,
            minWidth: '16px',
            height: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 3px',
          }}>
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          top: '44px',
          right: '0',
          width: '340px',
          background: 'var(--bg-card)',
          borderRadius: '14px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          border: '1px solid var(--border-color)',
          zIndex: 1000,
          overflow: 'hidden',
          backdropFilter: 'blur(12px)',
        }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-muted)' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>
              🔔 Notifications {count > 0 && <span style={{ color: 'var(--color-primary)', fontSize: '0.8rem' }}>({count} unread)</span>}
            </span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {count > 0 && (
                <button onClick={handleMarkAll} title="Mark all read" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)' }}>
                  <CheckCheck size={16} />
                </button>
              )}
              <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
            {loading ? (
              <p style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading…</p>
            ) : notifications.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No notifications yet
              </p>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  style={{
                    padding: '0.8rem 1rem',
                    borderBottom: '1px solid var(--border-color)',
                    background: n.read ? 'transparent' : 'rgba(0, 199, 217, 0.08)',
                    display: 'flex',
                    gap: '0.6rem',
                    alignItems: 'flex-start',
                    cursor: 'default',
                  }}
                >
                  <span style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    marginTop: '5px',
                    flexShrink: 0,
                    background: typeColors[n.type] || '#64748B',
                  }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.82rem', fontWeight: n.read ? 500 : 700, color: 'var(--text-main)', marginBottom: '2px' }}>
                      {n.title}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                      {n.message}
                    </p>
                    <p style={{ fontSize: '0.68rem', color: 'var(--text-light)', marginTop: '3px' }}>
                      {formatTime(n.createdAt)}
                    </p>
                  </div>
                  {!n.read && (
                    <button
                      onClick={() => handleMarkOne(n.id)}
                      title="Mark read"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)', paddingTop: '2px', flexShrink: 0 }}
                    >
                      <CheckCheck size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Main Navbar ─── */
const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isOperator, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand */}
        <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
          <div className="brand-badge">P</div>
          <span>Park<span style={{ color: 'var(--color-primary)' }}>Ease</span></span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav>
          <ul className="nav-links">
            <li><NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Home</NavLink></li>
            <li><NavLink to="/find-parking" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Find Parking</NavLink></li>
            <li><a href="/#how-it-works" className="nav-link">How It Works</a></li>
            <li><a href="/#features" className="nav-link">Features</a></li>
          </ul>
        </nav>

        {/* Desktop Auth Actions & Controls */}
        <div className="navbar-actions">
          {/* 🌙 Dark mode toggle */}
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <>
                  <Link to="/admin/dashboard" className="btn btn-secondary btn-sm" style={{ borderColor: 'var(--color-primary)', color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
                    <ShieldCheck size={16} /> Admin Portal
                  </Link>
                  <Link to="/operator/dashboard" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap' }} title="Gate Barrier Terminal">
                    <QrCode size={15} /> Gate Terminal
                  </Link>
                </>
              )}

              {user?.role === 'ROLE_OPERATOR' && !isAdmin && (
                <Link to="/operator/dashboard" className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }}>
                  <QrCode size={16} /> Gate Terminal
                </Link>
              )}

              {!isAdmin && user?.role !== 'ROLE_OPERATOR' && (
                <>
                  <Link to="/customer/dashboard" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap' }}>
                    <Compass size={16} /> Dashboard
                  </Link>
                  <Link to="/customer/bookings" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap' }}>
                    <CalendarCheck size={16} /> My Bookings
                  </Link>
                  <NotificationBell />
                </>
              )}

              <Link
                to="/customer/profile"
                className="navbar-user-badge"
                title="My Profile"
              >
                <UserIcon size={15} />
                <span>{user?.fullName?.split(' ')[0] || 'User'}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                title="Logout"
                style={{ padding: '0.45rem', minWidth: '36px', height: '36px' }}
              >
                <LogOut size={16} color="var(--danger)" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap' }}>Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }}>Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile Controls & Hamburger Toggle */}
        <div className="navbar-mobile-wrapper">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {isAuthenticated && !isAdmin && user?.role !== 'ROLE_OPERATOR' && (
            <NotificationBell />
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="navbar-mobile-toggle"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="navbar-mobile-drawer">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `navbar-mobile-link ${isActive ? 'active' : ''}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/find-parking"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `navbar-mobile-link ${isActive ? 'active' : ''}`}
          >
            Find Parking
          </NavLink>
          <a
            href="/#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="navbar-mobile-link"
          >
            How It Works
          </a>
          <a
            href="/#features"
            onClick={() => setMobileMenuOpen(false)}
            className="navbar-mobile-link"
          >
            Features
          </a>

          <div style={{ borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }}></div>

          {isAuthenticated ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '0 0.5rem' }}>
                Signed in as: <strong style={{ color: 'var(--text-main)' }}>{user?.fullName || user?.email}</strong>
              </div>

              {isAdmin && (
                <>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="navbar-mobile-link"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    <ShieldCheck size={16} /> Admin Portal
                  </Link>
                  <Link
                    to="/operator/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="navbar-mobile-link"
                  >
                    <QrCode size={16} /> Gate Barrier Console
                  </Link>
                </>
              )}

              {user?.role === 'ROLE_OPERATOR' && !isAdmin && (
                <Link
                  to="/operator/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="navbar-mobile-link"
                  style={{ color: 'var(--color-primary)' }}
                >
                  <QrCode size={16} /> Gate Barrier Console
                </Link>
              )}

              {!isAdmin && user?.role !== 'ROLE_OPERATOR' && (
                <>
                  <Link
                    to="/customer/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="navbar-mobile-link"
                  >
                    <Compass size={16} /> Customer Dashboard
                  </Link>
                  <Link
                    to="/customer/bookings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="navbar-mobile-link"
                  >
                    <CalendarCheck size={16} /> My Reservations
                  </Link>
                </>
              )}

              <Link
                to="/customer/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="navbar-mobile-link"
              >
                <UserIcon size={16} /> Profile & Settings
              </Link>

              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'center', marginTop: '0.5rem', color: 'var(--danger)' }}
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-secondary btn-sm"
                style={{ textAlign: 'center', justifyContent: 'center' }}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-primary btn-sm"
                style={{ textAlign: 'center', justifyContent: 'center' }}
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
