import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from './shared/config/supabaseClient';
import { authService, LoginPage, OAuthRegisterPage } from './features/auth';
import { Hero, LandingPage } from './features/landing';
import { BlogFeedPage, BlogPreview, CreateBlogPage, FavoritesPage } from './features/blog';
import { EditProfilePage, ProfilePage } from './features/profile';
import BubbleBackground from './shared/components/BubbleBackground';
import Navbar from './shared/components/Navbar';
import { ShieldAlert, X } from 'lucide-react';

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

  // Session restoration loading state
  const [loading, setLoading] = useState(true);

  // Admin Reports state
  const [showAdminReports, setShowAdminReports] = useState(false);
  const [reportsList, setReportsList] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  const reasonTextMapping = {
    1: "Adult Content",
    2: "Bullying",
    3: "False Information",
    4: "Suicide or Harm",
    5: "Others"
  };

  const fetchReports = async () => {
    try {
      setReportsLoading(true);
      // 1. Fetch reports
      const { data: reports, error: reportsErr } = await supabase
        .from('postReport')
        .select('*');
      if (reportsErr) throw reportsErr;

      // 2. Fetch blogs for post titles
      const { data: blogs, error: blogsErr } = await supabase
        .from('blogPost')
        .select('blogID, blogTitle');
      if (blogsErr) throw blogsErr;

      // 3. Map reports in memory
      const joined = (reports || []).map(r => {
        const matched = (blogs || []).find(b => b.blogID === r.blog_id);
        return {
          ...r,
          postTitle: matched ? matched.blogTitle : `Deleted Post (ID: ${r.blog_id})`
        };
      });

      setReportsList(joined);
    } catch (err) {
      console.error("Error loading post reports:", err);
    } finally {
      setReportsLoading(false);
    }
  };

  useEffect(() => {
    if (showAdminReports) {
      fetchReports();
    }
  }, [showAdminReports]);

  // Restore session on mount
  useEffect(() => {
    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const email = session.user.email;
          const profileExists = await authService.checkProfileExists(email);
          if (profileExists) {
            const syncedUser = await authService.getAccount(email);
            setUser(syncedUser);
          }
        }
      } catch (err) {
        console.error("Session restoration error:", err);
      } finally {
        setLoading(false);
      }
    };

    initSession();
  }, [setUser]);

  useEffect(() => {
    // Listen for Supabase Auth state changes (specifically for OAuth/Google)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          const email = session.user.email;
          const profileExists = await authService.checkProfileExists(email);
          const currentPath = window.location.pathname;

          if (profileExists) {
            const syncedUser = await authService.getAccount(email);
            setUser(syncedUser);
            
            // Navigate to feed after successful login
            if (currentPath === '/signin' || currentPath === '/' || currentPath === '/oauth-register') {
              navigate('/feed');
            }
          } else {
            // New user! Redirect to the custom Y2K registration details selection page only if they are on entry pages
            if (currentPath === '/signin' || currentPath === '/' || currentPath === '/oauth-register') {
              navigate('/oauth-register');
            }
          }
        } catch (err) {
          console.error('Error handling Google sign-in redirect:', err);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [setUser, navigate]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#ffe4e8',
        fontFamily: 'Outfit, sans-serif'
      }}>
        <div style={{
          fontSize: '1.8rem',
          fontWeight: '900',
          color: '#ff5c8d',
          background: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          animation: 'pulse 1.5s infinite alternate'
        }}>
          Loading YappaYappa... ✨
        </div>
        <style>{`
          @keyframes pulse {
            from { transform: scale(0.98); opacity: 0.8; }
            to { transform: scale(1.02); opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app-container">
      {!isLandingPage && <BubbleBackground />}
      {!isLandingPage && <Navbar user={user} setUser={setUser} />}
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/discovery" element={<Home />} />
          <Route path="/signin" element={<LoginPage setUser={setUser} />} />
          <Route path="/oauth-register" element={<OAuthRegisterPage setUser={setUser} />} />
          <Route 
            path="/feed" 
            element={user ? <BlogFeedPage user={user} /> : <Navigate to="/signin" />} 
          />
          <Route 
            path="/favorites" 
            element={user ? <FavoritesPage user={user} /> : <Navigate to="/signin" />} 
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

      {/* Admin Floating Circle */}
      {user?.isAdmin && (
        <button 
          className="admin-floating-btn" 
          onClick={() => setShowAdminReports(true)}
          aria-label="Admin Reports Panel"
        >
          <ShieldAlert size={28} />
        </button>
      )}

      {/* Admin Reports Modal */}
      {showAdminReports && (
        <div className="admin-reports-overlay" onClick={() => setShowAdminReports(false)}>
          <div className="admin-reports-modal glass" onClick={(e) => e.stopPropagation()}>
            <div className="admin-reports-header">
              <h2 className="admin-reports-title">Post Reports Log</h2>
              <button className="admin-reports-close-btn" onClick={() => setShowAdminReports(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="admin-reports-body">
              {reportsLoading ? (
                <div className="admin-reports-loading">Loading reports from database...</div>
              ) : reportsList.length > 0 ? (
                <div className="table-responsive-container">
                  <table className="admin-reports-table">
                    <thead>
                      <tr>
                        <th>Post Title</th>
                        <th>Post Owner</th>
                        <th>Report Details</th>
                        <th>Other Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportsList.map((rep) => (
                        <tr key={rep.reportId}>
                          <td className="col-title">{rep.postTitle}</td>
                          <td className="col-owner">{rep.reportedAccount}</td>
                          <td className="col-reason">
                            <span className={`reason-pill r-${rep.reportReason}`}>
                              {reasonTextMapping[rep.reportReason] || "Others"}
                            </span>
                          </td>
                          <td className="col-detail">{rep.otherDetail || <span className="null-indicator">—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-reports-empty">
                  No post reports have been logged yet! ✨ Keep up the safe space.
                </div>
              )}
            </div>
          </div>
        </div>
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

        /* Admin Floating Action Circle */
        .admin-floating-btn {
          position: fixed;
          bottom: 30px;
          right: 30px;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
          border: 3px solid white;
          color: white;
          box-shadow: 0 10px 25px rgba(161, 140, 209, 0.4);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 3999;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .admin-floating-btn:hover {
          transform: scale(1.1) rotate(15deg);
          box-shadow: 0 15px 30px rgba(161, 140, 209, 0.6);
        }

        /* Admin Reports Table Overlay */
        .admin-reports-overlay {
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
          z-index: 5000;
          animation: adminFadeIn 0.2s ease;
        }
        .admin-reports-modal {
          background: rgba(255, 255, 255, 0.95);
          width: 90%;
          max-width: 900px;
          max-height: 80vh;
          border-radius: 24px;
          border: 3px solid #a18cd1;
          box-shadow: 0 20px 50px rgba(161, 140, 209, 0.3);
          overflow: hidden;
          padding: 30px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          box-sizing: border-box;
          animation: adminScaleIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.1);
        }
        .admin-reports-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px dashed rgba(161, 140, 209, 0.3);
          padding-bottom: 15px;
        }
        .admin-reports-title {
          font-family: 'Outfit', sans-serif;
          font-size: 2rem;
          font-weight: 900;
          margin: 0;
          background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .admin-reports-close-btn {
          background: rgba(161, 140, 209, 0.1);
          border: 2px solid #a18cd1;
          color: #a18cd1;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          padding: 0;
        }
        .admin-reports-close-btn:hover {
          background: #a18cd1;
          color: white;
          transform: scale(1.1) rotate(90deg);
        }
        .admin-reports-body {
          flex: 1;
          overflow-y: auto;
          min-height: 200px;
        }
        .admin-reports-loading, .admin-reports-empty {
          text-align: center;
          padding: 60px 20px;
          font-size: 1.2rem;
          color: #888;
          font-weight: bold;
        }
        .table-responsive-container {
          width: 100%;
          overflow-x: auto;
          border-radius: 16px;
          border: 1px solid rgba(161, 140, 209, 0.2);
          box-shadow: 0 4px 12px rgba(0,0,0,0.02);
        }
        .admin-reports-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.95rem;
          background: white;
        }
        .admin-reports-table th {
          background: #fdfaf6;
          color: #a18cd1;
          font-weight: 800;
          padding: 14px 18px;
          border-bottom: 2px solid rgba(161, 140, 209, 0.2);
          text-transform: uppercase;
          font-size: 0.85rem;
          letter-spacing: 0.5px;
        }
        .admin-reports-table td {
          padding: 14px 18px;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          color: #444;
          font-weight: 500;
        }
        .admin-reports-table tr:last-child td {
          border-bottom: none;
        }
        .admin-reports-table tr:hover {
          background: rgba(161, 140, 209, 0.02);
        }
        .col-title {
          font-weight: 700 !important;
          color: #ff5c8d !important;
        }
        .col-owner {
          font-family: monospace;
          font-size: 0.9rem;
          color: #666 !important;
        }
        .reason-pill {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 50px;
          font-size: 0.8rem;
          font-weight: 700;
        }
        .reason-pill.r-1 { background: #ffe4e6; color: #f43f5e; } /* Adult */
        .reason-pill.r-2 { background: #fef3c7; color: #d97706; } /* Bullying */
        .reason-pill.r-3 { background: #e0f2fe; color: #0284c7; } /* False info */
        .reason-pill.r-4 { background: #f3e8ff; color: #9333ea; } /* Harm */
        .reason-pill.r-5 { background: #f1f5f9; color: #475569; } /* Others */
        
        .col-detail {
          max-width: 250px;
          overflow-wrap: break-word;
          line-height: 1.4;
          font-size: 0.9rem;
        }
        .null-indicator {
          color: #cbd5e1;
        }

        @keyframes adminFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes adminScaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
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
