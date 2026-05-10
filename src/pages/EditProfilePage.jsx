import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';
import { Save, ArrowLeft, Upload, Image as ImageIcon, Type, Palette, Pencil, X } from 'lucide-react';
import LoadingModal from '../components/LoadingModal';

const EditProfilePage = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [profileID, setProfileID] = useState(null);

  // Form States
  const [profileUser, setProfileUser] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [pageColor, setPageColor] = useState('#fff4d1');
  const [profileColor, setProfileColor] = useState('#8b0000');
  const [textColor, setTextColor] = useState('#444444');
  const [avatarURL, setAvatarURL] = useState('');
  const [coverURL, setCoverURL] = useState('');
  const [email, setEmail] = useState('');

  // Modal States
  const [activeModal, setActiveModal] = useState(null); // 'username', 'bio', 'avatar', 'cover'
  const [modalValue, setModalValue] = useState('');

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profile')
        .select('*')
        .eq('profileEmail', user.accountEmail)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setProfileID(data.profileID);
        setProfileUser(data.profileUser || '');
        setProfileBio(data.profileBio || '');
        setPageColor(data.pageColor || '#fff4d1');
        setProfileColor(data.profileColor || '#8b0000');
        setTextColor(data.textColor || '#444444');
        setAvatarURL(data.avatarURL || '');
        setCoverURL(data.coverURL || '');
        setEmail(data.profileEmail || user.accountEmail);
      } else {
        setEmail(user.accountEmail);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Could not load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleModalOpen = (type) => {
    setActiveModal(type);
    if (type === 'username') setModalValue(profileUser);
    if (type === 'bio') setModalValue(profileBio);
  };

  const handleModalSave = () => {
    if (activeModal === 'username') setProfileUser(modalValue);
    if (activeModal === 'bio') setProfileBio(modalValue);
    setActiveModal(null);
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'avatar') setAvatarURL(reader.result);
      if (type === 'cover') setCoverURL(reader.result);
      setActiveModal(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');

      const updateData = {
        profileEmail: user.accountEmail,
        profileUser,
        profileBio,
        pageColor,
        profileColor,
        textColor,
        avatarURL,
        coverURL
      };

      let result;
      if (profileID) {
        result = await supabase
          .from('profile')
          .update(updateData)
          .eq('profileID', profileID);
      } else {
        result = await supabase
          .from('profile')
          .insert([updateData]);
      }

      if (result.error) throw result.error;

      alert('Profile updated successfully!');
      navigate('/profile');
    } catch (err) {
      console.error('Error saving profile:', err);
      setError(err.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingModal title="Initializing Edit Mode" message="Setting up your customization tools. Please wait." />;
  }

  const defaultAvatar = "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix";

  return (
    <div className="profile-page-container">
      <header className="profile-header">
        <h1 className="customize-title">Edit Profile</h1>
        <button className="btn-back-pill" onClick={() => navigate('/profile')}>
          <ArrowLeft size={20} /> Back
        </button>
      </header>

      {saving && (
        <LoadingModal 
          title="Saving Changes" 
          message="Updating your profile in our database. Please wait." 
        />
      )}

      <div className={`profile-card glass ${activeModal ? 'blurred-bg' : ''}`}>
        <div className="card-top-section">
          <div className="avatar-preview-container">
            <div 
              className="avatar-circle" 
              style={{ borderColor: profileColor }}
            >
              <img src={avatarURL || defaultAvatar} alt="Avatar" />
            </div>
            <div className="avatar-controls">
              <div className="control-row">
                <div className="control-label">Profile Page</div>
                <input 
                  type="color" 
                  className="color-picker-input" 
                  value={pageColor} 
                  onChange={(e) => setPageColor(e.target.value)} 
                />
              </div>
              <div className="control-row">
                <div className="control-label">Avatar Border</div>
                <input 
                  type="color" 
                  className="color-picker-input" 
                  value={profileColor} 
                  onChange={(e) => setProfileColor(e.target.value)} 
                />
              </div>
            </div>
          </div>
        </div>

        <div className="form-sections">
          <div className="upload-section">
            <div className="upload-input-group">
              <label>Upload Avatar <ImageIcon size={20} /></label>
              <button className="btn-upload" onClick={() => handleModalOpen('avatar')}>
                <Upload size={20} />
              </button>
            </div>
          </div>

          <div className="profile-input-group">
            <div className="label-value">
              <span className="field-label">Username:</span>
              <span className="field-value-display" style={{ color: textColor }}>
                {profileUser || '@username'}
              </span>
            </div>
            <div className="field-icons">
              <Type size={18} />
              <input 
                type="color" 
                className="icon-color-indicator" 
                value={textColor} 
                onChange={(e) => setTextColor(e.target.value)}
              />
              <Pencil 
                size={18} 
                className="edit-icon-btn" 
                onClick={() => handleModalOpen('username')}
              />
            </div>
          </div>

          <div className="profile-input-group bio-group">
            <div className="label-value align-start">
              <span className="field-label">Bio:</span>
              <p className="field-value-display bio-preview" style={{ color: textColor }}>
                {profileBio || 'supercute kitty<33'}
              </p>
            </div>
            <div className="field-icons bio-icons">
              <Type size={18} />
              <Palette size={18} className="blue-icon" />
              <Pencil 
                size={18} 
                className="edit-icon-btn" 
                onClick={() => handleModalOpen('bio')}
              />
            </div>
          </div>

          <div className="profile-input-group email-group read-only-field">
            <div className="label-value">
              <span className="field-label">Email:</span>
              <span className="field-value-display email-locked">
                {email}
              </span>
            </div>
            <div className="field-icons">
              <span className="locked-label">(Read Only)</span>
            </div>
          </div>

          <div className="upload-section cover-upload">
            <div className="upload-input-group">
              <label>Upload Cover <ImageIcon size={20} /></label>
              <button className="btn-upload" onClick={() => handleModalOpen('cover')}>
                <Upload size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="card-footer">
          <div className="footer-bottom-row">
            <span className="dont-forget">Dont forget to save changes!</span>
            <button className="btn-save-bottom" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save'} <Save size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* MODAL SYSTEM */}
      {activeModal && (
        <div className="modal-overlay">
          <div className="modal-window glass">
            {activeModal === 'username' && (
              <div className="modal-content">
                <h2 className="modal-title">Set New Username</h2>
                <div className="modal-input-wrapper">
                  <input 
                    type="text" 
                    className="modal-input" 
                    value={modalValue}
                    onChange={(e) => setModalValue(e.target.value.slice(0, 16))}
                    placeholder="Enter username..."
                  />
                  <span className="char-limit-hint">16 characters only</span>
                </div>
                <div className="modal-footer">
                  <button className="modal-btn cancel" onClick={() => setActiveModal(null)}>Cancel</button>
                  <button className="modal-btn ok" onClick={handleModalSave}>OK</button>
                </div>
              </div>
            )}

            {activeModal === 'bio' && (
              <div className="modal-content">
                <h2 className="modal-title">Set New Bio</h2>
                <div className="modal-input-wrapper">
                  <textarea 
                    className="modal-input bio-textarea" 
                    value={modalValue}
                    onChange={(e) => setModalValue(e.target.value)}
                    placeholder="Enter bio..."
                  />
                  {/* No limit for bio as requested */}
                </div>
                <div className="modal-footer">
                  <button className="modal-btn cancel" onClick={() => setActiveModal(null)}>Cancel</button>
                  <button className="modal-btn ok" onClick={handleModalSave}>OK</button>
                </div>
              </div>
            )}

            {(activeModal === 'avatar' || activeModal === 'cover') && (
              <div className="modal-content">
                <div className="modal-header-row">
                  <h2 className="modal-title">Upload</h2>
                  <X size={24} className="close-x" onClick={() => setActiveModal(null)} />
                </div>
                <div className="upload-zone">
                  <Upload size={48} className="upload-icon-large" />
                  <p className="upload-hint">Select Image File from Device</p>
                </div>
                <div className="modal-footer-centered">
                  <label className="modal-btn ok choose-file-btn">
                    Choose File
                    <input 
                      type="file" 
                      hidden 
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, activeModal)} 
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .profile-page-container {
          max-width: 900px;
          margin: 0 auto;
          padding: 40px 20px;
          display: flex;
          flex-direction: column;
          gap: 30px;
        }
        .blurred-bg {
          filter: blur(8px);
          pointer-events: none;
        }
        .customize-title {
          font-size: 3.5rem;
          font-weight: 800;
          background: linear-gradient(90deg, #ff9a9e 0%, #fecfef 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0;
        }
        .btn-back-pill {
          background: #ffadb7;
          border: none;
          padding: 10px 25px;
          border-radius: 50px;
          color: white;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }
        .profile-card {
          padding: 50px;
          border-radius: 40px;
          background: rgba(255, 255, 255, 0.85);
          display: flex;
          flex-direction: column;
          gap: 40px;
          transition: filter 0.3s;
        }
        .avatar-preview-container {
          display: flex;
          gap: 60px;
          align-items: center;
        }
        .avatar-circle {
          width: 180px;
          height: 180px;
          border-radius: 50%;
          border: 12px solid #8b0000;
          overflow: hidden;
          background: white;
        }
        .avatar-circle img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .avatar-controls {
          display: flex;
          flex-direction: column;
          gap: 20px;
          flex: 1;
        }
        .control-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(0,0,0,0.05);
          padding: 12px 20px;
          border-radius: 12px;
          width: 250px;
          align-self: flex-end;
        }
        .color-picker-input {
          cursor: pointer;
          border: none;
          width: 30px;
          height: 30px;
          padding: 0;
          background: none;
        }
        .form-sections {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .upload-input-group {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(0,0,0,0.05);
          padding: 12px 20px;
          border-radius: 12px;
          width: 300px;
        }
        .btn-upload {
          background: none;
          border: none;
          color: #666;
          cursor: pointer;
        }
        .profile-input-group {
          background: rgba(0,0,0,0.05);
          padding: 15px 25px;
          border-radius: 15px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .field-label {
          font-weight: 700;
          min-width: 80px;
          color: #444;
        }
        .field-value-display {
          font-size: 1rem;
          font-weight: 700;
        }
        .email-locked {
          color: #888;
          font-weight: 400;
        }
        .locked-label {
          font-size: 0.8rem;
          color: #bbb;
        }
        .edit-icon-btn {
          color: #bbb;
          cursor: pointer;
          transition: color 0.2s;
        }
        .edit-icon-btn:hover {
          color: #ff9a9e;
        }
        .icon-color-indicator {
          width: 30px;
          height: 30px;
          border: none;
          padding: 0;
          cursor: pointer;
          border-radius: 6px;
        }
        .btn-save-bottom {
          background: #ffadb7;
          border: none;
          padding: 15px 40px;
          border-radius: 50px;
          color: white;
          font-weight: 700;
          font-size: 1.2rem;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(255, 173, 183, 0.4);
        }

        /* MODAL STYLES */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.1);
          backdrop-filter: blur(8px);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        .modal-window {
          background: white;
          width: 500px;
          border-radius: 20px;
          padding: 40px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.15);
        }
        .modal-title {
          font-size: 2.2rem;
          font-weight: 800;
          background: linear-gradient(90deg, #ff9a9e 0%, #d291bc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-align: center;
          margin-bottom: 30px;
        }
        .modal-input-wrapper {
          background: rgba(0,0,0,0.05);
          border-radius: 12px;
          padding: 20px;
          position: relative;
        }
        .modal-input {
          width: 100%;
          background: none;
          border: none;
          font-size: 1.2rem;
          outline: none;
          color: #444;
        }
        .bio-textarea {
          height: 120px;
          resize: none;
        }
        .char-limit-hint {
          position: absolute;
          bottom: 10px;
          right: 15px;
          font-size: 0.8rem;
          color: #bbb;
        }
        .modal-footer {
          display: flex;
          justify-content: space-between;
          margin-top: 30px;
        }
        .modal-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        .close-x {
          color: #ff9a9e;
          cursor: pointer;
        }
        .upload-zone {
          background: rgba(0,0,0,0.05);
          border-radius: 20px;
          padding: 60px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          margin-bottom: 30px;
        }
        .upload-icon-large {
          color: #ddd;
        }
        .upload-hint {
          color: #999;
          font-weight: 600;
        }
        .modal-footer-centered {
          display: flex;
          justify-content: center;
        }
        .modal-btn {
          padding: 10px 30px;
          border-radius: 50px;
          border: none;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .modal-btn:hover {
          transform: scale(1.05);
        }
        .cancel {
          background: #ffe5e5;
          color: #ff9a9e;
        }
        .ok {
          background: #ffadb7;
          color: white;
          box-shadow: 0 4px 15px rgba(255, 173, 183, 0.4);
        }
        .choose-file-btn {
          font-size: 1.1rem;
        }
      `}</style>
    </div>
  );
};

export default EditProfilePage;
