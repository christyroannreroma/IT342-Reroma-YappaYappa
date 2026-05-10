import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';
import { ArrowLeft, Pencil, Heart, User } from 'lucide-react';
import LoadingModal from '../components/LoadingModal';
import BlogPost from '../components/BlogPost';

const ProfilePage = ({ user }) => {
  const navigate = useNavigate();
  const { email } = useParams();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [authoredBlogs, setAuthoredBlogs] = useState([]);

  // Determine whose profile we are viewing
  const viewingEmail = email || user?.accountEmail;
  const isOwnProfile = viewingEmail === user?.accountEmail;

  useEffect(() => {
    fetchProfile();
    fetchAuthoredBlogs();
  }, [viewingEmail]); // Refetch if viewingEmail changes (e.g., navigating between profiles)

  const fetchAuthoredBlogs = async () => {
    if (!viewingEmail) return;
    try {
      const { data, error } = await supabase
        .from('blogPost')
        .select('*')
        .eq('authorEmail', viewingEmail)
        .order('blogDate', { ascending: false });

      if (error) throw error;
      setAuthoredBlogs(data || []);
    } catch (err) {
      console.error('Error fetching authored blogs:', err);
    }
  };

  const fetchProfile = async () => {
    if (!viewingEmail) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profile')
        .select('*')
        .eq('profileEmail', viewingEmail)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setProfile(data);
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Could not load profile data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingModal title="Fetching Profile" message="We're getting your profile ready. Please wait." />;
  }

  const defaultAvatar = "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix";
  
  // Custom Visuals
  const cardColor = profile?.pageColor || '#fff4d1';
  const avatarBorder = profile?.profileColor || '#8b0000';
  const customTextColor = profile?.textColor || '#444';

  return (
    <div className="profile-page-wrapper">
      <div className="profile-content-container">
        {/* Header Section */}
        <div className="header-actions">
          <h1 className="main-title">{isOwnProfile ? 'Profile' : 'Author'}</h1>
          {isOwnProfile && (
            <button className="btn-edit-pill" onClick={() => navigate('/profile/edit')}>
              Edit Profile <Pencil size={18} />
            </button>
          )}
        </div>

        {/* Main Profile Card */}
        <div className="profile-main-card glass">
          {/* Top Cover Section */}
          <div 
            className="cover-image-area"
            style={{ 
              backgroundImage: profile?.coverURL ? `url(${profile.coverURL})` : 'none',
              backgroundColor: '#eee' 
            }}
          ></div>

          {/* Bottom Info Section */}
          <div className="info-area" style={{ backgroundColor: cardColor }}>
            <div className="avatar-overlap-container">
              <div 
                className="avatar-circle-overlap" 
                style={{ borderColor: avatarBorder }}
              >
                <img 
                  src={profile?.avatarURL || defaultAvatar} 
                  alt="Avatar" 
                />
              </div>
              
              <div className="user-details-group">
                <h2 className="profile-username" style={{ color: customTextColor }}>
                  @{profile?.profileUser || 'username'}
                </h2>
                <p className="profile-email-italic">
                  {viewingEmail}
                </p>
                <p className="profile-bio-bold-blue" style={{ color: customTextColor }}>
                  {profile?.profileBio || 'supercute kitty<33'}
                </p>
                <div className="profile-stats-row">
                  <span className="stat-item">798 <Heart size={14} className="heart-icon-small" /></span>
                  <span className="dot-spacer">•</span>
                  <span className="stat-member">Member</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Blogs Section */}
        <div className="blogs-header-container">
          <h2 className="blogs-section-title">Blogs</h2>
          <div className="blogs-styled-area glass-scroll">
            {authoredBlogs.length > 0 ? (
              authoredBlogs.map(post => (
                <BlogPost 
                  key={post.blogID} 
                  post={{ ...post, profiles: profile }} 
                  compact={true} 
                  currentUserEmail={user?.accountEmail}
                />
              ))
            ) : (
              <div className="empty-blogs">
                <p>You haven't posted any blogs yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Section */}
        <div className="footer-actions">
          <button className="btn-back-pill" onClick={() => navigate('/feed')}>
            Back <ArrowLeft size={18} />
          </button>
        </div>
      </div>

      <style>{`
        .profile-page-wrapper {
          min-height: 100vh;
          width: 100%;
          background: #fad0c4;
          background-image: radial-gradient(circle, rgba(255,255,255,0.4) 6%, transparent 0),
                            radial-gradient(circle, rgba(255,255,255,0.4) 6%, transparent 0);
          background-size: 100px 100px;
          background-position: 0 0, 50px 50px;
          background-attachment: fixed;
          padding: 60px 20px;
          display: flex;
          justify-content: center;
        }
        .profile-content-container {
          width: 100%;
          max-width: 1000px;
          display: flex;
          flex-direction: column;
          gap: 25px;
        }
        .header-actions {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding: 0 10px;
        }
        .main-title {
          font-size: 4rem;
          font-weight: 800;
          color: #ff9fb4;
          margin: 0;
          line-height: 1;
          text-shadow: 0 4px 10px rgba(0,0,0,0.05);
        }
        .btn-edit-pill {
          background: #ffadb7;
          border: none;
          padding: 12px 25px;
          border-radius: 50px;
          color: white;
          font-weight: 700;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          box-shadow: 0 5px 15px rgba(255, 173, 183, 0.4);
          transition: transform 0.2s;
        }
        .btn-edit-pill:hover {
          transform: translateY(-2px);
          background: #ff8e9b;
        }
        .profile-main-card {
          width: 100%;
          border-radius: 40px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(10px);
          display: flex;
          flex-direction: column;
          box-shadow: 0 15px 40px rgba(0,0,0,0.08);
        }
        .cover-image-area {
          height: 250px;
          width: 100%;
          background-size: cover;
          background-position: center;
        }
        .info-area {
          padding: 0 60px 50px 60px;
          position: relative;
          min-height: 200px;
        }
        .avatar-overlap-container {
          display: flex;
          gap: 40px;
          align-items: flex-start;
          margin-top: -80px;
        }
        .avatar-circle-overlap {
          width: 220px;
          height: 220px;
          border-radius: 50%;
          border: 12px solid #8b0000;
          background: white;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
          flex-shrink: 0;
        }
        .avatar-circle-overlap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .user-details-group {
          margin-top: 100px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .profile-username {
          font-size: 2.5rem;
          font-weight: 800;
          color: #ff9fb4;
          margin: 0;
        }
        .profile-email-italic {
          font-size: 1.2rem;
          font-style: italic;
          color: #3182ce;
          margin: 0;
          text-decoration: underline;
          cursor: pointer;
        }
        .profile-bio-bold-blue {
          font-size: 1.1rem;
          font-weight: 800;
          font-style: italic;
          margin: 0;
          word-break: break-word;
          max-width: 400px;
        }
        .profile-stats-row {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #999;
          font-size: 1.1rem;
          margin-top: 5px;
        }
        .stat-item {
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .heart-icon-small {
          fill: #999;
          stroke: none;
        }
        .dot-spacer {
          font-size: 1.5rem;
          line-height: 1;
        }
        .blogs-header-container {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .blogs-section-title {
          font-size: 3.5rem;
          font-weight: 900;
          background: linear-gradient(90deg, #ff9a9e 0%, #d291bc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0;
          padding-left: 10px;
          letter-spacing: -1px;
        }
        .blogs-styled-area {
          min-height: 400px;
          max-height: 80vh;
          width: 100%;
          background: rgba(255, 255, 255, 0.4);
          border-radius: 40px;
          backdrop-filter: blur(15px);
          padding: 30px;
          overflow-y: auto;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 25px;
          border: 1px solid rgba(255,255,255,0.4);
          box-shadow: inset 0 0 20px rgba(0,0,0,0.02);
        }
        .glass-scroll::-webkit-scrollbar {
          width: 8px;
        }
        .glass-scroll::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.05);
          border-radius: 10px;
        }
        .glass-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 159, 180, 0.5);
          border-radius: 10px;
        }
        .empty-blogs {
          text-align: center;
          padding: 60px;
          color: #999;
          font-weight: 600;
        }
        .footer-actions {
          display: flex;
          justify-content: flex-end;
          padding: 10px 0;
        }
        .btn-back-pill {
          background: #ffadb7;
          border: none;
          padding: 12px 35px;
          border-radius: 50px;
          color: white;
          font-weight: 700;
          font-size: 1.4rem;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          box-shadow: 0 5px 20px rgba(255, 173, 183, 0.4);
          transition: transform 0.2s;
        }
        .btn-back-pill:hover {
          transform: scale(1.05);
        }
        .loading-container {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.8rem;
          font-weight: 700;
          color: #ff9fb4;
          background: #fad0c4;
        }
      `}</style>
    </div>
  );
};

export default ProfilePage;
