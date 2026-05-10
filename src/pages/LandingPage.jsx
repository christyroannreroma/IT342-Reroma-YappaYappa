import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Landing.css';
import bubbleBg from '../assets/iridescent_bubbles_bg_1776131377332.png'; // Using the generated asset

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      {/* Dynamic Background Bubbles using the generated asset */}
      <div className="landing-background-bubbles">
        <div className="bubble" style={{ top: '10%', left: '5%', width: '150px', height: '150px', backgroundImage: `url(${bubbleBg})`, animationDelay: '0s' }}></div>
        <div className="bubble" style={{ top: '60%', left: '10%', width: '250px', height: '250px', backgroundImage: `url(${bubbleBg})`, animationDelay: '2s' }}></div>
        <div className="bubble" style={{ top: '20%', right: '10%', width: '300px', height: '300px', backgroundImage: `url(${bubbleBg})`, animationDelay: '1s' }}></div>
        <div className="bubble" style={{ bottom: '15%', right: '5%', width: '200px', height: '200px', backgroundImage: `url(${bubbleBg})`, animationDelay: '3s' }}></div>
        <div className="bubble" style={{ top: '40%', left: '40%', width: '350px', height: '350px', backgroundImage: `url(${bubbleBg})`, animationDelay: '0.5s', opacity: 0.4 }}></div>
      </div>

      <div className="landing-content">
        <h1 className="yappa-logo-text">yappayappa</h1>
        <p className="yappa-subtitle">Share your thoughts. Express your style.</p>
        
        <button 
          className="btn-start-now" 
          onClick={() => navigate('/signin')}
        >
          Start Now
        </button>
      </div>
    </div>
  );
};

export default LandingPage;
