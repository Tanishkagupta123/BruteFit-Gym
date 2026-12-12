import { Bell, CheckCheck, ExternalLink, Menu } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../../hooks/useAppContext'
import BruteButton from '../common/BruteButton'

export default function DashboardTopbar({ sectionName, portalTag, onOpenMenu }) {
  const { activeUser, notifications, markAllNotificationsRead, toggleNotificationRead } = useAppContext()
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()
  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    if (!open) return undefined
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#D6D9D4] bg-white px-4 py-3 text-[#050505] sm:gap-4 sm:px-6 sm:py-3.5">
      <div className="flex items-center gap-2.5 sm:gap-3">
        {onOpenMenu && (
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open portal navigation"
            className="flex h-9 w-9 items-center justify-center border-2 border-[#050505] bg-[#B6FF00] text-[#050505] hover:bg-[#050505] hover:text-[#B6FF00] lg:hidden"
          >
            <Menu className="h-4 w-4 stroke-[2.5]" />
          </button>
        )}
        <span className="bg-[#050505] px-2.5 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
          {portalTag}
        </span>
        <div>
          <div className="font-display text-xl uppercase leading-none sm:text-2xl">{sectionName}</div>
          <div className="text-xs font-medium text-[#292929]">{activeUser.gymName}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Open notifications"
            aria-expanded={open}
            className="relative rounded-md border border-[#C7CBC4] bg-[#F3F4F2] p-2 text-[#050505] transition-colors hover:border-[#050505] hover:bg-[#B6FF00]"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center bg-[#050505] px-1 font-condensed text-[10px] font-bold text-[#B6FF00]">
                {unreadCount}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] border-4 border-[#050505] bg-[#FFFFFF] shadow-[6px_6px_0_#050505]">
              <div className="flex items-center justify-between border-b-2 border-[#050505] bg-[#050505] px-3 py-2.5 text-[#FFFFFF]">
                <span className="font-condensed text-xs font-bold uppercase tracking-wider text-[#B6FF00]">
                  NOTIFICATIONS ({unreadCount} UNREAD)
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 font-condensed text-[11px] font-bold uppercase text-[#FFFFFF] hover:text-[#B6FF00]"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Mark read</span>
                  </button>
                )}
              </div>
              <div className="max-h-80 divide-y divide-[#D6D6D2] overflow-y-auto">
                {notifications.length ? (
                  notifications.slice(0, 15).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (!item.read) toggleNotificationRead(item.id)
                        setOpen(false)
                        if (item.link) navigate(item.link)
                      }}
                      className={`block w-full px-3 py-2.5 text-left transition-colors hover:bg-[#F3F4F2] ${
                        item.read ? 'opacity-65' : 'bg-[#B6FF00]/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="bg-[#050505] px-1.5 py-0.5 font-condensed text-[10px] font-bold uppercase text-[#B6FF00]">
                          {item.category || 'ALERT'}
                        </span>
                        <span className="text-[10px] text-[#525252]">{item.time}</span>
                      </div>
                      <div className="mt-1 text-xs font-bold text-[#050505]">{item.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#292929] line-clamp-2">{item.message}</div>
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-[#525252]">No notifications yet.</div>
                )}
              </div>
            </div>
          )}
        </div>

        <BruteButton to="/" variant="outlineDark" size="sm">
          <span>PUBLIC SITE</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </BruteButton>

        <div className="hidden border-l-2 border-[#050505] pl-3 text-right sm:block">
          <div className="font-condensed text-xs font-bold uppercase">{activeUser.name}</div>
          <div className="text-[11px] text-[#292929]">{activeUser.email}</div>
        </div>
      </div>
    </header>
  )
}
