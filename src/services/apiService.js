import axios from 'axios'
import { auth } from '../config/firebase.js'

/**
 * Backend API configuration
 */
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000/api/v1'

/**
 * Create API client that automatically adds Firebase JWT to all requests
 */
const createApiClient = () => {
  const client = axios.create({
    baseURL: BACKEND_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  // Add Firebase token to every request
  client.interceptors.request.use(async (config) => {
    try {
      const currentUser = auth.currentUser
      if (currentUser) {
        const idToken = await currentUser.getIdToken()
        config.headers.Authorization = `Bearer ${idToken}`
      }
    } catch (error) {
      console.error('Failed to get Firebase token:', error)
    }
    return config
  })

  // Handle response errors
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        console.error('Unauthorized - token may be expired')
      }
      return Promise.reject(error)
    }
  )

  return client
}

const apiClient = createApiClient()

/**
 * Register a new user with the backend
 */
export const registerUser = async (email, name, password, firebaseId, roleId) => {
  try {
    const response = await apiClient.post('/auth/register', {
      email,
      name,
      password,
      firebase_id: firebaseId,
      role_id: roleId,
      is_active: true,
    })
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    console.error('Failed to register user:', error.message)
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    }
  }
}

/**
 * Get user profile from backend
 */
export const getUserProfile = async () => {
  try {
    const response = await apiClient.get('/users/profile')
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    console.error('Failed to get user profile:', error.message)
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    }
  }
}

/**
 * Update user profile on backend
 */
export const updateUserProfile = async (displayName, bio = '') => {
  try {
    const response = await apiClient.put('/users/profile', {
      display_name: displayName,
      bio: bio,
    })
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    console.error('Failed to update user profile:', error.message)
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    }
  }
}

/**
 * Get user data from backend
 */
export const getUserData = async (userId) => {
  try {
    const response = await apiClient.get(`/users/${userId}/data`)
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    console.error('Failed to get user data:', error.message)
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    }
  }
}

/**
 * Create user data on backend
 */
export const createUserData = async (data) => {
  try {
    const response = await apiClient.post('/users/data', data)
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    console.error('Failed to create user data:', error.message)
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    }
  }
}

/**
 * Query Hasura GraphQL through backend
 */
export const queryGraphQL = async (query, variables = {}) => {
  try {
    const response = await apiClient.post('/graphql', {
      query,
      variables,
    })

    if (response.data.errors) {
      return {
        success: false,
        error: response.data.errors[0]?.message || 'GraphQL error',
      }
    }

    return {
      success: true,
      data: response.data.data,
    }
  } catch (error) {
    console.error('GraphQL query failed:', error.message)
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    }
  }
}

/**
 * Check backend health
 */
export const checkBackendHealth = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/health`)
    return {
      success: true,
      status: response.data.status,
    }
  } catch (error) {
    console.error('Backend health check failed:', error.message)
    return {
      success: false,
      error: error.message,
    }
  }
}

/**
 * Get auth configuration from backend
 */
export const getAuthConfig = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/auth/config`)
    return {
      success: true,
      config: response.data,
    }
  } catch (error) {
    console.error('Failed to get auth config:', error.message)
    return {
      success: false,
      error: error.message,
    }
  }
}

export default apiClient
