import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from './shared/config/supabaseClient';
import { authService, LoginPage, RegisterPage } from './features/auth';
import { Hero, LandingPage } from './features/landing';
import { BlogFeedPage, BlogPreview, CreateBlogPage } from './features/blog';
import { EditProfilePage, ProfilePage } from './features/profile';
import BubbleBackground from './shared/components/BubbleBackground';
import Navbar from './shared/components/Navbar';

const Home = () => (
  <>
    <Hero />
    <BlogPreview />
  </>
);

// Helper component to handle conditional layout
const AppContent = ({ user, setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isLandingPage = location.pathname === '/';

  useEffect(() => {
    // Listen for Supabase Auth state changes (specifically for OAuth/Google)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          const syncedUser = await authService.syncOAuthUser(session.user);
          setUser(syncedUser);

          // Navigate to feed after successful sync
          if (location.pathname === '/signin' || location.pathname === '/register' || location.pathname === '/') {
            navigate('/feed');
          }
        } catch (err) {
          console.error('Error syncing Google user:', err);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [setUser, navigate, location.pathname]);

  return (
    <div className="app-container">
      {!isLandingPage && <BubbleBackground />}
      {!isLandingPage && <Navbar user={user} setUser={setUser} />}
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/discovery" element={<Home />} />
          <Route path="/signin" element={<LoginPage setUser={setUser} />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route 
            path="/feed" 
            element={user ? <BlogFeedPage user={user} /> : <Navigate to="/signin" />} 
          />
          <Route 
            path="/profile/:email?" 
            element={user ? <ProfilePage user={user} /> : <Navigate to="/signin" />} 
          />
          <Route 
            path="/profile/edit" 
            element={user ? <EditProfilePage user={user} /> : <Navigate to="/signin" />} 
          />
          <Route 
            path="/blog/create" 
            element={user ? <CreateBlogPage user={user} /> : <Navigate to="/signin" />} 
          />
        </Routes>
      </main>
      
      {!isLandingPage && (
        <footer className="glass-footer glass">
          <p>&copy; 2026 YappaYappa. All rights reserved.</p>
        </footer>
      )}

      <style>{`
        .app-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          padding-top: ${isLandingPage ? '0' : '80px'};
        }
        main {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .glass-footer {
          margin-top: auto;
          padding: 30px;
          text-align: center;
          color: var(--text-light);
          font-weight: 500;
          border-radius: 30px 30px 0 0;
        }
      `}</style>
    </div>
  );
};

function App() {
  const [user, setUser] = useState(null);

  return (
    <Router>
      <AppContent user={user} setUser={setUser} />
    </Router>
  );
}

export default App;
