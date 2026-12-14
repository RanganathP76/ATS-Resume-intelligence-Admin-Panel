import api from './client.js'

const get = async (url, params) => (await api.get(url, { params })).data.data
const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value != null))

export const login = async (email, password) => (await api.post('/api/admin/auth/login', { email, password })).data.data
export const getDashboard = () => get('/api/admin/dashboard')
export const getFunnel = (days) => get('/api/admin/analytics/funnel', { days })
export const getOrders = (params) => get('/api/admin/orders', clean(params))
export const getOrder = (reference) => get(`/api/admin/orders/${encodeURIComponent(reference)}`)
export const retryProcessing = async (reference) => (await api.post(`/api/admin/orders/${encodeURIComponent(reference)}/retry-processing`)).data.data
export const getPayments = (params) => get('/api/admin/payments', clean(params))
export const getCheckouts = (params) => get('/api/admin/checkouts', clean(params))
export const getCustomers = (params) => get('/api/admin/customers', clean(params))
export const getTeam = () => get('/api/admin/users')
export const createAdmin = async (body) => (await api.post('/api/admin/users', body)).data.data.admin
export const updateAdmin = async (id, body) => (await api.patch(`/api/admin/users/${id}`, body)).data.data.admin
