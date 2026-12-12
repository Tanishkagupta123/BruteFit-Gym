import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import apiClient from '../../services/apiClient'
import { getClientHints } from '../../utils/visitorHints'

const VISITOR_KEY = 'brutefit_analytics_visitor_v1'
const SESSION_KEY = 'brutefit_analytics_session_v1'
const VISITOR_ID_MAX_AGE = 30 * 24 * 60 * 60 * 1000
const HEARTBEAT_INTERVAL = 20000

function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16)
    return (character === 'x' ? random : (random & 0x3) | 0x8).toString(16)
  })
}

function getTrackingIds(visitorIdRef, sessionIdRef) {
  if (!visitorIdRef.current) {
    try {
      const saved = JSON.parse(localStorage.getItem(VISITOR_KEY) || 'null')
      if (saved?.id && Date.now() - saved.createdAt < VISITOR_ID_MAX_AGE) {
        visitorIdRef.current = saved.id
      } else {
        visitorIdRef.current = createId()
        localStorage.setItem(VISITOR_KEY, JSON.stringify({
          id: visitorIdRef.current,
          createdAt: Date.now(),
        }))
      }
    } catch {
      visitorIdRef.current = createId()
    }
  }

  if (!sessionIdRef.current) {
    try {
      sessionIdRef.current = sessionStorage.getItem(SESSION_KEY) || createId()
      sessionStorage.setItem(SESSION_KEY, sessionIdRef.current)
    } catch {
      sessionIdRef.current = createId()
    }
  }

  return { visitorId: visitorIdRef.current, sessionId: sessionIdRef.current }
}

function getReferrerHost() {
  try {
    return document.referrer ? new URL(document.referrer).hostname : ''
  } catch {
    return ''
  }
}

function getPageSource(search) {
  const query = new URLSearchParams(search)
  return {
    source: query.get('utm_source') || getReferrerHost(),
    campaign: query.get('utm_campaign') || '',
  }
}

function getApiUrl(path) {
  return `${apiClient.defaults.baseURL}${path}`
}

async function postAnalytics(path, payload, { keepalive = false } = {}) {
  const response = await fetch(getApiUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'omit',
    keepalive,
  })
  if (!response.ok) throw new Error(`Analytics request failed (${response.status}).`)
  return response
}

export default function VisitorAnalytics() {
  const location = useLocation()
  const visitorIdRef = useRef(null)
  const sessionIdRef = useRef(null)

  useEffect(() => {
    if (navigator.globalPrivacyControl === true) return undefined

    let pageViewId = null
    let stopped = false
    let activeMilliseconds = 0
    let activeSince = document.visibilityState === 'visible' ? Date.now() : null
    const { visitorId, sessionId } = getTrackingIds(visitorIdRef, sessionIdRef)

    const createPageView = async () => {
      const { source, campaign } = getPageSource(location.search)
      const hints = await getClientHints()
      try {
        const response = await postAnalytics('/public/analytics/page-views/', {
          visitor_id: visitorId,
          session_id: sessionId,
          page_path: location.pathname,
          source,
          campaign,
          ...hints,
        })
        const data = await response.json()
        pageViewId = data.id || null
        if (stopped) updateDuration(true)
      } catch (error) {
        console.warn('Anonymous page analytics could not be recorded:', error)
      }
    }

    const updateDuration = (useBeacon = false) => {
      if (!pageViewId) return
      const now = Date.now()
      if (activeSince !== null) {
        activeMilliseconds += now - activeSince
        activeSince = now
      }
      const payload = { duration_seconds: Math.floor(activeMilliseconds / 1000) }

      postAnalytics(`/public/analytics/page-views/${pageViewId}/duration/`, payload, { keepalive: useBeacon })
        .catch((error) => console.warn('Anonymous page duration could not be updated:', error))
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        updateDuration(true)
        activeSince = null
      } else if (activeSince === null) {
        activeSince = Date.now()
      }
    }

    const createTimer = window.setTimeout(createPageView, 0)
    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === 'visible') updateDuration()
    }, HEARTBEAT_INTERVAL)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      stopped = true
      window.clearTimeout(createTimer)
      window.clearInterval(heartbeat)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      updateDuration(true)
      activeSince = null
    }
  }, [location.pathname, location.search])

  return null
}
