import React from 'react';

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1 className="hero-title">yappayappa</h1>
        <p className="hero-subtitle">Share your thoughts. Express your style.</p>
        <button className="btn-cta glass">Start Now</button>
      </div>
      <style>{`
        .hero {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          text-align: center;
        }
        .hero-title {
          font-size: clamp(5rem, 15vw, 10rem);
          line-height: 1;
          margin-bottom: 20px;
          background: linear-gradient(
            to right, 
            #ff9ec1 0%, 
            #a4d7ff 25%, 
            #ffd0e1 50%, 
            #a4d7ff 75%, 
            #ff9ec1 100%
          );
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: text-gradient 8s linear infinite;
          letter-spacing: -4px;
          filter: drop-shadow(0 10px 20px rgba(0,0,0,0.05));
        }
        .hero-subtitle {
          font-size: 1.5rem;
          color: #666;
          margin-bottom: 40px;
          font-weight: 400;
        }
        .btn-cta {
          padding: 20px 60px;
          font-size: 1.8rem;
          font-weight: 700;
          color: white;
          background: linear-gradient(135deg, #ff9ec1 0%, #ff5c8d 100%);
          border-radius: 50px;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 0 10px 30px rgba(255, 92, 141, 0.3);
          position: relative;
          overflow: hidden;
        }
        .btn-cta:hover {
          transform: scale(1.05) translateY(-5px);
          box-shadow: 0 20px 40px rgba(255, 92, 141, 0.4);
        }
        .btn-cta:active {
          transform: scale(0.95);
        }
        @keyframes text-gradient {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
      `}</style>
    </section>
  );
};

export default Hero;
