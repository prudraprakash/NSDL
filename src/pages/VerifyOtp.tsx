import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CardLayout } from '../components/CardLayout';
import { Toast } from '../components/Toast';
import { verifyForgotPasswordOtp } from '../services/api';
import buttonStyles from '../styles/Button.module.css';
import styles from './VerifyOtp.module.css';

export const VerifyOtp: React.FC = () => {
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes

  const navigate = useNavigate();
  const location = useLocation();
  const username = location.state?.userName || 'User';

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (location.state?.showSuccessToast) {
      setSuccessMsg('Successful! A temporary OTP has been sent to your mobile number +91-XXX-XXX-XX90');
      // clear the state so it doesn't show again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const intervalId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const focusNextInfo = (index: number) => {
    if (index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const focusPrevInfo = (index: number) => {
    if (index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleChange = (element: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (isNaN(Number(element.target.value))) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.target.value : d))]);

    if (element.target.value !== '') {
      focusNextInfo(index);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && otp[index] === '') {
      focusPrevInfo(index);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  const [verifiedMsg, setVerifiedMsg] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length < 6) {
      setErrorMsg('Please enter a valid 6-digit OTP.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await verifyForgotPasswordOtp(username, otpValue);
      
      let isSuccess = false;
      let msg = '';
      
      if (typeof res === 'string') {
         try {
           const parsed = JSON.parse(res);
           msg = parsed.statusDesc || parsed.message || res;
           isSuccess = parsed.responseCode === 200 || parsed.status === 1 || parsed.status === 'SUCCESS';
         } catch {
           msg = res;
           const lower = res.toLowerCase();
           isSuccess = !lower.includes('invalid') && !lower.includes('failed') && !lower.includes('not found');
         }
      } else if (res) {
         msg = res.statusDesc || res.message || res.responseMessage || res.error || JSON.stringify(res);
         if (res.responseCode !== undefined) {
             isSuccess = res.responseCode === 200;
         } else if (res.status !== undefined) {
             isSuccess = res.status === 1 || res.status === 'SUCCESS' || res.status === 'Success';
         } else {
             const lower = msg.toLowerCase();
             isSuccess = !lower.includes('invalid') && !lower.includes('failed') && !lower.includes('not found');
         }
      }

      if (isSuccess) {
         setVerifiedMsg(msg);
         setIsLoading(false);
      } else {
         setErrorMsg(msg);
         setIsLoading(false);
      }
      
    } catch (err: any) {
      const msg = err.response?.data?.statusDesc || err.response?.data?.message || err.response?.data?.error || "Error verifying OTP.";
      setErrorMsg(msg);
      setIsLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate('/forgot-password');
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  if (verifiedMsg) {
    return (
      <CardLayout>
        <div className={styles.verifyFormContainer} style={{ textAlign: 'center' }}>
          <h1 className={styles.verifyTitle}>Success!</h1>
          <p className={styles.verifySubtitle} style={{ color: '#28a745', marginTop: '16px', marginBottom: '32px' }}>
            {verifiedMsg}
          </p>
          <button onClick={handleBackToLogin} className={`${buttonStyles.btnPrimary} ${styles.verifyBtn}`}>
            Back to Login
          </button>
        </div>
      </CardLayout>
    );
  }

  return (
    <>
      {errorMsg && (
        <Toast 
          type="error" 
          message={errorMsg} 
          onClose={() => setErrorMsg('')} 
        />
      )}
      {successMsg && (
         <Toast 
          type="success" 
          message={successMsg} 
          onClose={() => setSuccessMsg('')} 
        />
      )}
      
      <CardLayout>
        <div className={styles.verifyFormContainer}>
          <h1 className={styles.verifyTitle}>Verify OTP</h1>
          <p className={styles.verifySubtitle}>
            The OTP was sent to the following recipient
          </p>

          <form onSubmit={handleVerify} className={styles.verifyForm}>
            
            <div className={styles.otpContainer}>
              {otp.map((data, index) => {
                return (
                  <input
                    className={styles.otpField}
                    type="text"
                    name="otp"
                    maxLength={1}
                    key={index}
                    value={data}
                    onChange={(e) => handleChange(e, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onFocus={handleFocus}
                    ref={(el) => { inputRefs.current[index] = el; }}
                    disabled={isLoading}
                    autoComplete="off"
                  />
                );
              })}
            </div>

            <div className={styles.previousPageLink}>
              Go to previous page <span className={styles.clickHere} onClick={handleGoBack}>Click Here</span>
            </div>

            <button type="submit" className={`${buttonStyles.btnPrimary} ${styles.verifyBtn}`} disabled={isLoading || otp.join('').length < 6}>
              {isLoading ? <div className={buttonStyles.loader}></div> : 'Verify'}
            </button>

            <div className={styles.resendContainer}>
              <span className={styles.resendText}>
                Resend OTP in {formatTime(timeLeft)}
              </span>
            </div>
          </form>
        </div>
      </CardLayout>
    </>
  );
};
