import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Auth.css';
import { supabase } from '../config/supabaseClient';
import LoadingModal from '../components/LoadingModal';

const StarOutline = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`star-sticker ${className}`}>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Create the account
      const { data: accountData, error: accountError } = await supabase
        .from('account')
        .insert([{ accountEmail: email, accountPassword: password }])
        .select()
        .single();

      if (accountError) throw accountError;

      // 2. Create the associated profile with the username
      const { error: profileError } = await supabase
        .from('profile')
        .insert([{ 
          profileEmail: email, 
          profileUser: username.startsWith('@') ? username : `@${username}`,
          profileRole: 'Member'
        }]);

      if (profileError) throw profileError;

      alert('Registration successful! Please login.');
      navigate('/signin');
    } catch (err) {
      setError(err.message);
      console.error('Error registering:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;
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
          title="Initializing Your Account" 
          message="Creating your profile shortly. Please wait." 
        />
      )}

      <h1 className="auth-title">Welcome</h1>

      <div className="auth-card">
        <form className="auth-left" onSubmit={handleRegister}>
          <div className="form-group">
            <label>Enter Username:</label>
            <div className="input-wrapper">
              <input 
                type="text" 
                placeholder="@meowlyyyy" 
                className="auth-input" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <p className="input-hint">Limit to 25 characters</p>
          </div>

          <div className="form-group">
            <label>Enter Email Address:</label>
            <div className="input-wrapper">
              <input 
                type="email" 
                placeholder="@meowlysantos@gmail.com" 
                className="auth-input" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Enter Password:</label>
            <div className="input-wrapper">
              <input 
                type={showPassword ? "text" : "password"} 
                className="auth-input" 
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div onClick={() => setShowPassword(!showPassword)} className="password-toggle">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </div>
            </div>
            <p className="input-hint">Make sure to remember your password!</p>
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="btn-confirm" disabled={loading}>
            {loading ? 'Confirming...' : 'Confirm'}
          </button>

          <div className="divider">OR</div>

          <div className="google-auth-box">
            <span className="google-box-text">Sign in with Google</span>
            <button type="button" className="btn-google-pill" onClick={handleGoogleSignIn}>
              <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="Google" />
            </button>
          </div>

          <div className="auth-footer-links">
            <Link to="/signin">Already have an Account?</Link>
            <Link to="/signin" style={{ textDecoration: 'underline' }}>Sign In.</Link>
          </div>
        </form>

        <div className="auth-right">
          <h2>Sign up</h2>
          <p>We're glad to have you!</p>
          <Link to="#" className="admin-link-corner">Log in as Admin</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
