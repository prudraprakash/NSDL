import React, { useState, useEffect } from 'react';
import { FormInput } from '../components/FormInput';
import { FormSelect } from '../components/FormSelect';
import { DataTable, type Column } from '../components/DataTable';
import buttonStyles from '../styles/Button.module.css';
import styles from './UserRequest.module.css';
import { getUserListByDateRange, updateCbcStatus } from '../services/api';

export const UserRequest: React.FC = () => {
  const [searchMethod, setSearchMethod] = useState<'date' | 'username'>('date');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [searchUsername, setSearchUsername] = useState('');
  const [userType, setUserType] = useState('');
  const [status, setStatus] = useState('');

  const [activeUserRole, setActiveUserRole] = useState('');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<any | null>(null);
  
  const [requestData, setRequestData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isChecker = activeUserRole.includes('checker');

  useEffect(() => {
    setActiveUserRole(localStorage.getItem('nsdl_username') || '');
    fetchData(); // Initial load
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('nsdl_token') || '';
      const params = {
        startDate: fromDate,
        endDate: toDate,
        username: searchMethod === 'username' ? searchUsername : '',
        role: userType,
        status: status,
        userType: localStorage.getItem('nsdl_username') || '' // To trigger checker vs maker route logic
      };

      const res = await getUserListByDateRange(token, params);
      
      // Handle the API structure. If it returns an array mapping those records.
      // Expected: res.data or res itself if decrypted is the array. Adjusting for standard arrays:
      let list = [];
      if (Array.isArray(res)) list = res;
      else if (res && Array.isArray(res.content)) list = res.content;
      else if (res && Array.isArray(res.data)) list = res.data;
      
      setRequestData(list);
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to load user requests.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (request: any) => {
    setCurrentRequest(request);
    setShowApprovalModal(true);
  };

  const confirmAction = async (action: 'Approve' | 'Reject') => {
    try {
      const token = localStorage.getItem('nsdl_token') || '';
      const dataPayload = {
        status: action === 'Approve' ? 'APPROVED' : 'REJECTED',
        username: currentRequest?.username || currentRequest?.userName,
        targetRole: currentRequest?.userType || currentRequest?.role,
        remarks: {
          comments: `${action}d by checker`,
          description: `Action applied by ${activeUserRole}`
        }
      };

      await updateCbcStatus(token, dataPayload);
      setShowApprovalModal(false);
      setCurrentRequest(null);
      fetchData(); // reload
    } catch (err) {
      console.error('Failed to update status', err);
      alert('Failed to update status.');
    }
  };

  const columns: Column<any>[] = [
    { key: 'username', header: 'User Name', render: (row) => row.username || row.userName || 'N/A' },
    { key: 'userType', header: 'User Type', render: (row) => row.userType || row.role || 'N/A' },
    { key: 'status', header: 'Status', render: (row) => row.status || 'N/A' },
    { key: 'requestDate', header: 'Request Date', render: (row) => row.requestDate || row.createdDate || 'N/A' }
  ];

  if (isChecker) {
    columns.push({
      key: 'action',
      header: 'Action',
      render: (row) => {
        const rawStatus = (row.status || '').toUpperCase();
        return rawStatus === 'PENDING' ? (
          <div className={styles.actionBtns}>
            <button className={styles.btnApprove} onClick={() => handleAction(row)}>Approve</button>
            <button className={styles.btnReject} onClick={() => handleAction(row)}>Reject</button>
          </div>
        ) : <span style={{ color: '#666' }}>Responded</span>;
      }
    });
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  return (
    <div className={styles.container}>
      
      {showApprovalModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalTitle}>Take Action</div>
            <p>Are you sure you want to take action for user <b>{currentRequest?.username || currentRequest?.userName}</b>?</p>
            <div className={styles.modalActions}>
              <button className={buttonStyles.btnPrimary} onClick={() => confirmAction('Approve')}>
                Approve
              </button>
              <button 
                className={buttonStyles.btnPrimary} 
                style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                onClick={() => confirmAction('Reject')}
              >
                Reject
              </button>
              <button className={styles.btnCancel} onClick={() => setShowApprovalModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <h2 className={styles.title}>User Request</h2>
      {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}
      
      <div className={styles.radioGroup}>
        <label className={styles.radioLabel}>
          <input 
            type="radio" 
            checked={searchMethod === 'date'} 
            onChange={() => setSearchMethod('date')}
            className={styles.radioInput}
          />
          Date Range
        </label>
        <label className={styles.radioLabel}>
          <input 
            type="radio" 
            checked={searchMethod === 'username'} 
            onChange={() => setSearchMethod('username')}
            className={styles.radioInput}
          />
          User Name
        </label>
      </div>

      <form onSubmit={handleSearch} className={styles.searchForm}>
        
        {searchMethod === 'date' ? (
          <>
            <div className={styles.formFieldMedium}>
              <FormInput label="From Date" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            </div>
            <div className={styles.formFieldMedium}>
              <FormInput label="To Date" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
            </div>
          </>
        ) : (
          <div className={styles.formFieldLarge}>
            <FormInput label="User Name" value={searchUsername} onChange={(e) => setSearchUsername(e.target.value)} />
          </div>
        )}

        <div className={styles.formFieldMedium}>
          <FormSelect 
            label="User Type" 
            value={userType} 
            onChange={(e) => setUserType(e.target.value)}
            options={[
              { value: '', label: 'All' },
              { value: 'maker', label: 'OPS Maker' },
              { value: 'checker', label: 'OPS Checker' }
            ]}
          />
        </div>
        <div className={styles.formFieldMedium}>
          <FormSelect 
            label="Status" 
            value={status} 
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: '', label: 'All' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ]}
          />
        </div>

        <div className={styles.submitWrapper}>
          <button type="submit" disabled={isLoading} className={`${buttonStyles.btnPrimary} ${styles.btnSearch}`}>
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      <DataTable columns={columns} data={requestData} emptyMessage={isLoading ? "Loading..." : "No Data Found"} />
    </div>
  );
};
