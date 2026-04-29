import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Eye, EyeOff } from 'lucide-react';
import styles from './DashboardHeader.module.css';
import { logoutUser, sendChangePasswordOtp, updatePasswordUsingOldPassword } from '../services/api';
import { FormInput } from './FormInput';
import { Toast } from './Toast';

export const DashboardHeader: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  
  // 0 = closed, 1 = initial step, 2 = otp step
  const [passwordStep, setPasswordStep] = useState<0 | 1 | 2>(0);

  // Password fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpValue, setOtpValue] = useState('');
  
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const username = localStorage.getItem('nsdl_username') || 'Unknown User';

  const userInfoStr = localStorage.getItem('nsdl_user_info');
  let userInfo: any = null;
  if (userInfoStr) {
    try { userInfo = JSON.parse(userInfoStr); } catch {}
  }

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = (path: string) => {
    if (path.includes('user-management/create')) return 'User Management / Create CBC User';
    if (path.includes('user-management/request')) return 'User Management / User Request';
    if (path.includes('audit-trail')) return 'Audit Trail';
    if (path.includes('wallet-adjustment')) return 'Wallet Adjustment';
    return 'Dashboard';
  };

  const handleLogout = async () => {
    const token = localStorage.getItem('nsdl_token');
    if (token) {
      await logoutUser(token);
    }
    localStorage.removeItem('nsdl_token');
    localStorage.removeItem('nsdl_username');
    localStorage.removeItem('nsdl_user_info');
    navigate('/login');
  };

  const isPasswordMatch = newPassword && confirmPassword && newPassword === confirmPassword;

  const handlePasswordStep1 = async () => {
    const token = localStorage.getItem('nsdl_token') || '';
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await sendChangePasswordOtp(token, { oldPassword, newPassword });
      let parsed = res;
      if (typeof res === 'string') {
         try { parsed = JSON.parse(res); } catch {}
      }
      
      const success = parsed?.status === 1 || parsed?.status === 'SUCCESS' || parsed?.responseCode === 200;
      if (success || (typeof res === 'string' && res.toLowerCase().includes('otp sent'))) {
        setSuccessMsg(parsed?.statusDesc || parsed?.message || (typeof res === 'string' ? res : 'OTP Sent successfully'));
        setPasswordStep(2);
      } else {
        setErrorMsg(parsed?.statusDesc || parsed?.message || 'Failed to send OTP.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.statusDesc || err.response?.data?.message || 'Error occurred while sending OTP.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordStep2 = async () => {
    const token = localStorage.getItem('nsdl_token') || '';
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await updatePasswordUsingOldPassword(token, { oldPassword, newPassword, otp: otpValue });
      let parsed = res;
      if (typeof res === 'string') {
         try { parsed = JSON.parse(res); } catch {}
      }
      
      const success = parsed?.status === 1 || parsed?.status === 'SUCCESS' || parsed?.responseCode === 200;
      if (success || (typeof res === 'string' && res.toLowerCase().includes('success'))) {
        setSuccessMsg(parsed?.statusDesc || parsed?.message || (typeof res === 'string' ? res : 'Password updated successfully'));
        setPasswordStep(0);
        
        // Clear fields
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setOtpValue('');
        
        // Usually, forcing logout is good practice, but not specified.
        // We'll leave it to just close modal and show toast.
      } else {
        setErrorMsg(parsed?.statusDesc || parsed?.message || 'Failed to update password.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.statusDesc || err.response?.data?.message || 'Error updating password.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const closePasswordModal = () => {
    setPasswordStep(0);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setOtpValue('');
    setErrorMsg('');
  };

  return (
    <>
      <header className={styles.dashboardHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.headerTitle}>
            {getPageTitle(location.pathname)}
          </div>
        </div>
        
        <div className={styles.headerActions}>
          <button className={styles.iconBtn}>
            <Bell size={20} />
          </button>
          
          <div className={styles.userProfileContainer} ref={dropdownRef}>
            <div 
              className={styles.userProfile} 
              style={{ cursor: 'pointer' }}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <img 
                src="https://ui-avatars.com/api/?name=Ops+Maker&background=800000&color=FFFFFF&rounded=true" 
                alt="User Avatar" 
                className={styles.userAvatar}
              />
              <span className={styles.username}>{username}</span>
              <div className={styles.dropdownCircle}>
                <ChevronDown size={14} />
              </div>
            </div>

            {dropdownOpen && (
              <div className={styles.dropdownMenu}>
                <button 
                  className={styles.dropdownItem} 
                  onClick={() => { setProfileModalOpen(true); setDropdownOpen(false); }}
                >
                  Profile
                </button>
                <button 
                  className={styles.dropdownItem} 
                  onClick={() => { setPasswordStep(1); setDropdownOpen(false); }}
                >
                  Change Password
                </button>
                <button 
                  className={styles.dropdownItem} 
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Toasts */}
      {errorMsg && passwordStep === 0 && (
         <Toast type="error" message={errorMsg} onClose={() => setErrorMsg('')} />
      )}
      {successMsg && (
         <Toast type="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      )}

      {/* Profile Modal */}
      {profileModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.profileModalBox}>
            <div className={styles.modalHeaderTitle}>
              <h2 className={styles.modalTitle}>User Profile</h2>
              <p className={styles.modalSubtitle}>View personal information</p>
            </div>
            
            {userInfo ? (
              <div className={styles.profileGrid}>
                <div className={styles.profileRow}>
                  <span className={styles.profileLabel}>Name</span>
                  <span className={styles.profileValue}>{userInfo.name || (userInfo.firstName ? userInfo.firstName + ' ' + (userInfo.lastName||'') : '') || 'N/A'}</span>
                </div>
                <div className={styles.profileRow}>
                  <span className={styles.profileLabel}>Phone No.</span>
                  <span className={styles.profileValue}>{userInfo.mobileNo || userInfo.phone || 'N/A'}</span>
                </div>
                <div className={styles.profileRow}>
                  <span className={styles.profileLabel}>Email ID</span>
                  <span className={styles.profileValue}>{userInfo.emailId || userInfo.email || 'N/A'}</span>
                </div>
                <div className={styles.profileRow}>
                  <span className={styles.profileLabel}>Address</span>
                  <span className={styles.profileValue}>{userInfo.address || 'N/A'}</span>
                </div>
                <div className={styles.profileRow}>
                  <span className={styles.profileLabel}>State</span>
                  <span className={styles.profileValue}>{userInfo.state || 'N/A'}</span>
                </div>
                <div className={styles.profileRow}>
                  <span className={styles.profileLabel}>User ID</span>
                  <span className={styles.profileValue}>{userInfo.userName || userInfo.userId || username}</span>
                </div>
                <div className={styles.profileRow}>
                  <span className={styles.profileLabel}>Pan ID</span>
                  <span className={styles.profileValue}>{userInfo.pan || userInfo.panId || userInfo.panCardNo || 'N/A'}</span>
                </div>
                <div className={styles.profileRow}>
                  <span className={styles.profileLabel}>User Type</span>
                  <span className={styles.profileValue}>{userInfo.role || userInfo.userType || 'N/A'}</span>
                </div>
              </div>
            ) : (
              <p>Loading profile data...</p>
            )}
            
            <button className={styles.btnProfileClose} onClick={() => setProfileModalOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {passwordStep > 0 && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalHeaderTitleCenter}>
              <h2 className={styles.modalTitle}>{passwordStep === 1 ? 'Change Password' : 'Verify OTP'}</h2>
              {passwordStep === 1 && <p className={styles.modalSubtitleCenter}>Enter your old password and new password</p>}
            </div>
            
            {errorMsg && (
              <div style={{ color: '#d32f2f', fontSize: '13px', marginBottom: '16px', background: '#ffebee', padding: '8px', borderRadius: '4px' }}>
                {errorMsg}
              </div>
            )}

            <div className={styles.passwordForm}>
              {passwordStep === 1 && (
                <>
                  <div className={styles.passwordInputContainer}>
                    <FormInput 
                      label="Old Password*" 
                      type={showOldPassword ? "text" : "password"}
                      value={oldPassword} 
                      onChange={(e) => setOldPassword(e.target.value)} 
                      disabled={isLoading}
                    />
                    <button className={styles.eyeBtn} onClick={() => setShowOldPassword(!showOldPassword)}>
                      {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <div className={styles.passwordInputContainer}>
                    <FormInput 
                      label="New Password*" 
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword} 
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={isLoading} 
                    />
                    <button className={styles.eyeBtn} onClick={() => setShowNewPassword(!showNewPassword)}>
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <div className={styles.passwordInputContainer}>
                    <FormInput 
                      label="Confirm Password*" 
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword} 
                      onChange={(e) => setConfirmPassword(e.target.value)} 
                      error={confirmPassword && !isPasswordMatch ? "Passwords do not match." : ""}
                      disabled={isLoading}
                    />
                    <button className={styles.eyeBtn} onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </>
              )}
              
              {passwordStep === 2 && (
                <>
                  <FormInput 
                    label="OTP*" 
                    type="text" 
                    value={otpValue} 
                    onChange={(e) => setOtpValue(e.target.value)} 
                    disabled={isLoading}
                  />
                  <FormInput 
                    label="Old Password" 
                    type="password" 
                    value={oldPassword} 
                    disabled={true}
                  />
                  <FormInput 
                    label="New Password" 
                    type="password" 
                    value={newPassword} 
                    disabled={true}
                  />
                </>
              )}
            </div>
            
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={closePasswordModal} disabled={isLoading}>
                Cancel
              </button>
              {passwordStep === 1 ? (
                <button 
                  className={styles.btnSubmit} 
                  disabled={!oldPassword || !newPassword || !isPasswordMatch || isLoading}
                  onClick={handlePasswordStep1}
                >
                  {isLoading ? 'Sending...' : 'Submit'}
                </button>
              ) : (
                <button 
                  className={styles.btnSubmit} 
                  disabled={!otpValue || isLoading}
                  onClick={handlePasswordStep2}
                >
                  {isLoading ? 'Verifying...' : 'Submit'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
