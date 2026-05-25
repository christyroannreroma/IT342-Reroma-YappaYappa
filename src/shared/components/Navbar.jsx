import React, { useState, useEffect, useRef } from 'react';
import { Home, Star, Bell, LogOut, ChevronDown } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';
import { blogService } from '../../features/blog/api/blogService';
import bubbleLogo from '../assets/bubble_logo.png';

const Navbar = ({ user, setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignInPage = location.pathname === '/signin';
  const dropdownRef = useRef(null);
  const [avatar, setAvatar] = useState("https://api.dicebear.com/7.x/avataaars/svg?seed=Felix");
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchUserAvatar();
      fetchNotifications();

      // Poll notifications every 8 seconds for real-time responsiveness
      const interval = setInterval(fetchNotifications, 8000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Click outside to close notification dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUserAvatar = async () => {
    try {
      const { data, error } = await supabase
        .from('profile')
        .select('avatarURL')
        .eq('profileEmail', user.accountEmail)
        .single();

      if (!error && data?.avatarURL) {
        setAvatar(data.avatarURL);
      }
    } catch (err) {
      console.error('Error fetching navbar avatar:', err);
    }
  };

  const fetchNotifications = async () => {
    if (!user?.accountEmail) return;
    try {
      const notifs = await blogService.fetchNotifications(user.accountEmail);
      setNotifications(notifs);
      const unread = notifs.filter(n => !n.is_read).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error('Error fetching notifications in navbar:', err);
    }
  };

  const toggleNotifications = async () => {
    if (!showNotif && unreadCount > 0) {
      // Mark as read when opening
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      await blogService.markNotificationsAsRead(user.accountEmail);
    }
    setShowNotif(!showNotif);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate('/');
  };

  return (
    <nav className="navbar glass">
      <div className="nav-left">
        <Link to={user ? "/feed" : "/"} className="nav-logo-link">
          <img src={bubbleLogo} alt="YappaYappa Logo" className="nav-logo" />
          <span className="logo-text">yappa<span>yappa</span></span>
        </Link>
      </div>
      <div className="nav-right">
        {user ? (
          <div className="nav-logged-in">
            <div className="nav-icons" ref={dropdownRef}>
              <Link to="/feed" className="nav-icon-link"><Home size={28} /></Link>
              <Link to="/favorites" className="nav-icon-link"><Star size={28} /></Link>
              
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <button 
                  onClick={toggleNotifications} 
                  className={`nav-icon-link nav-btn-reset ${showNotif ? 'active' : ''}`}
                  aria-label="Toggle notifications"
                >
                  <Bell size={28} />
                  {unreadCount > 0 && (
                    <span className="notif-badge">{unreadCount}</span>
                  )}
                </button>

                {showNotif && (
                  <div className="notif-dropdown">
                    <div className="notif-header">
                      <h3>Activity Dropdown</h3>
                    </div>
                    <div className="notif-list glass-scroll">
                      {notifications.length > 0 ? (
                        notifications.map((n) => {
                          const sender = n.senderProfile?.profileUser || n.sender_email;
                          const senderAvatar = n.senderProfile?.avatarURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + n.sender_email;
                          
                          const isWarning = n.isLiked === false && n.isStarred === false;
                          
                          if (isWarning) {
                            return (
                              <div key={n.notifId} className={`notif-card warning-notif ${!n.is_read ? 'unread' : ''}`}>
                                <div className="notif-card-avatar-warn">⚠️</div>
                                <div className="notif-card-content">
                                  <p>
                                    <span className="post-title" style={{ color: '#ff3366', fontWeight: 'bold' }}>
                                      "{n.blogPost?.blogTitle || 'Your Post'}"
                                    </span>
                                    {" "}contains information that is against the ToS. Please edit or delete immediately.
                                  </p>
                                  <span className="notif-time">
                                    {n.created_at ? new Date(n.created_at).toLocaleDateString() : 'Just now'}
                                  </span>
                                </div>
                                {!n.is_read && <span className="unread-dot" />}
                              </div>
                            );
                          }

                          // Determine the branded text using notification columns or falls back
                          let actionText = "reacted to your post";
                          if (n.type === 'like' || n.isLiked === true) {
                            actionText = "liked the post";
                          } else if (n.type === 'favorite' || n.isStarred === true) {
                            actionText = "starred the post";
                          }

                          return (
                            <div key={n.notifId} className={`notif-card ${!n.is_read ? 'unread' : ''}`}>
                              <img 
                                src={senderAvatar} 
                                alt={sender} 
                                className="notif-card-avatar"
                              />
                              <div className="notif-card-content">
                                <p>
                                  <span className="sender-name">{sender}</span>
                                  {" "}{actionText}
                                  {n.blogPost?.blogTitle && (
                                    <span className="post-title"> "{n.blogPost.blogTitle}"</span>
                                  )}
                                </p>
                                <span className="notif-time">
                                  {n.created_at ? new Date(n.created_at).toLocaleDateString() : 'Just now'}
                                </span>
                              </div>
                              {!n.is_read && <span className="unread-dot" />}
                            </div>
                          );
                        })
                      ) : (
                        <div className="notif-empty">
                          <p>No activity yet! ✨</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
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
          !isSignInPage && (
            <div className="nav-auth-container">
              <div className="nav-icons">
                <Link to="/" className="nav-icon-link"><Home size={24} /></Link>
              </div>
              <div className="nav-auth">
                <Link to="/signin" className="btn-signin">Sign in</Link>
                <Link to="/signin" className="btn-register">Register</Link>
              </div>
            </div>
          )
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
        .nav-icon-link:hover, .nav-icon-link.active {
          transform: translateY(-3px);
          color: #ff5c8d;
          filter: drop-shadow(0 0 8px rgba(255, 92, 141, 0.3));
        }
        .nav-btn-reset {
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          position: relative;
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
        .notif-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          background: #ff3366;
          color: white;
          font-size: 0.75rem;
          font-weight: bold;
          border-radius: 50%;
          min-width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2px;
          box-shadow: 0 0 10px rgba(255, 51, 102, 0.6);
          animation: pulseBadge 2s infinite;
        }
        @keyframes pulseBadge {
          0% { transform: scale(1); }
          50% { transform: scale(1.15); box-shadow: 0 0 15px rgba(255, 51, 102, 0.8); }
          100% { transform: scale(1); }
        }
        .notif-dropdown {
          position: absolute;
          top: calc(100% + 15px);
          right: -100px;
          width: 340px;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(15px);
          -webkit-backdrop-filter: blur(15px);
          border: 1px solid rgba(255, 255, 255, 0.4);
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(255, 92, 141, 0.15);
          padding: 15px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          z-index: 3000;
          animation: slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .notif-header {
          border-bottom: 1px solid rgba(255, 158, 193, 0.2);
          padding-bottom: 8px;
        }
        .notif-header h3 {
          margin: 0;
          font-family: 'Outfit', sans-serif;
          font-size: 1.1rem;
          color: #ff5c8d;
        }
        .notif-list {
          max-height: 280px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding-right: 5px;
        }
        .notif-card {
          display: flex;
          gap: 10px;
          padding: 10px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.5);
          transition: background 0.2s ease, transform 0.2s ease;
          align-items: center;
          position: relative;
        }
        .notif-card:hover {
          background: rgba(255, 255, 255, 0.8);
          transform: translateX(3px);
        }
        .notif-card.unread {
          background: rgba(255, 158, 193, 0.15);
        }
        .notif-card-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid #ff9ec1;
          object-fit: cover;
        }
        .notif-card-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .notif-card-content p {
          margin: 0;
          font-size: 0.85rem;
          color: #444;
          line-height: 1.3;
        }
        .sender-name {
          font-weight: 700;
          color: #ff5c8d;
        }
        .post-title {
          font-style: italic;
          font-weight: 600;
          color: #555;
        }
        .notif-time {
          font-size: 0.75rem;
          color: #888;
        }
        .unread-dot {
          width: 8px;
          height: 8px;
          background: #ff3366;
          border-radius: 50%;
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          box-shadow: 0 0 8px rgba(255, 51, 102, 0.8);
        }
        .notif-empty {
          text-align: center;
          padding: 20px;
          color: #888;
          font-size: 0.9rem;
        }
        
        /* Warning Notifications */
        .notif-card.warning-notif {
          background: rgba(255, 229, 229, 0.9) !important;
          border: 2px solid #ffccd5;
        }
        .notif-card-avatar-warn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #ffcbd1;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.3rem;
          box-shadow: 0 4px 10px rgba(255, 51, 102, 0.15);
        }

        .glass-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .glass-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .glass-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 158, 193, 0.4);
          border-radius: 10px;
        }
        .glass-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 92, 141, 0.6);
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
