import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { profileService } from '../api/profileService';
import { ArrowLeft, Pencil, Heart, User } from 'lucide-react';
import LoadingModal from '../../../shared/components/LoadingModal';
import BlogPost from '../../blog/components/BlogPost';
import '../styles/Profile.css';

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
    const loadData = async () => {
      if (!viewingEmail) return;
      try {
        setLoading(true);
        const [profileData, blogsData] = await Promise.all([
          profileService.fetchProfile(viewingEmail),
          profileService.fetchAuthoredBlogs(viewingEmail)
        ]);
        setProfile(profileData);
        setAuthoredBlogs(blogsData);
      } catch (err) {
        console.error('Error loading profile data:', err);
        setError('Could not load profile data');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [viewingEmail]);

  const handleLikeToggle = (blogId, isLiked, newCount) => {
    // 1. Update the authoredBlogs list locally to keep post counts in sync
    setAuthoredBlogs(prev => prev.map(post => {
      if (post.blogID === blogId) {
        return { ...post, blogLikes: newCount };
      }
      return post;
    }));

    // 2. Recalculate totalHearts instantly in profile header state
    setProfile(prev => {
      if (!prev) return prev;
      const difference = isLiked ? 1 : -1;
      return {
        ...prev,
        totalHearts: Math.max(0, (prev.totalHearts || 0) + difference)
      };
    });
  };

  const handlePostDelete = (deletedId) => {
    setAuthoredBlogs(prev => prev.filter(b => b.blogID !== deletedId));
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
                  {profile?.profileUser?.startsWith('@') ? profile.profileUser : `@${profile?.profileUser || 'username'}`}
                </h2>
                <p className="profile-email-italic">
                  {viewingEmail}
                </p>
                <p className="profile-bio-bold-blue" style={{ color: customTextColor }}>
                  {profile?.profileBio || 'supercute kitty<33'}
                </p>
                <div className="profile-stats-row">
                  <span className="stat-item">
                    {profile?.totalHearts !== undefined && profile?.totalHearts !== null ? profile.totalHearts : 0}{' '}
                    <Heart size={14} className="heart-icon-small" />
                  </span>
                  <span className="dot-spacer">•</span>
                  <span className="stat-member">{profile?.profileRole || 'Member'}</span>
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
                  isAdmin={user?.isAdmin}
                  onLikeToggle={handleLikeToggle}
                  onPostDelete={handlePostDelete}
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
    </div>
  );
};

export default ProfilePage;
