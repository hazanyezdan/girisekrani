import { useState, useEffect } from 'react';
import './App.css';
import { LoginCard } from './components/LoginCard';
import type { User } from './components/LoginCard';
import { Dashboard } from './components/Dashboard';
import { encryptSession, decryptSession } from './utils/crypto';

function App() {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? decryptSession(savedUser) : null;
  });
  const [dbStatus, setDbStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connecting');

  // Check Database connection health on load
  const checkDatabaseStatus = async () => {
    try {
      setDbStatus('connecting');
      const response = await fetch('/api/status');
      const data = await response.json();

      if (response.ok && data.connected) {
        setDbStatus('connected');
      } else {
        setDbStatus('disconnected');
      }
    } catch (error) {
      setDbStatus('disconnected');
    }
  };

  useEffect(() => {
    checkDatabaseStatus();
    // Periodically poll status every 10 seconds to keep connection alive and update UI
    const interval = setInterval(checkDatabaseStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  // Dynamically apply selected theme accent colors to DOM root variables
  useEffect(() => {
    const root = document.documentElement;
    if (user && user.themeColor) {
      const colors: Record<string, { primary: string; hover: string; glow: string }> = {
        indigo: { primary: '#6366f1', hover: '#4f46e5', glow: 'rgba(99, 102, 241, 0.15)' },
        emerald: { primary: '#10b981', hover: '#059669', glow: 'rgba(16, 185, 129, 0.15)' },
        ruby: { primary: '#e11d48', hover: '#be123c', glow: 'rgba(225, 29, 72, 0.15)' },
        violet: { primary: '#8b5cf6', hover: '#7c3aed', glow: 'rgba(139, 92, 246, 0.15)' },
      };
      const theme = colors[user.themeColor] || colors.indigo;
      root.style.setProperty('--primary', theme.primary);
      root.style.setProperty('--primary-hover', theme.hover);
      root.style.setProperty('--primary-glow', theme.glow);
      root.style.setProperty('--shadow-glow', `0 0 20px ${theme.primary}4c`);
    } else {
      // Reset to default
      root.style.setProperty('--primary', '#6366f1');
      root.style.setProperty('--primary-hover', '#4f46e5');
      root.style.setProperty('--primary-glow', 'rgba(99, 102, 241, 0.15)');
      root.style.setProperty('--shadow-glow', '0 0 20px rgba(99, 102, 241, 0.3)');
    }
  }, [user]);

  const handleLoginSuccess = (loggedInUser: User) => {
    localStorage.setItem('user', encryptSession(loggedInUser));
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const handleProfileUpdate = (updatedUser: User) => {
    localStorage.setItem('user', encryptSession(updatedUser));
    setUser(updatedUser);
  };

  return (
    <>
      {/* Premium Ambient Neon Blobs Background */}
      <div className="ambient-bg">
        <div className="ambient-blob blob-1"></div>
        <div className="ambient-blob blob-2"></div>
        <div className="ambient-blob blob-3"></div>
      </div>

      {/* Main app viewport */}
      <div className="app-container">
        {user ? (
          <Dashboard user={user} onLogout={handleLogout} onProfileUpdate={handleProfileUpdate} />
        ) : (
          <LoginCard onLoginSuccess={handleLoginSuccess} dbStatus={dbStatus} />
        )}
      </div>
    </>
  );
}

export default App;
