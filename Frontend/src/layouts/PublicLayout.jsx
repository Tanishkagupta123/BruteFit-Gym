import { AnimatePresence, motion } from 'framer-motion'
import { Phone } from 'lucide-react'
import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import CallNowModal from '../components/auth/CallNowModal'
import JoinAuthModal from '../components/auth/JoinAuthModal'
import PublicFooter from '../components/layout/PublicFooter'
import PublicNavbar from '../components/layout/PublicNavbar'
import { useAppContext } from '../hooks/useAppContext'
import { EASE_INDUSTRIAL } from '../utils/motionTokens'

export default function PublicLayout() {
  const location = useLocation()
  const { openCallModal } = useAppContext()

  useLayoutEffect(() => {
    // Reset before the new route paints so it never appears at the previous
    // page's scroll position while the browser is still smoothly scrolling.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      <PublicNavbar />
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.42, ease: EASE_INDUSTRIAL }}
          className="flex w-full min-w-0 flex-1 flex-col"
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <PublicFooter />

      {/* Sleek Circular Floating Call Trigger (expands cleanly on hover) */}
      <button
        type="button"
        onClick={openCallModal}
        aria-label="Open Call Now Popup"
        className="group fixed right-4 bottom-4 z-40 flex h-10 items-center gap-0 overflow-hidden rounded-full border-2 border-[#B6FF00] bg-[#050505] px-2.5 text-[#B6FF00] shadow-[0_10px_28px_rgba(5,5,5,0.55)] transition-all duration-300 hover:-translate-y-1 hover:gap-2.5 hover:bg-[#B6FF00] hover:px-4 hover:text-[#050505] sm:right-6 sm:bottom-6 sm:h-12 sm:px-3.5"
      >
        <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B6FF00] opacity-35 group-hover:hidden"
          />
          <Phone className="relative h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:rotate-12" />
        </span>
        <span className="max-w-0 overflow-hidden whitespace-nowrap font-condensed text-xs font-bold uppercase tracking-wider transition-all duration-300 group-hover:max-w-[90px]">
          CALL NOW
        </span>
      </button>

      <JoinAuthModal />
      <CallNowModal />
    </div>
  )
}
