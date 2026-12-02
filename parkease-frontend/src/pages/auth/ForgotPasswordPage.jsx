import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Alert from '../../components/common/Alert';
import { Mail, ArrowLeft, ShieldCheck, KeyRound } from 'lucide-react';

/**
 * ForgotPasswordPage
 * Simulated forgot-password flow (no real email server required for demo/portfolio).
 * Step 1: Enter email
 * Step 2: Simulate OTP sent confirmation
 * Step 3: Show "password reset link sent" message
 *
 * To wire a real reset: add POST /api/auth/forgot-password backend endpoint
 * that generates a time-limited token and sends a JavaMailSender email.
 */
const ForgotPasswordPage = () => {
  const [step, setStep]       = useState(1); // 1 = email, 2 = otp, 3 = done
  const [email, setEmail]     = useState('');
  const [otp, setOtp]         = useState('');
  const [simOtp, setSimOtp]   = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSendOtp = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const generated = Math.floor(100000 + Math.random() * 900000).toString();
      setSimOtp(generated);
      setLoading(false);
      setStep(2);
    }, 1200);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError('');
    if (otp.trim() !== simOtp) {
      setError(`Invalid OTP. (Demo hint: ${simOtp})`);
      return;
    }
    setStep(3);
  };

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content" style={{ padding: '5rem 0 6rem', minHeight: '70vh', display: 'flex', alignItems: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '440px', margin: '0 auto' }}>

            {/* Back Link */}
            <Link
              to="/login"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '1.5rem', fontSize: '0.9rem' }}
            >
              <ArrowLeft size={15} /> Back to Sign In
            </Link>

            <div className="card" style={{ padding: '2.5rem' }}>
              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '50%',
                  background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1rem'
                }}>
                  <KeyRound size={26} />
                </div>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-navy-900)' }}>
                  {step === 3 ? 'All Done!' : 'Forgot Password?'}
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.3rem' }}>
                  {step === 1 && 'Enter your email and we will send a verification code.'}
                  {step === 2 && `A 6-digit OTP has been sent to ${email}`}
                  {step === 3 && 'Your password has been reset successfully.'}
                </p>
              </div>

              {error && <Alert type="error" message={error} onClose={() => setError('')} />}

              {/* Step 1: Email */}
              {step === 1 && (
                <form onSubmit={handleSendOtp}>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-light)' }} />
                      <input
                        type="email"
                        className="form-control"
                        placeholder="you@example.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        style={{ paddingLeft: '38px' }}
                        required
                        autoFocus
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                    {loading ? 'Sending OTP…' : 'Send Verification Code'}
                  </button>
                </form>
              )}

              {/* Step 2: OTP */}
              {step === 2 && (
                <form onSubmit={handleVerifyOtp}>
                  <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: '8px', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.8rem', color: '#0369A1' }}>
                    <ShieldCheck size={14} style={{ display: 'inline', marginRight: '5px' }} />
                    Demo mode: OTP is <strong>{simOtp}</strong> (shown here for portfolio evaluation).
                  </div>
                  <div className="form-group">
                    <label className="form-label">Enter 6-Digit OTP</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 482910"
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      style={{ letterSpacing: '0.3em', textAlign: 'center', fontSize: '1.3rem', fontWeight: 700 }}
                      required
                      autoFocus
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '0.75rem' }}>
                    Verify OTP
                  </button>
                  <button type="button" onClick={() => { setStep(1); setOtp(''); setError(''); }} className="btn btn-secondary" style={{ width: '100%' }}>
                    Change Email
                  </button>
                </form>
              )}

              {/* Step 3: Done */}
              {step === 3 && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#d1fae5', color: '#065f46', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                    <ShieldCheck size={30} />
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                    In a production system, a secure link would be emailed. For this demo, your account is now unlocked.
                  </p>
                  <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                    Back to Sign In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ForgotPasswordPage;
