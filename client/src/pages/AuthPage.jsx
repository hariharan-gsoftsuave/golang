import React, { useState } from 'react'
import { Register } from '../components/Register.jsx'
import { Login } from '../components/Login.jsx'
import { Dashboard } from '../components/Dashboard.jsx'
import { useAuth } from '../hooks/useAuth.js'
import './AuthPage.css'

export const AuthPage = ({ onAuthSuccess }) => {
  const [authMode, setAuthMode] = useState('login') // 'login' or 'register'

  const handleAuthSuccess = (result) => {
    onAuthSuccess(result)
  }

  return (
    <div className="auth-page">
      {authMode === 'login' ? (
        <div>
          <Login onSuccess={handleAuthSuccess} />
          <p className="auth-mode-toggle">
            Don't have an account?{' '}
            <button onClick={() => setAuthMode('register')} className="toggle-link">
              Register here
            </button>
          </p>
        </div>
      ) : (
        <div>
          <Register onSuccess={handleAuthSuccess} />
          <p className="auth-mode-toggle">
            Already have an account?{' '}
            <button onClick={() => setAuthMode('login')} className="toggle-link">
              Login here
            </button>
          </p>
        </div>
      )}
    </div>
  )
}
