import { Bell, ExternalLink, Menu } from 'lucide-react'
import { useAppContext } from '../../hooks/useAppContext'
import BruteButton from '../common/BruteButton'

export default function DashboardTopbar({ sectionName, portalTag, onOpenMenu }) {
  const { activeUser, notifications, markAllNotificationsRead } = useAppContext()
  const unreadCount = notifications.filter((n) => !n.read).length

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
        <button
          type="button"
          onClick={markAllNotificationsRead}
          aria-label="Mark notifications read"
          className="relative rounded-md border border-[#C7CBC4] bg-[#F3F4F2] p-2 text-[#050505] transition-colors hover:border-[#050505] hover:bg-[#B6FF00]"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center bg-[#050505] font-condensed text-[10px] font-bold text-[#B6FF00]">
              {unreadCount}
            </span>
          )}
        </button>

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
