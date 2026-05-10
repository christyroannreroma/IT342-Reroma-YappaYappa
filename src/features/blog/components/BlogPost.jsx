import React, { useState, useEffect } from 'react';
import { Heart, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../../../shared/config/supabaseClient';
import '../styles/Blog.css';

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
    </div>
  );
};

export default BlogPost;
