import axios from 'axios'

export class ApiError extends Error {
  constructor(message, { status = 0, requestId = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.requestId = requestId
  }
}

const toApiError = (error) => {
  if (error.response) {
    const body = error.response.data
    const message = body && typeof body.message === 'string' ? body.message : 'Something went wrong on the server.'
    return new ApiError(message, { status: error.response.status, requestId: body?.requestId || null })
  }
  return new ApiError('Cannot reach the server. Check that the backend is running and your connection is up.')
}

let getToken = () => null
let onUnauthorized = () => {}

// The auth provider plugs itself in here, so this file never has to import React.
export const connectAuth = ({ token, unauthorized }) => {
  getToken = token
  onUnauthorized = unauthorized
}

export const API_BASE = import.meta.env.VITE_API_URL || ''

const api = axios.create({ baseURL: API_BASE, timeout: 60000 })

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error)
    // A 401 anywhere except the login form means the session ended.
    if (apiError.status === 401 && !String(error.config?.url).includes('/auth/login')) onUnauthorized()
    return Promise.reject(apiError)
  },
)

export default api
