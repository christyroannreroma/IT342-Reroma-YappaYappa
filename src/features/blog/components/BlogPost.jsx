import React, { useState, useEffect } from 'react';
import { Heart, Flag, Star, X, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../../../shared/config/supabaseClient';
import { blogService } from '../api/blogService';
import '../styles/Blog.css';

const BlogPost = ({ post, compact = false, currentUserEmail, onLikeToggle, onPostDelete, isAdmin }) => {
  const { 
    blogID, blogTitle, blogDesc, blogContent, blogImage, blogColor, blogLikes, profiles,
    title_bold, title_font, title_color,
    body_bold, body_font, body_color
  } = post;
  
  // Local state for likes and favorites to provide instant feedback
  const [likesCount, setLikesCount] = useState(blogLikes || 0);
  const [isLiked, setIsLiked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  // Report states
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [othersText, setOthersText] = useState("");
  
  // Admin state
  const [showAdminMenu, setShowAdminMenu] = useState(false);

  const isOwner = currentUserEmail?.toLowerCase() === post.authorEmail?.toLowerCase();

  // Sync likesCount state with prop changes
  useEffect(() => {
    setLikesCount(blogLikes || 0);
  }, [blogLikes]);

  useEffect(() => {
    if (!currentUserEmail) return;

    // 1. Check local likes status
    const storageKey = `yappa_liked_posts_${currentUserEmail}`;
    const likedPosts = JSON.parse(localStorage.getItem(storageKey) || '{}');
    setIsLiked(!!likedPosts[blogID]);

    // 2. Check starred favorite status
    const checkFavorite = async () => {
      try {
        const starred = await blogService.getFavoriteStatus(currentUserEmail, blogID);
        setIsStarred(starred);
      } catch (err) {
        console.error('Error getting favorite status:', err);
      }
    };
    checkFavorite();
  }, [blogID, currentUserEmail]);

  const handleLike = async (e) => {
    if (e) e.stopPropagation();
    if (!currentUserEmail) return;

    const newLikedStatus = !isLiked;
    const newCount = newLikedStatus ? likesCount + 1 : Math.max(0, likesCount - 1);

    // 1. Update local state instantly
    setIsLiked(newLikedStatus);
    setLikesCount(newCount);

    if (onLikeToggle) {
      onLikeToggle(blogID, newLikedStatus, newCount);
    }

    // 2. Update localStorage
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
      await supabase
        .from('blogPost')
        .update({ blogLikes: newCount })
        .eq('blogID', blogID);
      
      // Update the author's totalHearts in the profile table
      if (post.authorEmail) {
        await blogService.recalculateTotalHearts(post.authorEmail);
      }
    } catch (err) {
      console.error('Error updating likes in database:', err);
    }

    // 4. Send notification if liked and not self
    if (newLikedStatus && post.authorEmail && post.authorEmail !== currentUserEmail) {
      try {
        await blogService.createNotification(post.authorEmail, currentUserEmail, blogID, 'like');
      } catch (err) {
        console.error('Error sending like notification:', err);
      }
    }
  };

  const handleStar = async (e) => {
    if (e) e.stopPropagation();
    if (!currentUserEmail) return;

    // optimistic UI
    const nextStarred = !isStarred;
    setIsStarred(nextStarred);

    try {
      const status = await blogService.toggleFavorite(currentUserEmail, blogID, post.authorEmail);
      setIsStarred(status);
    } catch (err) {
      console.error('Error toggling favorite:', err);
      setIsStarred(!nextStarred); // rollback on error
    }
  };

  const handleDoubleClick = () => {
    if (!isLiked) {
      handleLike();
    }
  };

  const handleReportSubmit = async () => {
    const reasonMapping = {
      "Adult Content": 1,
      "Bullying": 2,
      "False Information": 3,
      "Suicide or Self Harm": 4,
      "Others": 5
    };

    const payload = {
      blog_id: blogID,
      reportedAccount: post.authorEmail,
      submission: currentUserEmail,
      reportReason: reasonMapping[reportReason] || 5,
      otherDetail: reportReason === "Others" ? othersText : null
    };

    try {
      const { error } = await supabase.from('postReport').insert([payload]);
      if (error) throw error;
      
      console.log("Report submitted successfully to Database:", payload);
      alert("Report submitted successfully! Thank you for keeping our community safe. ✨");
    } catch (err) {
      console.error("Error submitting report to database:", err);
      alert("Failed to submit report. Please try again later.");
      return;
    }

    setShowReportModal(false);
    setReportReason("");
    setOthersText("");
  };

  // Use profile data if available
  const authorName = profiles?.profileUser || post.authorEmail?.split('@')[0] || '@username';
  const authorAvatar = profiles?.avatarURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + (post.authorEmail || 'Felix');
  const authorStatus = "Member";
  const displayDesc = blogDesc || blogContent || "";

  return (
    <div 
      className={`blog-post-card shadow-lg ${compact ? 'compact-view' : ''}`} 
      style={{ backgroundColor: blogColor || '#e6f7ff' }}
      onDoubleClick={handleDoubleClick}
    >
      <header className="post-header">
        <div className="author-info">
          <img src={authorAvatar} alt="Author" className="author-avatar" />
          <div className="author-meta">
            <Link to={`/profile/${post.authorEmail}`} className="author-handle" onClick={(e) => e.stopPropagation()}>
              {authorName}
            </Link>
            <span className="author-status">{authorStatus}</span>
          </div>
        </div>
        {isAdmin ? (
          <div className="admin-actions-container" style={{ position: 'relative' }}>
            <button 
              className="admin-badge-btn" 
              onClick={(e) => {
                e.stopPropagation();
                setShowAdminMenu(!showAdminMenu);
              }}
              style={{
                background: 'rgba(161, 140, 209, 0.15)',
                border: '2px solid #a18cd1',
                color: '#a18cd1',
                borderRadius: '12px',
                padding: '4px 10px',
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 'bold',
                fontSize: '0.8rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Shield size={14} /> Admin
            </button>
            
            {showAdminMenu && (
              <div className="admin-popout-menu glass" style={{ position: 'absolute', top: '100%', right: 0, zIndex: 100 }}>
                <button 
                  className="admin-menu-item warn"
                  onClick={async (e) => {
                    e.stopPropagation();
                    setShowAdminMenu(false);
                    if (confirm(`Send ToS violation warning to ${post.authorEmail}?`)) {
                      try {
                        const newNotifObj = {
                          user_email: post.authorEmail,
                          sender_email: currentUserEmail,
                          blog_id: blogID,
                          is_read: false,
                          created_at: new Date().toISOString(),
                          isLiked: false,
                          isStarred: false
                        };
                        const { error } = await supabase.from('notifications').insert([newNotifObj]);
                        if (error) throw error;
                        alert("Warning notification successfully sent!");
                      } catch (err) {
                        console.error("Error warning user:", err);
                        alert("Failed to send warning notification.");
                      }
                    }
                  }}
                >
                  Warn
                </button>
                <button 
                  className="admin-menu-item delete"
                  onClick={async (e) => {
                    e.stopPropagation();
                    setShowAdminMenu(false);
                    if (confirm("Are you sure you want to delete this post permanently?")) {
                      try {
                        const { error } = await supabase.from('blogPost').delete().eq('blogID', blogID);
                        if (error) throw error;
                        if (onPostDelete) {
                          onPostDelete(blogID);
                        }
                        alert("Post deleted successfully.");
                      } catch (err) {
                        console.error("Error deleting post:", err);
                        alert("Failed to delete post.");
                      }
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ) : (
          !isOwner && (
            <Flag 
              size={20} 
              className="flag-icon" 
              onClick={(e) => {
                e.stopPropagation();
                setShowReportModal(true);
              }}
              style={{ cursor: 'pointer' }}
            />
          )
        )}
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
        >{displayDesc}</p>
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

        <div className="star-section" onClick={handleStar} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Star 
            size={compact ? 22 : 28} 
            className={`star-icon-btn ${isStarred ? 'active' : ''}`}
            fill={isStarred ? "#ffd23f" : "none"} 
            color={isStarred ? "#ffd23f" : "#ff9ec1"}
            strokeWidth={2} 
          />
        </div>
      </footer>

      {showReportModal && (
        <div className="report-modal-overlay" onClick={() => setShowReportModal(false)}>
          <div className="report-modal-window glass" onClick={(e) => e.stopPropagation()}>
            <div className="report-modal-header">
              <h2 className="report-modal-title">Report Post</h2>
              <button className="report-modal-close-btn" onClick={() => setShowReportModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <div className="report-modal-body">
              <p className="report-modal-sub">Please select the reason why you are reporting this post:</p>
              
              <div className="report-options-list">
                {["Adult Content", "Bullying", "False Information", "Suicide or Self Harm", "Others"].map((reason) => (
                  <label key={reason} className="report-option-label">
                    <input 
                      type="radio" 
                      name={`report-reason-${blogID}`} 
                      value={reason}
                      checked={reportReason === reason}
                      onChange={() => setReportReason(reason)}
                      className="report-radio-input"
                    />
                    <span className="report-option-text">{reason}</span>
                  </label>
                ))}
              </div>
              
              {reportReason === "Others" && (
                <div className="report-others-textarea-container">
                  <textarea
                    placeholder="Please specify your reason here (up to 350 characters)..."
                    value={othersText}
                    onChange={(e) => setOthersText(e.target.value)}
                    maxLength={350}
                    className="report-others-textarea"
                  />
                  <div className="report-char-counter">
                    {othersText.length} / 350
                  </div>
                </div>
              )}
            </div>
            
            <div className="report-modal-footer">
              <button 
                className="report-submit-btn" 
                onClick={handleReportSubmit}
                disabled={!reportReason || (reportReason === "Others" && !othersText.trim())}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .star-icon-btn {
          transition: transform 0.2s ease, filter 0.2s ease;
        }
        .star-icon-btn:hover {
          transform: scale(1.2) rotate(15deg);
          filter: drop-shadow(0 0 8px rgba(255, 210, 63, 0.6));
        }
        .star-icon-btn.active {
          animation: popStar 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        @keyframes popStar {
          0% { transform: scale(0.6) rotate(-15deg); }
          50% { transform: scale(1.3) rotate(20deg); }
          100% { transform: scale(1) rotate(0); }
        }

        /* Report Modal Styles */
        .report-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 228, 232, 0.6);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
          animation: overlayFadeIn 0.2s ease;
        }
        .report-modal-window {
          background: rgba(255, 255, 255, 0.95);
          width: 90%;
          max-width: 480px;
          border-radius: 24px;
          border: 3px solid #ff9ec1;
          box-shadow: 0 20px 50px rgba(255, 158, 193, 0.3);
          overflow: hidden;
          padding: 25px 30px;
          position: relative;
          animation: modalScaleIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.1);
          display: flex;
          flex-direction: column;
          gap: 20px;
          box-sizing: border-box;
        }
        .report-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px dashed rgba(255, 158, 193, 0.3);
          padding-bottom: 12px;
        }
        .report-modal-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.8rem;
          font-weight: 900;
          margin: 0;
          background: linear-gradient(135deg, #ff5c8d 0%, #ff9ec1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .report-modal-close-btn {
          background: rgba(255, 158, 193, 0.1);
          border: 2px solid #ff9ec1;
          color: #ff5c8d;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          padding: 0;
        }
        .report-modal-close-btn:hover {
          background: #ff5c8d;
          color: white;
          transform: scale(1.1) rotate(90deg);
        }
        .report-modal-body {
          display: flex;
          flex-direction: column;
          gap: 15px;
          text-align: left;
        }
        .report-modal-sub {
          font-size: 0.95rem;
          color: #666;
          margin: 0;
          font-weight: 500;
        }
        .report-options-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .report-option-label {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          padding: 10px 14px;
          border-radius: 12px;
          background: rgba(255, 158, 193, 0.05);
          border: 2px solid transparent;
          transition: all 0.2s ease;
        }
        .report-option-label:hover {
          background: rgba(255, 158, 193, 0.1);
          border-color: rgba(255, 158, 193, 0.3);
        }
        .report-radio-input {
          accent-color: #ff5c8d;
          width: 18px;
          height: 18px;
          cursor: pointer;
          margin: 0;
        }
        .report-option-text {
          font-size: 1rem;
          color: #444;
          font-weight: 600;
        }
        .report-others-textarea-container {
          display: flex;
          flex-direction: column;
          gap: 6px;
          animation: slideDownReport 0.2s ease-out;
        }
        .report-others-textarea {
          width: 100%;
          height: 100px;
          border-radius: 12px;
          border: 2px solid rgba(255, 158, 193, 0.5);
          padding: 12px;
          font-size: 0.95rem;
          outline: none;
          resize: none;
          box-sizing: border-box;
          font-family: inherit;
        }
        .report-others-textarea:focus {
          border-color: #ff5c8d;
          box-shadow: 0 0 8px rgba(255, 92, 141, 0.2);
        }
        .report-char-counter {
          font-size: 0.8rem;
          color: #aaa;
          align-self: flex-end;
          font-weight: bold;
        }
        .report-modal-footer {
          display: flex;
          justify-content: flex-end;
          border-top: 1px dashed rgba(255, 158, 193, 0.2);
          padding-top: 15px;
        }
        .report-submit-btn {
          background: linear-gradient(135deg, #ff5c8d 0%, #ff9ec1 100%);
          border: none;
          color: white;
          padding: 10px 24px;
          border-radius: 50px;
          font-weight: bold;
          font-size: 1rem;
          cursor: pointer;
          box-shadow: 0 6px 15px rgba(255, 92, 141, 0.25);
          transition: all 0.2s ease;
        }
        .report-submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(255, 92, 141, 0.35);
        }
        .report-submit-btn:disabled {
          background: #e2e8f0;
          color: #cbd5e1;
          cursor: not-allowed;
          box-shadow: none;
        }
        @keyframes overlayFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalScaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes slideDownReport {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Admin popout menu styling */
        .admin-popout-menu {
          background: rgba(255, 255, 255, 0.98) !important;
          border: 2px solid #a18cd1 !important;
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(161, 140, 209, 0.2);
          display: flex;
          flex-direction: column;
          padding: 6px;
          min-width: 100px;
          animation: popDownAdmin 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.1);
        }
        .admin-menu-item {
          background: none;
          border: none;
          padding: 8px 16px;
          font-family: 'Outfit', sans-serif;
          font-size: 0.9rem;
          font-weight: 700;
          text-align: left;
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.2s ease;
          width: 100%;
        }
        .admin-menu-item.warn {
          color: #d97706;
        }
        .admin-menu-item.warn:hover {
          background: rgba(217, 119, 6, 0.1);
        }
        .admin-menu-item.delete {
          color: #ef4444;
        }
        .admin-menu-item.delete:hover {
          background: rgba(239, 68, 68, 0.1);
        }
        @keyframes popDownAdmin {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default BlogPost;
