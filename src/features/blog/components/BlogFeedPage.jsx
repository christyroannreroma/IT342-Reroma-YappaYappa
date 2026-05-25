import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogService } from '../api/blogService';
import BlogPost from './BlogPost';
import LoadingModal from '../../../shared/components/LoadingModal';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import '../styles/Blog.css';

const BlogFeedPage = ({ user }) => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const mergedBlogs = await blogService.fetchBlogs();
      setBlogs(mergedBlogs);
    } catch (err) {
      console.error('Error fetching blogs:', err);
      setError('The database query timed out or failed. Make sure your database table schema matches.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingModal title="Fetching Feed" message="Connecting to Supabase... Please wait." />;
  }

  return (
    <div className="feed-page">
      <header className="feed-header">
        <h1 className="feed-title">Blog Feed</h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-create" onClick={fetchBlogs} style={{ background: '#ffe4e8', color: '#ff5c8d', border: '2px solid #ff9ec1' }}>
            <RefreshCw size={20} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button className="btn-create" onClick={() => navigate('/blog/create')}>
            <span>Create</span>
            <Plus size={24} />
          </button>
        </div>
      </header>

      <div className="feed-content">
        {error ? (
          <div className="empty-feed glass" style={{ padding: '40px', border: '3px solid #ff9ec1', background: 'rgba(255,228,232,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <AlertCircle size={48} color="#ff3366" style={{ filter: 'drop-shadow(0 0 8px rgba(255, 51, 102, 0.4))' }} />
            <h3 style={{ fontFamily: 'Outfit, sans-serif', color: '#ff3366', margin: 0, fontSize: '1.4rem' }}>Database Connection Timeout</h3>
            <p style={{ color: '#666', maxWidth: '400px', margin: '0 auto', fontSize: '0.95rem', lineHeight: '1.5' }}>
              {error}
            </p>
            <button className="btn-create" onClick={fetchBlogs} style={{ marginTop: '10px' }}>
              <span>Retry Query</span>
            </button>
          </div>
        ) : blogs.length > 0 ? (
          blogs.map(post => (
            <BlogPost 
              key={post.blogID} 
              post={post} 
              currentUserEmail={user?.accountEmail} 
              isAdmin={user?.isAdmin}
              onPostDelete={(deletedId) => setBlogs(prev => prev.filter(b => b.blogID !== deletedId))}
            />
          ))
        ) : (
          <div className="empty-feed">
            <p>No blogs yet. Be the first to post!</p>
          </div>
        )}
      </div>
      
      <style>{`
        .spin {
          animation: spinAnimation 1s linear infinite;
        }
        @keyframes spinAnimation {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default BlogFeedPage;
