import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import {
  Search, Calendar, Clock, ShieldCheck, Zap, MapPin,
  CheckCircle, Car, ChevronRight, Sparkles, Lock,
  ChevronDown, Compass, Award, Star, Users, Building, HelpCircle
} from 'lucide-react';

/* ── Framer Motion Variants ── */
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const stagger = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.1 } },
};

const FAQS = [
  {
    q: 'How does ParkEase guarantee no double bookings?',
    a: 'ParkEase enforces strict database-level pessimistic locking (SELECT FOR UPDATE) inside transactional boundaries on our Spring Boot backend. Two customers can never reserve overlapping time intervals for the same parking slot.'
  },
  {
    q: 'Can I cancel my parking reservation and get a refund?',
    a: 'Yes! Eligible future reservations can be cancelled at any time from your My Bookings dashboard prior to the reserved start time. The reserved slot is automatically released back to the platform in real time.'
  },
  {
    q: 'How do I use the QR code ticket upon arrival?',
    a: 'Upon confirming your booking, a unique digital QR pass is generated. Simply show this QR code at the parking barrier; our automated scanners or on-site operators will verify your booking reference and confirm vehicle entry.'
  },
  {
    q: 'Are electric vehicle (EV) charging stations available?',
    a: 'Yes, most of our verified urban hubs and shopping complexes feature dedicated EV bays (50kW DC fast chargers) that can be filtered and reserved exclusively for electric cars.'
  }
];

const POPULAR_LOCATIONS = [
  { name: 'Metro Center Parking Plaza',   city: 'Bengaluru', price: 40, slots: 8,  rating: 4.9, img: '/images/bengaluru-plaza.jpg'   },
  { name: 'Chennai Airport Parking MLCP', city: 'Chennai',   price: 60, slots: 10, rating: 4.8, img: '/images/chennai-airport.jpg'   },
  { name: 'HITEC City Cyber Parking',     city: 'Hyderabad', price: 45, slots: 10, rating: 4.9, img: '/images/hyderabad-cyber.jpg'   },
  { name: 'Phoenix Palladium Parking',    city: 'Mumbai',    price: 70, slots: 10, rating: 4.9, img: '/images/mumbai-palladium.jpg'  },
];

