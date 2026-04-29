import React, { type ReactNode } from 'react';
import styles from './CardLayout.module.css';

interface CardLayoutProps {
  children: ReactNode;
}

export const CardLayout: React.FC<CardLayoutProps> = ({ children }) => {
  return (
    <div className={styles.cardContainer}>
      <div className={styles.cardLeft}>
        <img 
          src="https://bankpratinidhi.nsdlbank.co.in/pictures/assets/bank.png" 
          alt="NSDL Payments Bank" 
          className={styles.brandLogo}
        />
        <div className={styles.watermarkContainer}>
          <img 
            src="https://bankpratinidhi.nsdlbank.co.in/pictures/assets/nsdl_watermark.png" 
            alt="NSDL Watermark" 
            className={styles.watermarkImage}
          />
        </div>
      </div>
      <div className={styles.cardRight}>
        {children}
      </div>
    </div>
  );
};
