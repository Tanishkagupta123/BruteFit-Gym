import { AnimatePresence, motion } from 'framer-motion'
import * as LucideIcons from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAppContext } from '../../hooks/useAppContext'

function SidebarBody({ portalTitle, portalBadge, items = [], onNavigate, onClose }) {
  const { logoutAdmin, pendingEnquiryCount = 0 } = useAppContext()
  return (
    <div className="flex h-full flex-col bg-[#101210] text-[#FFFFFF]">
      <div className="flex items-start justify-between border-b border-[#303330] px-5 py-5">
        <div>
          <NavLink
            to="/"
            onClick={onNavigate}
            className="block font-display text-3xl leading-none tracking-wide text-[#FFFFFF]"
          >
            BRUTE<span className="text-[#B6FF00]">|FIT</span>
          </NavLink>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-condensed text-xs font-bold uppercase tracking-widest text-[#D6D6D2]">
              {portalTitle}
            </span>
            <span className="bg-[#B6FF00] px-2 py-0.5 font-condensed text-[10px] font-bold uppercase text-[#050505]">
              {portalBadge}
            </span>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal menu"
            className="border-2 border-[#292929] p-1.5 text-[#FFFFFF] hover:border-[#B6FF00] hover:text-[#B6FF00] lg:hidden"
          >
            <LucideIcons.X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav aria-label={`${portalTitle} navigation`} className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.filter((item) => !item.hidden).map((item) => {
          const IconComponent = LucideIcons[item.icon] || LucideIcons.Square
          return (
            <NavLink
              key={item.label}
              to={item.path}
              end={Boolean(item.end)}
              onClick={() => {
                if (item.isLogout) {
                  if (item.path === '/saas-login') {
                    localStorage.removeItem('brutefit_platform_access_token')
                    localStorage.removeItem('brutefit_platform_refresh_token')
                    localStorage.removeItem('brutefit_platform_role')
                  } else logoutAdmin()
                }
                if (onNavigate) onNavigate()
              }}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md border px-3 py-2.5 font-condensed text-sm font-bold uppercase tracking-wider transition-colors ${
                  item.isLogout
                    ? 'mt-4 border-transparent border-t-[#303330] rounded-none pt-4 text-[#D6D6D2] hover:bg-[#1E211E] hover:text-[#B6FF00]'
                    : isActive
                      ? 'border-[#B6FF00] bg-[#B6FF00] text-[#050505] shadow-sm'
                      : 'border-transparent text-[#D6D6D2] hover:bg-[#1E211E] hover:text-[#FFFFFF]'
                }`
              }
            >
              <IconComponent className="h-4 w-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.path === '/gym-admin/enquiries' && pendingEnquiryCount > 0 && (
                <span className="ml-auto shrink-0 border border-[#050505] bg-[#B6FF00] px-1.5 py-0.5 font-condensed text-[10px] font-bold leading-none text-[#050505]">
                  {pendingEnquiryCount}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}

export default function DashboardSidebar({
  portalTitle,
  portalBadge,
  items = [],
  mobileOpen = false,
  onCloseMobile,
}) {
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col border-r border-[#292D29] bg-[#101210] text-[#FFFFFF] lg:flex">
        <SidebarBody portalTitle={portalTitle} portalBadge={portalBadge} items={items} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.button
              type="button"
              aria-label="Close portal backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#050505]/70"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22 }}
              className="relative z-10 h-full w-64 border-r border-[#B6FF00] bg-[#101210]"
            >
              <SidebarBody
                portalTitle={portalTitle}
                portalBadge={portalBadge}
                items={items}
                onNavigate={onCloseMobile}
                onClose={onCloseMobile}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
