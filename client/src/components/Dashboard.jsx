import React, { useEffect, useState } from 'react'
import { logoutUser } from '../services/authService.js'
import { getUserProfile, checkBackendHealth } from '../services/apiService.js'
import { useAuth } from '../hooks/useAuth.js'
import './Dashboard.css'

export const Dashboard = ({ onLogout }) => {
  const { user, idToken } = useAuth()
  const [userData, setUserData] = useState(null)
  const [backendStatus, setBackendStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!idToken) return

    const loadUserData = async () => {
      setLoading(true)
      setError('')

      // Check backend health
      const healthResult = await checkBackendHealth()
      setBackendStatus(healthResult.success ? 'connected' : 'disconnected')

      if (!healthResult.success) {
        setError('⚠️ Backend is not responding. Make sure your backend is running on port 8081')
        setLoading(false)
        return
      }

      // Fetch user profile from backend
      const profileResult = await getUserProfile()

      if (profileResult.success) {
        setUserData(profileResult.data)
      } else {
        setError(`Error fetching user profile: ${profileResult.error}`)
      }

      setLoading(false)
    }

    loadUserData()
  }, [idToken, user])

  const handleLogout = async () => {
    const result = await logoutUser()
    if (result.success) {
      onLogout()
    }
  }

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="navbar-brand">Firebase + Backend + Hasura</div>
        <button onClick={handleLogout} className="btn btn-logout">
          Logout
        </button>
      </nav>

      <main className="dashboard-content">
        <div className="card">
          <h1>Dashboard</h1>

          {/* Firebase Auth Info */}
          <section className="section">
            <h2>🔑 Firebase Auth Info</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>User ID</label>
                <p className="monospace">{user?.uid}</p>
              </div>
              <div className="info-item">
                <label>Email</label>
                <p>{user?.email}</p>
              </div>
              <div className="info-item">
                <label>Display Name</label>
                <p>{user?.displayName || 'Not set'}</p>
              </div>
              <div className="info-item">
                <label>ID Token (first 50 chars)</label>
                <p className="monospace">{idToken?.substring(0, 50)}...</p>
              </div>
            </div>
          </section>

          {/* User Data from Backend */}
          <section className="section">
            <h2>📊 User Profile from Backend</h2>

            {loading && <p className="loading">Loading user profile from backend...</p>}

            {error && <div className="error-message">{error}</div>}

            {userData && !loading && (
              <div className="info-grid">
                <div className="info-item">
                  <label>User ID</label>
                  <p className="monospace">{userData.user_id}</p>
                </div>
                <div className="info-item">
                  <label>Email</label>
                  <p>{userData.email}</p>
                </div>
                <div className="info-item">
                  <label>Display Name</label>
                  <p>{userData.display_name || 'Not set'}</p>
                </div>
                <div className="info-item">
                  <label>Backend Status</label>
                  <p className={`status-badge ${backendStatus === 'connected' ? 'success' : 'error'}`}>
                    {backendStatus === 'connected' ? '✓ Connected' : '✗ Disconnected'}
                  </p>
                </div>
              </div>
            )}

            {!userData && !loading && !error && (
              <p className="info-text">No user profile found on backend</p>
            )}
          </section>

          {/* Test Info */}
          <section className="section">
            <h2>✅ Integration Status</h2>
            <div className="status-grid">
              <div className="status-item">
                <span className="status-badge success">✓</span>
                <span>Firebase Authentication</span>
              </div>
              <div className="status-item">
                <span className={`status-badge ${backendStatus === 'connected' ? 'success' : 'warning'}`}>
                  {backendStatus === 'connected' ? '✓' : '!'}
                </span>
                <span>Backend Connection</span>
              </div>
              <div className="status-item">
                <span className={`status-badge ${userData ? 'success' : 'warning'}`}>
                  {userData ? '✓' : '!'}
                </span>
                <span>User Profile</span>
              </div>
              <div className="status-item">
                <span className={`status-badge ${idToken ? 'success' : 'warning'}`}>
                  {idToken ? '✓' : '!'}
                </span>
                <span>Firebase JWT</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
