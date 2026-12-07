import { useCallback, useMemo, useState } from 'react'
import {
  INITIAL_CHECKIN_LOGS,
  INITIAL_CUSTOMER_MEMBERSHIP,
  INITIAL_CUSTOMER_PAYMENTS,
  INITIAL_MEMBER_PROFILE,
} from '../data/customerPortalData'
import { INITIAL_GYM_ENQUIRIES } from '../data/adminPortalData'
import { AppContext } from './appContextInstance'

const ADMIN_AUTH_STORAGE_KEY = 'brutefit_admin_auth'

export function AppProvider({ children }) {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem(ADMIN_AUTH_STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })

  const [activeUser, setActiveUser] = useState({
    name: 'Vikram Rathore',
    email: 'admin@brutefit.in',
    role: 'GYM_ADMIN',
    gymName: INITIAL_MEMBER_PROFILE.clubName,
  })

  const [memberProfile, setMemberProfile] = useState(INITIAL_MEMBER_PROFILE)
  const [customerMembership, setCustomerMembership] = useState(INITIAL_CUSTOMER_MEMBERSHIP)
  const [customerPayments, setCustomerPayments] = useState(INITIAL_CUSTOMER_PAYMENTS)
  const [checkInLogs, setCheckInLogs] = useState(INITIAL_CHECKIN_LOGS)

  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      category: 'BILLING',
      title: 'Membership Renewal Reminder',
      message: 'Your BEAST PRO pass renews in 28 days. Enable auto-pay or apply promo BRUTE20.',
      time: '12m ago',
      read: false,
    },
    {
      id: 'notif-2',
      category: 'CLUB',
      title: '1-on-1 Form Review Confirmed',
      message: 'Coach Arjun scheduled your Heavy Lower Body + Bar Velocity check-in for tomorrow 07:00 AM.',
      time: '2h ago',
      read: false,
    },
    {
      id: 'notif-3',
      category: 'BILLING',
      title: 'Receipt Ready — REC-BF-9084',
      message: 'GST Tax Invoice for BEAST PRO (₹3,999) is ready to download in My Receipts.',
      time: '3d ago',
      read: true,
    },
    {
      id: 'notif-4',
      category: 'SYSTEM',
      title: '24/7 Keycard QR Synced',
      message: 'Your digital turnstile QR badge BF-IND-2041 is active at Connaught Place HQ.',
      time: '1w ago',
      read: true,
    },
  ])

  const [toasts, setToasts] = useState([])
  const [joinModalMode, setJoinModalMode] = useState(null)
  const [callModalOpen, setCallModalOpen] = useState(false)
  const [gymEnquiries, setGymEnquiries] = useState(INITIAL_GYM_ENQUIRIES)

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
    ({ name, phone, email, interest, source = 'Join Now Popup' }) => {
      const nextId = `ENQ-${405 + gymEnquiries.length}`
      const record = {
        id: nextId,
        name: name.trim(),
        phone: phone.trim(),
        email: email?.trim() || '',
        interest,
        source,
        date: 'Just now',
        status: 'PENDING',
      }
      setGymEnquiries((prev) => [record, ...prev])
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          category: 'CLUB',
          title: `New Lead — ${record.name}`,
          message: `${record.interest} • ${record.phone} (via ${record.source}) sent to Gym Admin.`,
          time: 'Just now',
          read: false,
        },
        ...prev,
      ])
      return record
    },
    [gymEnquiries.length],
  )

  const approveGymEnquiry = useCallback((id) => {
    setGymEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'APPROVED' } : e)))
  }, [])

  const loginAdmin = useCallback(({ identifier, password }) => {
    const cleanId = String(identifier || '').trim().toLowerCase()
    const cleanDigits = cleanId.replace(/\D/g, '')
    const validIds = ['admin@brutefit.in', 'vikram@brutefit.in', 'brutefit-admin']
    const isPhoneMatch = cleanDigits === '9811455290' || cleanDigits === '919811455290'
    const isIdValid = validIds.includes(cleanId) || isPhoneMatch
    const isPassValid = String(password || '') === 'Brute@2026'

    if (!isIdValid || !isPassValid) {
      return {
        ok: false,
        error: 'Invalid admin credentials. Check email/phone and passcode.',
      }
    }

    try {
      window.sessionStorage.setItem(ADMIN_AUTH_STORAGE_KEY, '1')
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setIsAdminAuthenticated(true)
    setActiveUser((prev) => ({
      ...prev,
      name: 'Vikram Rathore',
      email: validIds.includes(cleanId) ? cleanId : 'admin@brutefit.in',
      role: 'GYM_ADMIN',
    }))
    return { ok: true }
  }, [])

  const logoutAdmin = useCallback(() => {
    try {
      window.sessionStorage.removeItem(ADMIN_AUTH_STORAGE_KEY)
    } catch {
      // Ignore storage failures
    }
    setIsAdminAuthenticated(false)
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
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const toggleNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)),
    )
  }, [])

  const deleteNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const updateMemberProfile = useCallback(
    (updates) => {
      setMemberProfile((prev) => ({ ...prev, ...updates }))
      setActiveUser((prev) => ({
        ...prev,
        name: updates.fullName || prev.name,
        email: updates.email || prev.email,
      }))
      pushToast('MEMBER PROFILE UPDATED')
    },
    [pushToast],
  )

  const toggleAutoRenew = useCallback(() => {
    setCustomerMembership((prev) => {
      const next = !prev.autoRenew
      pushToast(next ? 'AUTO-RENEWAL ENABLED' : 'AUTO-RENEWAL PAUSED')
      return { ...prev, autoRenew: next }
    })
  }, [pushToast])

  const recordMemberCheckIn = useCallback(
    (zone = 'CALIBRATED BARBELL FLOOR') => {
      const now = new Date()
      const stamp = now.toISOString().slice(0, 10)
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
      setCheckInLogs((prev) => [
        {
          id: `CHK-${prev.length + 12}`,
          date: stamp,
          time: timeStr,
          zone,
          duration: 'ACTIVE NOW',
          status: 'PRESENT',
        },
        ...prev,
      ])
      pushToast(`FLOOR CHECK-IN LOGGED — ${zone}`)
    },
    [pushToast],
  )

  const renewCustomerMembership = useCallback(
    ({ planName, planId, billingCycle, extraDays, amount, subtotal, gstAmount, method }) => {
      const paymentIdx = 109 + customerPayments.length
      const receiptNo = `REC-BF-${9085 + customerPayments.length}`
      const todayIso = new Date().toISOString().slice(0, 10)
      const txRef = `RZP_BF${Date.now().toString().slice(-8)}`

      setCustomerMembership((prev) => ({
        ...prev,
        planId,
        planName,
        billingCycle,
        status: 'ACTIVE',
        monthlyPrice: amount,
        daysRemaining: prev.daysRemaining + extraDays,
      }))

      setCustomerPayments((prev) => [
        {
          id: `PAY-2026-${paymentIdx}`,
          receiptNo,
          date: todayIso,
          planName: `${planName} (${billingCycle.toUpperCase()})`,
          method,
          subtotal,
          gstAmount,
          amount,
          status: 'PAID',
          transactionRef: txRef,
        },
        ...prev,
      ])

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          category: 'BILLING',
          title: `Membership Renewed — ${planName}`,
          message: `Paid ₹${Number(amount).toLocaleString('en-IN')} via ${method}. Receipt ${receiptNo} issued.`,
          time: 'Just now',
          read: false,
        },
        ...prev,
      ])

      pushToast(`PAYMENT SUCCESS — ${planName} ACTIVE (+${extraDays} DAYS)`)
      return receiptNo
    },
    [customerPayments.length, pushToast],
  )

  const value = useMemo(
    () => ({
      activeUser,
      setActiveUser,
      memberProfile,
      updateMemberProfile,
      customerMembership,
      setCustomerMembership,
      toggleAutoRenew,
      customerPayments,
      checkInLogs,
      recordMemberCheckIn,
      renewCustomerMembership,
      notifications,
      setNotifications,
      markAllNotificationsRead,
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
      submitJoinEnquiry,
      approveGymEnquiry,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
    }),
    [
      activeUser,
      memberProfile,
      updateMemberProfile,
      customerMembership,
      toggleAutoRenew,
      customerPayments,
      checkInLogs,
      recordMemberCheckIn,
      renewCustomerMembership,
      notifications,
      markAllNotificationsRead,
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
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
