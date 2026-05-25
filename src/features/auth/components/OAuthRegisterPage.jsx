import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../shared/config/supabaseClient';
import { authService } from '../api/authService';
import LoadingModal from '../../../shared/components/LoadingModal';
import '../styles/Auth.css';

const StarOutline = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`star-sticker ${className}`}>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const OAuthRegisterPage = ({ setUser }) => {
  const navigate = useNavigate();
  const [googleEmail, setGoogleEmail] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('Expressing my style with YappaYappa!');
  const [profileColor, setProfileColor] = useState('#ff9ec1');
  const [pageColor, setPageColor] = useState('#ffe4e8');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Color presets for Y2K style
  const COLOR_PRESETS = [
    { name: '🌸 Pink Vibe', border: '#ff9ec1', bg: '#ffe4e8' },
    { name: '🌊 Cool Aqua', border: '#38bdf8', bg: '#f0f9ff' },
    { name: '🔮 Soft Purple', border: '#c084fc', bg: '#faf5ff' },
    { name: '🌱 Sweet Mint', border: '#34d399', bg: '#ecfdf5' },
    { name: '🍊 Sunset Glow', border: '#fb923c', bg: '#fff7ed' }
  ];

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        console.warn("No Google Auth session found. Redirecting to signin.");
        navigate('/signin');
      } else {
        setGoogleEmail(session.user.email);
        const prefix = session.user.email.split('@')[0];
        setUsername(prefix);
      }
    };
    checkSession();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please choose a username handle!');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        throw new Error("Session expired. Please sign in again.");
      }

      // Register custom profile in Supabase (with the fast 2s timeout & local storage fallback)
      const syncedUser = await authService.registerOAuthProfile(session.user.email, {
        profileUser: username.trim(),
        profileBio: bio.trim(),
        profileColor,
        pageColor,
        avatarURL: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
      });

      setUser(syncedUser);
      navigate('/feed');
    } catch (err) {
      console.error("OAuth registration error:", err);
      setError(err.message || 'Could not complete profile registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ padding: '40px 20px', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <StarOutline className="star-sticker-1" />
      <StarOutline className="star-sticker-2" />

      {loading && (
        <LoadingModal 
          title="Creating Profile" 
          message="Writing your custom settings to the database. Ready shortly!" 
        />
      )}

      <h1 className="auth-title" style={{ fontSize: '3.5rem', marginBottom: '20px', textShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>Setup Profile</h1>

      <div className="auth-card glass" style={{ 
        maxWidth: '850px', 
        width: '100%', 
        display: 'flex', 
        flexDirection: 'row', 
        borderRadius: '24px', 
        border: '3px solid #ff9ec1',
        boxShadow: '0 20px 50px rgba(255, 158, 193, 0.25)',
        overflow: 'hidden',
        background: 'rgba(255, 255, 255, 0.95)'
      }}>
        {/* Left Side Form - Spacious & Wide */}
        <form style={{ flex: '1.3', padding: '40px', display: 'flex', flexDirection: 'column', gap: '25px' }} onSubmit={handleSubmit}>
          <div style={{ textAlign: 'left', borderBottom: '2px dashed rgba(255, 158, 193, 0.3)', paddingBottom: '15px' }}>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', color: '#ff5c8d', fontSize: '1.9rem', margin: '0' }}>Customize Your Profile</h2>
            <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '5px', fontWeight: '500' }}>Logged in as: <span style={{ color: '#ff5c8d' }}>{googleEmail}</span></p>
          </div>

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '1rem', color: '#444', fontWeight: '700' }}>Choose Username Handle:</label>
            <div className="input-wrapper" style={{ position: 'relative', width: '100%' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#ff9ec1', fontWeight: 'bold', fontSize: '1.3rem' }}>@</span>
              <input 
                type="text" 
                placeholder="kittycat3" 
                className="auth-input" 
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                style={{ 
                  paddingLeft: '36px', 
                  fontSize: '1.1rem', 
                  height: '52px', 
                  borderRadius: '12px',
                  border: '2px solid rgba(255, 158, 193, 0.4)',
                  width: '100%',
                  boxSizing: 'border-box'
                }}
                maxLength={25}
                required
              />
            </div>
            <p className="input-hint" style={{ fontSize: '0.8rem', color: '#888', margin: '2px 0 0 0' }}>Limit to 25 characters. Letters, numbers, and underscores only.</p>
          </div>

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '1rem', color: '#444', fontWeight: '700' }}>Choose Profile Bio:</label>
            <div className="input-wrapper" style={{ width: '100%' }}>
              <textarea 
                placeholder="Tell the community about yourself..." 
                className="auth-input" 
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={100}
                style={{ 
                  height: '90px', 
                  padding: '14px', 
                  resize: 'none', 
                  fontSize: '1.05rem', 
                  borderRadius: '12px',
                  border: '2px solid rgba(255, 158, 193, 0.4)',
                  width: '100%',
                  boxSizing: 'border-box'
                }}
                required
              />
            </div>
          </div>

          {/* Color Palettes Section */}
          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '1rem', color: '#444', fontWeight: '700' }}>Choose Profile Theme Style:</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '5px' }}>
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setProfileColor(preset.border);
                    setPageColor(preset.bg);
                  }}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '12px',
                    border: profileColor === preset.border ? '3px solid #ff5c8d' : '2px solid rgba(255,158,193,0.3)',
                    background: preset.bg,
                    color: '#333',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                    boxShadow: profileColor === preset.border ? '0 4px 12px rgba(255,92,141,0.2)' : 'none',
                    transition: 'all 0.2s ease',
                    transform: profileColor === preset.border ? 'scale(1.06)' : 'scale(1)'
                  }}
                >
                  <span style={{ display: 'inline-block', width: '14px', height: '14px', borderRadius: '50%', background: preset.border, marginRight: '8px', verticalAlign: 'middle', border: '1px solid rgba(0,0,0,0.1)' }} />
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Pickers */}
          <div style={{ display: 'flex', gap: '20px', background: 'rgba(255,158,193,0.05)', padding: '15px', borderRadius: '14px', border: '1px dashed rgba(255, 158, 193, 0.4)' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.9rem', color: '#ff5c8d', fontWeight: 'bold' }}>Border Color</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                <input 
                  type="color" 
                  value={profileColor} 
                  onChange={(e) => setProfileColor(e.target.value)} 
                  style={{ width: '46px', height: '46px', border: 'none', borderRadius: '10px', cursor: 'pointer', outline: 'none' }}
                />
                <span style={{ fontSize: '0.9rem', color: '#555', fontWeight: '700' }}>{profileColor.toUpperCase()}</span>
              </div>
            </div>
            
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.9rem', color: '#ff5c8d', fontWeight: 'bold' }}>Page Color</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                <input 
                  type="color" 
                  value={pageColor} 
                  onChange={(e) => setPageColor(e.target.value)} 
                  style={{ width: '46px', height: '46px', border: 'none', borderRadius: '10px', cursor: 'pointer', outline: 'none' }}
                />
                <span style={{ fontSize: '0.9rem', color: '#555', fontWeight: '700' }}>{pageColor.toUpperCase()}</span>
              </div>
            </div>
          </div>

          {error && <p className="error-message" style={{ margin: '0 0 5px 0', padding: '12px', borderRadius: '10px', background: 'rgba(255,51,102,0.1)', border: '1px solid #ff3366', color: '#ff3366', fontSize: '0.9rem' }}>{error}</p>}

          <button 
            type="submit" 
            className="btn-confirm" 
            disabled={loading}
            style={{ 
              height: '56px', 
              fontSize: '1.2rem', 
              fontWeight: 'bold', 
              background: 'linear-gradient(135deg, #ff5c8d 0%, #ff9ec1 100%)',
              border: 'none',
              borderRadius: '14px',
              color: 'white',
              boxShadow: '0 8px 24px rgba(255, 92, 141, 0.35)',
              cursor: 'pointer',
              transition: 'transform 0.2s ease'
            }}
          >
            Save & Enter Feed ✨
          </button>
        </form>

        {/* Right Side Visual Panel - Perfectly Scaled & Beautiful */}
        <div style={{ 
          flex: '0.8', 
          background: 'linear-gradient(135deg, #ff9ec1 0%, #ffe4e8 100%)', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          alignItems: 'center',
          padding: '40px',
          color: '#ff3366',
          textAlign: 'center',
          gap: '20px',
          borderLeft: '3px solid #ff9ec1'
        }}>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '2.5rem', fontWeight: '900', margin: 0, letterSpacing: '-1px' }}>Welcome</h2>
          <p style={{ fontSize: '1rem', fontWeight: '700', opacity: 0.9, maxWidth: '240px', lineHeight: '1.4' }}>
            Strictly Google Authenticated
          </p>
          <div style={{ 
            width: '120px', 
            height: '120px', 
            borderRadius: '50%', 
            border: `5px solid ${profileColor}`, 
            background: pageColor, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontSize: '3rem', 
            marginTop: '10px', 
            boxShadow: '0 12px 30px rgba(255, 92, 141, 0.4)',
            transition: 'all 0.3s ease'
          }}>
            ✨
          </div>
          <span style={{ fontSize: '0.85rem', color: '#ff5c8d', fontWeight: '800', marginTop: '10px' }}>Your Vibe is ready!</span>
        </div>
      </div>
    </div>
  );
};

export default OAuthRegisterPage;
