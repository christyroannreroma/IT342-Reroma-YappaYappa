import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogService } from '../api/blogService';
import { Plus, ArrowLeft, Upload, Image as ImageIcon, Type, Palette, MousePointer2, Send } from 'lucide-react';
import LoadingModal from '../../../shared/components/LoadingModal';
import '../styles/Blog.css';

const CreateBlogPage = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form States
  const [blogTitle, setBlogTitle] = useState('');
  const [blogDesc, setBlogDesc] = useState('');
  const [blogImage, setBlogImage] = useState('');
  const [blogColor, setBlogColor] = useState('#e6f7ff');

  // Styling States
  const [titleStyle, setTitleStyle] = useState({ bold: true, fontIdx: 0, color: '#ff6b6b' });
  const [descStyle, setDescStyle] = useState({ bold: false, fontIdx: 0, color: '#ff9a9e' });

  // Refs for hidden color pickers
  const titleColorRef = useRef(null);
  const descColorRef = useRef(null);

  const fonts = [
    { name: 'Standard', value: 'Inter, sans-serif' },
    { name: 'Modern', value: 'Outfit, sans-serif' },
    { name: 'Classic', value: '"Trebuchet MS", sans-serif' },
    { name: 'Retro', value: '"Courier New", Courier, monospace' },
    { name: 'Fun', value: '"Comic Sans MS", cursive, sans-serif' }
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setBlogImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const cycleFont = (type) => {
    if (type === 'title') {
      setTitleStyle(prev => ({ ...prev, fontIdx: (prev.fontIdx + 1) % fonts.length }));
    } else {
      setDescStyle(prev => ({ ...prev, fontIdx: (prev.fontIdx + 1) % fonts.length }));
    }
  };

  const toggleBold = (type) => {
    if (type === 'title') {
      setTitleStyle(prev => ({ ...prev, bold: !prev.bold }));
    } else {
      setDescStyle(prev => ({ ...prev, bold: !prev.bold }));
    }
  };

  const handlePost = async () => {
    if (!blogTitle || !blogDesc) {
      setError('Please fill in both title and body.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await blogService.createBlog({
        blogTitle,
        blogDesc,
        blogImage,
        blogColor,
        blogDate: new Date().toISOString().split('T')[0],
        blogLikes: 0,
        authorEmail: user.accountEmail,
        // Styling metadata
        title_bold: titleStyle.bold,
        title_font: fonts[titleStyle.fontIdx].value,
        title_color: titleStyle.color,
        body_bold: descStyle.bold,
        body_font: fonts[descStyle.fontIdx].value,
        body_color: descStyle.color
      });

      alert('Blog posted successfully!');
      navigate('/feed');
    } catch (err) {
      console.error('Error posting blog:', err);
      if (err.code === '42703') {
        setError('Database columns for styling are missing. Please run the provided SQL in Supabase dashboard.');
      } else {
        setError('Failed to post blog. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-blog-container">
      {loading && (
        <LoadingModal 
          title="Posting Your Blog" 
          message="Sharing your thoughts with the community. Please wait." 
        />
      )}

      <header className="create-header" style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
        <button 
          className="btn-back-pill" 
          onClick={() => navigate('/feed')}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            padding: '8px 16px', 
            borderRadius: '20px', 
            border: '2px solid #ff9ec1', 
            background: 'white', 
            color: '#ff5c8d', 
            cursor: 'pointer',
            fontWeight: 'bold',
            gap: '8px'
          }}
        >
          <ArrowLeft size={18} /> Back
        </button>
        <h1 className="create-title-main" style={{ margin: 0 }}>Create Blog</h1>
      </header>

      <div className="create-card glass">
        {error && <div className="error-message">{error}</div>}
        
        <div className="input-group-row">
          <div className="input-label">Title:</div>
          <div className="input-wrapper-with-icons">
            <input 
              type="text" 
              className="blog-input-title" 
              placeholder="SANITY"
              style={{ 
                fontWeight: titleStyle.bold ? '800' : '400',
                fontFamily: fonts[titleStyle.fontIdx].value,
                color: titleStyle.color
              }}
              value={blogTitle}
              onChange={(e) => setBlogTitle(e.target.value)}
            />
            <div className="input-icons">
              <span 
                className={`icon-text-btn ${titleStyle.bold ? 'active' : ''}`}
                onClick={() => toggleBold('title')}
              >Aa</span>
              <Type 
                size={22} 
                className="icon-btn" 
                onClick={() => cycleFont('title')} 
              />
              <div 
                className="color-indicator mini clickable" 
                style={{ background: titleStyle.color }}
                onClick={() => titleColorRef.current?.click()}
              ></div>
              <input 
                type="color" 
                ref={titleColorRef}
                style={{ display: 'none' }}
                value={titleStyle.color}
                onChange={(e) => setTitleStyle(prev => ({ ...prev, color: e.target.value }))}
              />
              <Send size={20} className="icon-btn-post" onClick={handlePost} />
            </div>
          </div>
        </div>

        <div className="input-group-column">
          <div className="input-label">Body:</div>
          <div className="body-editor-wrapper">
            <textarea 
              className="blog-input-body" 
              placeholder="Share your thoughts..."
              style={{ 
                fontWeight: descStyle.bold ? '700' : '400',
                fontFamily: fonts[descStyle.fontIdx].value,
                color: descStyle.color
              }}
              value={blogDesc}
              onChange={(e) => setBlogDesc(e.target.value)}
            />
            <div className="body-icons">
              <span 
                className={`icon-text-btn ${descStyle.bold ? 'active' : ''}`}
                onClick={() => toggleBold('body')}
              >Aa</span>
              <Type 
                size={22} 
                className="icon-btn" 
                onClick={() => cycleFont('body')} 
              />
              <div 
                className="color-indicator mini clickable" 
                style={{ background: descStyle.color }}
                onClick={() => descColorRef.current?.click()}
              ></div>
              <input 
                type="color" 
                ref={descColorRef}
                style={{ display: 'none' }}
                value={descStyle.color}
                onChange={(e) => setDescStyle(prev => ({ ...prev, color: e.target.value }))}
              />
              <Send size={20} className="icon-btn-post" onClick={handlePost} />
            </div>
          </div>
        </div>

        <div className="upload-box-section">
          <div className="upload-row">
            <div className="upload-label-left">
              Image Upload <ImageIcon size={20} />
            </div>
            <label className="upload-btn-icon">
              <Upload size={22} />
              <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
            </label>
          </div>
          <p className="upload-hint">Uploaded images may be resized to fit the post.</p>
          {blogImage && (
            <div className="image-preview-mini">
              <img src={blogImage} alt="Preview" />
              <button className="remove-img" onClick={() => setBlogImage('')}>&times;</button>
            </div>
          )}
        </div>

        <div className="bg-color-section">
          <div className="bg-row">
            <span className="bg-label">Background Color</span>
            <input 
              type="color" 
              className="bg-color-picker" 
              value={blogColor}
              onChange={(e) => setBlogColor(e.target.value)}
            />
          </div>
        </div>

        <div className="create-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '30px' }}>
          <p className="footer-hint" style={{ margin: 0, color: '#888', fontSize: '0.85rem' }}>
            Use colors with good contrast so your blog is easy to read.<br />
            Please keep your content respectful and appropriate.
          </p>
          <button 
            className="btn-confirm" 
            onClick={handlePost} 
            disabled={loading}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '12px 30px', 
              fontSize: '1.1rem',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #ff5c8d 0%, #ff9ec1 100%)',
              border: 'none',
              borderRadius: '25px',
              color: 'white',
              boxShadow: '0 8px 20px rgba(255, 92, 141, 0.3)',
              cursor: 'pointer'
            }}
          >
            Post <Plus size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateBlogPage;
