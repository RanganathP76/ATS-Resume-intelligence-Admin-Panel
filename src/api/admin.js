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

// ---- career cases (Plan 3) ----
export const getCases = (params) => get('/api/admin/cases', clean(params))
export const getCase = async (id) => (await get(`/api/admin/cases/${id}`)).case
const post = async (url, body) => (await api.post(url, body)).data.data
const patch = async (url, body) => (await api.patch(url, body)).data.data
export const assignCase = (id, adminId) => patch(`/api/admin/cases/${id}/assign`, { adminId })
export const setCaseStatus = (id, serviceStatus) => patch(`/api/admin/cases/${id}/status`, { serviceStatus })
export const addContactLog = (id, channel, summary) => post(`/api/admin/cases/${id}/contact-log`, { channel, summary })
export const addCaseNote = (id, note) => post(`/api/admin/cases/${id}/notes`, { note })
export const saveResumeReview = async (id, notes) => (await api.put(`/api/admin/cases/${id}/resume-review`, { notes })).data.data
export const addJob = async (id, job) => (await post(`/api/admin/cases/${id}/applications`, job)).application
export const updateJob = async (id, jobId, changes) => (await patch(`/api/admin/cases/${id}/applications/${jobId}`, changes)).application
export const deleteJob = async (id, jobId) => (await api.delete(`/api/admin/cases/${id}/applications/${jobId}`)).data.data

// The resume is private and needs the sign-in header, so it is fetched as a file and then saved from memory.
export const downloadResume = async (id) => {
  const response = await api.get(`/api/admin/cases/${id}/resume`, { responseType: 'blob' })
  const disposition = response.headers['content-disposition'] || ''
  const name = /filename="([^"]+)"/.exec(disposition)?.[1] || `resume-${id.slice(-6)}`
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

// ---- site settings and system check (super admin only) ----
export const getSettings = () => get('/api/admin/settings')
export const saveSettings = async (changes) => (await api.put('/api/admin/settings', changes)).data.data
export const getSystemStatus = () => get('/api/admin/system-status')
