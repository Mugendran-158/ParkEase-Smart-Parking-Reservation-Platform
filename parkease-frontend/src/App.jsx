import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import FindParkingPage from './pages/public/FindParkingPage';
import ParkingDetailsPage from './pages/public/ParkingDetailsPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Customer Pages
import CustomerDashboardPage from './pages/customer/CustomerDashboardPage';
import MyBookingsPage from './pages/customer/MyBookingsPage';
import ProfilePage from './pages/customer/ProfilePage';

// Operator Pages
import OperatorDashboardPage from './pages/operator/OperatorDashboardPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminLocationsPage from './pages/admin/AdminLocationsPage';
import AdminSlotsPage from './pages/admin/AdminSlotsPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/find-parking" element={<FindParkingPage />} />
            <Route path="/parking/:id" element={<ParkingDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Protected Customer Routes */}
            <Route path="/customer/dashboard" element={<ProtectedRoute><CustomerDashboardPage /></ProtectedRoute>} />
            <Route path="/customer/bookings"  element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
            <Route path="/customer/profile"   element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            {/* Protected Operator Routes */}
            <Route path="/operator/dashboard" element={<ProtectedRoute operatorOnly><OperatorDashboardPage /></ProtectedRoute>} />

            {/* Protected Admin Routes */}
            <Route path="/admin/dashboard"  element={<ProtectedRoute adminOnly><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/locations"  element={<ProtectedRoute adminOnly><AdminLocationsPage /></ProtectedRoute>} />
            <Route path="/admin/slots"      element={<ProtectedRoute adminOnly><AdminSlotsPage /></ProtectedRoute>} />
            <Route path="/admin/bookings"   element={<ProtectedRoute adminOnly><AdminBookingsPage /></ProtectedRoute>} />
            <Route path="/admin/customers"  element={<ProtectedRoute adminOnly><AdminCustomersPage /></ProtectedRoute>} />
            <Route path="/admin/reports"    element={<ProtectedRoute adminOnly><AdminReportsPage /></ProtectedRoute>} />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
