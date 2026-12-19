import { createAuthClient } from '@neondatabase/neon-js/auth'

// Never fall back to the issuer's shared browser session.
const api = (import.meta.env.VITE_API_URL || window.location.origin).replace(/\/$/, '')
export const authClient = createAuthClient(api + '/api/client-auth')
