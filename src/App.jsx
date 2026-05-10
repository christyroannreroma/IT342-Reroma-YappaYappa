import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from './config/supabaseClient';
import BubbleBackground from './components/BubbleBackground';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import BlogPreview from './components/BlogPreview';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BlogFeedPage from './pages/BlogFeedPage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import CreateBlogPage from './pages/CreateBlogPage';
import LandingPage from './pages/LandingPage';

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
        const email = session.user.email;
        
        try {
          // 1. Check if account already exists in custom table
          const { data: existingAccount, error: accFetchError } = await supabase
            .from('account')
            .select('*')
            .eq('accountEmail', email)
            .single();

          if (accFetchError && accFetchError.code !== 'PGRST116') throw accFetchError;

          if (!existingAccount) {
            // 2. Auto-register new Google user in custom tables
            const { data: newAccount, error: accInsertError } = await supabase
              .from('account')
              .insert([{ 
                accountEmail: email, 
                accountPassword: 'OAUTH_USER_' + Math.random().toString(36).slice(-8) 
              }])
              .select()
              .single();

            if (accInsertError) throw accInsertError;

            // 3. Create profile with "Username + random numbers" logic
            const randomNum = Math.floor(10000 + Math.random() * 90000);
            const handle = `@Username${randomNum}`;
            const avatar = session.user.user_metadata?.avatar_url || '';

            const { error: profInsertError } = await supabase
              .from('profile')
              .insert([{ 
                profileEmail: email, 
                profileUser: handle,
                profileBio: 'Expressing my style with YappaYappa!',
                avatarURL: avatar,
                profileRole: 'Member'
              }]);

            if (profInsertError) throw profInsertError;

            setUser(newAccount);
          } else {
            // Existing user
            setUser(existingAccount);
          }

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
