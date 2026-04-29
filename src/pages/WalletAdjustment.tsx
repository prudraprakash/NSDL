import React, { useState } from 'react';
import { FormInput } from '../components/FormInput';
import { DataTable, type Column } from '../components/DataTable';
import buttonStyles from '../styles/Button.module.css';
import styles from './WalletAdjustment.module.css';

interface WalletData {
  transactionId: string;
  adjustmentDate: string;
  amount: string;
  status: string;
}

const mockWalletData: WalletData[] = [
  { transactionId: 'TXN001', adjustmentDate: '2026-04-20', amount: '500.00', status: 'Completed' },
];

export const WalletAdjustment: React.FC = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [transactionId, setTransactionId] = useState('');

  const columns: Column<WalletData>[] = [
    { key: 'transactionId', header: 'Transaction ID' },
    { key: 'adjustmentDate', header: 'Adjustment Date' },
    { key: 'amount', header: 'Amount' },
    { key: 'status', header: 'Status' }
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Searching wallet adjustment... ", { fromDate, toDate, transactionId });
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Wallet Adjustment</h2>
      
      <form onSubmit={handleSearch}>
        <div className={styles.searchSection}>
          <div className={styles.formField}>
            <FormInput
              label="From Date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className={styles.formField}>
            <FormInput
              label="To Date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <div className={styles.formField}>
            <FormInput
              label="Transaction ID"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
            />
          </div>
          <div className={styles.actions}>
            <button type="submit" className={`${buttonStyles.btnPrimary} ${styles.btnSubmit}`}>
              Submit
            </button>
            <button type="button" className={styles.btnDownload}>
              Download File
            </button>
          </div>
        </div>
      </form>

      <DataTable columns={columns} data={mockWalletData} />
    </div>
  );
};
