import React from 'react'
import styles from '../styles/sidebar.module.css';
import useAuthStore from '../store/authStore';

const Header = ({ onMenuClick }) => {
  const { user, logout ,appOptions} = useAuthStore();
  const handleLogout = () => {
    logout();
  };
  return (
    <>
        <header className={styles.header}>
            {/* Hamburger Menu Button */}
            <button 
              className={styles.hamburger}
              onClick={onMenuClick}
              aria-label="Toggle menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
            
            <div className={styles.logo}>
              Genius System (Admin Panel)
            </div>
            <div className={styles.headerActions}>
              {user && (
                <span className={styles.welcomeText}>
                  Welcome, {user.username}
                </span>
              )}
              <button 
                className={styles.logoutButton}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </header>
    </>
  )
}

export default Header
