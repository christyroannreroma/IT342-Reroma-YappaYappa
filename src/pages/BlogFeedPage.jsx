import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';
import BlogPost from '../components/BlogPost';
import LoadingModal from '../components/LoadingModal';
import { Plus } from 'lucide-react';

const BlogFeedPage = ({ user }) => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch all blog posts
      const { data: postsData, error: postsError } = await supabase
        .from('blogPost')
        .select('*')
        .order('blogDate', { ascending: false });

      if (postsError) throw postsError;

      // 2. Fetch all unique authors (profiles)
      const authorEmails = [...new Set(postsData.map(p => p.authorEmail))].filter(Boolean);
      const { data: profilesData, error: profilesError } = await supabase
        .from('profile')
        .select('profileEmail, profileUser, avatarURL')
        .in('profileEmail', authorEmails);

      if (profilesError) throw profilesError;

      // 3. Manually join the data
      const mergedBlogs = postsData.map(post => ({
        ...post,
        profiles: profilesData.find(p => p.profileEmail === post.authorEmail) || null
      }));

      setBlogs(mergedBlogs);
    } catch (err) {
      console.error('Error fetching blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingModal title="Fetching Feed" message="Loading the latest blogs from the community." />;
  }

  return (
    <div className="feed-page">
      <header className="feed-header">
        <h1 className="feed-title">Blog Feed</h1>
        <button className="btn-create" onClick={() => navigate('/blog/create')}>
          <span>Create</span>
          <Plus size={24} />
        </button>
      </header>

      <div className="feed-content">
        {blogs.length > 0 ? (
          blogs.map(post => (
            <BlogPost 
              key={post.blogID} 
              post={post} 
              currentUserEmail={user?.accountEmail} 
            />
          ))
        ) : (
          <div className="empty-feed">
            <p>No blogs yet. Be the first to post!</p>
          </div>
        )}
      </div>

      <style>{`
        .feed-page {
          padding-top: 40px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .feed-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 5% 40px;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }
        .feed-title {
          font-size: 3.5rem;
          font-weight: 800;
          color: #ff8fa3;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.05);
          margin: 0;
        }
        .btn-create {
          background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
          border: none;
          padding: 12px 30px;
          border-radius: 50px;
          color: white;
          font-weight: 700;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 0 10px 20px rgba(255, 154, 158, 0.3);
        }
        .btn-create:hover {
          transform: scale(1.05) translateY(-3px);
          box-shadow: 0 15px 30px rgba(255, 154, 158, 0.4);
        }
        .btn-create span {
          letter-spacing: 0.5px;
        }
        .feed-content {
          animation: slideUp 0.6s ease-out;
          padding-bottom: 80px;
        }
        .empty-feed {
          text-align: center;
          padding: 100px 20px;
          color: #999;
          font-weight: 500;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default BlogFeedPage;
