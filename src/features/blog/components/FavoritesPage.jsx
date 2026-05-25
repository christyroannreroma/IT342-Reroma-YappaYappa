import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogService } from '../api/blogService';
import BlogPost from './BlogPost';
import LoadingModal from '../../../shared/components/LoadingModal';
import { ArrowLeft, Star } from 'lucide-react';
import '../styles/Blog.css';

const FavoritesPage = ({ user }) => {
  const navigate = useNavigate();
  const [favoritePosts, setFavoritePosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.accountEmail) {
      fetchFavorites();
    }
  }, [user]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const posts = await blogService.fetchFavorites(user.accountEmail);
      setFavoritePosts(posts);
    } catch (err) {
      console.error('Error fetching favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingModal title="Fetching Favorites" message="Loading your favorited posts from the database..." />;
  }

  return (
    <div className="feed-page">
      <header className="feed-header" style={{ gap: '20px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button 
            className="btn-back-bottom" 
            style={{ 
              margin: 0, 
              padding: '10px 20px', 
              boxShadow: 'none', 
              background: 'rgba(255, 158, 193, 0.1)', 
              color: '#ff5c8d', 
              border: '2px solid #ff9ec1' 
            }}
            onClick={() => navigate('/feed')}
          >
            <ArrowLeft size={20} />
            <span>Feed</span>
          </button>
          <h1 className="feed-title" style={{ fontSize: '3rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            My Stars <Star fill="#ff9ec1" color="#ff9ec1" size={32} style={{ filter: 'drop-shadow(0 0 8px rgba(255, 158, 193, 0.6))' }} />
          </h1>
        </div>
      </header>

      <div className="feed-content">
        {favoritePosts.length > 0 ? (
          favoritePosts.map(post => (
            <BlogPost 
              key={post.blogID} 
              post={post} 
              currentUserEmail={user?.accountEmail}
              isAdmin={user?.isAdmin}
              onPostDelete={(deletedId) => setFavoritePosts(prev => prev.filter(b => b.blogID !== deletedId))}
            />
          ))
        ) : (
          <div className="empty-feed" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
            <Star size={64} color="#ff9ec1" strokeWidth={1} style={{ opacity: 0.5 }} />
            <p style={{ fontSize: '1.2rem', color: '#ff9ec1', fontWeight: 600 }}>No starred posts yet!</p>
            <p style={{ color: '#aaa', maxWidth: '400px', margin: '0 auto', fontSize: '0.95rem' }}>
              Browse the feed and click the star icon on posts that inspire you to keep them here.
            </p>
            <button 
              className="btn-create" 
              onClick={() => navigate('/feed')}
              style={{ marginTop: '10px' }}
            >
              Go to Feed
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;
