import React, { useEffect } from 'react';
import { getUserDashboard } from '../services/api';

export const DashboardHome: React.FC = () => {
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('nsdl_token') || '';
        const data = await getUserDashboard(token);
        console.log("Dashboard Data Loaded: ", data);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: '400px',
    }}>
      <h1 style={{ fontSize: '28px', color: '#000000', marginBottom: '16px', fontWeight: 600 }}>
        Welcome to NSDL
      </h1>
      <p style={{ fontSize: '18px', color: '#000000', fontWeight: 400 }}>
        Banking made easy - Just in a jiffy
      </p>
    </div>
  );
};
