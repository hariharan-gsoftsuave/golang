import React from 'react'
import { AuthProvider } from './context/AuthContext.jsx'
import { AuthPage } from './pages/AuthPage.jsx'
import { Dashboard } from './components/Dashboard.jsx'
import { useAuth } from './hooks/useAuth.js'
import './App.css'

const AppContent = () => {
  const { isLoading, isAuthenticated } = useAuth()

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading authentication state...</p>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Dashboard onLogout={() => window.location.reload()} />
  }

  return <AuthPage onAuthSuccess={() => window.location.reload()} />
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
