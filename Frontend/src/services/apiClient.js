import axios from 'axios'

/**
 * Pre-configured Axios client for future Django REST Framework integration.
 * Uses local mock data until VITE_API_BASE_URL is connected.
 */
const defaultApiBaseUrl =
  typeof window !== 'undefined' &&
  window.location?.origin &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? `${window.location.origin}/api`
    : 'http://127.0.0.1:8000/api'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || defaultApiBaseUrl,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const url = config.url || ''
  if (url.startsWith('/public/') || url === '/auth/login/') {
    return config
  }
  const scope = url.startsWith('/platform/') ? 'platform' : 'admin'
  const token = localStorage.getItem(`brutefit_${scope}_access_token`) || (scope === 'admin' ? localStorage.getItem('brutefit_access_token') : '')
  config._authScope = scope
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config
    const scope = request?._authScope || 'admin'
    const refresh = localStorage.getItem(`brutefit_${scope}_refresh_token`) || (scope === 'admin' ? localStorage.getItem('brutefit_refresh_token') : '')
    if (error.response?.status !== 401 || !refresh || request?._refreshAttempted || request?.url?.includes('/auth/')) {
      if (error.response?.status === 401 && scope === 'admin' && !request?.url?.includes('/auth/')) {
        clearPortalAuth('admin')
        window.dispatchEvent(new Event('brutefit-admin-expired'))
      }
      return Promise.reject(error)
    }

    request._refreshAttempted = true
    try {
      const { data } = await axios.post(`${apiClient.defaults.baseURL}/auth/refresh/`, { refresh })
      localStorage.setItem(`brutefit_${scope}_access_token`, data.access)
      if (scope === 'admin') localStorage.setItem('brutefit_access_token', data.access)
      request.headers.Authorization = `Bearer ${data.access}`
      return apiClient(request)
    } catch (refreshError) {
      clearPortalAuth(scope)
      if (scope === 'admin') window.dispatchEvent(new Event('brutefit-admin-expired'))
      return Promise.reject(refreshError)
    }
  },
)

export default apiClient
