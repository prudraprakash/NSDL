import React, { useState, useEffect } from 'react';
import { FormInput } from '../components/FormInput';
import { DataTable, type Column } from '../components/DataTable';
import buttonStyles from '../styles/Button.module.css';
import styles from './AuditTrail.module.css';
import { getAuditTrail } from '../services/api';

export const AuditTrail: React.FC = () => {
  const [searchValue, setSearchValue] = useState('');
  const [auditData, setAuditData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAuditData = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('nsdl_token') || '';
      const params = {
        username: searchValue,
      };

      const res = await getAuditTrail(token, params);
      
      let list = [];
      if (Array.isArray(res)) list = res;
      else if (res && Array.isArray(res.content)) list = res.content;
      else if (res && Array.isArray(res.data)) list = res.data;
      
      setAuditData(list);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load audit trail data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditData();
  }, []);

  const columns: Column<any>[] = [
    { key: 'sn', header: 'Sno', render: (row) => row.sn || row.id || 'N/A' },
    { key: 'fieldName', header: 'Field Name', render: (row) => row.fieldName || row.action || 'N/A' },
    { key: 'username', header: 'User Name', render: (row) => row.username || row.userName || 'N/A' },
    { key: 'userId', header: 'User ID', render: (row) => row.userId || 'N/A' },
    { key: 'adminName', header: 'Admin Name', render: (row) => row.adminName || row.performedBy || 'N/A' }
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAuditData();
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Audit Trail</h2>
      {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}
      
      <div className={styles.tableControls}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <div className={styles.formField}>
            <FormInput
              label="Search Here (Username)"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
          <button type="submit" disabled={isLoading} className={`${buttonStyles.btnPrimary} ${styles.btnSearch}`}>
            {isLoading ? '...' : 'Search'}
          </button>
        </form>
        
        <button type="button" className={styles.btnDownload}>
          Download Sample File
        </button>
      </div>

      <DataTable columns={columns} data={auditData} emptyMessage={isLoading ? "Loading Logs..." : "No Audit Data Found"} />
    </div>
  );
};
