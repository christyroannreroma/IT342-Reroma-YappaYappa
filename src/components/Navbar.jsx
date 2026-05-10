import React, { useState, useEffect } from 'react';
import { Home, Info, Settings, Star, Bell, LogOut, ChevronDown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';
import bubbleLogo from '../assets/bubble_logo.png';

const Navbar = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [avatar, setAvatar] = useState("https://api.dicebear.com/7.x/avataaars/svg?seed=Felix");

  useEffect(() => {
    if (user) {
      fetchUserAvatar();
    }
  }, [user]);

  const fetchUserAvatar = async () => {
    try {
      const { data, error } = await supabase
        .from('profile')
        .select('avatarURL')
        .eq('profileEmail', user.accountEmail)
        .single();

      if (error) throw error;
      if (data?.avatarURL) {
        setAvatar(data.avatarURL);
      }
    } catch (err) {
      console.error('Error fetching navbar avatar:', err);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate('/');
  };

  return (
    <nav className="navbar glass">
      <div className="nav-left">
        <Link to="/" className="nav-logo-link">
          <img src={bubbleLogo} alt="YappaYappa Logo" className="nav-logo" />
          <span className="logo-text">yappa<span>yappa</span></span>
        </Link>
      </div>
      <div className="nav-right">
        {user ? (
          <div className="nav-logged-in">
            <div className="nav-icons">
              <Link to="/feed" className="nav-icon-link"><Home size={28} /></Link>
              <Link to="#" className="nav-icon-link"><Star size={28} /></Link>
              <Link to="#" className="nav-icon-link"><Bell size={28} /></Link>
              <Link to="#" className="nav-icon-link"><Settings size={28} /></Link>
              <Link to="#" className="nav-icon-link"><Info size={28} /></Link>
            </div>
            <Link to={`/profile/${user.accountEmail}`} className="user-profile">
              <img 
                src={avatar} 
                alt="Profile" 
                className="profile-img" 
              />
              <ChevronDown size={20} className="nav-chevron" />
              <button 
                onClick={(e) => { e.preventDefault(); handleLogout(); }} 
                className="logout-tooltip"
              >
                <LogOut size={16} />
              </button>
            </Link>
          </div>
        ) : (
          <div className="nav-auth-container">
            <div className="nav-icons">
              <Link to="/" className="nav-icon-link"><Home size={24} /></Link>
              <a href="#" className="nav-icon-link"><Info size={24} /></a>
              <a href="#" className="nav-icon-link"><Settings size={24} /></a>
            </div>
            <div className="nav-auth">
              <Link to="/signin" className="btn-signin">Sign in</Link>
              <Link to="/register" className="btn-register">Register</Link>
            </div>
          </div>
        )}
      </div>
      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 5%;
          border-radius: 0;
          z-index: 2000;
          border: none;
          border-bottom: 1px solid rgba(255, 255, 255, 0.3);
        }
        .nav-logo {
          height: 50px;
          width: 50px;
          object-fit: cover;
          border-radius: 50%;
          transition: transform 0.3s ease;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }
        .nav-logo:hover {
          transform: scale(1.1) rotate(5deg);
        }
        .nav-logo-link {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
        }
        .logo-text {
          font-family: 'Outfit', sans-serif;
          font-weight: 900;
          font-size: 2rem;
          background: linear-gradient(90deg, #ff9a9e 0%, #fad0c4 99%, #fad0c4 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -1px;
        }
        .logo-text span {
          background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .nav-right {
          display: flex;
          align-items: center;
          gap: 30px;
        }
        .nav-logged-in {
          display: flex;
          align-items: center;
          gap: 25px;
        }
        .nav-icon-link {
          color: #ff9ec1;
          transition: transform 0.2s ease, color 0.2s ease, filter 0.2s ease;
          display: flex;
          align-items: center;
        }
        .nav-icon-link:hover {
          transform: translateY(-3px);
          color: #ff5c8d;
          filter: drop-shadow(0 0 8px rgba(255, 92, 141, 0.3));
        }
        .nav-icons {
          display: flex;
          gap: 25px;
        }
        .user-profile {
          position: relative;
          display: flex;
          align-items: center;
          gap: 5px;
          text-decoration: none;
        }
        .profile-img {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          border: 3px solid #ff9ec1;
          padding: 2px;
          cursor: pointer;
          transition: transform 0.3s ease;
        }
        .nav-chevron {
          color: #ff9ec1;
          background: rgba(255, 158, 193, 0.1);
          border-radius: 6px;
          padding: 2px;
        }
        .profile-img:hover {
          transform: scale(1.1);
        }
        .logout-tooltip {
          position: absolute;
          right: -10px;
          bottom: -10px;
          background: #ff5c8d;
          color: white;
          border: none;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: 10;
        }
        .user-profile:hover .logout-tooltip {
          opacity: 1;
        }
        .nav-auth-container {
          display: flex;
          align-items: center;
          gap: 30px;
        }
        .nav-auth {
          display: flex;
          gap: 12px;
        }
        .btn-signin, .btn-register {
          padding: 10px 20px;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.9rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .btn-signin {
          background: #ffadb7;
          color: white;
        }
        .btn-register {
          background: #ffe4e8;
          color: #ff5c8d;
        }
        .btn-signin:hover, .btn-register:hover {
          transform: translateY(-2px);
          filter: brightness(1.05);
          box-shadow: 0 4px 15px rgba(255, 92, 141, 0.2);
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
