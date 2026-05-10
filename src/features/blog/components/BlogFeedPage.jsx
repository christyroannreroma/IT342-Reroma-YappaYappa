import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogService } from '../api/blogService';
import BlogPost from './BlogPost';
import LoadingModal from '../../../shared/components/LoadingModal';
import { Plus } from 'lucide-react';
import '../styles/Blog.css';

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
      const mergedBlogs = await blogService.fetchBlogs();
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
    </div>
  );
};

export default BlogFeedPage;
