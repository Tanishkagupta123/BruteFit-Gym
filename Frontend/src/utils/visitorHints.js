const VISITOR_KEY = 'brutefit_analytics_visitor_v1'
const VISITOR_ID_MAX_AGE = 30 * 24 * 60 * 60 * 1000

export function getSavedVisitorId() {
  try {
    const saved = JSON.parse(localStorage.getItem(VISITOR_KEY) || 'null')
    if (saved?.id && Date.now() - saved.createdAt < VISITOR_ID_MAX_AGE) {
      return saved.id
    }
  } catch {
    return ''
  }
  return ''
}

export async function getClientHints() {
  try {
    const uaData = navigator.userAgentData
    if (!uaData) return { client_model: '', client_platform: '', client_device_type: '' }
    const deviceType = uaData.mobile ? 'Mobile' : 'Desktop'
    if (typeof uaData.getHighEntropyValues === 'function') {
      const high = await Promise.race([
        uaData.getHighEntropyValues(['model', 'platform']),
        new Promise((resolve) => window.setTimeout(() => resolve({}), 250)),
      ])
      return {
        client_model: (high?.model || '').slice(0, 80),
        client_platform: (high?.platform || uaData.platform || '').slice(0, 40),
        client_device_type: deviceType,
      }
    }
    return {
      client_model: '',
      client_platform: (uaData.platform || '').slice(0, 40),
      client_device_type: deviceType,
    }
  } catch {
    return { client_model: '', client_platform: '', client_device_type: '' }
  }
}
