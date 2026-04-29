import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CardLayout } from '../components/CardLayout';
import { FormInput } from '../components/FormInput';
import { Toast } from '../components/Toast';
import { loginUser, logoutUser } from '../services/api';
// @ts-ignore
import { decryptResponse } from '../utils/encryption.js';
import buttonStyles from '../styles/Button.module.css';
import styles from './Login.module.css';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [logoutSuccessMsg, setLogoutSuccessMsg] = useState('');
  const [loginSuccessMsg, setLoginSuccessMsg] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    // Password Validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).+$/;
    if (!passwordRegex.test(password)) {
      setErrorMsg('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setLogoutSuccessMsg('');
    setLoginSuccessMsg('');

    try {
      const response = await loginUser(username, password);
      
      let parsed = response;
      if (typeof response === 'string') {
        try {
          parsed = JSON.parse(response);
        } catch {}
      }

      if (parsed && parsed.access_token) {
        localStorage.setItem('nsdl_token', parsed.access_token);
        localStorage.setItem('nsdl_username', username);
        if (parsed.refresh_token) {
          localStorage.setItem('nsdl_refresh_token', parsed.refresh_token);
        }
        localStorage.setItem('nsdl_user_info', JSON.stringify(parsed));
        setLoginSuccessMsg('Login Successful!!');
        setShowSuccessModal(true);
      } else {
        const msg = parsed?.statusDesc || parsed?.message || parsed?.error_description || (typeof parsed === 'string' ? parsed : 'Invalid login credentials.');
        setErrorMsg(msg);
        setShowErrorModal(true);
      }
    } catch (err: any) {
      const errData = err.response?.data;
      let msg = errData?.statusDesc || errData?.message || errData?.error_description || "Login failed. The Username you entered doesn't exist!";
      
      if (errData && errData.ResponseData) {
         try {
           const decrypted = decryptResponse(errData.ResponseData);
           const dm = typeof decrypted === 'string' ? JSON.parse(decrypted) : decrypted;
           if (dm.statusDesc || dm.message) {
              setErrorMsg(dm.statusDesc || dm.message);
              setShowErrorModal(true);
              setIsLoading(false);
              return;
           }
         } catch { } // Ignore
      }
      
      setErrorMsg(msg);
      setShowErrorModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessOk = () => {
    navigate('/dashboard');
  };

  const handleSuccessNo = async () => {
    setShowSuccessModal(false);
    setLoginSuccessMsg('');
    const token = localStorage.getItem('nsdl_token');
    if (token) {
      await logoutUser(token);
    }
    localStorage.removeItem('nsdl_token');
    localStorage.removeItem('nsdl_username');
    localStorage.removeItem('nsdl_user_info');
    localStorage.removeItem('nsdl_refresh_token');
    setLogoutSuccessMsg('User logged out successful');
  };

  return (
    <>
      {isLoading && (
        <div className={styles.globalLoaderOverlay}>
          <div className={styles.globalSpinner}></div>
        </div>
      )}

      {errorMsg && !showErrorModal && (
        <Toast 
          type="error" 
          message={errorMsg} 
          onClose={() => setErrorMsg('')} 
        />
      )}

      {logoutSuccessMsg && (
        <Toast 
          type="success" 
          message={logoutSuccessMsg} 
          onClose={() => setLogoutSuccessMsg('')} 
        />
      )}

      {loginSuccessMsg && (
        <Toast 
          type="success" 
          message={loginSuccessMsg} 
          onClose={() => setLoginSuccessMsg('')} 
        />
      )}

      {showErrorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.successModal}>
            <div className={styles.successModalText}>
              FAILED: {errorMsg}
            </div>
            <div className={styles.successModalActions}>
              <button 
                className={styles.btnModalOk} 
                onClick={() => setShowErrorModal(false)}
              >
                Okay
              </button>
            </div>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.successModal}>
            <div className={styles.successModalText}>
              Congratulations!!! Login Successfull
            </div>
            <div className={styles.successModalActions}>
              <button className={styles.btnModalOk} onClick={handleSuccessOk}>OK</button>
              <button className={styles.btnModalNo} onClick={handleSuccessNo}>NO</button>
            </div>
          </div>
        </div>
      )}

      <CardLayout>
        <div className={styles.loginFormContainer}>
          <h1 className={styles.loginTitle}>Welcome Back!</h1>
          <p className={styles.loginSubtitle}>Please enter your details</p>

          <form onSubmit={handleLogin} className={styles.loginForm}>
            <FormInput
              label="Username*"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              error={errorMsg && !showErrorModal ? ' ' : ''}
            />
            
            <div style={{ marginBottom: (password && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,}$/.test(password)) ? '0' : '24px' }}>
              <FormInput
                label="Password*"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                error={errorMsg && !showErrorModal ? ' ' : ''}
              />
            </div>
            
            {password && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,}$/.test(password) && (
              <div style={{ color: '#d32f2f', fontSize: '12px', marginTop: '-16px', marginBottom: '16px', paddingLeft: '4px', textAlign: 'left', lineHeight: '1.4' }}>
                Password must be at least 8 characters long. Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.
              </div>
            )}

            <div className={styles.optionsRow}>
              <label className={styles.rememberMe}>
                <input 
                  type="checkbox" 
                  checked={rememberMe} 
                  onChange={(e) => setRememberMe(e.target.checked)} 
                />
                Remember me
              </label>
              <Link to="/forgot-password" className={styles.forgotLink}>Forgot Password?</Link>
            </div>

            <button 
              type="submit" 
              className={buttonStyles.btnPrimary} 
              disabled={isLoading || !username || !password || !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,}$/.test(password)}
            >
              Login
            </button>
          </form>
        </div>
      </CardLayout>
    </>
  );
};
