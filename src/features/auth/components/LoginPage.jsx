import React, { useState } from 'react';
import '../styles/Auth.css';
import { authService } from '../api/authService';
import LoadingModal from '../../../shared/components/LoadingModal';

const StarOutline = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`star-sticker ${className}`}>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const LoginPage = () => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError('');
      await authService.signInWithGoogle();
    } catch (err) {
      console.error('Google Sign-in Error:', err);
      setError('Could not initiate Google Sign-in. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <StarOutline className="star-sticker-1" />
      <StarOutline className="star-sticker-2" />
      
      {loading && (
        <LoadingModal 
          title="Redirecting" 
          message="Connecting to Google Accounts... Please choose your account." 
        />
      )}
      
      <h1 className="auth-title">Welcome Back</h1>

      <div className="auth-card" style={{ maxWidth: '420px', minHeight: 'auto', display: 'flex', justifyContent: 'center', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)' }}>
        <div className="auth-left" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 24px', gap: '20px' }}>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', color: '#ff5c8d', fontSize: '1.8rem', margin: '0 0 10px 0' }}>Join the YappaYappa Vibe</h2>
            <p style={{ color: '#666', fontSize: '0.95rem', lineHeight: '1.4' }}>
              Express yourself with our Y2K retro blog feed. Strictly authenticated via Google.
            </p>
          </div>

          <div className="google-auth-box" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
            <button 
              type="button" 
              className="btn-confirm" 
              onClick={handleGoogleSignIn}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '12px', 
                padding: '16px 30px', 
                fontSize: '1.1rem',
                background: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
                boxShadow: '0 8px 20px rgba(161, 140, 209, 0.35)',
                border: 'none',
                width: '100%',
                cursor: 'pointer'
              }}
            >
              <img 
                src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" 
                alt="Google" 
                style={{ width: '28px', height: '28px', background: 'white', borderRadius: '50%', padding: '4px' }}
              />
              <span>Sign In with Google</span>
            </button>
          </div>

          {error && (
            <p className="error-message" style={{ background: 'rgba(255,51,102,0.1)', padding: '10px 15px', borderRadius: '8px', border: '1px solid #ff3366', color: '#ff3366', fontSize: '0.85rem' }}>
              {error}
            </p>
          )}

          <div style={{ fontSize: '0.8rem', color: '#888', textAlign: 'center' }}>
            Secure login powered by Supabase OAuth & Google.
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
