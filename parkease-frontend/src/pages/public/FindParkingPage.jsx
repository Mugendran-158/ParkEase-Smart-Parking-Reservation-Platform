import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { locationsApi } from '../../services/api';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import {
  Search, MapPin, Car, Calendar, Clock,
  ShieldCheck, Zap, ArrowRight, Filter,
  CheckCircle2, XCircle, Map, List, Star,
  Compass, Navigation, RotateCcw, SlidersHorizontal,
  DollarSign
} from 'lucide-react';

// Fix Leaflet default icon (Vite/webpack bundling issue)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom coloured marker
const makeIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;background:${color};border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35);transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;"><span style="transform:rotate(45deg);font-size:12px;font-weight:900;color:#fff;">P</span></div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -32],
});

const availableIcon = makeIcon('#10B981');
const fullIcon      = makeIcon('#EF4444');
const userLocationIcon = L.divIcon({
  className: '',
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#2563EB;border:3px solid #fff;box-shadow:0 0 0 6px rgba(37,99,235,0.35);"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

// Map view auto-fit helper
const FitBounds = ({ locations, userCoord }) => {
  const map = useMap();
  useEffect(() => {
    const coords = locations
      .filter(l => l.latitude && l.longitude)
      .map(l => [l.latitude, l.longitude]);
    if (userCoord) coords.push([userCoord.lat, userCoord.lng]);
    if (coords.length > 0) {
      map.fitBounds(coords, { padding: [40, 40], maxZoom: 14 });
    }
  }, [locations, userCoord, map]);
  return null;
};

// Calculate Haversine distance in km
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
};

const CITIES = ['All Cities', 'Bengaluru', 'Chennai', 'Hyderabad', 'Mumbai'];

const FindParkingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [city, setCity]                 = useState(searchParams.get('city') || '');
  const [search, setSearch]             = useState(searchParams.get('search') || '');
  const [vehicleType, setVehicleType]   = useState(searchParams.get('vehicleType') || '');
  
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const [date, setDate]           = useState(todayStr);
  const [entryTime, setEntryTime] = useState('10:00');
  const [exitTime, setExitTime]   = useState('13:00');

  // Advanced Filter state
  const [maxPrice, setMaxPrice]         = useState(200);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy]             = useState('price_asc'); // price_asc, price_desc, available, distance
  const [viewMode, setViewMode]         = useState('split'); // 'list' | 'split'
  const [userCoord, setUserCoord]       = useState(null);
  const [locatingUser, setLocatingUser] = useState(false);

  const [locations, setLocations]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [selectedMapLoc, setSelectedMapLoc] = useState(null);

  // Request user geo location
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoord({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocatingUser(false);
        setSortBy('distance');
      },
      (err) => {
        setLocatingUser(false);
        alert('Could not access your location. Please check browser permissions.');
      }
    );
  };

  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError('');
      const startIso = `${date}T${entryTime}:00`;
      const endIso   = `${date}T${exitTime}:00`;
      const params = {
        city:        (city && city !== 'All Cities') ? city : undefined,
        search:      search || undefined,
        vehicleType: vehicleType || undefined,
        startTime:   startIso,
        endTime:     endIso,
      };
      const response = await locationsApi.getAll(params);
      setLocations(response.data);
    } catch {
      setError('Unable to load parking locations. Please check connection to the backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, [searchParams]);

  const handleFilterSubmit = (e) => {
    if (e) e.preventDefault();
    const query = new URLSearchParams();
    if (city && city !== 'All Cities') query.append('city', city);
    if (search) query.append('search', search);
    if (vehicleType) query.append('vehicleType', vehicleType);
    setSearchParams(query);
    fetchLocations();
  };

  const handleResetFilters = () => {
    setCity('');
    setSearch('');
    setVehicleType('');
    setMaxPrice(200);
    setOnlyAvailable(false);
    setSortBy('price_asc');
    setSearchParams(new URLSearchParams());
    fetchLocations();
  };

  // Process sorting & filtering on client side
  const processedLocations = locations
    .filter(loc => {
      if (onlyAvailable && loc.availableSlots <= 0) return false;
      if (loc.minPricePerHour && loc.minPricePerHour > maxPrice) return false;
      return true;
    })
    .map(loc => {
      const distance = userCoord && loc.latitude && loc.longitude
        ? parseFloat(calculateDistance(userCoord.lat, userCoord.lng, loc.latitude, loc.longitude))
        : null;
      return { ...loc, distance };
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return (a.minPricePerHour || 0) - (b.minPricePerHour || 0);
      if (sortBy === 'price_desc') return (b.minPricePerHour || 0) - (a.minPricePerHour || 0);
      if (sortBy === 'available') return (b.availableSlots || 0) - (a.availableSlots || 0);
      if (sortBy === 'distance') {
        if (a.distance == null) return 1;
        if (b.distance == null) return -1;
        return a.distance - b.distance;
      }
      return 0;
    });

  const mapCenter = processedLocations.length > 0 && processedLocations[0].latitude
    ? [processedLocations[0].latitude, processedLocations[0].longitude]
    : [12.9716, 77.5946];

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content" style={{ padding: '2rem 0 4rem' }}>
        <div className="container">
          {/* Header Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '0.4rem' }}>
                Multi-City Smart Network (20 Locations)
              </span>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
                Find & Reserve Parking
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Real-time slot availability across Bengaluru, Chennai, Hyderabad & Mumbai
              </p>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button
                onClick={handleDetectLocation}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderColor: userCoord ? '#10B981' : undefined }}
                title="Detect current location for accurate distance"
              >
                <Navigation size={15} color={userCoord ? '#10B981' : 'var(--color-primary)'} />
                {locatingUser ? 'Locating...' : userCoord ? 'GPS Active' : 'Near Me'}
              </button>

              <button
                onClick={() => setViewMode(v => v === 'split' ? 'list' : 'split')}
                className={`btn btn-sm ${viewMode === 'split' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                {viewMode === 'split' ? <List size={16} /> : <Map size={16} />}
                {viewMode === 'split' ? 'List View' : 'Map View'}
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow-md)' }}>
            <form onSubmit={handleFilterSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.85rem', alignItems: 'end' }}>
                {/* City Dropdown */}
                <div>
                  <label className="form-label">
                    <MapPin size={13} style={{ display: 'inline', marginRight: '4px' }} /> City
                  </label>
                  <select
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    {CITIES.map(c => <option key={c} value={c === 'All Cities' ? '' : c}>{c}</option>)}
                  </select>
                </div>

                {/* Keyword Search */}
                <div>
                  <label className="form-label">
                    <Search size={13} style={{ display: 'inline', marginRight: '4px' }} /> Facility / Area
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Airport, Mall"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                {/* Vehicle Type */}
                <div>
                  <label className="form-label">
                    <Car size={13} style={{ display: 'inline', marginRight: '4px' }} /> Vehicle
                  </label>
                  <select
                    className="form-control"
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                  >
                    <option value="">All Types</option>
                    <option value="CAR">Car</option>
                    <option value="SUV">SUV</option>
                    <option value="ELECTRIC">EV (Electric)</option>
                    <option value="MOTORCYCLE">Motorcycle</option>
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className="form-label">
                    <Calendar size={13} style={{ display: 'inline', marginRight: '4px' }} /> Date
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={todayStr}
                  />
                </div>

                {/* Entry Time */}
                <div>
                  <label className="form-label">
                    <Clock size={13} style={{ display: 'inline', marginRight: '4px' }} /> Entry Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    value={entryTime}
                    onChange={(e) => setEntryTime(e.target.value)}
                  />
                </div>

                {/* Exit Time */}
                <div>
                  <label className="form-label">
                    <Clock size={13} style={{ display: 'inline', marginRight: '4px' }} /> Exit Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    value={exitTime}
                    onChange={(e) => setExitTime(e.target.value)}
                  />
                </div>

                {/* Search Button */}
                <div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '42px' }}>
                    <Filter size={16} /> Search
                  </button>
                </div>
              </div>

              {/* Secondary Refinement Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* Max Price Slider */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Max Rate:</span>
                    <strong style={{ color: 'var(--color-primary)' }}>₹{maxPrice}/hr</strong>
                    <input
                      type="range"
                      min="20"
                      max="150"
                      step="10"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      style={{ cursor: 'pointer' }}
                    />
                  </div>

                  {/* Only Available Toggle */}
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={onlyAvailable}
                      onChange={(e) => setOnlyAvailable(e.target.checked)}
                    />
                    <span>Available bays only</span>
                  </label>
                </div>

                {/* Sorting Dropdown & Reset */}
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Sort by:</span>
                    <select
                      className="form-control"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      style={{ padding: '0.25rem 0.5rem', height: '34px', fontSize: '0.85rem' }}
                    >
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                      <option value="available">Most Available Slots</option>
                      {userCoord && <option value="distance">Nearest Distance</option>}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-secondary btn-sm"
                    title="Reset all search filters"
                  >
                    <RotateCcw size={14} /> Reset
                  </button>
                </div>
              </div>
            </form>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}

          {/* Results Area */}
          {loading ? (
            <LoadingSpinner message="Searching 20 multi-city parking facilities in real time..." />
          ) : (
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              {/* Location Cards List */}
              <div style={{ flex: viewMode === 'split' ? '0 0 55%' : '1', minWidth: 0 }}>
                <div style={{ marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Showing <strong>{processedLocations.length}</strong> matching facilities
                </div>

                {processedLocations.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
                    <MapPin size={48} style={{ color: 'var(--text-light)', margin: '0 auto 1rem', display: 'block' }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-navy-900)' }}>
                      No Parking Facilities Found
                    </h3>
                    <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0.5rem auto 1.5rem' }}>
                      Try adjusting your max price slider, selecting a different city, or resetting search filters.
                    </p>
                    <button onClick={handleResetFilters} className="btn btn-secondary">
                      Reset Search Filters
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {processedLocations.map((loc) => {
                      const isFullyBooked = loc.availableSlots === 0;
                      const isSelected = selectedMapLoc?.id === loc.id;

                      return (
                        <div
                          key={loc.id}
                          className="card card-hover"
                          onClick={() => setSelectedMapLoc(loc)}
                          style={{
                            border: isSelected ? '2px solid var(--color-primary)' : undefined,
                            boxShadow: isSelected ? '0 4px 20px rgba(37,99,235,0.2)' : undefined,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            padding: '1.25rem',
                          }}
                        >
                          <div>
                            {/* Card Top Row */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                                  <span className="badge badge-info">{loc.city}</span>
                                  <span style={{ fontSize: '0.8rem', color: '#F59E0B', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '2px' }}>
                                    <Star size={12} fill="#F59E0B" /> {loc.rating || 4.8} ({loc.reviewCount || 12})
                                  </span>
                                  {loc.distance != null && (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 700, background: 'var(--color-primary-light)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
                                      {loc.distance} km away
                                    </span>
                                  )}
                                </div>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
                                  {loc.name}
                                </h3>
                              </div>

                              {/* Availability Pill */}
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                padding: '0.25rem 0.65rem',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                background: isFullyBooked ? 'var(--danger-bg)' : 'var(--success-bg)',
                                color: isFullyBooked ? 'var(--danger)' : 'var(--success)'
                              }}>
                                {isFullyBooked ? (
                                  <><XCircle size={14} /> Full</>
                                ) : (
                                  <><CheckCircle2 size={14} /> {loc.availableSlots} / {loc.totalSlots} Free</>
                                )}
                              </div>
                            </div>

                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                              <MapPin size={14} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                              {loc.address}
                            </p>

                            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.45, marginBottom: '0.75rem' }}>
                              {loc.description}
                            </p>

                            {/* Badges */}
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                              {loc.vehicleTypes?.map(vt => (
                                <span key={vt} style={{ fontSize: '0.72rem', fontWeight: 600, padding: '0.15rem 0.45rem', borderRadius: '4px', background: 'var(--bg-muted)', color: 'var(--color-navy-700)' }}>
                                  {vt}
                                </span>
                              ))}
                              {loc.operatingHours && (
                                <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '0.15rem 0.45rem', borderRadius: '4px', background: '#F0F9FF', color: '#0369A1' }}>
                                  🕒 {loc.operatingHours}
                                </span>
                              )}
                            </div>

                            {loc.facilities && (
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginBottom: '0.75rem' }}>
                                <ShieldCheck size={13} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle', color: 'var(--success)' }} />
                                {loc.facilities}
                              </div>
                            )}
                          </div>

                          {/* Bottom Row */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                            <div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Hourly Tariff</span>
                              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--color-primary)' }}>
                                ₹{loc.minPricePerHour?.toFixed(2)}
                                <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-muted)' }}> /hr</span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              {loc.latitude && loc.longitude && (
                                <a
                                  href={`https://www.google.com/maps/dir/?api=1&destination=${loc.latitude},${loc.longitude}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn btn-secondary btn-sm"
                                  style={{ padding: '0.5rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                                  title="Open in Google Maps navigation"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Compass size={14} /> Directions
                                </a>
                              )}
                              <Link
                                to={`/parking/${loc.id}?date=${date}&entryTime=${entryTime}&exitTime=${exitTime}${vehicleType ? `&vehicleType=${vehicleType}` : ''}`}
                                className="btn btn-primary"
                                style={{ padding: '0.5rem 1.1rem' }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                Select Slot <ArrowRight size={15} />
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Interactive Leaflet Map Side-Panel */}
              {viewMode === 'split' && (
                <div style={{ flex: '0 0 43%', position: 'sticky', top: '80px', height: '620px' }}>
                  <div className="card" style={{ padding: 0, overflow: 'hidden', height: '100%', boxShadow: 'var(--shadow-xl)' }}>
                    <MapContainer
                      center={mapCenter}
                      zoom={11}
                      style={{ height: '100%', width: '100%' }}
                      scrollWheelZoom={true}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      />
                      <FitBounds locations={processedLocations} userCoord={userCoord} />

                      {/* User Location Marker */}
                      {userCoord && (
                        <Marker position={[userCoord.lat, userCoord.lng]} icon={userLocationIcon}>
                          <Popup>
                            <strong>📍 Your Current Location</strong>
                          </Popup>
                        </Marker>
                      )}

                      {/* Parking Locations Markers */}
                      {processedLocations.map(loc => {
                        if (!loc.latitude || !loc.longitude) return null;
                        const isFull = loc.availableSlots === 0;
                        return (
                          <Marker
                            key={loc.id}
                            position={[loc.latitude, loc.longitude]}
                            icon={isFull ? fullIcon : availableIcon}
                            eventHandlers={{
                              click: () => setSelectedMapLoc(loc)
                            }}
                          >
                            <Popup>
                              <div style={{ minWidth: '200px' }}>
                                <div style={{ fontSize: '0.75rem', color: '#2563EB', fontWeight: 700 }}>{loc.city}</div>
                                <strong style={{ fontSize: '0.95rem', color: '#0B132B' }}>{loc.name}</strong>
                                <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '4px 0' }}>{loc.address}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '6px 0' }}>
                                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: isFull ? '#EF4444' : '#10B981' }}>
                                    {isFull ? 'Fully Booked' : `${loc.availableSlots} slots free`}
                                  </span>
                                  <strong style={{ fontSize: '0.9rem', color: '#2563EB' }}>
                                    ₹{loc.minPricePerHour?.toFixed(2)}/hr
                                  </strong>
                                </div>
                                <a
                                  href={`/parking/${loc.id}?date=${date}&entryTime=${entryTime}&exitTime=${exitTime}`}
                                  style={{
                                    display: 'block',
                                    textAlign: 'center',
                                    background: '#2563EB',
                                    color: '#fff',
                                    borderRadius: '6px',
                                    padding: '6px 10px',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                    marginTop: '8px'
                                  }}
                                >
                                  Reserve Slot →
                                </a>
                              </div>
                            </Popup>
                          </Marker>
                        );
                      })}
                    </MapContainer>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FindParkingPage;
