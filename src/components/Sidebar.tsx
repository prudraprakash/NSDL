import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  History, 
  Wallet, 
  ChevronDown, 
  ChevronUp,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import styles from './Sidebar.module.css';

interface SidebarProps {
  isCollapsed?: boolean;
  setIsCollapsed?: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed = false, setIsCollapsed }) => {
  const [isUserMgmtOpen, setIsUserMgmtOpen] = useState(false);
  const location = useLocation();

  const handleUserMgmtToggle = () => {
    setIsUserMgmtOpen(prev => !prev);
  };

  const toggleCollapse = () => {
    if (setIsCollapsed) {
      setIsCollapsed(!isCollapsed);
    }
  };

  const isUserMgmtActive = location.pathname.includes('/dashboard/user-management');

  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      <div className={styles.sidebarLogoContainer}>
         {!isCollapsed ? (
          <img 
            src="https://bankpratinidhi.nsdlbank.co.in/pictures/assets/bank.png" 
            alt="NSDL Payments Bank" 
            className={styles.sidebarLogo}
          />
         ) : (
          <img 
            src="https://bankpratinidhi.nsdlbank.co.in/pictures/assets/bank.png" 
            alt="NSDL" 
            className={styles.smallSidebarLogo}
          />
         )}
      </div>

      <nav className={styles.sidebarNav}>
        <NavLink 
          to="/dashboard" 
          end
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <LayoutDashboard className={styles.navIcon} size={20} />
          {!isCollapsed && <span className={styles.navText}>Dashboard</span>}
        </NavLink>

        <div className={`${styles.navItemGroup} ${isUserMgmtActive ? styles.activeGroup : ''}`}>
          <div 
            className={`${styles.navItem} ${isUserMgmtActive ? styles.active : ''}`} 
            onClick={handleUserMgmtToggle}
          >
            <Users className={styles.navIcon} size={20} />
            {!isCollapsed && (
              <>
                <span className={styles.navText}>User Management</span>
                {isUserMgmtOpen ? (
                  <ChevronUp className={styles.navChevron} size={16} />
                ) : (
                  <ChevronDown className={styles.navChevron} size={16} />
                )}
              </>
            )}
          </div>
          
          {isUserMgmtOpen && !isCollapsed && (
            <div className={styles.navSubitems}>
              <NavLink 
                to="/dashboard/user-management/create"
                className={({ isActive }) => `${styles.navSubitem} ${isActive ? styles.active : ''}`}
              >
                Create CBC User
              </NavLink>
              <NavLink 
                to="/dashboard/user-management/request"
                className={({ isActive }) => `${styles.navSubitem} ${isActive ? styles.active : ''}`}
              >
                User Request
              </NavLink>
            </div>
          )}
        </div>

        <NavLink 
          to="/dashboard/audit-trail" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <History className={styles.navIcon} size={20} />
          {!isCollapsed && <span className={styles.navText}>Audit Trail</span>}
        </NavLink>

        <NavLink 
          to="/dashboard/wallet-adjustment" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <Wallet className={styles.navIcon} size={20} />
          {!isCollapsed && <span className={styles.navText}>Wallet Adjustment</span>}
        </NavLink>
      </nav>

      <button className={styles.sidebarCollapseBtn} onClick={toggleCollapse}>
        {isCollapsed ? (
          <ChevronsRight size={16} color="#FFFFFF" strokeWidth={3} />
        ) : (
          <ChevronsLeft size={16} color="#FFFFFF" strokeWidth={3} />
        )}
      </button>
    </aside>
  );
};
