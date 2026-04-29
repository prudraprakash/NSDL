import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CardLayout } from '../components/CardLayout';
import { FormInput } from '../components/FormInput';
import { Toast } from '../components/Toast';
import { sendForgotPasswordOtp } from '../services/api';
import buttonStyles from '../styles/Button.module.css';
import styles from './ForgotPassword.module.css';

export const ForgotPassword: React.FC = () => {
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const navigate = useNavigate();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) {
      setErrorMsg('Please enter your username.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await sendForgotPasswordOtp(username);
      
      let isSuccess = false;
      let msg = '';
      
      if (typeof res === 'string') {
         // Attempt to parse if it's a stringified JSON
         try {
           const parsed = JSON.parse(res);
           msg = parsed.statusDesc || parsed.message || res;
           isSuccess = parsed.responseCode === 200 || parsed.status === 1 || parsed.status === 'SUCCESS';
         } catch {
           msg = res;
           const lower = res.toLowerCase();
           isSuccess = !lower.includes('not found') && !lower.includes('failed') && !lower.includes('invalid');
         }
      } else if (res) {
         msg = res.statusDesc || res.message || res.responseMessage || res.error || JSON.stringify(res);
         if (res.responseCode !== undefined) {
             isSuccess = res.responseCode === 200;
         } else if (res.status !== undefined) {
             isSuccess = res.status === 1 || res.status === 'SUCCESS' || res.status === 'Success';
         } else {
             const lower = msg.toLowerCase();
             isSuccess = !lower.includes('not found') && !lower.includes('failed') && !lower.includes('invalid');
         }
      }

      if (isSuccess) {
         setSuccessMsg(msg); // Only show statusDesc
         setTimeout(() => {
           navigate('/verify-otp', { state: { userName: username, showSuccessToast: false } });
         }, 1000);
      } else {
         setErrorMsg(msg);
         setIsLoading(false);
      }
      
    } catch (err: any) {
      const msg = err.response?.data?.statusDesc || err.response?.data?.message || err.response?.data?.error || "Error occurred. Username does not exist or failed to send OTP.";
      setErrorMsg(msg);
      setIsLoading(false);
    }
  };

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
        <div className={styles.forgotFormContainer}>
          <h1 className={styles.forgotTitle}>Forgot Password?</h1>
          <p className={styles.forgotSubtitle}>
            Put your Username and verify OTP then you will receive a new password in your inbox
          </p>

          <form onSubmit={handleSendOtp} className={styles.forgotForm}>
            <FormInput
              label="Username*"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              error={errorMsg ? ' ' : ''}
            />

            <button type="submit" className={`${buttonStyles.btnPrimary} ${styles.formSubmitBtn}`} disabled={isLoading || !username}>
              {isLoading ? <div className={buttonStyles.loader}></div> : 'Send OTP'}
            </button>

            <Link to="/login" className={`${buttonStyles.btnSecondaryLink} ${styles.backLink}`}>
              <ArrowLeft size={18} />
              Back to Login
            </Link>
          </form>
        </div>
      </CardLayout>
    </>
  );
};
