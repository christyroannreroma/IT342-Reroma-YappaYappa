import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingModal = ({ title = "Please Wait", message = "Loading your content..." }) => {
  return (
    <div className="loading-modal-overlay">
      <div className="loading-modal-window glass">
        <h2 className="loading-modal-title">{title}</h2>
        <div className="loading-modal-inner">
          <div className="spinner-container">
            <Loader2 className="spinning-icon" size={60} />
          </div>
          <p className="loading-modal-message">
            {message}
          </p>
        </div>
      </div>

      <style>{`
        .loading-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(250, 208, 196, 0.8);
          backdrop-filter: blur(10px);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
        }
        .loading-modal-window {
          background: white;
          width: 90%;
          max-width: 600px;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.1);
          animation: modalFadeIn 0.3s ease;
        }
        .loading-modal-title {
          font-size: 2.5rem;
          font-weight: 800;
          background: linear-gradient(90deg, #ff9a9e 0%, #d291bc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-align: center;
          margin: 30px 0;
          padding: 0 20px;
        }
        .loading-modal-inner {
          background: #fdf2f2;
          margin: 0 40px 40px 40px;
          border-radius: 20px;
          padding: 60px 40px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 25px;
        }
        .spinner-container {
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .spinning-icon {
          color: white;
          animation: spin 1.5s linear infinite;
        }
        .loading-modal-message {
          color: #999;
          font-weight: 600;
          text-align: center;
          font-size: 1.2rem;
          line-height: 1.5;
          margin: 0;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes modalFadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default LoadingModal;