/* ─── Resilient Smart Parking Card Visual Banner ─── */
const ParkingImageBanner = ({ loc, idx }) => {
  const [imgError, setImgError] = useState(false);

  const gradients = [
    'linear-gradient(135deg, #07192F 0%, #0F2D54 50%, #174276 100%)',
    'linear-gradient(135deg, #091D26 0%, #0F3A48 50%, #165668 100%)',
    'linear-gradient(135deg, #161224 0%, #2A1F45 50%, #3D2D68 100%)',
    'linear-gradient(135deg, #1C1917 0%, #292524 50%, #44403C 100%)',
  ];

  const cityDeck = {
    Bengaluru: 'Multi-Level Plaza P1',
    Chennai: 'Airport Terminal MLCP',
    Hyderabad: 'Cyber Tech Deck P2',
    Mumbai: 'Palladium Mall Deck P1',
  };

  return (
    <div style={{
      position: 'relative',
      height: '160px',
      overflow: 'hidden',
      background: gradients[idx % gradients.length],
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {!imgError && loc.img ? (
        <img
          src={loc.img}
          alt=""
          loading="lazy"
          onError={() => setImgError(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: gradients[idx % gradients.length],
          padding: '1rem',
          userSelect: 'none',
        }}>
          {/* Subtle Grid Overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'linear-gradient(rgba(0, 199, 217, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 199, 217, 0.1) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
            opacity: 0.7,
          }} />

          {/* Central Parking Hub Visual */}
          <div style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.4rem',
          }}>
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(0, 199, 217, 0.15)',
              border: '1.5px solid var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 15px rgba(0, 199, 217, 0.3)',
            }}>
              <Building size={22} color="var(--color-primary)" />
            </div>
            <span style={{
              fontSize: '0.78rem',
              fontWeight: 800,
              color: '#F4F7FB',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              textShadow: '0 1px 3px rgba(0,0,0,0.6)',
            }}>
              {cityDeck[loc.city] || 'Smart Bay Deck'}
            </span>
            <div style={{
              display: 'flex',
              gap: '5px',
              alignItems: 'center',
              fontSize: '0.7rem',
              color: 'var(--success)',
              fontWeight: 700,
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
              Monitored Smart Bays
            </div>
          </div>
        </div>
      )}

      {/* Floating Badges */}
      <span style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        background: 'rgba(11, 18, 32, 0.85)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(0, 199, 217, 0.35)',
        color: 'var(--color-primary)',
        padding: '0.2rem 0.6rem',
        borderRadius: '6px',
        fontSize: '0.75rem',
        fontWeight: 700,
        zIndex: 2,
      }}>
        {loc.city}
      </span>
      <span style={{
        position: 'absolute',
        top: '10px',
        right: '10px',
        background: 'rgba(11, 18, 32, 0.85)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(245, 158, 11, 0.35)',
        color: '#F59E0B',
        padding: '0.2rem 0.55rem',
        borderRadius: '6px',
        fontSize: '0.75rem',
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        gap: '3px',
        zIndex: 2,
      }}>
        <Star size={12} fill="#F59E0B" /> {loc.rating}
      </span>
    </div>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [vehicleType, setVehicleType] = useState('CAR');
  const [openFaq, setOpenFaq] = useState(null);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (city) query.append('city', city);
    if (vehicleType) query.append('vehicleType', vehicleType);
    navigate(`/find-parking?${query.toString()}`);
  };

  return (
    <div className="app-container" style={{ background: 'var(--bg-main)', color: 'var(--text-main)' }}>
      <Navbar />

      <main className="main-content">
        {/* ══════ HERO SECTION (Responsive Theme: Daylight Light & Midnight Cyan Dark) ══════ */}
        <section style={{
          position: 'relative',
          padding: '6rem 0 7rem',
          overflow: 'hidden',
          background: 'var(--hero-bg)',
        }}>
          {/* Smart City Background Image Overlay – local asset */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url('/images/hero-parking.jpg')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 'var(--hero-img-opacity)',
            filter: 'saturate(1.3) contrast(1.1)',
            pointerEvents: 'none'
          }} />

          {/* Glowing Ambient Radial Gradients */}
          <div style={{
            position: 'absolute',
            top: '-15%',
            right: '-5%',
            width: '650px',
            height: '650px',
            background: 'radial-gradient(circle, rgba(0, 199, 217, 0.15) 0%, transparent 70%)',
            filter: 'blur(70px)',
            pointerEvents: 'none'
          }} />
          <div style={{
            position: 'absolute',
            bottom: '-10%',
            left: '-5%',
            width: '550px',
            height: '550px',
            background: 'radial-gradient(circle, rgba(37, 99, 235, 0.15) 0%, transparent 70%)',
            filter: 'blur(80px)',
            pointerEvents: 'none'
          }} />

          <div className="container" style={{ position: 'relative', zIndex: 1 }}>
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              style={{ maxWidth: '840px', margin: '0 auto', textAlign: 'center' }}
            >
              {/* Badge */}
              <motion.div variants={fadeUp} style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'var(--color-primary-light)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-sm)',
                backdropFilter: 'blur(10px)',
                padding: '0.45rem 1.25rem',
                borderRadius: '999px',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: 'var(--color-primary)',
                marginBottom: '1.75rem',
                letterSpacing: '0.02em'
              }}>
                <Sparkles size={16} /> Intelligent Automated Urban Parking Platform
              </motion.div>

              {/* Main Heading */}
              <motion.h1 variants={fadeUp} style={{
                fontSize: 'clamp(2.5rem, 5.5vw, 4rem)',
                fontWeight: 900,
                lineHeight: 1.15,
                letterSpacing: '-0.03em',
                marginBottom: '1.5rem',
                color: 'var(--text-main)'
              }}>
                Smart Parking. Simple Booking. <br />
                <span style={{
                  background: 'linear-gradient(135deg, var(--color-primary) 0%, #35D39A 50%, #2563EB 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 35px var(--glow-cyan)'
                }}>
                  Stress-Free Travel.
                </span>
              </motion.h1>

              <motion.p variants={fadeUp} style={{
                fontSize: 'clamp(1.05rem, 2vw, 1.25rem)',
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                marginBottom: '2.5rem',
                maxWidth: '720px',
                margin: '0 auto 2.5rem'
              }}>
                Discover, reserve, and manage verified parking bays across 16+ Indian cities with instant QR gate passes and 100% concurrency-safe slot allocation.
              </motion.p>

              {/* Action Buttons */}
              <motion.div variants={fadeUp} style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/find-parking" className="btn btn-primary btn-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Search size={20} /> Search Parking
                </Link>
                <Link to="/find-parking" className="btn btn-secondary btn-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Compass size={20} /> Explore Locations
                </Link>
              </motion.div>
            </motion.div>

            {/* Quick Search Glass Card */}
            <motion.div
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              style={{
                background: 'var(--bg-card-glass)',
                backdropFilter: 'blur(16px)',
                borderRadius: '16px',
                padding: '1.75rem',
                boxShadow: 'var(--shadow-xl)',
                maxWidth: '920px',
                margin: '3.5rem auto 0',
                border: '1px solid var(--border-color)'
              }}
            >
              <form onSubmit={handleQuickSearch} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                <div>
                  <label className="form-label">
                    <MapPin size={14} style={{ display: 'inline', marginRight: '4px', color: 'var(--color-primary)' }} /> Select City
                  </label>
                  <select
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    <option value="">All Indian Cities (16+)</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Pune">Pune</option>
                    <option value="Kochi">Kochi</option>
                    <option value="Kolkata">Kolkata</option>
                    <option value="Coimbatore">Coimbatore</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">
                    <Car size={14} style={{ display: 'inline', marginRight: '4px', color: 'var(--color-primary)' }} /> Vehicle Type
                  </label>
                  <select
                    className="form-control"
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                  >
                    <option value="CAR">Car</option>
                    <option value="SUV">SUV</option>
                    <option value="ELECTRIC">EV (Electric)</option>
                    <option value="MOTORCYCLE">Motorcycle</option>
                  </select>
                </div>

                <div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '42px' }}>
                    <Search size={18} /> Find Available Slots
                  </button>
                </div>
              </form>
            </motion.div>

            {/* Smart Key Metrics */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', marginTop: '3.5rem', flexWrap: 'wrap' }}>
              {[
                { val: '20+', lbl: 'Metropolitan Hubs' },
                { val: '500+', lbl: 'Monitored Bays' },
                { val: '35D39A', num: '100%', lbl: 'Zero Overlaps' },
                { val: '24/7', lbl: 'Active Security' }
              ].map((s, idx) => (
                <div key={idx} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.4rem', fontWeight: 900, color: 'var(--color-primary)' }}>
                    {s.num || s.val}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {s.lbl}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════ POPULAR PARKING FACILITIES ══════ */}
        <section style={{ padding: '5rem 0', background: 'var(--bg-main)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="badge badge-primary" style={{ marginBottom: '0.4rem' }}>Verified Smart Facilities</span>
                <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-main)' }}>Popular Parking Hubs</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Top-rated parking garages with EV charging and automated boom gates.</p>
              </div>
              <Link to="/find-parking" style={{ color: 'var(--color-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                View All Locations <ChevronRight size={18} />
              </Link>
            </div>

            <div className="grid grid-cols-4" style={{ gap: '1.25rem' }}>
              {POPULAR_LOCATIONS.map((loc, idx) => (
                <div key={idx} className="card card-hover" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <ParkingImageBanner loc={loc} idx={idx} />
                  <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>{loc.name}</h4>
                      <div style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '0.75rem' }}>
                        <CheckCircle size={14} /> Available Now
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                      <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                        ₹{loc.price}<span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-muted)' }}>/hr</span>
                      </span>
                      <Link to="/find-parking" className="btn btn-primary btn-sm">
                        Book Bay
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════ HOW IT WORKS ══════ */}
        <section id="how-it-works" style={{ padding: '5rem 0', background: 'var(--bg-surface-alt)' }}>
          <div className="container">
            <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3.5rem' }}>
              <span className="badge badge-info" style={{ marginBottom: '0.75rem' }}>Seamless 3-Step Flow</span>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)' }}>How ParkEase Works</h2>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Reserve your guaranteed parking slot before leaving your driveway.</p>
            </div>

            <div className="grid grid-cols-3" style={{ gap: '1.5rem' }}>
              {[
                { step: '01', title: 'Find Facility & Schedule', desc: 'Select from 20+ multi-city facilities, choose your vehicle type, and set your reserved parking time window.' },
                { step: '02', title: 'Select Specific Slot Bay', desc: 'Choose your desired parking bay (A1–A20) on our interactive 4-color grid with guaranteed concurrency locking.' },
                { step: '03', title: 'Instant QR Pass & Entry', desc: 'Confirm simulated payment, download your QR pass or printable invoice, and drive straight into your reserved bay.' }
              ].map((s, idx) => (
                <div key={idx} className="card card-hover" style={{ padding: '2.5rem 1.75rem', position: 'relative' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--color-primary)', opacity: 0.25, marginBottom: '1rem' }}>
                    {s.step}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.75rem' }}>{s.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════ AMENITIES & FEATURES ══════ */}
        <section id="features" style={{ padding: '5rem 0', background: 'var(--bg-main)' }}>
          <div className="container">
            <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3.5rem' }}>
              <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Smart City Ready</span>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)' }}>Intelligent Facility Amenities</h2>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Every listed parking location adheres to high standards of security and convenience.</p>
            </div>

            <div className="grid grid-cols-3" style={{ gap: '1.5rem' }}>
              {[
                { icon: Lock, title: 'Concurrency Safe (Pessimistic Lock)', desc: 'Enterprise database serialization prevents any two drivers from reserving the exact same slot concurrently.' },
                { icon: Zap, title: 'Dedicated EV Fast Chargers', desc: 'High-speed 50kW DC chargers reserved exclusively for electric cars with dedicated bays.' },
                { icon: ShieldCheck, title: '24/7 CCTV & Security Personnel', desc: 'Round-the-clock security guards, automated boom gates, and high-definition surveillance coverage.' },
                { icon: Building, title: 'Covered Multi-Level Garages', desc: 'Weather-protected indoor decks and basement bays safe from monsoon rains and summer heat.' },
                { icon: Compass, title: 'One-Click Turn-by-Turn GPS', desc: 'Launch navigation directly to your designated parking entry barrier via Google Maps.' },
                { icon: Award, title: 'Digital QR Tickets & PDF Receipts', desc: 'Instant paperless verification with scannable QR gate passes and tax-compliant digital invoices.' }
              ].map((f, idx) => (
                <div key={idx} className="card card-hover" style={{ padding: '1.75rem' }}>
                  <div style={{ background: 'var(--color-primary-light)', width: '48px', height: '48px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', marginBottom: '1.25rem' }}>
                    <f.icon size={24} />
                  </div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>{f.title}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════ FREQUENTLY ASKED QUESTIONS ══════ */}
        <section style={{ padding: '5rem 0', background: 'var(--bg-surface-alt)' }}>
          <div className="container" style={{ maxWidth: '800px' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <span className="badge badge-info" style={{ marginBottom: '0.75rem' }}>Help & Support</span>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)' }}>Frequently Asked Questions</h2>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Everything you need to know about reserving and parking with ParkEase.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="card"
                    style={{ padding: '1.25rem 1.5rem', cursor: 'pointer', border: isOpen ? '1px solid var(--color-primary)' : undefined }}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>{faq.q}</h4>
                      <ChevronDown
                        size={20}
                        color="var(--color-primary)"
                        style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
                      />
                    </div>
                    {isOpen && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.85rem', lineHeight: 1.6, borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ══════ READY TO BOOK CTA BANNER ══════ */}
        <section style={{
          background: 'var(--cta-bg)',
          padding: '5rem 0',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          borderTop: '1px solid var(--border-color)'
        }}>
          <div className="container" style={{ maxWidth: '720px', position: 'relative', zIndex: 1 }}>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '1rem' }}>
              Ready for Frictionless Urban Parking?
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '1.1rem', marginBottom: '2rem', lineHeight: 1.6 }}>
              Join thousands of drivers across India saving hours and fuel with guaranteed parking reservation.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <Link to="/register" className="btn btn-primary btn-lg">
                Create Free Account <ChevronRight size={18} />
              </Link>
              <Link to="/find-parking" className="btn btn-secondary btn-lg">
                Find Parking Near You
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
