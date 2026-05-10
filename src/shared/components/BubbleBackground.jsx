import React from 'react';

const BubbleBackground = () => {
  const bubbles = Array.from({ length: 15 });

  return (
    <div className="bubble-container">
      {bubbles.map((_, i) => (
        <div 
          key={i} 
          className="bubble" 
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${Math.random() * 200 + 50}px`,
            height: `${Math.random() * 200 + 50}px`,
            backgroundColor: i % 2 === 0 ? 'var(--primary)' : 'var(--secondary)',
            animationDelay: `${Math.random() * 10}s`,
            animationDuration: `${Math.random() * 20 + 10}s`,
            opacity: 0.2 + Math.random() * 0.3
          }}
        />
      ))}
      <style>{`
        .bubble-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: -1;
          overflow: hidden;
          background: linear-gradient(135deg, #fff5f8 0%, #f0f7ff 100%);
        }
        .bubble {
          position: absolute;
          border-radius: 50%;
          filter: blur(40px);
          animation: float infinite ease-in-out;
        }
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 40px) scale(0.9); }
        }
      `}</style>
    </div>
  );
};

export default BubbleBackground;
