import React, { useState, useEffect } from 'react';
import { Heart, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';

const BlogPost = ({ post, compact = false, currentUserEmail }) => {
  const { 
    blogID, blogTitle, blogDesc, blogImage, blogColor, blogLikes, profiles,
    title_bold, title_font, title_color,
    body_bold, body_font, body_color
  } = post;
  
  // Local state for likes to provide instant feedback
  const [likesCount, setLikesCount] = useState(blogLikes || 0);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    // Check localStorage for like status - specific to CURRENT USER
    const storageKey = `yappa_liked_posts_${currentUserEmail}`;
    const likedPosts = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (likedPosts[blogID]) {
      setIsLiked(true);
    } else {
      setIsLiked(false);
    }
  }, [blogID, currentUserEmail]);

  const handleLike = async () => {
    if (!currentUserEmail) return;

    const newLikedStatus = !isLiked;
    const newCount = newLikedStatus ? likesCount + 1 : Math.max(0, likesCount - 1);

    // 1. Update local state
    setIsLiked(newLikedStatus);
    setLikesCount(newCount);

    // 2. Update localStorage - specific to CURRENT USER
    const storageKey = `yappa_liked_posts_${currentUserEmail}`;
    const likedPosts = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (newLikedStatus) {
      likedPosts[blogID] = true;
    } else {
      delete likedPosts[blogID];
    }
    localStorage.setItem(storageKey, JSON.stringify(likedPosts));

    // 3. Update Supabase
    try {
      const { error } = await supabase
        .from('blogPost')
        .update({ blogLikes: newCount })
        .eq('blogID', blogID);
      
      if (error) throw error;
    } catch (err) {
      console.error('Error updating likes:', err);
      // Rollback on error if needed, but for better UX we often stay optimistic
    }
  };

  // Use profile data if available
  const authorName = profiles?.profileUser || '@username';
  const authorAvatar = profiles?.avatarURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix";
  const authorStatus = "Member";

  return (
    <div 
      className={`blog-post-card shadow-lg ${compact ? 'compact-view' : ''}`} 
      style={{ backgroundColor: blogColor || '#e6f7ff' }}
    >
      <header className="post-header">
        <div className="author-info">
          <img src={authorAvatar} alt="Author" className="author-avatar" />
          <div className="author-meta">
            <Link to={`/profile/${post.authorEmail}`} className="author-handle">
              {authorName}
            </Link>
            <span className="author-status">{authorStatus}</span>
          </div>
        </div>
        <Flag size={20} className="flag-icon" />
      </header>

      {blogImage && (
        <div className="post-image-container">
          <img src={blogImage} alt="Post Content" className="post-image" />
        </div>
      )}

      <div className="post-content">
        <h2 
          className="post-title"
          style={{ 
            fontWeight: title_bold ? '800' : '400',
            fontFamily: title_font || 'inherit',
            color: title_color || '#ff0000'
          }}
        >{blogTitle}</h2>
        <p 
          className="post-desc"
          style={{ 
            fontWeight: body_bold ? '700' : '400',
            fontFamily: body_font || 'inherit',
            color: body_color || '#444'
          }}
        >{blogDesc}</p>
      </div>

      <footer className="post-footer">
        <div className="like-section" onClick={handleLike}>
          <Heart 
            size={compact ? 22 : 28} 
            className={`heart-icon ${isLiked ? 'active' : ''}`} 
            fill={isLiked ? "#ff9ec1" : "none"} 
            strokeWidth={2} 
          />
          <span className="like-count">{likesCount}</span>
        </div>
      </footer>

      <style>{`
        .blog-post-card {
          width: 100%;
          max-width: 1200px; /* Widened as requested (black box) */
          margin: 0 auto 50px;
          border-radius: 20px;
          overflow: hidden;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          border: 1px solid rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
          background: #fff;
        }
        .blog-post-card.compact-view {
          max-width: 100%; /* Fill the grid column */
          margin-bottom: 0; /* Managed by grid gap */
          border-radius: 25px;
        }
        .post-header {
          padding: 20px 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .author-info {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        .author-avatar {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          border: 2px solid #fff;
          object-fit: cover;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }
        .blog-post-card.compact-view .author-avatar {
          width: 35px;
          height: 35px;
        }
        .author-meta {
          display: flex;
          flex-direction: column;
        }
        .author-handle {
          font-weight: 700;
          color: #3b82f6;
          font-size: 1rem;
        }
        .author-status {
          font-size: 0.8rem;
          color: #888;
        }
        .flag-icon {
          color: #ffcce0;
          cursor: pointer;
          transition: color 0.2s;
        }
        .flag-icon:hover {
          color: #ff9ec1;
        }
        .post-image-container {
          width: 100%;
          display: flex;
          justify-content: center;
          padding: 0;
          overflow: hidden; /* For cropping effect */
          max-height: 390px; /* Increased by 15% on both up and down (30% total) */
        }
        .blog-post-card.compact-view .post-image-container {
          max-height: 220px; /* Shorter image for card-view on profiles */
        }
        .post-image {
          width: 100%; /* Revert to 100% width as per screenshot */
          height: 100%;
          min-height: 390px;
          object-fit: cover;
          object-position: center; /* This effectively crops 10% from top and bottom */
          display: block;
          transition: transform 0.5s ease;
        }
        .blog-post-card.compact-view .post-image {
          min-height: 220px;
        }
        .blog-post-card:hover .post-image {
          transform: scale(1.02);
        }
        .post-content {
          padding: 25px 40px;
        }
        .blog-post-card.compact-view .post-content {
          padding: 15px 25px;
        }
        .post-title {
          font-size: 1.6rem;
          font-weight: 800;
          color: #ff0000;
          margin-bottom: 12px;
          text-transform: uppercase;
        }
        .blog-post-card.compact-view .post-title {
          font-size: 1.2rem;
        }
        .post-desc {
          font-size: 1.1rem;
          color: #444;
          line-height: 1.6;
        }
        .blog-post-card.compact-view .post-desc {
          font-size: 1rem;
        }
        .post-footer {
          padding: 10px 40px 30px;
        }
        .blog-post-card.compact-view .post-footer {
          padding: 5px 25px 20px;
        }
        .like-section {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          width: fit-content;
          transition: transform 0.2s;
        }
        .like-section:hover {
          transform: scale(1.05);
        }
        .heart-icon {
          color: #ff9ec1;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .heart-icon.active {
          color: #ff4d94;
          transform: scale(1.1);
        }
        .like-count {
          font-size: 1.1rem;
          color: #999;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};

export default BlogPost;
