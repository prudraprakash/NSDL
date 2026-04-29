import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { DashboardHeader } from './DashboardHeader';
import { refreshToken, logoutUser } from '../services/api';
import styles from './AdminLayout.module.css';

export const AdminLayout: React.FC = () => {
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const navigate = useNavigate();

  // 20 minutes timer
  const startTimer = useCallback(() => {
    // 20 minutes = 1200000 ms
    const timer = setTimeout(() => {
      setShowSessionModal(true);
    }, 1200000); 
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const cleanup = startTimer();
    return cleanup;
  }, [startTimer]);

  const handleLogoutChoice = async (wantsLogout: boolean) => {
    const token = localStorage.getItem('nsdl_token') || '';
    if (wantsLogout) {
      if (token) await logoutUser(token);
      localStorage.removeItem('nsdl_token');
      localStorage.removeItem('nsdl_username');
      localStorage.removeItem('nsdl_user_info');
      localStorage.removeItem('nsdl_refresh_token');
      navigate('/login');
    } else {
      // Refresh token
      const rToken = localStorage.getItem('nsdl_refresh_token') || '';
      if (rToken) {
        try {
          const res = await refreshToken(rToken);
          // Assuming res returns an object mapping matching loginUser
          let parsed = res;
          if (typeof res === 'string') {
             try { parsed = JSON.parse(res); } catch {}
          }
          if (parsed && parsed.access_token) {
             localStorage.setItem('nsdl_token', parsed.access_token);
             if (parsed.refresh_token) {
                localStorage.setItem('nsdl_refresh_token', parsed.refresh_token);
             }
             setShowSessionModal(false);
             // Restart the timer
             startTimer();
          } else {
             // Fallback if refresh fails
             await logoutUser(token);
             navigate('/login');
          }
        } catch {
           navigate('/login');
        }
      } else {
        navigate('/login');
      }
    }
  };

  return (
    <div className={styles.adminLayout}>
      
      {showSessionModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: '#fff', padding: '24px 32px', borderRadius: '8px', 
            textAlign: 'center', minWidth: '320px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#333' }}>Session Time Out</h3>
            <p style={{ margin: '0 0 24px 0', color: '#666' }}>Do you want to logout?</p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
              <button 
                onClick={() => handleLogoutChoice(true)}
                style={{
                  padding: '8px 24px', backgroundColor: '#e21010', color: '#fff',
                  border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600
                }}>
                YES
              </button>
              <button 
                onClick={() => handleLogoutChoice(false)}
                style={{
                  padding: '8px 24px', backgroundColor: '#e21010', color: '#fff',
                  border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600
                }}>
                NO
              </button>
            </div>
          </div>
        </div>
      )}

      <Sidebar isCollapsed={isSidebarCollapsed} setIsCollapsed={setIsSidebarCollapsed} />
      <DashboardHeader />
      <main className={`${styles.adminMainContent} ${isSidebarCollapsed ? styles.collapsed : ''}`}>
        <div className={styles.contentContainer}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};
