import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import DashboardSidebar from '../components/layout/DashboardSidebar'
import DashboardTopbar from '../components/layout/DashboardTopbar'
import { EASE_INDUSTRIAL } from '../utils/motionTokens'

export default function DashboardShell({
  portalTitle,
  portalBadge,
  sidebarItems,
  sectionName,
  portalTag,
}) {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-[#E7E7E4] text-[#050505]">
      <DashboardSidebar
        portalTitle={portalTitle}
        portalBadge={portalBadge}
        items={sidebarItems}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          sectionName={sectionName}
          portalTag={portalTag}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE_INDUSTRIAL }}
            className="flex-1 bg-concrete p-4 sm:p-6"
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  )
}
