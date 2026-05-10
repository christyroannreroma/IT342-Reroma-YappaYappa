import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';
import { Plus, ArrowLeft, Upload, Image as ImageIcon, Type, Palette, MousePointer2, Send } from 'lucide-react';
import LoadingModal from '../components/LoadingModal';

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

      const { data, error: postError } = await supabase
        .from('blogPost')
        .insert([
          {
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
          }
        ]);

      if (postError) {
        console.error('Post Error:', postError);
        // If columns don't exist yet, we'll try a fallback post without them
        if (postError.code === '42703') {
           setError('Database columns for styling are missing. Please run the provided SQL in Supabase dashboard.');
           setLoading(false);
           return;
        }
        throw postError;
      }

      alert('Blog posted successfully!');
      navigate('/feed');
    } catch (err) {
      console.error('Error posting blog:', err);
      setError('Failed to post blog. Please try again.');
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

      <header className="create-header">
        <h1 className="create-title-main">Create Blog</h1>
        <button className="btn-post-top" onClick={handlePost} disabled={loading}>
          Post <Plus size={24} />
        </button>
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

        <div className="create-footer">
          <p className="footer-hint">
            Use colors with good contrast so your blog is easy to read.<br />
            Please keep your content respectful and appropriate.
          </p>
          <button className="btn-back-bottom" onClick={() => navigate('/feed')}>
            Back <ArrowLeft size={20} />
          </button>
        </div>
      </div>

      <style>{`
        .create-blog-container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 40px 20px;
          animation: fadeIn 0.5s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .create-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }
        .create-title-main {
          font-size: 4rem;
          font-weight: 800;
          background: linear-gradient(90deg, #ff9a9e 0%, #d291bc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0;
        }
        .btn-post-top {
          background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
          border: none;
          padding: 12px 35px;
          border-radius: 50px;
          color: white;
          font-weight: 700;
          font-size: 1.2rem;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          box-shadow: 0 10px 25px rgba(255, 154, 158, 0.3);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .btn-post-top:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 30px rgba(255, 154, 158, 0.4);
        }
        .create-card {
          padding: 60px;
          border-radius: 40px;
          background: rgba(255, 255, 255, 0.9);
          display: flex;
          flex-direction: column;
          gap: 30px;
          box-shadow: 0 30px 60px rgba(0,0,0,0.05);
        }
        .input-group-row {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .input-label {
          font-size: 1.2rem;
          font-weight: 700;
          color: #444;
          min-width: 60px;
        }
        .input-wrapper-with-icons {
          flex: 1;
          background: rgba(0,0,0,0.03);
          border-radius: 15px;
          padding: 15px 25px;
          display: flex;
          align-items: center;
          gap: 15px;
        }
        .blog-input-title {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          font-size: 1.2rem;
          font-weight: 700;
          color: #ff6b6b;
          text-transform: uppercase;
        }
        .input-icons {
          display: flex;
          align-items: center;
          gap: 18px;
          color: #bbb;
        }
        .icon-text-btn {
          font-weight: 800;
          font-size: 1.1rem;
          cursor: pointer;
          transition: color 0.2s;
          user-select: none;
        }
        .icon-text-btn.active {
          color: #ff5c8d;
        }
        .icon-btn {
          cursor: pointer;
          transition: transform 0.2s, color 0.2s;
        }
        .icon-btn:hover {
          color: #ff9a9e;
          transform: scale(1.1);
        }
        .icon-btn-post {
          cursor: pointer;
          color: #ddd;
          transition: color 0.2s;
        }
        .icon-btn-post:hover {
          color: #ff9ec1;
        }
        .color-indicator.mini {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          border: 2px solid #ddd;
        }
        .color-indicator.clickable {
          cursor: pointer;
        }
        .input-group-column {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .body-editor-wrapper {
          background: rgba(0,0,0,0.03);
          border-radius: 20px;
          padding: 25px;
          min-height: 300px;
          display: flex;
          flex-direction: column;
          position: relative;
        }
        .blog-input-body {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          resize: none;
          font-size: 1.1rem;
          color: #ff9a9e;
          line-height: 1.6;
        }
        .body-icons {
          position: absolute;
          bottom: 25px;
          right: 25px;
          display: flex;
          flex-direction: column;
          gap: 15px;
          align-items: center;
          color: #bbb;
        }
        .upload-box-section {
          background: rgba(0,0,0,0.03);
          border-radius: 15px;
          padding: 20px 25px;
        }
        .upload-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .upload-label-left {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 700;
          color: #666;
        }
        .upload-btn-icon {
          color: #888;
          cursor: pointer;
          transition: color 0.2s;
        }
        .upload-btn-icon:hover {
          color: #ff9a9e;
        }
        .upload-hint {
          font-size: 0.85rem;
          color: #aaa;
          margin-top: 10px;
          text-align: right;
        }
        .image-preview-mini {
          margin-top: 15px;
          position: relative;
          width: fit-content;
        }
        .image-preview-mini img {
          max-height: 200px;
          border-radius: 10px;
        }
        .remove-img {
          position: absolute;
          top: -10px;
          right: -10px;
          background: #ff6b6b;
          color: white;
          border: none;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          cursor: pointer;
        }
        .bg-color-section {
          background: rgba(0,0,0,0.03);
          border-radius: 15px;
          padding: 20px 25px;
        }
        .bg-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .bg-label {
          font-weight: 700;
          color: #666;
        }
        .bg-color-picker {
          width: 35px;
          height: 35px;
          border: 3px solid #ccc;
          border-radius: 8px;
          cursor: pointer;
          padding: 0;
          background: none;
        }
        .create-footer {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-top: 20px;
        }
        .footer-hint {
          font-size: 0.9rem;
          color: #bbb;
          line-height: 1.5;
          margin: 0;
        }
        .btn-back-bottom {
          background: #ffadb7;
          border: none;
          padding: 12px 30px;
          border-radius: 50px;
          color: white;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          box-shadow: 0 5px 15px rgba(255,173,183,0.3);
        }
        .error-message {
          color: #ff6b6b;
          background: #ffe5e5;
          padding: 15px;
          border-radius: 10px;
          text-align: center;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default CreateBlogPage;
