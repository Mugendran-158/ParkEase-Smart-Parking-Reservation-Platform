import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Headphones, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{ background: 'var(--bg-card)', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', padding: '4rem 0 2rem' }}>
      <div className="container">
        <div className="grid grid-cols-4" style={{ marginBottom: '3rem' }}>
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
              <div className="brand-badge" style={{ background: 'var(--color-primary)' }}>P</div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>ParkEase</span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Next-generation smart parking reservation platform. Discover, reserve, and manage verified parking spots with confidence.
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span title="Guaranteed Reserved Slots"><ShieldCheck size={20} color="var(--success)" /></span>
              <span title="Instant Automated Confirmation"><Zap size={20} color="var(--warning)" /></span>
              <span title="24/7 Support"><Headphones size={20} color="var(--color-primary)" /></span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Platform</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem' }}>
              <li><Link to="/find-parking" style={{ color: 'inherit' }}>Find Parking</Link></li>
              <li><a href="#how-it-works" style={{ color: 'inherit' }}>How It Works</a></li>
              <li><a href="#features" style={{ color: 'inherit' }}>Smart Features</a></li>
              <li><Link to="/customer/dashboard" style={{ color: 'inherit' }}>Customer Portal</Link></li>
            </ul>
          </div>

          {/* Admin & Security */}
          <div>
            <h4 style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Portals</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem' }}>
              <li><Link to="/login" style={{ color: 'inherit' }}>Customer Login</Link></li>
              <li><Link to="/register" style={{ color: 'inherit' }}>Create Account</Link></li>
              <li><Link to="/admin/dashboard" style={{ color: 'inherit' }}>Facility Admin</Link></li>
              <li><a href="#faq" style={{ color: 'inherit' }}>Help & FAQs</a></li>
            </ul>
          </div>

          {/* Technology Stack Info */}
          <div>
            <h4 style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Tech Architecture</h4>
            <p style={{ fontSize: '0.825rem', lineHeight: 1.6 }}>
              Built with <strong>Spring Boot 3.x</strong>, <strong>MySQL 8+</strong> with pessimistic concurrency locking, and <strong>React.js + Vite</strong>.
            </p>
            <div style={{ marginTop: '0.85rem', display: 'inline-block', background: 'var(--bg-muted)', border: '1px solid var(--border-color)', padding: '0.35rem 0.75rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--text-main)' }}>
              Pessimistic Concurrency Guarded
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.825rem'
        }}>
          <p>© {new Date().getFullYear()} ParkEase Technologies Inc. All rights reserved.</p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            Engineered with <Heart size={14} color="#EF4444" fill="#EF4444" /> for Modern Urban Mobility
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
