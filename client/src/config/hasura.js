/**
 * Hasura GraphQL configuration
 */
export const hasuraConfig = {
  url: import.meta.env.VITE_HASURA_URL || 'http://localhost:8080/v1/graphql',
  adminSecret: import.meta.env.VITE_HASURA_ADMIN_SECRET,
}

export default hasuraConfig
