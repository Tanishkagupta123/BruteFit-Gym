import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import BruteConfirmModal from '../components/common/BruteConfirmModal'
import { AppContext } from './appContextInstance'
import apiClient from '../services/apiClient'
import { getClientHints, getSavedVisitorId } from '../utils/visitorHints'

const ADMIN_AUTH_STORAGE_KEY = 'brutefit_admin_auth'
const READ_ENQUIRY_NOTIFICATIONS_KEY = 'brutefit_read_enquiry_notifications_v1'

function saveReadEnquiryNotificationIds(ids) {
  try {
    window.localStorage.setItem(READ_ENQUIRY_NOTIFICATIONS_KEY, JSON.stringify(ids))
  } catch {
    // Keep the in-memory read state if browser storage is unavailable.
  }
}

export function AppProvider({ children }) {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return typeof window !== 'undefined' && Boolean(window.localStorage.getItem('brutefit_access_token'))
    } catch {
      return false
    }
  })

  const [activeUser, setActiveUser] = useState({
    name: '',
    email: '',
    role: 'GYM_ADMIN',
    gymName: 'BRUTE|FIT',
  })

  const [notifications, setNotifications] = useState([])
  const [readEnquiryNotificationIds, setReadEnquiryNotificationIds] = useState(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(READ_ENQUIRY_NOTIFICATIONS_KEY) || '[]')
      return Array.isArray(stored) ? stored : []
    } catch {
      return []
    }
  })

  const [toasts, setToasts] = useState([])
  const [joinModalMode, setJoinModalMode] = useState(null)
  const [callModalOpen, setCallModalOpen] = useState(false)
  const [gymEnquiries, setGymEnquiries] = useState([])

  // Promise-based custom confirm (replaces window.confirm browser alerts).
  const [confirmRequest, setConfirmRequest] = useState(null)
  const confirmResolverRef = useRef(null)
  const requestConfirm = useCallback(({ title = 'Are you sure?', message = '', confirmLabel = 'DELETE' } = {}) => {
    return new Promise((resolve) => {
      confirmResolverRef.current = resolve
      setConfirmRequest({ title, message, confirmLabel })
    })
  }, [])
  const settleConfirm = useCallback((confirmed) => {
    confirmResolverRef.current?.(confirmed)
    confirmResolverRef.current = null
    setConfirmRequest(null)
  }, [])

  useEffect(() => {
    if (!isAdminAuthenticated) return undefined
    let active = true
    apiClient.get('/admin/profile/')
      .then(({ data }) => {
        if (!active) return
        setActiveUser((prev) => ({ ...prev, name: data.name || prev.name, email: data.email || prev.email }))
      })
      .catch(() => console.warn('Could not load admin profile (backend unreachable?)'))
    return () => {
      active = false
    }
  }, [isAdminAuthenticated])

  useEffect(() => {
    if (!isAdminAuthenticated) return undefined
    let active = true
    let failureLogged = false

    const loadAdminEnquiries = () => {
      apiClient.get('/admin/enquiries/')
        .then(({ data }) => {
          if (!active) return
          failureLogged = false
          const mapped = data.map((item) => ({
            ...item,
            id: `ENQ-${item.id}`,
            date: new Date(item.created_at).toLocaleString(),
          }))
          setGymEnquiries(mapped)

          const pendingNotifs = mapped
            .filter((item) => item.status === 'PENDING')
            .map((item) => {
              const id = `enq-notif-${item.id}`
              return {
                id,
                category: 'ENQUIRY',
                title: `New Enquiry — ${item.name}`,
                message: `${item.interest} • ${item.phone} (${item.source})`,
                time: item.date,
                read: readEnquiryNotificationIds.includes(id),
                link: '/gym-admin/enquiries',
              }
            })

          setNotifications((prev) => {
            const readState = new Map(prev.map((n) => [n.id, n.read]))
            const mergedPending = pendingNotifs.map((n) => ({
              ...n,
              read: readState.get(n.id) ?? n.read,
            }))
            const others = prev.filter((n) => !String(n.id).startsWith('enq-notif-'))
            return [...mergedPending, ...others]
          })
        })
        .catch(() => {
          // Polling runs every 30s; log a backend outage once, not on every retry.
          if (active && !failureLogged) {
            failureLogged = true
            console.warn('Could not load admin enquiries (backend unreachable?) — will keep retrying')
          }
        })
    }

    loadAdminEnquiries()
    const timer = window.setInterval(loadAdminEnquiries, 30000)
    window.addEventListener('focus', loadAdminEnquiries)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('focus', loadAdminEnquiries)
    }
  }, [isAdminAuthenticated, readEnquiryNotificationIds])

  const openJoinModal = useCallback((mode = 'join') => {
    setJoinModalMode(mode)
  }, [])

  const closeJoinModal = useCallback(() => {
    setJoinModalMode(null)
  }, [])

  const openCallModal = useCallback(() => {
    setCallModalOpen(true)
  }, [])

  const closeCallModal = useCallback(() => {
    setCallModalOpen(false)
  }, [])

  const submitJoinEnquiry = useCallback(
    async ({ name, phone, email, interest, source = 'Join Now Popup', notes = '' }) => {
      const visitorId = getSavedVisitorId()
      const hints = await getClientHints()
      let data
      try {
        const response = await apiClient.post('/public/enquiries/', {
          name: String(name || '').trim(),
          phone: String(phone || '').trim(),
          email: String(email || '').trim(),
          interest,
          source,
          notes: String(notes || '').trim(),
          ...(visitorId ? { visitor_id: visitorId } : {}),
          ...hints,
        })
        data = response.data
      } catch (error) {
        const detail = error.response?.data
        let message = 'Could not submit your enquiry. Please check your connection and try again.'
        if (typeof detail === 'string') message = detail
        else if (detail && typeof detail === 'object') {
          const first = Object.values(detail)[0]
          message = Array.isArray(first) ? first[0] : first || message
        }
        const wrapped = new Error(message)
        wrapped.response = error.response
        throw wrapped
      }

      const record = {
        ...data,
        id: `ENQ-${data.id}`,
        date: new Date(data.created_at).toLocaleString(),
      }
      setGymEnquiries((prev) => [record, ...prev])
      setNotifications((prev) => [
        {
          id: `enq-notif-ENQ-${data.id}`,
          category: 'ENQUIRY',
          title: `New Lead — ${record.name}`,
          message: `${record.interest} • ${record.phone} (via ${record.source})`,
          time: 'Just now',
          read: false,
          link: '/gym-admin/enquiries',
        },
        ...prev,
      ])
      return record
    },
    [],
  )

  const approveGymEnquiry = useCallback((id) => {
    setGymEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'APPROVED' } : e)))
    const numericId = String(id).replace(/^ENQ-/, '')
    if (/^\d+$/.test(numericId)) {
      apiClient.patch(`/admin/enquiries/${numericId}/`, { status: 'APPROVED' }).catch(() => {})
    }
  }, [])

  const convertGymEnquiry = useCallback(async (id, payload = {}) => {
    const numericId = String(id).replace(/^ENQ-/, '')
    const { data } = await apiClient.post(`/admin/enquiries/${numericId}/convert/`, payload)
    setGymEnquiries((prev) => prev.map((item) => (
      item.id === id
        ? { ...item, ...data.enquiry, id: `ENQ-${data.enquiry.id}`, date: new Date(data.enquiry.created_at).toLocaleString() }
        : item
    )))
    return data
  }, [])

  const deleteGymEnquiry = useCallback(async (id) => {
    const numericId = String(id).replace(/^ENQ-/, '')
    await apiClient.delete(`/admin/enquiries/${numericId}/`)
    setGymEnquiries((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const loginAdmin = useCallback(async ({ identifier, password }) => {
    try {
      const { data } = await apiClient.post('/auth/login/', { identifier, password })
      window.localStorage.setItem('brutefit_access_token', data.access)
      window.localStorage.setItem('brutefit_refresh_token', data.refresh)
      window.sessionStorage.setItem(ADMIN_AUTH_STORAGE_KEY, '1')
      setActiveUser((prev) => ({ ...prev, name: data.user.name, email: data.user.email || data.user.username, role: 'GYM_ADMIN' }))
      setIsAdminAuthenticated(true)
      return { ok: true }
    } catch (error) {
      return { ok: false, error: error.response?.data?.detail || 'Could not sign in. Check credentials and backend connection.' }
    }
  }, [])

  const logoutAdmin = useCallback(() => {
    try {
      window.sessionStorage.removeItem(ADMIN_AUTH_STORAGE_KEY)
      window.localStorage.removeItem('brutefit_access_token')
      window.localStorage.removeItem('brutefit_refresh_token')
    } catch {
      // Ignore storage failures
    }
    setIsAdminAuthenticated(false)
  }, [])

  useEffect(() => {
    const handleExpired = () => setIsAdminAuthenticated(false)
    window.addEventListener('brutefit-admin-expired', handleExpired)
    return () => window.removeEventListener('brutefit-admin-expired', handleExpired)
  }, [])

  const pushToast = useCallback((message, variant = 'lime') => {
    const id = `${Date.now()}-${Math.floor(Math.random() * 10000)}`
    setToasts([{ id, message, variant }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3400)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    const readIds = new Set(readEnquiryNotificationIds)
    notifications.filter((notification) => notification.category === 'ENQUIRY').forEach((notification) => readIds.add(notification.id))
    const nextIds = [...readIds]
    setReadEnquiryNotificationIds(nextIds)
    saveReadEnquiryNotificationIds(nextIds)
    setNotifications((prev) => prev.map((notification) => ({ ...notification, read: true })))
  }, [notifications, readEnquiryNotificationIds])

  const markEnquiryNotificationsRead = useCallback(() => {
    if (!notifications.some((notification) => notification.category === 'ENQUIRY' && !notification.read)) return
    const readIds = new Set(readEnquiryNotificationIds)
    notifications.filter((notification) => notification.category === 'ENQUIRY').forEach((notification) => readIds.add(notification.id))
    const nextIds = [...readIds]
    setReadEnquiryNotificationIds(nextIds)
    saveReadEnquiryNotificationIds(nextIds)
    setNotifications((prev) => prev.map((notification) => notification.category === 'ENQUIRY' ? { ...notification, read: true } : notification))
  }, [notifications, readEnquiryNotificationIds])

  const toggleNotificationRead = useCallback(
    (id) => {
      const current = notifications.find((n) => n.id === id)
      if (!current) return
      const nextRead = !current.read
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: nextRead } : n)))
      if (current.category === 'ENQUIRY') {
        const nextIds = new Set(readEnquiryNotificationIds)
        if (nextRead) nextIds.add(id)
        else nextIds.delete(id)
        const savedIds = [...nextIds]
        setReadEnquiryNotificationIds(savedIds)
        saveReadEnquiryNotificationIds(savedIds)
      }
    },
    [notifications, readEnquiryNotificationIds],
  )

  const deleteNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const value = useMemo(
    () => ({
      activeUser,
      setActiveUser,
      notifications,
      setNotifications,
      markAllNotificationsRead,
      markEnquiryNotificationsRead,
      toggleNotificationRead,
      deleteNotification,
      toasts,
      pushToast,
      dismissToast,
      joinModalMode,
      setJoinModalMode,
      openJoinModal,
      closeJoinModal,
      callModalOpen,
      openCallModal,
      closeCallModal,
      gymEnquiries,
      pendingEnquiryCount: notifications.filter((notification) => notification.category === 'ENQUIRY' && !notification.read).length,
      submitJoinEnquiry,
      approveGymEnquiry,
      convertGymEnquiry,
      deleteGymEnquiry,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
      requestConfirm,
    }),
    [
      activeUser,
      notifications,
      markAllNotificationsRead,
      markEnquiryNotificationsRead,
      toggleNotificationRead,
      deleteNotification,
      toasts,
      pushToast,
      dismissToast,
      joinModalMode,
      openJoinModal,
      closeJoinModal,
      callModalOpen,
      openCallModal,
      closeCallModal,
      gymEnquiries,
      submitJoinEnquiry,
      approveGymEnquiry,
      convertGymEnquiry,
      deleteGymEnquiry,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
      requestConfirm,
    ],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
      <BruteConfirmModal
        isOpen={Boolean(confirmRequest)}
        title={confirmRequest?.title}
        message={confirmRequest?.message}
        confirmLabel={confirmRequest?.confirmLabel}
        onClose={() => settleConfirm(false)}
        onConfirm={() => settleConfirm(true)}
      />
    </AppContext.Provider>
  )
}
