import React, { useState } from 'react';
import { FormInput } from '../components/FormInput';
import { FormSelect } from '../components/FormSelect';
import { Toast } from '../components/Toast';
import buttonStyles from '../styles/Button.module.css';
import styles from './CreateCbcUser.module.css';

export const CreateCbcUser: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    companyDetails: '',
    email: '',
    pan: '',
    mobile: '',
    userType: '',
  });
  
  const [toastMsg, setToastMsg] = useState('');

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleReset = () => {
    setFormData({
      firstName: '', middleName: '', lastName: '',
      companyDetails: '', email: '', pan: '', mobile: '', userType: ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.mobile) {
      setToastMsg('Please fill out all mandatory fields.');
      return;
    }
    setToastMsg('User created successfully!');
    handleReset();
  };

  return (
    <>
      {toastMsg && (
        <Toast 
          type={toastMsg.includes('success') ? 'success' : 'error'} 
          message={toastMsg} 
          onClose={() => setToastMsg('')} 
        />
      )}
      <div className={styles.container}>
        <h2 className={styles.title}>Create CBC User</h2>
        
        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <FormInput 
              label="First Name*" 
              value={formData.firstName} 
              onChange={(e) => handleChange('firstName', e.target.value)} 
            />
            <FormInput 
              label="Middle Name" 
              value={formData.middleName} 
              onChange={(e) => handleChange('middleName', e.target.value)} 
            />
            <FormInput 
              label="Last Name*" 
              value={formData.lastName} 
              onChange={(e) => handleChange('lastName', e.target.value)} 
            />
            <FormInput 
              label="Company Details*" 
              value={formData.companyDetails} 
              onChange={(e) => handleChange('companyDetails', e.target.value)} 
            />
            <FormInput 
              label="Email ID*" 
              type="email"
              value={formData.email} 
              onChange={(e) => handleChange('email', e.target.value)} 
            />
            <FormInput 
              label="PAN Number*" 
              value={formData.pan} 
              onChange={(e) => handleChange('pan', e.target.value)} 
            />
            <FormInput 
              label="Mobile Number*" 
              type="tel"
              value={formData.mobile} 
              onChange={(e) => handleChange('mobile', e.target.value)} 
            />
            <FormSelect 
              label="User Type*" 
              value={formData.userType} 
              onChange={(e) => handleChange('userType', e.target.value)}
              options={[
                { value: 'maker', label: 'OPS Maker' },
                { value: 'checker', label: 'OPS Checker' }
              ]}
            />
          </div>

          <div className={styles.actions}>
            <button type="submit" className={`${buttonStyles.btnPrimary} ${styles.btnSubmit}`}>
              Submit
            </button>
            <button 
              type="button" 
              className={styles.btnReset} 
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </>
  );
};
