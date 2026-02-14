import axios from 'axios'
import { hasuraConfig } from '../config/hasura.js'

/**
 * Create Hasura GraphQL client with Firebase JWT
 */
const createGraphQLClient = (idToken) => {
  return axios.create({
    baseURL: hasuraConfig.url,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
  })
}

/**
 * Fetch user details from Hasura
 * Expects a users table with columns: id, email, display_name, created_at
 */
export const fetchUserDetails = async (idToken) => {
  try {
    const client = createGraphQLClient(idToken)

    const query = `
      query GetUserDetails {
        users(limit: 1) {
          id
          email
          display_name
          created_at
        }
      }
    `

    const response = await client.post('', {
      query,
    })

    if (response.data.errors) {
      return {
        success: false,
        error: response.data.errors[0]?.message || 'GraphQL error',
      }
    }

    return {
      success: true,
      data: response.data.data.users[0] || null,
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
    }
  }
}

/**
 * Create or update user in Hasura
 * Expects a users table with columns: id, email, display_name
 */
export const createOrUpdateUser = async (idToken, userId, email, displayName) => {
  try {
    const client = createGraphQLClient(idToken)

    const mutation = `
      mutation InsertUser($id: String!, $email: String!, $display_name: String!) {
        insert_users_one(
          object: { id: $id, email: $email, display_name: $display_name }
          on_conflict: { constraint: users_pkey, update_columns: [display_name] }
        ) {
          id
          email
          display_name
          created_at
        }
      }
    `

    const response = await client.post('', {
      query: mutation,
      variables: {
        id: userId,
        email: email,
        display_name: displayName || email.split('@')[0],
      },
    })

    if (response.data.errors) {
      return {
        success: false,
        error: response.data.errors[0]?.message || 'GraphQL error',
      }
    }

    return {
      success: true,
      data: response.data.data.insert_users_one,
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
    }
  }
}

/**
 * Example: Fetch all users (admin only, requires proper Hasura permissions)
 */
export const fetchAllUsers = async (idToken) => {
  try {
    const client = createGraphQLClient(idToken)

    const query = `
      query GetAllUsers {
        users {
          id
          email
          display_name
          created_at
        }
      }
    `

    const response = await client.post('', {
      query,
    })

    if (response.data.errors) {
      return {
        success: false,
        error: response.data.errors[0]?.message || 'GraphQL error',
      }
    }

    return {
      success: true,
      data: response.data.data.users || [],
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
    }
  }
}
