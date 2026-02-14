import React, { useState } from 'react'
import { registerUser as registerFirebaseUser, signInWithGoogle } from '../services/authService.js'
import { registerUser as registerBackendUser } from '../services/apiService.js'
import './Auth.css'

export const Register = ({ onSuccess }) => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [roleId, setRoleId] = useState('1') // Default to role 1
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (!name || !email || !password || !confirmPassword) {
      setError('All fields are required')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      // Step 1: Register user with Firebase
      const firebaseResult = await registerFirebaseUser(email, password)

      if (!firebaseResult.success) {
        setError(firebaseResult.error)
        setLoading(false)
        return
      }

      // Step 2: Register user with backend
      const backendResult = await registerBackendUser(
        email,
        name,
        password,
        firebaseResult.user.uid, // firebase_id
        parseInt(roleId) // role_id
      )

      if (!backendResult.success) {
        setError(`Backend registration failed: ${backendResult.error}`)
        setLoading(false)
        return
      }

      // Success - call onSuccess with combined data
      onSuccess({
        ...firebaseResult,
        backendData: backendResult.data,
      })
    } catch (err) {
      setError(`Registration failed: ${err.message}`)
    }

    setLoading(false)
  }

  const handleGoogleSignUp = async () => {
    setError('')
    setLoading(true)

    try {
      const result = await signInWithGoogle()

      if (result.success) {
        // For Google sign-in, you might want to also register with backend
        // You can add that logic here if needed
        onSuccess(result)
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError(`Google sign-up failed: ${err.message}`)
    }

    setLoading(false)
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create Account</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              required
            >
              <option value="1">User</option>
              <option value="2">Admin</option>
              <option value="3">Moderator</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div className="divider">OR</div>

        <button onClick={handleGoogleSignUp} disabled={loading} className="btn btn-google">
          {loading ? 'Signing up...' : '🔐 Sign up with Google'}
        </button>
      </div>
    </div>
  )
}
