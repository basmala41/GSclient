import React, { useState } from 'react';
import useAuthStore from '../../store/authStore';
import { Navigate } from 'react-router-dom';
import styles from '../../styles/login.module.css';

const Login = () => {
  const [username, setUserCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleUserCodeChange = async (e) => {
    const code = e.target.value;
    setUserCode(code);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both user code and password');
      return;
    }

    setLoading(true);
    setError('');

    const result = await login(username, password);
    
    
    setLoading(false);
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginBox}>
        <div className={styles.loginHeader}>
          <h1>Genius System</h1>
          <p>Admin Panel Login</p>
        </div>

       

        <form onSubmit={handleSubmit} className={styles.loginForm}>
          <div className={styles.inputGroup}>
            <label htmlFor="userCode">Username</label>
            <input
              type="text"
              id="userCode"
              value={username}
              onChange={handleUserCodeChange}
              disabled={loading}
              placeholder="Enter your username"
              className={styles.input}
            />
       
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              placeholder="Enter your password"
              className={styles.input}
            />
          </div>

          {error && (
            <div className={styles.errorMessage}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !username || !password}
            className={styles.loginButton}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;