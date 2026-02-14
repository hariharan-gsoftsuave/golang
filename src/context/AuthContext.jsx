import React, { createContext, useEffect, useState } from 'react'
import { setupAuthListener } from '../services/authService.js'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    isLoading: true,
    isAuthenticated: false,
    user: null,
    idToken: null,
  })

  useEffect(() => {
    const unsubscribe = setupAuthListener((state) => {
      setAuthState(state)
    })

    return () => unsubscribe()
  }, [])

  return <AuthContext.Provider value={authState}>{children}</AuthContext.Provider>
}
