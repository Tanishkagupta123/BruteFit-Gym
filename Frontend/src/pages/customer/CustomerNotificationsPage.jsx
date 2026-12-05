import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import BruteButton from '../../components/common/BruteButton'
import { EmptyState } from '../../components/common/StateViews'
import { useAppContext } from '../../hooks/useAppContext'

const FILTERS = ['ALL', 'UNREAD', 'BILLING', 'CLUB', 'SYSTEM']

export default function CustomerNotificationsPage() {
  const {
    notifications,
    markAllNotificationsRead,
    toggleNotificationRead,
    deleteNotification,
    pushToast,
  } = useAppContext()
  const [filter, setFilter] = useState('ALL')

  const filtered = notifications.filter((n) => {
    if (filter === 'ALL') return true
    if (filter === 'UNREAD') return !n.read
    return (n.category || '').toUpperCase() === filter
  })

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]">
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            RENEWALS, SESSIONS &amp; CLUB ALERTS
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505]">
            NOTIFICATIONS ({unreadCount} UNREAD)
          </h1>
        </div>

        <BruteButton
          variant="lime"
          onClick={() => {
            markAllNotificationsRead()
            pushToast('ALL NOTIFICATIONS MARKED READ')
          }}
        >
          <CheckCheck className="h-4 w-4 stroke-[2.5]" />
          <span>MARK ALL READ</span>
        </BruteButton>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`border-2 border-[#050505] px-4 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider transition-colors ${
              filter === f
                ? 'bg-[#050505] text-[#B6FF00]'
                : 'bg-[#FFFFFF] text-[#050505] hover:bg-[#B6FF00]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="NO NOTIFICATIONS IN THIS VIEW"
          actionLabel={filter !== 'ALL' ? 'SHOW ALL ALERTS' : undefined}
          onAction={() => setFilter('ALL')}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`flex flex-wrap items-start justify-between gap-4 border-4 border-[#050505] p-5 transition-colors ${
                item.read
                  ? 'bg-[#FFFFFF] text-[#050505]'
                  : 'bg-[#050505] text-[#FFFFFF] shadow-[5px_5px_0_#B6FF00]'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border-2 ${
                    item.read
                      ? 'border-[#050505] bg-[#E7E7E4] text-[#050505]'
                      : 'border-[#B6FF00] bg-[#B6FF00] text-[#050505]'
                  }`}
                >
                  <Bell className="h-4 w-4 stroke-[2.5]" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 font-condensed text-[10px] font-bold uppercase tracking-wider ${
                        item.read ? 'bg-[#050505] text-[#FFFFFF]' : 'bg-[#B6FF00] text-[#050505]'
                      }`}
                    >
                      {item.category || 'CLUB'}
                    </span>
                    <span className="font-condensed text-xs font-bold uppercase opacity-75">
                      {item.time}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl uppercase leading-tight">
                    {item.title}
                  </h2>
                  <p className={`mt-1 text-sm ${item.read ? 'text-[#292929]' : 'text-[#D6D6D2]'}`}>
                    {item.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleNotificationRead(item.id)}
                  className={`border-2 px-3 py-1.5 font-condensed text-xs font-bold uppercase ${
                    item.read
                      ? 'border-[#050505] bg-[#E7E7E4] text-[#050505] hover:bg-[#B6FF00]'
                      : 'border-[#B6FF00] bg-transparent text-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505]'
                  }`}
                >
                  {item.read ? 'MARK UNREAD' : 'MARK READ'}
                </button>
                <button
                  type="button"
                  aria-label="Delete notification"
                  onClick={() => {
                    deleteNotification(item.id)
                    pushToast('NOTIFICATION DISMISSED', 'dark')
                  }}
                  className="border-2 border-[#050505] bg-[#FFFFFF] p-2 text-[#050505] hover:bg-[#B6FF00]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
